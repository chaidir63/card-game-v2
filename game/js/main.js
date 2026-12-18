/* Bootstrap also exposes deterministic postcard states for offline capture. */
(function(P) {
  const params = new URLSearchParams(location.search);
  const supplied = Number(params.get('seed'));
  P.seed = params.has('seed') && Number.isFinite(supplied) ? supplied >>> 0 : 241218;
  const shot = params.get('shot');
  P.state = shot === 'table' ? P.tableFixture() : P.newGame(P.seed);
  if (shot !== 'table') P.state.screen = 'title';
  if (shot === 'win' || shot === 'loss') {
    P.state.screen = shot;
    Object.assign(P.state, shot === 'win'
      ? { stop: 12, score: 12840, deliveries: 86, totalTurns: 34, life: 23 }
      : { stop: 7, score: 5640, deliveries: 41, totalTurns: 23, life: 0 });
  }
  addEventListener('resize', P.fit);
  P.render();
  // Explicit readiness marker for local screenshot and playtest tooling.
  document.documentElement.dataset.ready = 'true';
})(Parade);
