'use strict';
// Backlash (EA, 2026-12-22). A path between orchard walls at noon. The foe hurled a pot of the course: it broke on his warded palm -> and the course comes back off the palm twice as big, over the foe's own upflung arm.
// Layers: orchard -> foe's far side -> the returning course -> foe -> what it does to it -> him -> ward, shards at his palm.
const E9 = require('../parts_el9'), { K, A, PV, M, E5, E6, V3, hy, f, smooth, G, foe7, him7, iceRush, orchardPath, torrent, solid, CC, SOFT } = require('../parts_el7');
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_feedback', { land: [640, 280], course }), cl = M.CC[course][3], c = orchardPath(C), pm = [424, 262];
  // the way the pot came: a thin trail falling in from the foe's side
  C.raw(`<path d="${smooth([[838, 196], [720, 92], [560, 104], [446, 222]], false)}" stroke="${course === 'void' ? '#5a3a90' : cl}" stroke-width="13" fill="none" opacity="0.22" stroke-linecap="round" ${SOFT}/>`);
  M.light(C, course, [640, 300], 330, 0.6);
  // the way back: twice as big, over its upflung arm and down on its breast
  const MAIN = [[pm[0] + 4, pm[1] + 2], [548, 214], [676, 262], [790, 424]], OVER = [[600, 214], [760, 146], [952, 96]];
  if (course === 'fire') M.cast(C, course, pm, [780, 306], { w: 210, sag: -34, seed: 6 });
  else if (course === 'lightning') { E9.bolt9(C, [pm, [560, 206], [690, 168], [900, 60]], 17, { seed: 3, n: 4 }); E9.bolt9(C, [pm, [540, 280], [640, 300], [750, 250]], 11, { seed: 8 }); }
  else if (course === 'frost') { iceRush(C, pm, [690, 270], 20, 96, 60, { z: 1.7, seed: 8, haze: 0.6 }); iceRush(C, [640, 250], [796, 430], 70, 70, 46, { z: 1.7, seed: 4, haze: 0.4 }); iceRush(C, OVER[0], OVER[2], 24, 60, 30, { z: 1.4, seed: 5, haze: 0.4 }); }
  else { const [w, u] = { water: [70, 40], toxin: [84, 44], void: [80, 42] }[course]; E9.flux(C, course, OVER, u, { seed: 3, w0: 0.5, end: 0.5, down: 0.6, puff: 0.6 }); E9.flux(C, course, MAIN, w, { seed: 6, w0: 0.22, end: 0.8, drops: 26, puff: 0.6 }); }
  const F = foe7(C, c, [0.92, 1.92], { L: [560, 300], lit: cl, glow: 0.36, bend: [-20, -4, 16, 44, 62], dy: [0, 2, 8, 16, 22], face: -1, head: -8, eyes: 'wide', seed: 5, far: { sh: [70, -272], el: [140, -222], wr: [156, -140], hand: 'fist' } }); F.sword([72, -272], [140, -222], [156, -140], 74, 150, 10);
  const h = F.at(16, 0.72);
  solid(C, F, () => { if (course === 'water' || course === 'toxin') V3.soaked(C, M, course, F, [h[0] + (course === 'toxin' ? 34 : 26), h[1] + (course === 'toxin' ? 18 : 60)], course === 'toxin' ? 70 : 58, { seed: 4 }); else T18(C, course, F, h, 66, () => E6.take6(C, course, F, { c: [h[0] + 26, h[1] + 100], r: 64 }, { seed: 5 }), { bolt: false }); });
  if (course === 'lightning') E9.bolt9(C, [[pm[0] + 4, pm[1] + 2], [548, 214], [676, 262], [770, 380], h], 24, { seed: 6, n: 4 });
  F.arm([30, -262], [-46, -318], [-32, -404], 'open'); if (course !== 'toxin') solid(C, F, () => E6.hit6(C, course, h, 66, { dir: [1, 0], seed: 4, avoid: F.keep(46) })); F.eyes();
  const wr = [pm[0] - 54, pm[1] + 18], m = him7(C, c, [-1.3, 1.92], { torso: 6, head: 0 }, { course, bag: true }, (a, s) => ({ n: { to: wr, open: true, bend: 1, len: 1.05 }, f: { to: [a[0] - 6 * s, a[1] - 40 * s], grip: 60, bend: 1 } })); m.draw({ near: false }); m.eye(); m.top('n', ['mouth', 'fore', 'sleeve']);
  E6.wardPane(C, course, [pm[0] + 10, pm[1]], 150, { sx: 0.5, sign: 0.42 }); E9.jar9(C, [506, 268], 50, -10, [[566, 178, 24, 'lip', 0.86], [604, 250, 30, 'handle', 0.9], [566, 330, 150, 'belly', 0.84], [622, 316, 60, 'belly', 0.6], [600, 372, 20, 'chip', 0.7], [520, 372, -30, 'chip', 0.8], [640, 206, 10, 'chip', 0.6]], { glow: course === 'void' ? '#a878f0' : cl });
  E9.graded(C, () => E6.hand6(C, wr, -50, 0.31, { course, side: 1, spread: 0.75, light: 0.6, fg: { thumb: { d: -62, b: [18] } } }).draw());
  return C.svg();
};
module.exports.courses = true;
