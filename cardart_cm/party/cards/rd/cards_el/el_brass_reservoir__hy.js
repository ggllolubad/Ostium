'use strict';
// The Brass Reservoir (EA, 2026-12-22). A hilltop at sunrise, from low in the grass: a brass tank as big as a cottage on timber legs. Up on its ladder, small, he has thrown the long valve lever -> the great cock on the tank's
// flank opens -> the course bursts down out of its spout on the foe that had come up with its axe. Drawn with him at the left, turned over at the end.
// Layers: hill -> tank -> ladder, him -> valve, lever, spout -> foe -> gush -> hit -> spout's rim -> grass.
const { K, A, PV, M, E, E6, hy, f, smooth, foe7, brassHill, reservoir, ladder, gush, pipeMouth, iceRush, solid, torrent, INK } = require('../parts_el7');
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N34 = require('../parts_el34'); // WD: frost strikes as a turned burst
const N9 = require('../parts_el29'); // VD, 23 Dec: effects by course
module.exports = (course = 'fire') => {
  const C = hy.card('el_brass_reservoir', { land: [760, 420], course }), cl = M.CC[course][3], hl = brassHill(C, { sun: [1010, 424] }), T = (M.light(C, course, [660, 380], 240, 0.5), reservoir(C, { cx: 480 })), BR = { col: '#a8762a', dark: '#2c1c08', lite: '#ffe29a', w: 4.6, lx: 1 };
  const lad = ladder(C, [214, 566], [292, 62], 50, 14), s = 0.44, a = lad(6), b = lad(7), piv = [372, 210], tip = [314, 200], hp = [a[0] + 2, a[1] - 312 * s];
  const m = M.mage(C, { torso: 5, head: 4 }, { at: hp, scale: s, course, bag: false, lit: { dx: -2.5, dy: 2, solid: 1 }, legs: { n: { a: [a[0] - 6, a[1] - 12] }, f: { a: [b[0] + 8, b[1] - 12] } } }, { f: { to: [lad(11.1)[0] + 25, lad(11.1)[1]], grip: 82, bend: 1, len: 1.2 }, n: { to: tip, grip: 22, bend: 1, len: 1 } });
  m.draw({ near: false }); m.top('f', ['hand']);
  // the cock on the tank's flank, its spout, the lever in his fist
  const mo = [566, 290], dg = 40, r = 34, pipe = () => { A.tube(C, [[420, 206], [420, 244]], 46, 46, BR); A.tube(C, [[372, 226], [460, 226], [516, 244], [556, 281]], 50, 56, BR); for (const x of [396, 446]) A.tube(C, [[x - 7, 226], [x + 7, 226]], 64, 64, BR); }; pipe();
  const knob = `<circle cx="${piv[0]}" cy="${piv[1] + 14}" r="26" fill="#c8963a" stroke="${INK}" stroke-width="4.6"/>`, lever = () => { C.raw(knob); A.tube(C, [[piv[0] + 2, piv[1] + 14], tip, [tip[0] - 15, tip[1] - 6]], 11, 9, { col: '#6a6662', dark: '#141210', lite: '#f0e4d0', w: 3.6, lx: 1 }); C.raw(`<circle cx="${piv[0]}" cy="${piv[1] + 14}" r="8" fill="#4a3210" stroke="${INK}" stroke-width="2.4"/>`); }; lever(); m.top('n'); m.eye();
  const fo = [814, 590], F0 = [[], { p: fo, k: 0.62, bend: [-10, 0, 14, 34, 46], dy: [0, 2, 6, 12, 18], face: -1, head: -12, L: [600, 300], lit: cl, eyes: 'wide', seed: 5, glow: 0.3, near: { sh: [14, -274], el: [-62, -226], wr: [-96, -304], hand: 'open' } }];
  pipeMouth(C, mo, dg, r, 'back', BR); const own = ['frost', 'lightning', 'toxin', 'void'].includes(course), en = [fo[0] + 4, fo[1] - 148], MQ = [[mo[0] - 6, mo[1] - 5], [mo[0] + 72, mo[1] + 60], [mo[0] + 154, mo[1] + 108], en];
  if (course === 'toxin') N9.spew29(C, course, [[mo[0] - 6, mo[1] - 5], [mo[0] + 60, mo[1] + 52], [mo[0] + 132, mo[1] + 98], [en[0] - 16, en[1] - 6]], 27, 50, { seed: 5 }); else if (course === 'void') N9.jet29(C, MQ, 24, 58, { seed: 5, n: 6, gap: 0.42 }); else if (course === 'frost') N9.rush29(C, MQ, 26, 38, { seed: 6, k: 1.25 }); else if (course === 'lightning') for (const [o, e, z, sd] of [[-14, -26, 6, 3], [2, 2, 9, 7], [14, 26, 5, 12]]) N9.bolt24(C, [[mo[0] - 6 + o * 0.6, mo[1] - 4 - o * 0.7], [mo[0] + 66 + o * 1.2, mo[1] + 58 - o * 1.6], [mo[0] + 150, mo[1] + 106 - o * 1.8], [en[0], en[1] + e]], z, { seed: sd, w0: 0.95, step: 15, forks: [[0.24, 1, 0.16], [0.46, -1, 0.18], [0.7, 1, 0.12]] }); else gush(C, course, mo, dg, r, [fo[0] - 2, fo[1] - 150], course === 'water' ? { w: 118, back: 26, cone: true } : { w: 118, back: 90, lite: 0, glow: 0.4, haze: 0.3 });
  const F = foe7(C, null, ...F0), h = F.at(17, 0.66); F.axe([70, -272], [140, -232], [172, -308], -52, 92, 58, -1, 70);
  if (own) (C._foes = C._foes || []).push(F.outline); else solid(C, F, () => T18(C, course, F, h, 48, () => E6.take6(C, course, F, { c: [h[0] + 22, h[1] + 78], r: 46 }, { seed: 6 }), { bolt: false }));
  pipe(); lever(); m.top('n'); m.veins('n'); pipeMouth(C, mo, dg, r, 'front', BR);
  if (course === 'frost') N34.burst34(C, [h[0] + 6, h[1] + 2], 50, { seed: 4, g: -150, F, shape: 1, keep: F.eyesAt.map(e => [...e, 40]) }); else if (own) N9.strike29(C, course, F, [h[0] + 6, h[1] + 2], 44, { seed: 4, a: 6 }); else solid(C, F, () => E6.hit6(C, course, h, 54, { dir: [0.7, 0.7], seed: 4, avoid: F.keep(34) })); F.eyes();
  hl.grass(); PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
