# Sunrise Parcel Parade

An original, completely offline strategy card game. You are Pip, a cheerful
rooftop courier. Outplay the Postal Inspector through twelve sunrise stops.

Open `index.html` directly in a desktop browser. No install, build, fonts,
images, libraries, CDNs, analytics, or internet connection are required.
The game scales its 1280 × 720 stage to the available window.

## Play

Choose a card, then choose one of three rooftops. Spend your energy carefully.
Send the parade to resolve the Inspector's announced actions and refill your
hand to five. Played cards recycle when the draw pile runs out.

- **Strike:** match its power to avoid losing the difference in spirit.
- **Seal:** match its power, or bypass it with a Kite card. Failure costs 3 spirit.
- **Drain:** match its power, or cancel it with a Lantern card. Failure costs
  2 spirit and 1 energy next turn.

Every occupied, countered lane delivers **4 + excess power** to the Inspector.
Consecutive cards of the same suit in a lane multiply their own power by
**×1, ×2, then ×3**. A different suit resets the sequence. Across the rooftops,
three different suits grant **+3 power per occupied lane**; all four grant +5.

Tea Break restores 2 spirit. Tailwind draws a card. Beat a stop to choose a
card upgrade and restore 8 spirit. Each upgrade replaces the weakest card
of its suit, keeping the deck at 24 cards. Gain max energy at stops 5 and 9.
Beat all twelve Inspectors to win. Zero spirit ends the route.

## Controls

- Click a card, then a lane; click a selected card again to cancel.
- `1–5`: select a hand card. `Q / W / E`: play to the corresponding lane.
- `Enter`: start the game or send the parade. `Esc`: cancel or close help.
- `H`: pocket guide. `M`: mute toggle. Hint highlights a suggested move.
- Sound uses WebAudio oscillators after a user gesture; mute persists locally.

## Reproducibility

Default seed: `241218`. Supply `?seed=42` for another reproducible route.
The full collection contains 48 cards: twelve per suit. Each starting deck
has six cards per suit. Inspector intents use the same seeded generator and
never change after you see them.

Screenshot views: `?shot=title`, `?shot=table`, `?shot=win`, `?shot=loss`.
The table is a prepared stop-five position with playable state, visible
chains, four available suits, both hands, and readable lane intentions.

## Files and local tooling

`css/table.css` lays out the stage; `cards.css` styles paper cards;
`screens.css` handles title, endings, rewards, and help.

`js/rng.js` supplies randomness; `cards-data.js` defines the collection;
`state.js` owns rules and the campaign; `ai-inspector.js` owns intentions
and move advice; `render-cards.js` contains original SVG illustrations;
`render-table.js` composes screens; `animations.js` handles feedback;
`sound.js` synthesizes tones; `input.js` maps controls; `main.js` boots.

From the repository root, run `node tools/shoot.mjs` to serve local static
files, capture four real Chromium JPEGs, and playtest mouse, keyboard,
help, hints, errors, offline startup, and three full seeded campaigns.
`CHROMIUM_PATH` can point to another installed Chromium. No browser downloads
are attempted. `--file` skips the server and uses direct file navigation.
The tool honors the installed Chromium's immutable WebGL policy.

Export with `MAKEFUN_OUTPUT_DIR=/some/output node main.ts`. The default
destination is `/output`. The exporter copies game and screenshot files
and writes the canonical dossier using the unchanged supplied vendor file.

All characters, cards, vector artwork, rules, and synthesized sound are
original to this repository. No generated screenshots are substituted
for real browser captures.

## Verification status

`node tools/verify-rules.mjs` passes source parsing, local references, seeded
shuffling, chain and parade arithmetic, all three counters, illegal moves,
Tea/Tailwind effects, and three complete twelve-stop campaigns plus a loss.
The reproducible results are recorded in `tools/rules-verification.json`.

This build session could not start Chromium: the execution sandbox denies
local socket operations, including Chromium's process initialization.
The localhost server is also denied with EPERM. Escalation requests failed.
Consequently real screenshots, visual/browser interaction verification, and
the final screenshot-dependent dossier export remain pending. The exporter
refuses to produce a dossier without the four real captures.

Git's metadata directory is mounted read-only in this session, so requested
commits could not be written. All implementation files remain in the repo.
