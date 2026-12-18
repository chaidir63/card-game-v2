/* Browser-independent rule checks; these do not claim visual verification. */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const context = { console }; context.window = context;
vm.createContext(context);
const scripts = ['rng','cards-data','ai-inspector','state','render-cards','render-table'];
for (const filename of fs.readdirSync(resolve(root, 'game/js'))) {
  new vm.Script(fs.readFileSync(resolve(root, 'game/js', filename), 'utf8'), {filename});
}
for (const script of scripts) vm.runInContext(fs.readFileSync(resolve(root, 'game/js', script + '.js'), 'utf8'), context);
const P = context.Parade, checks = [];
P.muted = false;
const equal = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));
assert.equal(P.pool.length, 48);
assert.equal(new Set(P.pool.map(c => c.id)).size, 48);
for (const suit of P.suits) assert.equal(P.pool.filter(c => c.suit === suit.id).length, 12);
const a = P.newGame(100), b = P.newGame(100);
equal(a.hand, b.hand); equal(a.intents, b.intents); equal(a.draw, b.draw);
assert.notEqual(JSON.stringify(a.hand), JSON.stringify(P.newGame(101).hand));
assert.equal(a.deck.length, 24); assert.equal(a.hand.length, 5);
checks.push('48 unique cards, four balanced suits, 24-card deck, hand of five, reproducible seed');
const fixture = P.tableFixture();
assert.equal(new Set([...fixture.hand, ...fixture.draw, ...fixture.lanes.flat()]).size, 24);
assert.equal(P.laneStats(fixture, 0).base, 11);
assert.equal(P.laneStats(fixture, 0).power, 14);
assert.equal(P.laneStats(fixture, 0).chain, 2);
assert(P.laneStats(fixture, 1).bypass);
fixture.lanes[2].push(36);
assert.equal(P.laneStats(fixture, 0).bonus, 5);
checks.push('Same-suit multipliers, three/four-suit parade, and Kite seal bypass');
const lantern = P.newGame(22);
lantern.lanes = [[0], [], []];
lantern.intents = [{type:'drain', value:99}, {type:'strike', value:0}, {type:'strike', value:0}];
assert(P.laneStats(lantern, 0).bypass);
assert.equal(P.laneStats(lantern, 0).incoming, 0);
P.resolveTurn(lantern); assert.equal(lantern.energy, 4);
const drained = P.newGame(22);
drained.intents = [{type:'drain', value:8}, {type:'seal', value:9}, {type:'strike', value:7}];
P.resolveTurn(drained);
assert.equal(drained.life, 30); assert.equal(drained.energy, 3);
checks.push('Lantern cancels Drain; uncountered Drain, Seal and Strike resolve exactly');
const invalid = P.newGame(10); invalid.energy = 0;
const before = JSON.stringify({hand:invalid.hand, lanes:invalid.lanes, life:invalid.life});
assert(P.playCard(invalid, 0, 0));
assert.equal(JSON.stringify({hand:invalid.hand, lanes:invalid.lanes, life:invalid.life}), before);
invalid.energy = 9; invalid.lanes[0] = [0,1,2,3];
assert(P.playCard(invalid, 0, 0));
assert.notEqual(P.bestMove(invalid)?.lane, 0);
checks.push('Illegal energy/full-lane moves preserve state; hints avoid full lanes');
const special = P.newGame(33);
special.hand = [3,5]; special.life = 30;
assert.equal(P.playCard(special, 0, 0), null); assert.equal(special.life, 32);
const handSize = special.hand.length;
assert.equal(P.playCard(special, 0, 1), null); assert.equal(special.hand.length, handSize);
checks.push('Tea restores two spirit; Tailwind draws one card');
const outcomes = [];
for (const seed of [1, 42, 241218]) {
  const s = P.newGame(seed); let turns = 0, upgrades = 0;
  while (s.screen === 'table' && turns++ < 200) {
    let move, moves = 0;
    while ((move = P.bestMove(s)) && moves++ < 8) assert.equal(P.playCard(s, move.index, move.lane), null);
    P.resolveTurn(s);
    if (s.screen === 'reward') {
      const reward = s.reward[0], oldStop = s.stop;
      P.takeReward(s, reward); upgrades++;
      assert(s.deck.includes(reward)); assert.equal(s.deck.length, 24);
      assert.equal(new Set(s.deck).size, 24); assert.equal(s.stop, oldStop + 1);
    }
  }
  assert.equal(s.screen, 'win'); assert.equal(s.stop, 12); assert.equal(upgrades, 11);
  outcomes.push({seed, screen:s.screen, stop:s.stop, life:s.life, turns, upgrades});
}
const loss = P.newGame(2);
for (let n = 0; n < 20 && loss.screen === 'table'; n++) P.resolveTurn(loss);
assert.equal(loss.screen, 'loss'); assert.equal(loss.life, 0);
checks.push('Three full twelve-stop wins, eleven upgrades each, and a real loss');
for (const c of P.pool) {
  const html = P.renderCard(c.id, {static:true});
  assert(html.includes(c.name)); assert(html.includes('aria-label=')); assert(html.includes('<svg'));
}
for (const html of [P.renderTitle(), P.renderTable(P.tableFixture()), P.renderEnding(loss, false), P.renderEnding(P.newGame(), true), P.renderHelp()]) {
  assert(html.length > 1000); assert(!html.includes('undefined')); assert(!html.includes('NaN'));
}
const index = fs.readFileSync(resolve(root, 'game/index.html'), 'utf8');
for (const match of index.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (match[1].startsWith('data:')) continue;
  assert(!match[1].includes('://') && !match[1].startsWith('//'));
  assert(fs.existsSync(resolve(root, 'game', match[1])), 'Missing local reference ' + match[1]);
}
checks.push('All scripts parse, all 48 card faces and five screens render, every HTML reference is local');
console.log(JSON.stringify({success:true, scope:'Rules and source only; Chromium verification separate', checks, outcomes}, null, 2));
