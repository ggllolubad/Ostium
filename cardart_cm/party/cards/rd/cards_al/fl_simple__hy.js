'use strict';
// Garden Simple, fl_simple (B+ pass 2026-12-22). Right up at a cottage window in daylight, the garden outside. Bent over the wide sill, face and hands close to us, he bruises green herbs in a plain stone bowl, one hand
// round the bowl, the other bearing down on the pestle -> beside it the poultice lies ready on clean linen. Layers: window, sill -> him -> herbs -> bowl, pestle -> his hands -> poultice.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), M4 = require('../parts_al4'), AZ = require('../parts_alz'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_simple', { land: [470, 430] }), lit = '#fffbe4'; A3.cottageSill(C); const r = PV.rng11(5);
  for (const [x, kk, sd] of [[470, 0.92, 3], [560, 1.06, 5], [752, 1.0, 8], [850, 0.86, 11]]) A.herbHang(C, [x, 34], kk, { seed: sd, col: ['#5e6a40', '#6f7a3c', '#66705a', '#7a6a3c'][sd % 4], lite: '#c0cc84' });
  let pest; const o = { at: [180, 720], scale: 1.72, hide: ['flask'] }, B = [512, 566], F = [650, 322], R = M4.man(C, { torso: 14, head: 22 }, { ...o, fore: [1, 1.2], lit: { dx: 6, dy: 3, rim: lit } }, { f: { to: F, grip: 132, fore: [0.98, 1.0], held: X => { if (pest) pest(X); } }, n: { to: [424, 478], hand: 'clasp', span: 1.2 } }); R.put();
  const b = A3.stoneBowl(C, B, 108, 128), t = [b.mouth[0] + 14, b.mouth[1] + 16], u = [F[0] - t[0], F[1] - t[1]], l = Math.hypot(...u), P = q => [t[0] + u[0] * q / l, t[1] + u[1] * q / l];
  // the pestle, slanting: a stone club, its head down among the leaves
  { const S = { col: '#a8a498', dark: '#2a2a24', lite: '#fffdf0', w: 5, lx: 1 }; pest = X => A.tube(X, [P(8), P(l * 0.4), P(l + 44)], 50, 27, S); pest(C); for (let i = 0; i < 7; i++) { const x = t[0] - 26 + i * 10, y = t[1] + 6 + (i % 2) * 6; C.raw(`<path d="${smooth([[x - 14, y], [x - 2, y - 7], [x + 14, y - 2], [x, y + 6]], true, 0.9)}" fill="${['#7a9c3c', '#a4c058', '#4a6a24'][i % 3]}" stroke="#1c280e" stroke-width="2.4"/>`); } }
  AZ.clipTo(C, 'M470,-10H1130V640H642V440Q610,404 512,402H470Z', () => R.put({ arms: 'f' })); R.put({ arms: 'n' }); AZ.herbPaper(C, [890, 536], 1);
  // a few sprigs waiting on the sill
  for (const [a, e, sd] of [[[700, 470], [812, 446], 4], [[690, 484], [806, 470], 9], [[712, 494], [790, 492], 6]]) A2.wormLeaf(C, a, e, { seed: sd, w: 1.1 });
  return C.svg();
};
