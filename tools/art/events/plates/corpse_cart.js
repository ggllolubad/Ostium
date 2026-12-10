'use strict';
// The Corpse Cart (Drowned Kingdom): a dead-cart tipped on its side in the wet, its load of shrouded drowned spilled
// across the stones; one of the shrouds is not lying still, a hand pushing out through the wrapping.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), FG = require('../figure');
module.exports = () => {
  const C = plate('corpse_cart', { room: 'stair', crop: { cx: 0.5, zoom: 1.3, cy: 0.62, dim: 0.5 }, light: '#c8d4d0' });
  C.floor(640, '#1e2422');
  for (let i = 0; i < 10; i++) C.raw(`<path d="M${-100 + i * 150},1090L${300 + i * 80},650" stroke="#0e1210" stroke-width="3" opacity="0.6"/>`);
  // the cart on its side: its bed seen from beneath, a wheel up in the air, the other crushed under
  T.boxAt(C, [[520, 380], [960, 420], [960, 700], [520, 660]], [80, -40], { col: '#3a2a1c', top: '#4a3626', side: '#2a1c12' });
  // tipped toward us on its side, the bed open to us: its floor planks, the side boards round them, empty now
  C.raw(`<path d="M548,410L932,444L932,672L548,640Z" fill="#14100c" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 5; i++) { const y0 = 420 + i * 46; C.raw(`<path d="M556,${y0 + i * 1}L924,${y0 + 32 + i * 1}L924,${y0 + 70}L556,${y0 + 38}Z" fill="${i % 2 ? '#4a3626' : '#56402c'}" stroke="${INK}" stroke-width="3"/>`); }
  C.raw(`<path d="M560,640Q700,610 920,668" stroke="#2a1e14" stroke-width="20" fill="none" opacity="0.7"/>`);
  // the axle up through the top board to the wheel standing up in the air
  C.raw(`<path d="M790,300L790,410" stroke="${INK}" stroke-width="22"/><path d="M790,300L790,410" stroke="#3a3632" stroke-width="12"/>`);
  // the shafts sticking out to the left
  C.raw(`<path d="M540,600L300,520M540,520L280,440" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M540,600L300,520M540,520L280,440" stroke="#4a3626" stroke-width="11" stroke-linecap="round"/>`);
  C.raw(`<circle cx="790" cy="300" r="120" fill="none" stroke="${INK}" stroke-width="22"/><circle cx="790" cy="300" r="120" fill="none" stroke="#4a3626" stroke-width="13"/><circle cx="790" cy="300" r="24" fill="#3a2a1c" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; C.raw(`<path d="M${f(790 + Math.cos(a) * 24)},${f(300 + Math.sin(a) * 24)}L${f(790 + Math.cos(a) * 112)},${f(300 + Math.sin(a) * 112)}" stroke="${INK}" stroke-width="12"/><path d="M${f(790 + Math.cos(a) * 24)},${f(300 + Math.sin(a) * 24)}L${f(790 + Math.cos(a) * 112)},${f(300 + Math.sin(a) * 112)}" stroke="#4a3626" stroke-width="6"/>`); }
  
  // the shrouded dead spilled out across the stones
  // a body wrapped in its shroud: the head end round and small, the shoulders broad, tapering to the feet, bound with
  // cord at the neck, the waist and the ankles
  const shroud = (a, b, w, col) => { const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]], P = (t, k) => [a[0] + d[0] * t + n[0] * k * w, a[1] + d[1] * t + n[1] * k * w];
    // the shape of a body under the cloth: a round head, the neck drawn in by the cord, the shoulders, the hips, the
    // legs narrowing to the bound ankles, the two feet standing up at the end
    const prof = [[-0.08, 0], [-0.06, -0.38], [0.02, -0.5], [0.1, -0.42], [0.14, -0.32], [0.2, -0.95], [0.36, -0.86], [0.5, -0.7], [0.6, -0.8], [0.8, -0.56], [0.93, -0.36], [1.0, -0.42], [1.07, -0.3], [1.06, -0.04], [1.03, 0.02], [1.07, 0.3], [1.0, 0.42], [0.93, 0.36], [0.8, 0.56], [0.6, 0.8], [0.5, 0.7], [0.36, 0.86], [0.2, 0.95], [0.14, 0.32], [0.1, 0.42], [0.02, 0.5], [-0.06, 0.38]];
    const out = prof.map(([t, k]) => P(t, k));
    C.cel(smooth(out, true, 0.6), col, { w: 6, shadow: FG.crescent(out, w * 0.5), hatch: 0.2, rim: [-3, -3] });
    for (const t of [0.13, 0.5, 0.93]) { const q0 = P(t, -0.9), q1 = P(t + 0.01, 0.9); C.raw(`<path d="M${f(q0[0])},${f(q0[1])}L${f(q1[0])},${f(q1[1])}" stroke="${INK}" stroke-width="9"/><path d="M${f(q0[0])},${f(q0[1])}L${f(q1[0])},${f(q1[1])}" stroke="#6a5a42" stroke-width="4"/>`); }
    for (const [t0, t1, k0, k1] of [[0.22, 0.45, -0.6, -0.2], [0.62, 0.9, 0.3, 0.1], [0.25, 0.48, 0.5, 0.3]]) { const q0 = P(t0, k0), q1 = P(t1, k1); C.line(`M${f(q0[0])},${f(q0[1])}Q${f((q0[0] + q1[0]) / 2 + 8)},${f((q0[1] + q1[1]) / 2 + 8)} ${f(q1[0])},${f(q1[1])}`, { w: 2.5, op: 0.55 }); }
  };
  shroud([140, 860], [520, 790], 62, '#b8ae98'); shroud([1060, 930], [640, 990], 64, '#a8a08a'); shroud([220, 1010], [520, 980], 54, '#c4baa4');
  // the one still moving: its wrapping pushed up from within, a grey hand out through a split, fingers spread on the stone
  shroud([520, 760], [920, 780], 66, '#c8c0aa');
  C.raw(`<path d="M780,720q20,-30 40,-10q10,-30 30,-6" stroke="${INK}" stroke-width="5" fill="none"/>`);
  { const a = FG.limb([800, 744], [850, 680], 26, 22), b = FG.limb([850, 680], [900, 600], 22, 18); for (const p of [a, b]) C.cel(smooth(p, true, 0.7), '#c8c0aa', { w: 5, shadow: FG.crescent(p, 10), rim: [-3, -3] }); FG.hand(C, [900, 600], [0.5, -1], 90, { mode: 'claw', skin: '#7a8a84', face: 1 }); }
  C.raw(`<path d="M600,700q40,-20 80,0M620,720q30,-14 60,0" stroke="#d8e0dc" stroke-width="2" fill="none" opacity="0.5"/>`);
  C.safe('hand', 880, 640);
  return C.svg();
};
