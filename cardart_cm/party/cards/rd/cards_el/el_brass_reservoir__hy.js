'use strict';
// The Brass Reservoir (EA, 2026-12-22). A hilltop at sunrise, from low in the grass: a brass tank as big as a cottage on timber legs. Up on its ladder, small, he has thrown the long valve lever -> the great cock on the tank's
// flank opens -> the course bursts down out of its spout on the foe that had come up with its axe. Drawn with him at the left, turned over at the end.
// Layers: hill -> tank -> ladder, him -> valve, lever, spout -> foe -> gush -> hit -> spout's rim -> grass.
const { K, A, PV, M, E, E6, hy, f, smooth, foe7, brassHill, reservoir, ladder, gush, pipeMouth, INK } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_brass_reservoir', { land: [760, 420], course }), cl = M.CC[course][3], hl = brassHill(C, { sun: [1010, 424] }), T = reservoir(C, { cx: 480 }), BR = { col: '#a8762a', dark: '#2c1c08', lite: '#ffe29a', w: 4.6, lx: 1 };
  const lad = ladder(C, [214, 566], [292, 62], 50, 14), s = 0.44, a = lad(6), b = lad(7), piv = [372, 210], tip = [314, 200], hp = [a[0] - 14, a[1] - 290 * s];
  const m = M.mage(C, { torso: 12, head: -2 }, { at: hp, scale: s, course, bag: false, lit: { dx: -2.5, dy: 2 }, legs: { n: { a: [a[0] - 6, a[1] - 12] }, f: { a: [b[0] + 8, b[1] - 12] } } }, { f: { to: [lad(11.1)[0] + 25, lad(11.1)[1]], grip: 82, bend: 1, len: 1.2 }, n: { to: tip, grip: 22, bend: 1, len: 1 } });
  m.draw({ near: false }); m.top('f', ['hand']);
  // the cock on the tank's flank, its spout, the lever in his fist
  const mo = [566, 290], dg = 40, r = 34, pipe = () => { A.tube(C, [[420, 206], [420, 244]], 46, 46, BR); A.tube(C, [[372, 226], [460, 226], [516, 244], [556, 281]], 50, 56, BR); for (const x of [396, 446]) A.tube(C, [[x - 7, 226], [x + 7, 226]], 64, 64, BR); }; pipe();
  const knob = `<circle cx="${piv[0]}" cy="${piv[1] + 14}" r="26" fill="#c8963a" stroke="${INK}" stroke-width="4.6"/>`, lever = () => { C.raw(knob); A.tube(C, [[piv[0] + 2, piv[1] + 14], tip, [tip[0] - 15, tip[1] - 6]], 11, 9, { col: '#6a6662', dark: '#141210', lite: '#f0e4d0', w: 3.6, lx: 1 }); C.raw(`<circle cx="${piv[0]}" cy="${piv[1] + 14}" r="8" fill="#4a3210" stroke="${INK}" stroke-width="2.4"/>`); }; lever(); m.top('n'); m.eye();
  const F = foe7(C, null, [0, 0], { p: [812, 588], k: 0.63, bend: [-14, 0, 16, 34, 44], dy: [0, 2, 8, 16, 20], face: -1, head: -10, L: [600, 300], lit: cl, eyes: 'wide', seed: 5, glow: 0.3, near: { sh: [16, -240], el: [-66, -176], wr: [-116, -132], hand: 'fist' } }), h = F.at(18.5, 0.8);
  F.axe([80, -240], [166, -206], [190, -296], -72, 96, 62, 1, 66);
  E6.take6(C, course, F, { c: [h[0] + 26, h[1] + 86], r: 56 }, { seed: 6 }); M.light(C, course, [640, 360], 240, 0.5);
  pipeMouth(C, mo, dg, r, 'back', BR); gush(C, course, mo, dg, r, [h[0] + 4, h[1]], { w: 128, back: 90, avoid: F.eyesAt.map(e => [...e, 40]) }); pipe(); lever(); m.top('n'); m.veins('n'); pipeMouth(C, mo, dg, r, 'front', BR);
  E6.hit6(C, course, h, 66, { dir: [0.7, 0.7], seed: 4, avoid: F.eyesAt.map(e => [...e, 34]) }); E.eyes(C, F, F.k);
  hl.grass(); PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
