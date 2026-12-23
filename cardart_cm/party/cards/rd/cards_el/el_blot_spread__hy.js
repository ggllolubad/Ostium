'use strict';
// Blot Spread (EG, 2026-12-23). A narrow wet street at dusk: he has flung his ink over the middle foe, a great wet blot of it -> the foe clutches at the two beside it -> the ink runs out along both its arms and soaks into their robes
// under its hands, a blot on each, and in every blot the same course is alive. One lifts its axe to hack itself loose, the other is dragged over. He stands up the street, the empty ink bottle in his fist.
// Anchor: the two hands on the neighbours. Layers: street -> him -> neighbours, their blots -> middle foe, its blot -> its arms, ink along them -> fists -> what lives in the ink.
const X = require('../parts_el13'), { K, A, PV, M, E, E4, E5, E9, hy, f, smooth, lerp, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_blot_spread', { land: [560, 420], course }), cl = M.CC[course][3], c = E4.wetStreet(C, {});
  PV.halo(C, [560, 380], 460, 0.4, '#a0948c');
  { const xz = [0.98, 3.25]; X.feet(C, c, ...xz); const R = him7(C, c, xz, { torso: 6, head: 4 }, { mirror: true, course, bag: false, lit: { rim: cl } }, (at, s) => ({ n: { to: [at[0] - 156 * s, at[1] - 104 * s], grip: 180, bend: 1, len: 1.05 }, f: { to: [at[0] - 60 * s, at[1] - 40 * s], bend: 1 } })); R.draw({ near: false });
    { const w = R.wr_n; C.g(`translate(${f(w[0])},${f(w[1])}) rotate(84)`, G2 => { G2.raw('<path d="M-14,-17Q8,-24 18,-7L34,-6V6L18,7Q8,24 -14,17Z" fill="#26233a" stroke="#07060a" stroke-width="3"/><path d="M34,-8h6v16h-6Z" fill="#5a5870" stroke="#07060a" stroke-width="2.4"/><path d="M-10,12Q8,16 16,5" stroke="#c4cce0" stroke-width="2.6" fill="none"/>'); }); X.P(C, A.ribD([[w[0] + 4, w[1] + 40], [w[0] + 5, w[1] + 54], [w[0] + 5, w[1] + 72]], [3, 1.4, 3], 10, 0.05, 2), '#3a2e78'); } R.top('n'); R.eye(); R.veins('n'); }
  const k = 1.12, ink = (F, p, R, o) => A.clipTo(C, F.outline, () => X.inkBlot13(C, course, X.blotD(p, R, o), { seed: o.seed, sheen: [[[[-0.6, -0.4], [-0.3, -0.62], [0.1, -0.66]], 0.05], [[[0.3, -0.2], [0.5, 0.1], [0.44, 0.4]], 0.04], [[[-0.5, 0.1], [-0.44, 0.4], [-0.3, 0.56]], 0.03]].map(([q, w]) => [q.map(v => [p[0] + v[0] * R, p[1] + v[1] * R]), w * R]) }));
  // the two beside it
  const F1 = foe10(C, null, [], { p: [226, 724], k, hd: 0.62, L: [560, 420], lit: cl, glow: 0.3, face: 1, head: -8, bend: [30, 16, 0, -16, -26], eyes: 'wide', seed: 4, back: { arm: [[-46, -236], [-118, -256], [-126, -352]], axe: [-66, 84, 62, 1, 56] } });
  const F2 = foe10(C, null, [], { p: [898, 724], k, hd: 0.62, L: [560, 420], lit: cl, glow: 0.3, face: -1, head: 14, bend: [34, 26, 8, -18, -34], dy: [0, 0, 4, 14, 22], eyes: 'wide', seed: 9, back: { arm: [[40, -230], [112, -190], [150, -132]], hand: 'open' } });
  const g1 = [300, 474], g2 = [806, 486];
  ink(F1, [g1[0] - 16, g1[1] + 14], 58, { seed: 5, runs: [[-0.5, 1.0, 0.08], [0, 1.8, 0.1], [0.4, 0.7, 0.07]] }); ink(F2, [g2[0] + 24, g2[1] + 12], 60, { seed: 8, runs: [[-0.36, 0.8, 0.1], [0.1, 1.5, 0.12], [0.5, 1.0, 0.09]] });
  // the middle one, drenched
  const F = foe10(C, null, [], { p: [556, 744], k: 1.16, hd: 0.62, L: [560, 200], lit: cl, glow: 0.34, face: -1, head: 8, bend: [0, 4, 6, 2, -4], eyes: 'wide', seed: 6 }), av = F.keep(40);
  ink(F, [562, 516], 84, { seed: 6, runs: [[-0.62, 0.5, 0.05], [-0.3, 1.3, 0.07], [0.02, 0.6, 0.05], [0.3, 0.9, 0.06], [0.6, 0.45, 0.05]] });
  const s1 = [498, 436], s2 = [618, 436], e1 = [404, 508], e2 = [706, 512], kk = 1.0, arm = (s, e, w) => PV.sleeve(C, s, e, w, kk, { col: F.col, rim: F.rim, op: 0.9, hand: null, drop: 10 }); arm(s1, e1, g1); arm(s2, e2, g2);
  // the ink along both sleeves
  for (const [s, e, g, sd] of [[s1, e1, g1, 3], [s2, e2, g2, 7]]) { const d = A.ribD([[s[0], s[1] + 30], lerp(s, e, 0.45), [e[0], e[1] - 6], lerp(e, g, 0.5), g], [10, 15, 17, 11, 13], 40, 0.22, sd), runs = [0.3, 0.74].map((t, i) => { const b = lerp(s, e, t + 0.1), l = 34 + i * 26; return [A.ribD([[b[0], b[1] + 6], [b[0] + 1, b[1] + l * 0.6], [b[0], b[1] + l]], [7, 2.6, 4], 12, 0.05, i), X.dot([b[0], b[1] + l + 1], 4.4)]; }).flat(); X.inkBlot13(C, course, [d, ...runs], { seed: sd, k: 0.8, sheen: [[[lerp(s, e, 0.3), lerp(s, e, 0.6), lerp(s, e, 0.9)].map(v => [v[0], v[1] - 7]), 2.6], [[lerp(e, g, 0.2), lerp(e, g, 0.5), lerp(e, g, 0.8)].map(v => [v[0], v[1] - 5]), 2]] }); }
  E9.fist9(C, g1, 64, 19, F.rim, { side: 1 }); E9.fist9(C, g2, 116, 19, F.rim, { side: -1 });
  // what is alive in it: the same in all three
  for (const [x, y, z, sd] of [[562, 520, 1.5, 3], [530, 556, 0.8, 5], [604, 548, 0.9, 8], [g1[0] - 26, g1[1] + 52, 0.9, 4], [g2[0] + 34, g2[1] + 52, 0.95, 9], [e1[0] - 2, e1[1] - 2, 0.6, 6], [e2[0] + 2, e2[1] - 2, 0.6, 7]]) { const w = 46 * z; if (course === 'water') E9.splash(C, [x, y], w * 0.95, 90, sd); else if (course === 'toxin') E9.splat9(C, [x, y - w * 0.1], w * 0.62, { seed: sd }); else M.lick(C, course, [x, y + w * 0.2], w, { seed: sd }); }
  for (const Q of [F, F1, F2]) Q.eyes();
  return C.svg();
};
module.exports.courses = true;
