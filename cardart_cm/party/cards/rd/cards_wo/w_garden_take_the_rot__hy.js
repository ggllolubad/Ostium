'use strict';
// Uproot (WE, 2026-12-23). The yard at the foot of the garden, the door of the root cellar, the steps up. The rot had rooted in the Billman's back -> the Alchemist has torn the whole root net off him, the last threads still hang on his coat -> and flings it on over a foe's raised axe arm -> it closes round forearm, haft and axe and goes on growing, green at its tips.
// Anchor: the roots round arm and axe. Layers: yard -> Billman -> roots from his back -> foe, axe -> Alchemist -> roots from his fists to the arm -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), Z = require('../parts_al6'), A5 = require('../parts_al5'), S1 = require('../parts_sh1'), G = require('../parts_wo1'), H = require('../parts_wo2'), J = require('../parts_wo5'), FX = require('../parts_fxd'), { hy } = K;
module.exports = () => { const C = hy.card('w_garden_take_the_rot', { land: [800, 230], course: 'toxin' }), lit = '#e8eca8';
  const c = J.cellarYard(C, { v: [560, 236], door: null, clear: [[230, 780]], st: [1.5, 4.5], eyes: [[-3.4, 2.5, 5.4, 0.16, 0.4], [0.7, 2.55, 5.4, 0.16, 0.2]] });
  // the Billman, upright on his bill, his back to us and to the pull
  const b = BM.bill(C, [118, 602], [132, 66], { side: -1, k: 0.86, hk: 1.3 }), P = BM.man(C, { at: [214, 366], scale: 0.86, mirror: true, pose: { torso: 0, head: -4 }, feet: { n: [262, 568], f: [150, 568] }, bill: b, n: 0.82, f: 0.97, lit, dx: 5 }); G.shade(C, 210, 596, 150, 12, 0.6); P.putWith(b);
  // the foe: axe arm flung back with its axe, free hand thrown out below
  H.armed(C, { rim: lit }, [976, 272], [1048, 268], [1074, 184], 0.84, -80, { kind: 'axe', L: 92, back: 58, W: 72, side: -1 });
  const M = A5.foeTall(C, [930, 602], 490, { k: 0.8, face: -1, bend: [0, 6, 18, 30, 40], head: 10, L: [640, 240], lit, glow: 0.18, eyes: 'wide', seed: 6, armN: [[850, 226], [812, 154], { hand: 'open', flip: true }] });
  // the root net: from his back to the Alchemist's near fist, over his front, through his far fist, on to the arm
  const gn = [402, 306], gf = [668, 264], mid = [530, 312], r = PV.rng11(5), D = G.D2;
  const span = (a, z, n, sag, sp, w0, w1, sd, o = {}) => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) - 0.5 : 0, l = Math.hypot(z[0] - a[0], z[1] - a[1]), nx = -(z[1] - a[1]) / l, ny = (z[0] - a[0]) / l, q = (u, k) => [a[0] + (z[0] - a[0]) * u + nx * (t * sp * k + (r() - 0.5) * sp * 0.5 * k), a[1] + (z[1] - a[1]) * u + ny * (t * sp * k + (r() - 0.5) * sp * 0.5 * k) + sag * 4 * u * (1 - u)]; J.root5(C, [a, q(0.28, 0.9), q(0.55, 1), q(0.8, 0.7), z], w0 * (0.7 + r() * 0.6), w1 * (0.7 + r() * 0.6), { seed: sd + i, n: 5, l: 24, ink: 2.8, col: ['#6c4c30', '#7c5a38', '#5c4228'][i % 3], ...o }); } };
  const bk = [[282, 212], [296, 238], [302, 264], [304, 290], [302, 316], [296, 342], [286, 366]];
  const net = FX.record(C, () => {
  bk.forEach((p, i) => { const q = [gn[0] + (r() - 0.5) * 8, gn[1] + (r() - 0.5) * 14], m = G.lerp(p, q, 0.5); J.root5(C, [p, [m[0] - 14, m[1] + 22 + r() * 16 - 8], [m[0] + 22, m[1] + 12 + (r() - 0.5) * 22], q], 9 + r() * 5, 8, { seed: i + 3, n: 6, l: 24, ink: 2.8, col: ['#6c4c30', '#7c5a38', '#5c4228'][i % 3] }); for (let k = 0; k < 4; k++) { const a = (140 + k * 36 + r() * 20) * D, l = 18 + r() * 22; J.root5(C, [p, [p[0] + Math.cos(a) * l * 0.5, p[1] + Math.sin(a) * l * 0.5 + 3], [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]], 5, 1.6, { seed: i * 5 + k, n: 1, l: 9, ink: 2.2 }); } });
  J.root5(C, [bk[0], [330, 260], [320, 320], [360, 350], gn], 6, 5, { seed: 51, n: 5, l: 18, ink: 2.4 }); J.root5(C, [bk[6], [330, 330], [350, 280], gn], 6, 5, { seed: 53, n: 5, l: 18, ink: 2.4 });
  span([346, 312], gn, 4, 10, 30, 10, 11, 101);
  });
  const R = Z.al(C, { torso: 10, head: 0, thigh_n: 24, shin_n: 10, thigh_f: -26, shin_f: 16 }, { foot: [470, 598], scale: 0.86, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: gn, hand: 'fist', grip: 200, held: () => { span(gn, mid, 5, 18, 34, 11, 11, 61); } }, f: { to: gf, hand: 'fist', grip: -10, front: true, fore: [1.12, 1.42], held: () => { span(mid, gf, 5, 14, 34, 11, 11, 71); /* the arm lies before the roots, whole from the shoulder into the cuff */ require('../parts_hxz').linenSleeve(C, R.f.S, R.f.E, R.f.W, 0.86, { to: 0.62 }); } } });
  FX.alGlow(C, 0.16, () => R.put()); require('../parts_hxz').linenSleeve(C, [468, 230], [370, 220], [402, 306], 0.86, { to: 0.4, cap: true }); G.clip(C, 'M-10,-10H389L384,322H430V420H-10Z', net);
  // earth still in it, and leaves coming all along
  { const A7 = require('../parts_al7'); for (const [x, y, z, sd] of [[318, 330, 13, 1], [340, 262, 10, 2], [470, 322, 12, 3], [574, 292, 11, 4], [738, 262, 12, 5]]) J.clod5(C, [x, y], z, { seed: sd }); for (const [x, y, a, l] of [[352, 246, -70, 22], [448, 300, -110, 20], [500, 336, 70, 22], [596, 268, -120, 22]]) for (const d of [-26, 26]) A7.leaf(C, [x, y], a + d, l, l * 0.3, { col: '#6c9434', lite: '#d0ec70', ink: 2.2 }); for (const [x, y, z] of [[330, 420, 6], [356, 470, 4], [500, 420, 5], [712, 372, 7], [690, 430, 4], [748, 400, 4]]) J.clod5(C, [x, y], z, { seed: x }); }
  // both gloves shut on the bundle
  const aw = (E, W) => Math.atan2(E[1] - W[1], E[0] - W[0]) / D;
  // the torn ends fly out of his fist, wide apart, each on its own: they strike into its breast and sprout there
  const ends = [[[20.4, 0.3], -20], [[17.6, -0.05], -8], [[15, 0.35], 10], [[11.6, 0.05], 28]].map(([m, sg]) => [M.at(...m), sg]);
  ends.forEach(([p, sg], i) => FX.strike(C, p, [-40, 10, 30, 70][i], 0.82, { seed: 4 + i, n: i % 2 ? 3 : 2 }));
  ends.forEach(([p, sg], i) => { const m = G.lerp(gf, p, 0.5); J.root5(C, [gf, [G.lerp(gf, p, 0.25)[0], G.lerp(gf, p, 0.25)[1] + sg * 0.9], [m[0], m[1] + sg * 1.1], [G.lerp(gf, p, 0.8)[0], G.lerp(gf, p, 0.8)[1] + sg * 0.4], p], 13, 6, { seed: 81 + i, n: 7, l: 24, ink: 2.8, col: ['#6c4c30', '#7c5a38', '#5c4228', '#74522f'][i] }); });
  for (const [q, sd] of [[[gf, [712, 316], [744, 352], [778, 362]], 92]]) J.root5(C, q, 11, 2, { seed: sd, n: 6, l: 24, ink: 2.8, tip: true });
  FX.gloveFist(C, gn, 6, aw(R.n.E, R.n.W), 0.92, { th: 1 }); FX.gloveFist(C, gf, -8, aw(R.f.E, R.f.W), 0.94, { th: 1 });
  return C.svg(); void PV; void c; };
