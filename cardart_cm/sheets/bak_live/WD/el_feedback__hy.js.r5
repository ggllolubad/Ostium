'use strict';
// Backlash (EA, 2026-12-22). A path between orchard walls at noon. The foe hurled a pot of the course: it broke on his warded palm -> and the course comes back off the palm twice as big, over the foe's own upflung arm.
// Layers: orchard -> foe's far side -> the returning course -> foe -> what it does to it -> him -> ward, shards at his palm.
const E9 = require('../parts_el9'), { K, A, PV, M, E5, E6, V3, hy, f, smooth, G, foe7, him7, iceRush, orchardPath, torrent, solid, CC, SOFT } = require('../parts_el7');
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N34 = require('../parts_el34'); // WD: frost strikes as a turned burst
const N9 = require('../parts_el29'); // VD, 23 Dec: effects by course
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_feedback', { land: [640, 280], course }), cl = M.CC[course][3], c = orchardPath(C), pm = [424, 262];
  // the way the pot came: a thin trail falling in from the foe's side
  C.raw(`<path d="${smooth([[838, 196], [720, 92], [560, 104], [446, 222]], false)}" stroke="${course === 'void' ? '#5a3a90' : cl}" stroke-width="13" fill="none" opacity="0.22" stroke-linecap="round" ${SOFT}/>`);
  M.light(C, course, [640, 300], 330, 0.6);
  // the way back: twice as big, over its upflung arm and down on its breast
  const MAIN = [[pm[0] + 4, pm[1] + 2], [548, 214], [676, 262], [790, 424]], OVER = [[600, 214], [760, 146], [952, 96]];
  if (course === 'fire') M.cast(C, course, pm, [780, 306], { w: 210, sag: -34, seed: 6 });
  else if (course === 'lightning') { const B = (q, w, sd, fk) => N9.bolt24(C, q, w, { seed: sd, w0: 0.95, step: 17, forks: fk }); B([pm, [548, 208], [700, 170], [812, 116], [906, 66]], 8, 3, [[0.26, 1, 0.14], [0.5, -1, 0.16], [0.72, 1, 0.1]]); B([[pm[0], pm[1] + 8], [540, 290], [640, 296], [742, 258]], 5, 8, [[0.36, 1, 0.2], [0.62, -1, 0.14]]); }
  else if (course === 'frost') { N9.rush29(C, MAIN, 12, 54, { seed: 11, k: 1.05, haze: 0.55 }); N9.rush29(C, OVER, 14, 38, { seed: 5, k: 1.1, haze: 0.4 }); }
  else if (course === 'void') { N9.jet29(C, [[470, 246], [600, 206], [760, 146], [940, 92]], 5, 38, { seed: 3, gap: 0.6 }); N9.jet29(C, MAIN, 5, 84, { seed: 6, n: 6, gap: 0.45 }); }
  else if (course === 'toxin') { N9.gobs29(C, course, [[540, 206], [640, 186], [770, 138], [930, 96]], 38, { seed: 3 }); }
  else { E9.flux(C, course, OVER, 40, { seed: 3, w0: 0.5, end: 0.5, down: 0.6, puff: 0.6 }); E9.flux(C, course, MAIN, 70, { seed: 6, w0: 0.22, end: 0.8, drops: 26, puff: 0.6 }); }
  const F = foe7(C, c, [0.92, 1.92], { L: [560, 300], lit: cl, glow: 0.36, bend: [-20, -4, 16, 44, 62], dy: [0, 2, 8, 16, 22], face: -1, head: -8, eyes: 'wide', seed: 5, far: { sh: [70, -272], el: [140, -222], wr: [156, -140], hand: 'fist' } }); F.sword([72, -272], [140, -222], [156, -140], 74, 150, 10);
  const h = F.at(16, 0.72);
  const own = ['frost', 'lightning', 'toxin', 'void'].includes(course); if (own) (C._foes = C._foes || []).push(F.outline); else solid(C, F, () => { if (course === 'water') V3.soaked(C, M, course, F, [h[0] + (course === 'toxin' ? 34 : 26), h[1] + (course === 'toxin' ? 18 : 60)], course === 'toxin' ? 70 : 58, { seed: 4 }); else T18(C, course, F, h, 66, () => E6.take6(C, course, F, { c: [h[0] + 26, h[1] + 100], r: 64 }, { seed: 5 }), { bolt: false }); });
  if (course === 'lightning') N9.bolt24(C, [[pm[0] + 4, pm[1] + 2], [560, 238], [676, 276], [764, 372], h], 10, { seed: 6, w0: 0.95, step: 18, forks: [[0.2, 1, 0.1], [0.38, -1, 0.14], [0.56, 1, 0.13], [0.74, -1, 0.09]] });
  if (course === 'toxin') N9.slimeLine29(C, course, [[pm[0] + 40, pm[1] - 4], [540, 226], [640, 254], [730, 334], [h[0] - 6, h[1] - 4], [h[0] + 38, h[1] + 14], [h[0] + 82, h[1] + 34]], 34, [[0.22, 20, 5], [0.34, 74, 8], [0.42, 16, 5], [0.52, 104, 9], [0.62, 24, 6], [0.72, 44, 7], [0.83, 136, 10], [0.9, 22, 5], [0.95, 78, 7]], { seed: 6, prof: [0.35, 0.8, 1.1, 1, 0.72, 0.8, 0.55, 0.75, 0.8, 0.7, 0.25], drops: 16, holes: [[0.4, 0.15, 58, 8], [0.52, -0.3, 40, 6], [0.62, 0.3, 46, 7]] });
  F.arm([30, -262], [-46, -318], [-32, -404], 'open'); if (course === 'toxin') ; else if (course === 'frost') N34.burst34(C, [h[0] + 8, h[1] + 4], 68, { seed: 4, g: -165, F, shape: 1, keep: F.eyesAt.map(e => [...e, 40]) }); else if (own) N9.strike29(C, course, F, [h[0] + 8, h[1] + 4], 62, { seed: 4, a: 6 }); else solid(C, F, () => E6.hit6(C, course, h, 66, { dir: [1, 0], seed: 4, avoid: F.keep(46) })); F.eyes();
  const wr = [pm[0] - 54, pm[1] + 18], m = him7(C, c, [-1.3, 1.92], { torso: 6, head: 0 }, { course, bag: true }, (a, s) => ({ n: { to: wr, open: true, bend: 1, len: 1.05 }, f: { to: [a[0] - 6 * s, a[1] - 40 * s], grip: 60, bend: 1 } })); m.draw({ near: false }); m.eye(); m.top('n', ['mouth', 'fore', 'sleeve']);
  E6.wardPane(C, course, [pm[0] + 10, pm[1]], 150, { sx: 0.5, sign: 0.42 }); E9.jar9(C, [506, 268], 50, -10, [[566, 178, 24, 'lip', 0.86], [604, 250, 30, 'handle', 0.9], [566, 330, 150, 'belly', 0.84], [622, 316, 60, 'belly', 0.6], [600, 372, 20, 'chip', 0.7], [520, 372, -30, 'chip', 0.8], [640, 206, 10, 'chip', 0.6]], { glow: course === 'void' ? '#a878f0' : cl });
  E9.graded(C, () => E6.hand6(C, wr, -50, 0.31, { course, side: 1, spread: 0.75, light: 0.6, fg: { thumb: { d: -62, b: [18] } } }).draw());
  return C.svg();
});
module.exports.courses = true;
