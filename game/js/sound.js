/* Synthesized paper-bright tones. Audio begins only after a user gesture. */
(function(P) {
  let context;
  try { P.muted = localStorage.getItem('sunrise-muted') === 'true'; } catch { P.muted = false; }
  P.sound = function(kind) {
    if (P.muted) return;
    try {
      context = context || new (window.AudioContext || window.webkitAudioContext)();
      if (context.state === 'suspended') context.resume();
      const notes = {select:[392],play:[523,659],turn:[330,440,554],win:[523,659,784,1046],loss:[392,330,262],error:[180,150],hint:[659,880]};
      (notes[kind] || notes.select).forEach((frequency, i) => {
        const oscillator = context.createOscillator(), gain = context.createGain();
        oscillator.type = kind === 'error' ? 'triangle' : 'sine';
        oscillator.frequency.value = frequency;
        const start = context.currentTime + i * .075;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(.055, start + .012);
        gain.gain.exponentialRampToValueAtTime(.001, start + .18);
        oscillator.connect(gain); gain.connect(context.destination);
        oscillator.start(start); oscillator.stop(start + .2);
      });
    } catch { /* Sound is optional when the browser has no audio device. */ }
  };
  P.toggleSound = function() {
    P.muted = !P.muted;
    try { localStorage.setItem('sunrise-muted', String(P.muted)); } catch {}
    if (!P.muted) P.sound('select');
    P.render();
  };
})(Parade);
