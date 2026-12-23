'use strict';
// Assay (EF, 2026-12-23). An assay office. On a fine balance the foe's own course lies heaped in the right pan and drags it down past every weight in the other; he bends to the pointer and reads it -> beyond the glass screen the foe goes down by as much, the same course heavy on its breast.
// Anchor: the low pan with its heap. Layers: office, street -> foe -> glass -> desk -> balance's back -> heap -> balance -> him.
const X = require('../parts_el12'), { E9, K, A, PV, M, E5, hy, G, lerp, foe10, him7 } = X;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N = require('../parts_el28'); // VC, 23 Dec: fire, frost and lightning lie heaped round one middle in the pan; each lands on the foe as itself
const N25 = require('../parts_el25'); // EV2, 23 Dec: the courses' effects in single versions
module.exports = (course = 'fire') => {
  const C = hy.card('el_weight_and_measure', { land: [780, 400], course }), cl = M.CC[course][3]; X.assayOffice(C, 'back');
  const F = foe10(C, null, [], { p: [976, 634], k: 0.98, L: [780, 400], lit: cl, glow: 0.4, bend: [10, -8, 8, -10, -36], dy: [0, 10, 24, 44, 56], face: -1, head: 16, eyes: 'wide', seed: 5, back: { arm: [[46, -206], [92, -240], [84, -324]], axe: [-82, 78, 56, -1, 50] }, far: { sh: [-22, -190], el: [-104, -132], wr: [-116, -50], hand: 'open' } });
  const h = F.at(17, 0.5); F.solid(() => { if (['frost', 'lightning', 'toxin', 'void', 'fire'].includes(course)) return N.land28(C, course, F, [h[0] + 6, h[1] + 16], 50, { seed: 5, g: -100, a: -8 }); T18(C, course, F, h, 60, () => X.take10(C, course, F, [h[0] + 8, h[1] + 60], 60, { seed: 6 }), { bolt: false, burn: 0 }); X.hit10(C, course, course === 'water' ? [h[0] + 22, h[1] + 46] : h, course === 'water' ? 44 : 60, { dir: [0, 1], seed: 5, avoid: F.keep(50) }); }); F.eyes();
  X.assayOffice(C, 'glass'); X.assayOffice(C, 'desk');
  const S = X.assayScale(C, [560, 520], 372, 206, 15, { l: 150, R: 76 }), q = S.R, a = S.L; S.back();
  // the heap: one lump of the course, taller than the pan is deep
  M.light(C, course, [q[0], q[1] - 30], 150, 0.8);
  const hp = [[-66, 4], [-58, -20], [-40, -44], [-14, -66], [12, -70], [38, -48], [58, -22], [66, 4], [30, 12], [-30, 12]].map(([x, y]) => [q[0] + x, q[1] + y]), d = X.smooth(hp, true, 0.8), dark = course === 'void' ? '#6a3cb0' : M.CC[course][2] || '#000';
  if (course === 'void' || course === 'water' || course === 'toxin') { if (course === 'void') C.raw(`<path d="${d}" fill="#7a46d0" opacity="0.8" filter="url(#soft)" transform="translate(0,-3)"/>`); if (course === 'toxin') N25.panSlime25(C, [q[0], q[1] + 2], 68, { seed: 5 }); else X.dome12(C, course, [q[0], q[1] + 4], 68, 76, { seed: 5 }); }
  else if (course === 'frost') N.panFrost28(C, [q[0], q[1] + 2], 66, { seed: 5 }); else if (course === 'lightning') N.panZap28(C, [q[0], q[1] + 2], 66, { seed: 5 }); else if (course === 'fire') N.blaze24(C, [[-60, 0], [-34, 7], [0, 9], [34, 7], [60, 0]].map(([x, y]) => [q[0] + x, q[1] + y]), [[0.06, 24, -0.2, 0.14], [0.2, 58, 0.1, 0.2], [0.36, 40, 0, 0.17], [0.5, 96, 0.08, 0.24], [0.66, 52, -0.1, 0.18], [0.8, 68, -0.06, 0.19], [0.94, 22, 0.1, 0.13]], { seed: 5, sparks: 10 });
  else C.raw(`<path d="${d}" fill="${dark}" stroke="${X.INK}" stroke-width="4"/>`), X.clip(C, d, () => E5.matter(C, course, d, [q[0] - 70, q[1] - 74, q[0] + 70, q[1] + 14], { seed: 6 }));
  S.front('R');
  X.weight12(C, [a[0] - 26, a[1] + 8], 40); X.weight12(C, [a[0] + 14, a[1] + 11], 30); X.weight12(C, [a[0] + 42, a[1] + 6], 20); S.front('L'); S.draw();
  for (const [x, hh] of [[846, 46], [892, 36], [930, 27], [960, 20]]) { C.raw(`<ellipse cx="${x + 4}" cy="566" rx="${hh * 0.5}" ry="6" fill="#000" opacity="0.5"/>`); X.weight12(C, [x, 564], hh); }
  const D = [S.dial[0] - 26, S.dial[1] + 2], g = [D[0] - 86, D[1] + 74];   // a reading glass before the dial
  const m = him7(C, null, [], { torso: 20, head: -16 }, { p: [142, 892], k: 1.1, course, bag: false, lit: { rim: cl } }, (at, s) => ({ n: { to: [at[0] + 150 * s, at[1] - 36 * s], open: true, spread: 0.3, curl: 0.1, bend: 1 }, f: { to: g, grip: -42, bend: 1, len: 1.15 } }));
  m.draw(); A.tube(C, [[g[0] - 22, g[1] + 20], g, [D[0] - 28, D[1] + 25]], 11, 8, { col: '#6a4428', dark: '#1a0e08', lite: '#d8a070', w: 3 });
  C.raw(`<circle cx="${D[0]}" cy="${D[1]}" r="37" fill="#eef8f4" opacity="0.2"/><circle cx="${D[0]}" cy="${D[1]}" r="37" fill="none" stroke="${X.INK}" stroke-width="11"/><circle cx="${D[0]}" cy="${D[1]}" r="37" fill="none" stroke="#c8963a" stroke-width="6"/><path d="M${D[0] - 34},${D[1] - 8}A35,35 0 0 1 ${D[0] - 6},${D[1] - 35}" stroke="#fff2c0" stroke-width="3" fill="none"/><path d="M${D[0] - 22},${D[1] - 4}Q${D[0] - 18},${D[1] - 20} ${D[0] - 4},${D[1] - 23}" stroke="#ffffff" stroke-width="4" fill="none" opacity="0.6" stroke-linecap="round"/>`);
  m.top('f', ['hand']); m.eye(); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
