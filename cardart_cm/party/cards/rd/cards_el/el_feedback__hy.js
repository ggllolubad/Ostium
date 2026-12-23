'use strict';
// Backlash (EA, 2026-12-22). A path between orchard walls at noon. The foe hurled a pot of the course: it broke on his warded palm -> and the course comes back off the palm twice as big, over the foe's own upflung arm.
// Layers: orchard -> foe's far side -> the returning course -> foe -> what it does to it -> him -> ward, shards at his palm.
const E9 = require('../parts_el9'), { K, A, PV, M, E5, E6, V3, hy, f, smooth, G, foe7, him7, iceRush, orchardPath, potShards, torrent, solid, CC, SOFT } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_feedback', { land: [640, 280], course }), cl = M.CC[course][3], c = orchardPath(C), pm = [424, 262];
  // the way the pot came: a thin trail falling in from the foe's side
  C.raw(`<path d="${smooth([[838, 196], [720, 92], [560, 104], [446, 222]], false)}" stroke="${course === 'void' ? '#5a3a90' : cl}" stroke-width="13" fill="none" opacity="0.28" stroke-linecap="round" ${SOFT}/><path d="${smooth([[830, 188], [718, 94], [562, 106], [448, 220]], false)}" stroke="#fffaf0" stroke-width="2.6" fill="none" opacity="0.55" stroke-dasharray="26 16 9 14"/>`);
  M.light(C, course, [640, 300], 330, 0.6);
  const wave = () => { if (course === 'toxin' || course === 'void') torrent(C, course, [[pm[0] + 4, pm[1] + 2], [560, 226], [680, 236], [812, 300]], 112, { seed: 6, n: 10, drops: 30, fray: 1.5 }); else M.cast(C, course, pm, [780, 306], { w: 210, sag: -34, seed: 6 }); if (course === 'lightning') M.cast(C, course, pm, [800, 250], { w: 150, sag: 30, seed: 11 }); if (course === 'frost') { iceRush(C, pm, [800, 296], 20, 118, 70, { z: 1.7, seed: 8 }); iceRush(C, pm, [800, 296], 14, 96, 40, { seed: 5 }); } };
  wave(); if (course === 'void') for (const [q, w, sd] of [[[[600, 220], [760, 150], [960, 96]], 40, 3], [[[620, 280], [740, 372], [800, 470]], 38, 8]]) E9.flux(C, 'void', q, w, { seed: sd, w0: 0.5, end: 0.5 });
  const F = foe7(C, c, [0.92, 1.92], { L: [560, 300], lit: cl, glow: 0.36, bend: [-20, -4, 16, 44, 62], dy: [0, 2, 8, 16, 22], face: -1, head: -8, eyes: 'wide', seed: 5, far: { sh: [70, -272], el: [140, -222], wr: [156, -140], hand: 'fist' } }); F.sword([72, -272], [140, -222], [156, -140], 74, 150, 10);
  const h = F.at(16, 0.72);
  solid(C, F, () => { if (course === 'water' || course === 'toxin') V3.soaked(C, M, course, F, [h[0] + (course === 'toxin' ? 34 : 26), h[1] + (course === 'toxin' ? 18 : 60)], course === 'toxin' ? 70 : 58, { seed: 4 }); else E6.take6(C, course, F, { c: [h[0] + 26, h[1] + 100], r: 64 }, { seed: 5 }); });
  F.arm([30, -262], [-46, -318], [-32, -404], 'open'); if (course !== 'toxin') solid(C, F, () => E6.hit6(C, course, h, 66, { dir: [1, 0], seed: 4, avoid: F.keep(46) })); F.eyes();
  const wr = [pm[0] - 54, pm[1] + 18], m = him7(C, c, [-1.3, 1.92], { torso: 6, head: 0 }, { course, bag: true }, (a, s) => ({ n: { to: wr, open: true, bend: 1, len: 1.05 }, f: { to: [a[0] - 6 * s, a[1] - 40 * s], grip: 60, bend: 1 } })); m.draw({ near: false }); m.eye(); m.top('n', ['mouth', 'fore', 'sleeve']);
  E6.wardPane(C, course, [pm[0] + 10, pm[1]], 150, { sx: 0.5, sign: 0.42 }); potShards(C, course, [pm[0] + 26, pm[1] + 4], 0, 92, { seed: 7 });
  E9.graded(C, () => E6.hand6(C, wr, -50, 0.31, { course, side: 1, spread: 0.75, light: 0.6, fg: { thumb: { d: -62, b: [18] } } }).draw());
  return C.svg();
};
module.exports.courses = true;
