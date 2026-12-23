'use strict';
// The Brass Reservoir (EA, 2026-12-22). A hilltop at sunrise, from low in the grass: a brass tank as big as a cottage on timber legs. Up on its ladder, small, he has thrown the long valve lever -> the great cock on the tank's
// flank opens -> the course bursts down out of its spout on the foe that had come up with its axe. Drawn with him at the left, turned over at the end.
// Layers: hill -> tank -> ladder, him -> valve, lever, spout -> foe -> gush -> hit -> spout's rim -> grass.
const { K, A, PV, M, E, E6, hy, f, smooth, foe7, brassHill, reservoir, ladder, gush, pipeMouth, iceRush, solid, torrent, INK } = require('../parts_el7');
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_brass_reservoir', { land: [760, 420], course }), cl = M.CC[course][3], hl = brassHill(C, { sun: [1010, 424] }), T = (M.light(C, course, [660, 380], 240, 0.5), reservoir(C, { cx: 480 })), BR = { col: '#a8762a', dark: '#2c1c08', lite: '#ffe29a', w: 4.6, lx: 1 };
  const lad = ladder(C, [214, 566], [292, 62], 50, 14), s = 0.44, a = lad(6), b = lad(7), piv = [372, 210], tip = [314, 200], hp = [a[0] + 2, a[1] - 312 * s];
  const m = M.mage(C, { torso: 5, head: 4 }, { at: hp, scale: s, course, bag: false, lit: { dx: -2.5, dy: 2, solid: 1 }, legs: { n: { a: [a[0] - 6, a[1] - 12] }, f: { a: [b[0] + 8, b[1] - 12] } } }, { f: { to: [lad(11.1)[0] + 25, lad(11.1)[1]], grip: 82, bend: 1, len: 1.2 }, n: { to: tip, grip: 22, bend: 1, len: 1 } });
  m.draw({ near: false }); m.top('f', ['hand']);
  // the cock on the tank's flank, its spout, the lever in his fist
  const mo = [566, 290], dg = 40, r = 34, pipe = () => { A.tube(C, [[420, 206], [420, 244]], 46, 46, BR); A.tube(C, [[372, 226], [460, 226], [516, 244], [556, 281]], 50, 56, BR); for (const x of [396, 446]) A.tube(C, [[x - 7, 226], [x + 7, 226]], 64, 64, BR); }; pipe();
  const knob = `<circle cx="${piv[0]}" cy="${piv[1] + 14}" r="26" fill="#c8963a" stroke="${INK}" stroke-width="4.6"/>`, lever = () => { C.raw(knob); A.tube(C, [[piv[0] + 2, piv[1] + 14], tip, [tip[0] - 15, tip[1] - 6]], 11, 9, { col: '#6a6662', dark: '#141210', lite: '#f0e4d0', w: 3.6, lx: 1 }); C.raw(`<circle cx="${piv[0]}" cy="${piv[1] + 14}" r="8" fill="#4a3210" stroke="${INK}" stroke-width="2.4"/>`); }; lever(); m.top('n'); m.eye();
  const fo = [814, 590], F0 = [[], { p: fo, k: 0.62, bend: [-10, 0, 14, 34, 46], dy: [0, 2, 6, 12, 18], face: -1, head: -12, L: [600, 300], lit: cl, eyes: 'wide', seed: 5, glow: 0.3, near: { sh: [14, -274], el: [-62, -226], wr: [-96, -304], hand: 'open' } }];
  pipeMouth(C, mo, dg, r, 'back', BR); const pour = course === 'toxin' || course === 'void' ? () => torrent(C, course, [[mo[0] - 6, mo[1] - 5], [mo[0] + 78, mo[1] + 62], [mo[0] + 160, mo[1] + 112], [fo[0] + 14, fo[1] - 140]], 60, { seed: course === 'toxin' ? 2 : 5, n: 5, drops: 16, w0: course === 'void' ? 0.8 : 0.52, fray: 0.5, hang: [[0.42, 0.7, 0.12], [0.62, 1.2, 0.15], [0.7, 0.4, 0.08]] }) : null; if (pour) pour(); else gush(C, course, mo, dg, r, [fo[0] - 2, fo[1] - 150], ['water', 'toxin'].includes(course) ? { w: 118, back: 26, cone: true } : { w: 118, back: 90, lite: 0, glow: 0.4, haze: 0.3 }); if (course === 'lightning') require('../parts_el9').bolt9(C, [[mo[0] - 8, mo[1] - 2], [mo[0] + 70, mo[1] + 70], [mo[0] + 150, mo[1] + 116], [fo[0] + 2, fo[1] - 152]], 20, { seed: 7 }); if (course === 'frost') require('../parts_el9').ice9(C, [[mo[0] - 4, mo[1] - 4], [mo[0] + 70, mo[1] + 58], [mo[0] + 150, mo[1] + 108], [fo[0] + 4, fo[1] - 150]], 34, { seed: 6, w0: 0.7 }), iceRush(C, [mo[0] - 6, mo[1] - 6], [fo[0] - 6, fo[1] - 156], 30, 58, 40, { haze: 0.3 });
  const F = foe7(C, null, ...F0), h = F.at(17, 0.66); F.axe([70, -272], [140, -232], [172, -308], -52, 92, 58, -1, 70);
  solid(C, F, () => T18(C, course, F, h, 48, () => E6.take6(C, course, F, { c: [h[0] + 22, h[1] + 78], r: 46 }, { seed: 6 }), { bolt: false }));
  pipe(); lever(); m.top('n'); m.veins('n'); pipeMouth(C, mo, dg, r, 'front', BR);
  solid(C, F, () => E6.hit6(C, course, h, 54, { dir: [0.7, 0.7], seed: 4, avoid: F.keep(34) })); F.eyes();
  hl.grass(); PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
