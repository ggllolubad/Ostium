'use strict';
// Pressure (el-p2, 2026-12-22). A dyer's hall hung with wet cloth. He throws his weight on the bar of the screw that clamps the lid of a squat riveted vessel -> what he has shut in it squeals out at every point of the
// seam, all round, and one long jet of it at the foe, which backs away with its arms up.
// Drawn with him at the left, turned over at the end. Anchor: the seam. Layers: hall -> foe -> him -> vessel -> jets -> lid -> bridge -> screw, bar -> fists.
const Z = require('../parts_el21'), K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), E6 = require('../parts_el6'), X = require('../parts_el14'), { hy, f, smooth } = K;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const sol = course === 'fire' ? (c0, F0, fn) => fn() : X.solid; // glow and haze stay outside the foes; fire keeps its own glow
  const C = hy.card('el_pressure', { land: [560, 330], course }), cl = M.CC[course][3], c = E6.dyeWorks(C), p = [510, 562], R = 150, HH = 178, T = E6.pressPot(C, p, R, HH);
  const k = c.s(1.95) * 1.8 / 490, s1 = T.seam(0.93, 0), F = X.foe10(C, c, [1.12, 1.95], { hd: 0.62, bend: [-6, -14, -6, 26, 48], dy: [0, 0, 0, 4, 8], face: -1, head: -12, L: [600, 330], lit: cl, eyes: 'wide', seed: 7, glow: 0.3, near: { el: [-46, -236], wr: [-96, -318], hand: 'open', sh: [6, -254] }, far: { el: [138, -206], wr: [150, -302], hand: 'open', sh: [74, -250] } }), h = F.at(9, 0.1);
  sol(C, F, () => T18(C, course, F, h, 60, () => E6.take6(C, course, F, { c: [h[0], h[1] + 60], r: 74 }, { seed: 5, k: 0.8 }), { bolt: false, burn: 1 })); M.light(C, course, [p[0], 350], 330, 0.5);
  const sc = 0.98; T.body(); const scr = { at: t => [p[0] + Math.cos(-0.12) * 150 * t, p[1] - HH - R * 0.62 - 18 - 46 + Math.sin(-0.12) * 150 * t] }, gN = scr.at(-0.84), gF = scr.at(0.5);
  const m = M.mage(C, { torso: 30, head: -4 }, { at: [232, 300], scale: sc, course, legs: { n: { a: [128, 566] }, f: { a: [292, 560] } } }, { n: { to: gN, grip: -7, bend: 1, len: 1 }, f: { to: gF, grip: -7, bend: -1, len: 1.3 } });
  m.shadow(200, 592, 180); const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, [p[0], 340], 440, 1, cl), { op: 0.9, edge: [-16, -6] }); m.eye();
  T.body(); X.jets14(C, course, T, [[0.72, -40, 0.8], [0.97, -24, 0.9]], { seed: 5 }); T.lid(); X.jets14(C, course, T, [[-0.3, 104, 0.62], [0.08, 76, 1.05], [0.52, 40, 0.7]], { seed: 5, front: true }); T.bridge(); const S = T.screw(46, -7); m.top('f', ['fore', 'hand']); Z.sleeveOver21(C, m, 'f', 62); m.top('n'); m.veins('n'); m.veins('f');
  sol(C, F, () => { M.cast(C, course, [s1[0] + 8, s1[1] + 2], [h[0] - 14, h[1]], { w: 62, sag: -16, seed: 6 }); E6.hit6(C, course, h, 62, { dir: [1, -0.1], avoid: F.eyesAt.map(e => [...e, 36]), seed: 7 }); }); F.eyes();
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
