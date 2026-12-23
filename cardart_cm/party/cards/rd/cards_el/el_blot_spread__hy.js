'use strict';
// Blot Spread (EG, 2026-12-23; EK, 23 Dec: he stands right behind them and pours). A narrow wet street at dusk: he tips his ink horn out over the middle foe's shoulder, it runs down in a great wet blot -> the foe clutches at the two beside it -> the ink runs out along both its arms and soaks into their robes
// under its hands, a blot on each, and in every blot the same course is alive. One lifts its axe to hack itself loose, the other is dragged over. 
// Anchor: the two hands on the neighbours. Layers: street -> him -> neighbours, their blots -> middle foe, its arms -> one body of ink over breast, shoulders and sleeves -> fists -> his near arm, horn, what runs out of it -> what lives in the ink.
const X = require('../parts_el19'), { K, A, PV, M, E, E4, E5, E9, hy, f, smooth, lerp, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_blot_spread', { land: [560, 420], course }), cl = M.CC[course][3], c = E4.wetStreet(C, {});
  PV.halo(C, [560, 380], 460, 0.4, '#a0948c');
  const hm = [630, 316], HA = 106, probe = E.oxHorn(new (require('../kit').Card)('x', { back: false }), hm, HA, 25, 156, -1), hg = probe.grip;
  const R = him7(C, null, [], { torso: 4, head: 8 }, { p: [776, 640], k: 0.86, mirror: true, course, bag: false, lit: { rim: cl } }, { n: { to: hg, grip: HA + 180 - 30, bend: 1, len: 1.04 }, f: { to: [712, 372], bend: 1 } }); R.draw({ near: false });
  const k = 1.12, ink = (F, p, R, o) => A.clipTo(C, F.outline, () => X.inkBlot13(C, course, X.blotD(p, R, o), { seed: o.seed, sheen: [[[[-0.6, -0.4], [-0.3, -0.62], [0.1, -0.66]], 0.05], [[[0.3, -0.2], [0.5, 0.1], [0.44, 0.4]], 0.04], [[[-0.5, 0.1], [-0.44, 0.4], [-0.3, 0.56]], 0.03]].map(([q, w]) => [q.map(v => [p[0] + v[0] * R, p[1] + v[1] * R]), w * R]) }));
  // the two beside it
  const F1 = foe10(C, null, [], { p: [226, 724], k, hd: 0.62, L: [560, 420], lit: cl, glow: 0.3, face: 1, head: -8, bend: [30, 16, 0, -16, -26], eyes: 'wide', seed: 4, back: { arm: [[-46, -236], [-118, -256], [-126, -352]], axe: [-66, 84, 62, 1, 56] } });
  const F2 = foe10(C, null, [], { p: [920, 724], k, hd: 0.62, L: [560, 420], lit: cl, glow: 0.3, face: -1, head: 14, bend: [34, 26, 8, -18, -34], dy: [0, 0, 4, 14, 22], eyes: 'wide', seed: 9, back: { arm: [[40, -230], [112, -190], [150, -132]], hand: 'open' } });
  const g1 = [300, 474], g2 = [828, 486];
  ink(F1, [g1[0] - 16, g1[1] + 14], 58, { seed: 5, drops: 0, runs: [[-0.5, 1.0, 0.08], [0, 1.8, 0.1], [0.4, 0.7, 0.07]] }); ink(F2, [g2[0] + 24, g2[1] + 12], 60, { seed: 8, drops: 0, runs: [[-0.36, 0.8, 0.1], [0.1, 1.5, 0.12], [0.5, 1.0, 0.09]] });
  // the middle one, drenched
  const F = foe10(C, null, [], { p: [556, 744], k: 1.16, hd: 0.62, L: [560, 200], lit: cl, glow: 0.34, face: -1, head: 8, bend: [0, 4, 6, 2, -4], eyes: 'wide', seed: 6 }), av = F.keep(40);
  const s1 = [498, 436], s2 = [618, 436], e1 = [404, 508], e2 = [716, 514], kk = 1.0, arm = (s, e, w) => PV.sleeve(C, s, e, w, kk, { col: F.col, rim: F.rim, op: 0.9, hand: null, drop: 10 }); arm(s1, e1, g1); arm(s2, e2, g2);
  // one body of ink: from under the horn over the near shoulder and the breast, over both shoulders, along both sleeves to the fists
  { const c0 = [562, 512], D = [...X.blotD(c0, 84, { seed: 6, drops: 0, licks: [[-96, 1.16, 0.14]], runs: [[-0.62, 0.5, 0.05], [-0.3, 1.3, 0.07], [0.02, 0.6, 0.05], [0.3, 0.9, 0.06], [0.6, 0.45, 0.05]] }), A.ribD([[606, 398], [604, 430], [592, 470], [580, 520]], [20, 34, 44, 40], 24, 0.14, 4)], sh = [[[[520, 470], [505, 500], [508, 540]], 3], [[[614, 414], [612, 440], [600, 462]], 3.4]];
    for (const [s, e, g, sd] of [[s1, e1, g1, 3], [s2, e2, g2, 7]]) { const m = s === s1 ? -1 : 1; D.push(A.ribD([[c0[0] + m * 14, c0[1] - 26], [s[0] - m * 4, s[1] + 16], lerp(s, e, 0.5), [e[0], e[1] - 6], lerp(e, g, 0.5), g], [40, 25, 16, 17, 11, 13], 44, 0.2, sd)); for (const [i, t] of [0.34, 0.76].entries()) { const b = lerp(s, e, t + 0.1), l = 34 + i * 26; D.push(A.ribD([[b[0], b[1] + 6], [b[0] + 1, b[1] + l * 0.6], [b[0], b[1] + l]], [7, 2.6, 4], 12, 0.05, i), X.dot([b[0], b[1] + l + 1], 4.4)); } sh.push([[lerp(s, e, 0.2), lerp(s, e, 0.55), lerp(s, e, 0.9)].map(v => [v[0], v[1] - 6]), 2.6], [[lerp(e, g, 0.2), lerp(e, g, 0.5), lerp(e, g, 0.8)].map(v => [v[0], v[1] - 5]), 2]); }
    X.inkBlot13(C, course, D, { seed: 6, k: 0.9, sheen: sh }); }
  E9.fist9(C, g1, 64, 19, F.rim, { side: 1 }); E9.fist9(C, g2, 116, 19, F.rim, { side: -1 });
  // his near arm over them, the horn mouth down, the ink running out of it on to the shoulder
  X.inkRun19(C, [[hm[0] - 2, hm[1] - 2], [hm[0] - 9, hm[1] + 20], [hm[0] - 13, hm[1] + 50], [hm[0] - 14, 404]], [13, 9, 6.5, 12], 4); E.oxHorn(C, hm, HA, 25, 156, -1); R.top('n'); R.eye(); R.veins('n');
  // what is alive in it: the same in all three
  for (const [x, y, z, sd] of [[562, 520, 1.5, 3], [530, 556, 0.8, 5], [604, 548, 0.9, 8], [g1[0] - 26, g1[1] + 52, 0.9, 4], [g2[0] + 34, g2[1] + 52, 0.95, 9], [e1[0] - 2, e1[1] - 2, 0.6, 6], [e2[0] + 2, e2[1] - 2, 0.6, 7]].filter(q => (course !== 'void' && course !== 'toxin') || (q[2] !== 0.8 && q[2] !== 0.9 || q[0] < 400) && (course === 'toxin' || q[2] !== 0.6))) { const w = 46 * z; if (course === 'water') E9.splash(C, [x, y], w * 0.95, 90, sd); else if (course === 'toxin') E9.splat9(C, [x, y - w * 0.1], w * (z > 1 ? 0.84 : 0.62), { seed: sd + 1 }); else if (course === 'void') X.voidRim(C, [x, y - w * 0.05], w * (z > 1 ? 0.72 : 0.6), { seed: sd }); else M.lick(C, course, [x, y + w * 0.2], w, { seed: sd }); }
  for (const Q of [F, F1, F2]) Q.eyes();
  return C.svg();
};
module.exports.courses = true;
