/* The rules live here; rendering never changes game state. */
(function(P) {
  P.newGame = function(seed = 241218) {
    const rng = P.random(seed);
    const deck = P.suits.flatMap((_, s) => Array.from({length: 6}, (_, i) => s * 12 + i));
    const state = { seed, rng, screen: 'table', stop: 1, turn: 1, life: 42, maxLife: 42,
      rival: 27, rivalMax: 27, energy: 4, maxEnergy: 4, deck, draw: [], discard: [],
      hand: [], lanes: [[], [], []], intents: [], selected: null, focus: 0, score: 0,
      deliveries: 0, totalTurns: 0, drain: 0, reward: [], locked: false, help: false,
      message: 'A new day, a new route. Pick a card, then a rooftop.', log: [] };
    state.draw = P.shuffle(deck, rng);
    P.drawCards(state, 5);
    state.intents = P.inspectorIntent(state);
    return state;
  };
  P.drawCards = function(s, n) {
    for (let i = 0; i < n && s.hand.length < 8; i++) {
      if (!s.draw.length) {
        s.draw = P.shuffle(s.discard, s.rng);
        s.discard = [];
      }
      if (s.draw.length) s.hand.push(s.draw.pop());
    }
  };
  P.playCard = function(s, index, lane) {
    if (s.screen !== 'table' || s.locked || s.help) return 'Finish the current action first.';
    if (index === null || !s.hand[index] && s.hand[index] !== 0) return 'Choose a card from your hand first.';
    const card = P.card(s.hand[index]);
    if (card.cost > s.energy) return 'Not enough energy. End your turn to recharge.';
    if (s.lanes[lane].length >= 4) return 'That rooftop is full! Try another lane.';
    s.energy -= card.cost;
    s.lanes[lane].push(s.hand.splice(index, 1)[0]);
    if (card.heal) s.life = Math.min(s.maxLife, s.life + card.heal);
    if (card.draw) P.drawCards(s, card.draw);
    s.selected = null;
    s.focus = lane;
    const stats = P.laneStats(s, lane);
    s.message = stats.chain > 1 ? `${card.name}! Same-suit chain ×${stats.chain}.` : `${card.name} delivered to ${['East', 'Bell', 'West'][lane]} rooftop.`;
    return null;
  };
  P.resolveTurn = function(s) {
    if (s.locked || s.screen !== 'table' || s.help) return null;
    const results = s.lanes.map((_, i) => P.laneStats(s, i));
    const dealt = results.reduce((n, r) => n + r.damage, 0);
    const taken = results.reduce((n, r) => n + r.incoming, 0);
    s.rival = Math.max(0, s.rival - dealt);
    s.life = Math.max(0, s.life - taken);
    s.score += dealt * 10;
    s.deliveries += results.filter(r => r.damage > 0).length;
    s.totalTurns++;
    s.drain = results.reduce((n, r, i) => n + (!r.blocked && s.intents[i].type === 'drain' ? 1 : 0), 0);
    s.log = results;
    s.selected = null;
    if (s.life <= 0) { s.screen = 'loss'; return { dealt, taken }; }
    if (s.rival <= 0) {
      s.score += 100 + s.life * 2;
      if (s.stop === 12) s.screen = 'win';
      else {
        s.screen = 'reward';
        const weakest = suit => Math.min(...s.deck.filter(id => P.card(id).suit === suit).map(id => P.card(id).value));
        const upgrades = P.pool.filter(c => c.upgraded && !s.deck.includes(c.id) && c.value > weakest(c.suit));
        s.reward = P.shuffle(upgrades, s.rng).slice(0, 3).map(c => c.id);
      }
      return { dealt, taken };
    }
    P.nextTurn(s);
    s.message = `${dealt} delivered · ${taken} spirit lost. Fresh rooftops, fresh possibilities.`;
    return { dealt, taken };
  };
  P.nextTurn = function(s) {
    s.discard.push(...s.lanes.flat());
    s.lanes = [[], [], []];
    s.turn++;
    s.energy = Math.max(1, s.maxEnergy - s.drain);
    P.drawCards(s, Math.max(0, 5 - s.hand.length));
    s.intents = P.inspectorIntent(s);
  };
  P.takeReward = function(s, id) {
    if (s.screen !== 'reward' || !s.reward.includes(id)) return;
    const suit = P.card(id).suit;
    const weakest = s.deck.filter(n => P.card(n).suit === suit).sort((a, b) => P.card(a).value - P.card(b).value)[0];
    s.deck[s.deck.indexOf(weakest)] = id;
    s.life = Math.min(s.maxLife, s.life + 8);
    s.stop++; s.turn = 1; s.drain = 0;
    s.maxEnergy = 4 + Math.floor((s.stop - 1) / 4);
    s.energy = s.maxEnergy;
    s.rivalMax = 22 + s.stop * 5; s.rival = s.rivalMax;
    s.hand = []; s.discard = []; s.lanes = [[], [], []];
    s.draw = P.shuffle(s.deck, s.rng);
    P.drawCards(s, 5);
    s.intents = P.inspectorIntent(s);
    s.screen = 'table';
    s.message = `Stop ${s.stop}: ${P.stops[s.stop - 1]}. Restored 8 spirit. Your new card is in the deck!`;
  };
  P.tableFixture = function() {
    const s = P.newGame();
    s.stop = 5; s.turn = 3; s.life = 34; s.rivalMax = 47; s.rival = 28;
    s.maxEnergy = 5; s.energy = 3; s.score = 2480; s.deliveries = 19;
    s.lanes = [[0, 1], [12], [24]];
    s.hand = [2, 13, 28, 36, 41];
    s.intents = [{type: 'strike', value: 8}, {type: 'seal', value: 7}, {type: 'drain', value: 6}];
    const used = [...s.hand, ...s.lanes.flat()];
    s.draw = s.deck.filter(id => !used.includes(id)); s.discard = [];
    s.message = 'Lantern chain ×2! Add a Moon to trigger the full four-suit parade.';
    return s;
  };
})(Parade);
