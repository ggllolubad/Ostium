'use strict';
// Slag Plate (redrawn 2026-12-23 with a place of its own). A clearing in a wood by night, a clay bloomery stack at the right with fire at its throat. The bulwark has laid his door flat across two stumps, holds a scrap of white-hot plate on it with the tongs and hammers it down with his mace -> the slag squeezes out round it, crusts black on the boards and runs over the near edge in hot drips: a thicker door, and scorched.
// Anchor: the plate on the boards. Layers: wood, stack -> stumps -> door -> slag, plate -> tongs, him -> mace head -> sparks.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), B5 = require('../parts_bw5'), B6 = require('../parts_bw6'), Z = require('../parts_bw7'), P3 = require('../parts_pv3'), G = require('../parts_dub'), FX = require('../parts_fxd'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_slag_plate', { land: [690, 330] }), S = G.bloomery(C, { x: 996, y: 470 }), lit = '#ffb060';
  for (const x of [610, 872]) { G.el(C, x, 598, 96, 16, '#000', 0.6, G.SOFT); G.body(C, `M${x - 62},410L${x - 74},592Q${x},612 ${x + 74},592L${x + 62},410Z`, { col: '#5a3e2a', dark: '#120a06', lite: lit, w: 6, r: 22, sh: [-6, 6], inside: () => { const r = G.rng(x); for (let i = 0; i < 24; i++) { const a = x - 66 + r() * 132, y = 410 + r() * 130; G.line(C, [[a, y], [a + 3, y + 30], [a - 2, y + 62]], 2 + r() * 2.4, '#170d07', 0.55); } } }); }
  const q = [[560, 326], [918, 326], [962, 436], [522, 436]], P = Z.door(C, [q[3], q[0], q[1], q[2]].map((_, i) => [[522, 436], [560, 326], [918, 326], [962, 436]][i]), [0, 34], { L: S.L, lite: '#ffc078', seed: 9 }), Q = (x, y) => P(1 - y, x);   // Q: along the door, away 0 to near 1
  const hit = [0.42, 0.5], pl = [[0.2, 0.22], [0.42, 0.17], [0.6, 0.22], [0.66, 0.42], [0.62, 0.58], [0.66, 0.76], [0.44, 0.82], [0.31, 0.75], [0.17, 0.79], [0.21, 0.5]];
  const runs = [[0.2, 62, 8], [0.34, 118, 10], [0.52, 46, 7], [0.63, 88, 9]], ch = FX.charBoards(C, Q, pl, [0, 34], runs, { seed: 6 });   // the boards are burnt black round it, embers eating outward, smoke
  const F = G.slagPlate(C, Q, pl, hit, runs); ch.smoke([[0.1, 0.12, 170, -14], [0.36, 0.02, 210, 22], [0.62, 0.05, 160, 30], [0.76, 0.5, 190, 26], [0.04, 0.8, 120, -10]]);
  const R = W.him(C, { torso: 16, head: 8 }, { at: [292, 326], scale: 0.86, feet: { n: [404, 548], f: [186, 552] }, lit: { dx: -5, dy: 3, rim: lit } }, { n: { to: [520, 237], len: 1.36, bend: 1, grip: 38, mace: true }, f: { to: [486, 352], len: 1.45, bend: 1, grip: 6 } });
  R.shadow(602); P3.tongs(C, [626, 372], [442, 350]);
  G.crisp(C, () => R.draw()); B6.maceOver(C, R, 0.86);
  for (const [x, y, dx, dy, z] of [[764, 318, 1, -0.45, 3.4], [806, 306, 1, -0.3, 2.6], [748, 292, 0.8, -0.8, 2.4], [648, 316, -1, -0.5, 2.8], [622, 292, -0.8, -0.7, 2.2], [790, 338, 1, -0.05, 2.6]]) PV.fleck(C, [x, y], z, [dx, dy], 7, 1);
  console.error('mace', R.maceHead_n.map(Math.round), 'hit', F.hit.map(Math.round));
  return C.svg();
};
