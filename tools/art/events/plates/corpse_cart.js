'use strict';
// The Corpse Cart (Drowned Kingdom): a dead-cart tipped on its side in the wet, its load of shrouded drowned spilled
// across the stones; one of the shrouds is not lying still, a hand pushing out through the wrapping.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('corpse_cart', { room: 'stair', crop: { cx: 0.5, zoom: 1.3, cy: 0.62, dim: 0.5 }, light: '#c8d4d0' });
  C.floor(640, '#1e2422');
  for (let i = 0; i < 10; i++) C.raw(`<path d="M${-100 + i * 150},1090L${300 + i * 80},650" stroke="#0e1210" stroke-width="3" opacity="0.6"/>`);
  // the cart on its side: its bed seen from beneath, a wheel up in the air, the other crushed under
  T.boxAt(C, [[520, 380], [960, 420], [960, 700], [520, 660]], [80, -40], { col: '#3a2a1c', top: '#4a3626', side: '#2a1c12' });
  for (let i = 1; i < 5; i++) C.raw(`<path d="M${520 + i * 88},${380 + i * 8}L${520 + i * 88},${660 + i * 8}" stroke="#1a120a" stroke-width="3"/>`);
  C.raw(`<circle cx="790" cy="300" r="120" fill="none" stroke="${INK}" stroke-width="22"/><circle cx="790" cy="300" r="120" fill="none" stroke="#4a3626" stroke-width="13"/><circle cx="790" cy="300" r="24" fill="#3a2a1c" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; C.raw(`<path d="M${f(790 + Math.cos(a) * 24)},${f(300 + Math.sin(a) * 24)}L${f(790 + Math.cos(a) * 112)},${f(300 + Math.sin(a) * 112)}" stroke="${INK}" stroke-width="12"/><path d="M${f(790 + Math.cos(a) * 24)},${f(300 + Math.sin(a) * 24)}L${f(790 + Math.cos(a) * 112)},${f(300 + Math.sin(a) * 112)}" stroke="#4a3626" stroke-width="6"/>`); }
  C.raw(`<path d="M520,560L240,500" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M520,560L240,500" stroke="#4a3626" stroke-width="11" stroke-linecap="round"/>`);
  // the shrouded dead spilled out across the stones
  // a body wrapped in its shroud: the head end round and small, the shoulders broad, tapering to the feet, bound with
  // cord at the neck, the waist and the ankles
  const shroud = (a, b, w, col) => { const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]], P = (t, k) => [a[0] + d[0] * t + n[0] * k * w, a[1] + d[1] * t + n[1] * k * w];
    const out = [P(-0.06, 0), P(-0.03, -0.55), P(0.06, -0.62), P(0.13, -0.5), P(0.2, -0.95), P(0.5, -0.85), P(0.85, -0.55), P(1.03, -0.4), P(1.06, 0), P(1.03, 0.4), P(0.85, 0.55), P(0.5, 0.85), P(0.2, 0.95), P(0.13, 0.5), P(0.06, 0.62), P(-0.03, 0.55)];
    C.cel(smooth(out, true, 0.6), col, { w: 6, shadow: smooth([P(-0.1, 0.1), P(1.1, 0.1), P(1.1, 1.2), P(-0.1, 1.2)], true, 0.1), rim: [-3, -3] });
    for (const t of [0.14, 0.55, 0.92]) { const q0 = P(t, -0.95), q1 = P(t + 0.02, 0.95); C.raw(`<path d="M${f(q0[0])},${f(q0[1])}L${f(q1[0])},${f(q1[1])}" stroke="${INK}" stroke-width="9"/><path d="M${f(q0[0])},${f(q0[1])}L${f(q1[0])},${f(q1[1])}" stroke="#6a5a40" stroke-width="4"/>`); }
    for (const t of [0.3, 0.7]) { const q0 = P(t, -0.7), q1 = P(t + 0.1, 0.4); C.line(`M${f(q0[0])},${f(q0[1])}Q${f((q0[0] + q1[0]) / 2 + 10)},${f((q0[1] + q1[1]) / 2)} ${f(q1[0])},${f(q1[1])}`, { w: 2.5, col: '#5a5040', op: 0.6 }); } };
  shroud([140, 860], [520, 790], 62, '#b8ae98'); shroud([1060, 930], [640, 990], 64, '#a8a08a'); shroud([220, 1010], [520, 980], 54, '#c4baa4');
  // the one still moving: its wrapping pushed up from within, a grey hand out through a split, fingers spread on the stone
  shroud([520, 760], [920, 780], 66, '#c8c0aa');
  C.raw(`<path d="M780,720q20,-30 40,-10q10,-30 30,-6" stroke="${INK}" stroke-width="5" fill="none"/>`);
  T.arm(C, [800, 740], [880, 640], { el: [850, 700], w: 30, col: '#c8c0aa', skin: '#7a8a84' });
  C.raw(`<path d="M600,700q40,-20 80,0M620,720q30,-14 60,0" stroke="#d8e0dc" stroke-width="2" fill="none" opacity="0.5"/>`);
  C.safe('hand', 880, 640);
  return C.svg();
};
