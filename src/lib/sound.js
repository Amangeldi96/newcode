import { store } from './store.js';
let actx = null;
export const audio = { on: store.get('sound', true) };
export function setSound(on) { audio.on = on; store.set('sound', on); }
function tone(f, d, type = 'sine', vol = .07, slide = 0, delay = 0) {
  if (!audio.on) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + .02);
  } catch { /* audio unavailable */ }
}
export const sfx = {
  place: () => tone(520, .07, 'triangle', .08, 120), back: () => tone(420, .07, 'triangle', .07, -120),
  step: () => tone(880, .03, 'sine', .025), tick: () => tone(1200, .05, 'sine', .05),
  err: () => { tone(220, .18, 'sawtooth', .06, -60); tone(160, .25, 'sawtooth', .05, -40, .12); },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .2, 'triangle', .08, 0, i * .09)),
  coin: () => { tone(988, .08, 'square', .05); tone(1319, .15, 'square', .05, 0, .07); },
  walk: () => tone(300, .05, 'triangle', .04, 60), jump: () => tone(330, .2, 'square', .05, 400),
  fall: () => tone(500, .5, 'sawtooth', .05, -420), key: () => { tone(1047, .1, 'triangle', .08); tone(1568, .2, 'triangle', .08, 0, .08); },
};
export function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let c = document.getElementById('confetti');
  if (!c) { c = document.createElement('canvas'); c.id = 'confetti'; c.className = 'confetti'; document.body.appendChild(c); }
  const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#ffc93c', '#22c993', '#3db8ff', '#6c4dff', '#ff5468', '#ff6fb5'];
  const ps = Array.from({ length: 140 }, (_, i) => ({ x: i % 2 ? 0 : c.width, y: c.height * .7, vx: (i % 2 ? 1 : -1) * (4 + Math.random() * 10), vy: -10 - Math.random() * 12, r: Math.random() * 6, s: 5 + Math.random() * 7, col: cols[i % cols.length] }));
  let t = 0;
  (function f() { x.clearRect(0, 0, c.width, c.height); t++; ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .32; p.vx *= .985; p.r += .12; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.col; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (t < 160) requestAnimationFrame(f); else x.clearRect(0, 0, c.width, c.height); })();
}
