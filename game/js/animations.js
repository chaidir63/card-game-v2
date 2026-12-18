/* Small, cancellable visual feedback. Rules resolve independently of motion. */
(function(P) {
  P.error = function(message) {
    P.sound('error');
    const old = document.querySelector('.error-toast');
    if (old) old.remove();
    const hand = document.querySelector('.player-hand');
    if (hand) {
      hand.classList.remove('shake'); void hand.offsetWidth; hand.classList.add('shake');
    }
    const toast = document.createElement('div');
    toast.className = 'error-toast'; toast.textContent = message;
    document.getElementById('game').append(toast);
    document.getElementById('announcer').textContent = message;
    setTimeout(() => toast.remove(), 2600);
  };
  P.pop = function(value, target, delivery = false) {
    if (!value) return;
    const e = document.createElement('div');
    e.className = `floating-number ${delivery ? 'delivery' : ''}`;
    e.textContent = delivery ? `−${value} ✦` : `−${value} ♡`;
    e.style.left = target === 'rival' ? '936px' : '160px';
    e.style.top = target === 'rival' ? '100px' : '560px';
    document.getElementById('game').append(e);
    setTimeout(() => e.remove(), 1000);
  };
  P.animatePlay = function(index, lane) {
    const source = document.querySelector(`[data-card="${index}"]`);
    const target = document.querySelector(`[data-lane="${lane}"]`);
    if (!source || !target) return;
    const scale = Math.min(innerWidth / 1280, innerHeight / 720);
    const root = document.getElementById('game').getBoundingClientRect();
    const a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
    const clone = source.cloneNode(true);
    clone.classList.remove('selected'); clone.classList.add('fly-card');
    clone.removeAttribute('data-card'); clone.setAttribute('aria-hidden', 'true');
    clone.style.left = `${(a.left - root.left) / scale}px`;
    clone.style.top = `${(a.top - root.top) / scale}px`;
    clone.style.transform = 'none';
    document.getElementById('game').append(clone);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      clone.style.transform = `translate(${(b.left + 60 * scale - a.left) / scale}px, ${(b.top + 78 * scale - a.top) / scale}px) scale(.63)`;
      clone.style.opacity = '.2';
    }));
    setTimeout(() => clone.remove(), 430);
  };
  P.animateDeal = () => document.querySelectorAll('.player-hand .card').forEach(e => { e.classList.add('just-dealt'); });
})(Parade);
