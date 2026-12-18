/* Public, deterministic intentions. No hidden damage or last-minute changes. */
(function(P) {
  P.intentInfo = {
    strike: { name: 'Strike', icon: '✦', counter: 'Match power to block', failure: 'Lose the power difference' },
    seal: { name: 'Seal', icon: '▧', counter: 'Kite bypasses the seal', failure: 'Take 3 spirit damage' },
    drain: { name: 'Drain', icon: 'ϟ', counter: 'Lantern cancels the drain', failure: 'Lose 2 spirit + 1 next energy' }
  };
  P.inspectorIntent = function(state) {
    const kinds = ['strike', 'seal', 'drain'];
    return Array.from({ length: 3 }, (_, lane) => {
      const type = kinds[(state.turn + state.stop + lane) % 3];
      const base = 4 + Math.floor(state.stop / 3) + Math.floor((state.turn - 1) / 3);
      return { type, value: base + Math.floor(state.rng() * 3) };
    });
  };
  P.laneStats = function(state, laneIndex) {
    const lane = state.lanes[laneIndex];
    let chain = 1, bestChain = 1, base = 0, previous;
    for (const id of lane) {
      const card = P.card(id);
      chain = card.suit === previous ? Math.min(3, chain + 1) : 1;
      bestChain = Math.max(bestChain, chain);
      base += card.value * chain;
      previous = card.suit;
    }
    const suits = new Set(state.lanes.flat().map(id => P.card(id).suit));
    const bonus = suits.size >= 4 ? 5 : suits.size >= 3 ? 3 : 0;
    const power = base + (lane.length ? bonus : 0);
    const intent = state.intents[laneIndex];
    const bypass = lane.some(id => P.card(id).suit === (intent.type === 'seal' ? 'kite' : intent.type === 'drain' ? 'lantern' : 'none'));
    const blocked = power >= intent.value || bypass;
    const damage = blocked && lane.length ? 4 + Math.max(0, power - intent.value) : 0;
    const incoming = blocked ? 0 : intent.type === 'strike' ? intent.value - power : intent.type === 'seal' ? 3 : 2;
    return { power, base, bonus, chain: bestChain, blocked, bypass, damage, incoming };
  };
  P.bestMove = function(state) {
    let best = null;
    state.hand.forEach((id, index) => {
      if (P.card(id).cost > state.energy) return;
      state.lanes.forEach((lane, laneIndex) => {
        if (lane.length >= 4) return;
        const before = state.lanes.map((_, i) => P.laneStats(state, i));
        lane.push(id);
        const after = state.lanes.map((_, i) => P.laneStats(state, i));
        lane.pop();
        const score = after.reduce((n, s, i) => n + (s.damage - before[i].damage) + (before[i].incoming - s.incoming) * 2, 0) + (P.card(id).heal || 0);
        if (!best || score > best.score) best = { index, lane: laneIndex, score };
      });
    });
    return best;
  };
})(Parade);
