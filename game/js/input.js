/* One input path for mouse, touch, and keyboard. */
(function(P) {
  P.select = function(index) {
    const s = P.state;
    if (s.locked || s.help || s.screen !== 'table') return;
    if (index >= s.hand.length) return P.error('That pocket is empty. Choose a card in your hand.');
    if (P.card(s.hand[index]).cost > s.energy) return P.error('Not enough energy for that delivery. Try a cheaper card or end your turn.');
    s.selected = s.selected === index ? null : index;
    s.message = s.selected === null ? 'Delivery cancelled. Choose any card.' : `${P.card(s.hand[index]).name} selected. Click a rooftop, or press Q, W, E.`;
    P.sound('select'); P.render();
  };
  P.playSelected = function(lane) {
    const s = P.state;
    if (s.locked) return;
    const index = s.selected;
    const error = P.playCard(s, index, lane);
    if (error) return P.error(error);
    s.locked = true; P.animatePlay(index, lane); P.sound('play');
    setTimeout(() => {
      s.locked = false; P.render();
      const target = document.querySelector(`[data-lane="${lane}"]`);
      if (target) target.classList.add('lane-arrival');
    }, 340);
  };
  P.action = function(action) {
    const s = P.state;
    if (action === 'mute') return P.toggleSound();
    if (s.locked) return;
    if (action === 'help') {
      s.help = !s.help; P.sound('select'); P.render();
      const focus = document.querySelector(s.help ? '.help-sheet .close' : '[data-action="help"]');
      if (focus) focus.focus({preventScroll:true});
      return;
    }
    if (s.help) return;
    if (action === 'play') {
      P.state = P.newGame(P.seed); P.sound('play'); P.render(); P.animateDeal(); return;
    }
    if (action === 'title') { s.screen = 'title'; P.render(); return; }
    if (s.screen !== 'table') return;
    if (action === 'hint') {
      const move = P.bestMove(s);
      if (!move) { s.message = 'Your energy is spent. Send the parade to recharge and draw to 5!'; P.render(); return; }
      s.selected = move.index; s.focus = move.lane;
      s.message = `Try ${P.card(s.hand[move.index]).name} → ${['East rooftop (Q)', 'Bell tower (W)', 'West rooftop (E)'][move.lane]}. Look for chains and suit counters!`;
      P.sound('hint'); P.render();
      document.querySelector(`[data-card="${move.index}"]`).classList.add('hinted');
      document.querySelector(`[data-lane="${move.lane}"]`).classList.add('hinted-lane');
      return;
    }
    if (action === 'end') {
      s.locked = true;
      const end = document.querySelector('.end-turn');
      if (end) { end.textContent = 'On our way…'; end.disabled = true; }
      P.sound('turn');
      setTimeout(() => {
        s.locked = false;
        const result = P.resolveTurn(s);
        P.render();
        if (result) { P.pop(result.dealt, 'rival', true); P.pop(result.taken, 'courier'); }
        if (s.screen === 'win' || s.screen === 'loss') P.sound(s.screen);
        else if (s.screen === 'table') P.animateDeal();
      }, 320);
    }
  };
  document.addEventListener('click', event => {
    const action = event.target.closest('[data-action]');
    if (action) return P.action(action.dataset.action);
    if (P.state.help) return;
    const card = event.target.closest('[data-card]');
    if (card) return P.select(Number(card.dataset.card));
    const lane = event.target.closest('[data-lane]');
    if (lane) return P.playSelected(Number(lane.dataset.lane));
    const reward = event.target.closest('[data-reward]');
    if (reward) { P.takeReward(P.state, Number(reward.dataset.reward)); P.sound('play'); P.render(); P.animateDeal(); }
  });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const key = event.key.toLowerCase();
    if (!['1','2','3','4','5','q','w','e','enter','h','escape','m'].includes(key)) return;
    if (key === 'enter' && event.target.closest('button,a')) return;
    event.preventDefault();
    if (key === 'h') return P.action('help');
    if (key === 'm') return P.action('mute');
    if (key === 'escape') {
      if (P.state.help) P.action('help');
      else { P.state.selected = null; P.render(); }
      return;
    }
    if (P.state.help || P.state.locked) return;
    if (/^[1-5]$/.test(key)) return P.select(Number(key) - 1);
    if ('qwe'.includes(key)) return P.playSelected('qwe'.indexOf(key));
    if (key === 'enter') P.action(P.state.screen === 'title' ? 'play' : 'end');
  });
})(Parade);
