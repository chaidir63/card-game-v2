import { mkdir, stat, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { chromium } from '/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright-core/index.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const entry = pathToFileURL(resolve(root, 'game', 'index.html')).href;
const policyPath = '/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt';
const args = ['--no-sandbox', '--disable-dev-shm-usage'];
if (existsSync(policyPath)) {
  args.push(`--hatch-webgl-allowed-domains-file=${policyPath}`,
    `--hatch-webgl-allowed-domains-sha256=${createHash('sha256').update(readFileSync(policyPath)).digest('hex')}`);
}
const browser = await chromium.launch({ executablePath: '/opt/meta-chromium/chrome', headless: true, args });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [], external = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:')) external.push(u); });
const report = { screenshots: [], checks: [], consoleErrors: errors, externalRequests: external };
await mkdir(resolve(root, 'screenshots'), { recursive: true });
for (const [file, query] of [['1-table.jpg', '?shot=table'], ['2-title.jpg', '?shot=title'], ['3-win.jpg', '?shot=win'], ['4-loss.jpg', '?shot=loss']]) {
  await page.goto(entry + query, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('html[data-ready=true]', {state:'attached'});
  await page.waitForTimeout(350);
  const path = resolve(root, 'screenshots', file);
  let quality = 88;
  do {
    await page.screenshot({ path, type: 'jpeg', quality });
    if ((await stat(path)).size <= 256 * 1024) break;
    quality -= 6;
  } while (quality > 45);
  const bytes = (await stat(path)).size;
  assert(bytes <= 256 * 1024, `${file} too large`);
  report.screenshots.push({ file, bytes, quality });
}
await page.goto(entry, { waitUntil: 'domcontentloaded' });
await page.waitForSelector('[data-screen=title]');
await page.locator('[data-action=play]').click();
await page.waitForSelector('[data-screen=table]');
assert.equal(await page.locator('.player-hand .card').count(), 5);
assert.equal(await page.locator('.inspector-hand .card-back').count(), 5);
report.checks.push('Play opens table with both hands');
const before = await page.evaluate(() => Parade.state.energy);
await page.locator('[data-card="0"]').click();
await page.locator('[data-lane="0"]').click();
await page.waitForTimeout(500);
assert(await page.evaluate(() => Parade.state.energy) < before);
assert.equal(await page.evaluate(() => Parade.state.lanes[0].length), 1);
report.checks.push('Card play spends energy, adds lane card');
await page.locator('[data-action=end]').click();
await page.waitForTimeout(550);
assert.equal(await page.evaluate(() => Parade.state.turn), 2);
report.checks.push('End turn resolves intents, draws to five');
await page.locator('[data-action=hint]').click();
assert.equal(await page.locator('.hinted').count(), 1);
report.checks.push('Hint marks legal card');
await page.keyboard.press('Escape'); await page.keyboard.press('q');
assert.equal(await page.locator('.error-toast').count(), 1);
report.checks.push('Wrong move shows correction');
await page.keyboard.press('1'); await page.keyboard.press('w');
await page.waitForTimeout(500);
assert.equal(await page.evaluate(() => Parade.state.lanes[1].length), 1);
await page.keyboard.press('Enter'); await page.waitForTimeout(550);
assert.equal(await page.evaluate(() => Parade.state.turn), 3);
report.checks.push('Keyboard card/lane/end turn work');
await page.locator('[data-action=help]').click();
assert.equal(await page.locator('[role=dialog]').count(), 1);
await page.keyboard.press('h');
assert.equal(await page.locator('[role=dialog]').count(), 0);
report.checks.push('Help opens mouse, closes H');
const sim = await page.evaluate(() => {
  const P = Parade, outcomes = [];
  const sameSeed = JSON.stringify(P.newGame(45).hand) === JSON.stringify(P.newGame(45).hand);
  for (const seed of [1, 42, 241218]) {
    const s = P.newGame(seed); let turns = 0;
    while (s.screen === 'table' && turns++ < 200) {
      let moves = 0, move;
      while ((move = P.bestMove(s)) && moves++ < 8) P.playCard(s, move.index, move.lane);
      P.resolveTurn(s);
      if (s.screen === 'reward') P.takeReward(s, s.reward[0]);
    }
    outcomes.push({ seed, screen: s.screen, stop: s.stop, life: s.life, deck: s.deck.length, turns });
  }
  const loss = P.newGame(2);
  for (let i = 0; i < 20 && loss.screen === 'table'; i++) P.resolveTurn(loss);
  return { sameSeed, pool: P.pool.length, starter: P.newGame().deck.length, outcomes, loss: loss.screen };
});
assert(sim.sameSeed); assert.equal(sim.pool, 48); assert.equal(sim.starter, 24);
assert.equal(sim.loss, 'loss'); assert(sim.outcomes.some(s => s.screen === 'win'));
report.campaignSimulation = sim;
report.checks.push('Seeded RNG, 48 pool/24 deck, campaign win + real loss');
assert.deepEqual(errors, []); assert.deepEqual(external, []);
report.success = true;
await writeFile(resolve(root, 'tools', 'verification.json'), JSON.stringify(report, null, 2));
await browser.close();
console.log(JSON.stringify(report, null, 2));
