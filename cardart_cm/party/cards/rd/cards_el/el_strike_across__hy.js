'use strict';
// Strike Across (EF, 2026-12-23). A smugglers' cellar cut in the rock, the sea in its gate. With a match as long as his arm he has struck straight across the foe's breast, from its far shoulder's side back towards himself -> along the whole stroke the course stands up.
// Drawn with him at the left, turned over at the end. Anchor: the level stroke, the match's head at its near end. Layers: cellar -> foe -> stroke -> him -> match -> hand.
const X = require('../parts_el12'), { E9, K, A, PV, M, hy, G, lerp, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_strike_across', { land: [720, 330], course }), cl = M.CC[course][3]; X.seaCellar(C, { gate: [560, 150], Ld: [150, 96] });
  const F = foe10(C, null, [], { p: [806, 776], k: 1.38, hd: 0.6, L: [560, 300], lit: cl, glow: 0.45, bend: [0, 4, 10, 24, 34], dy: [0, 0, 2, 8, 12], face: -1, head: -10, eyes: 'wide', seed: 5, back: [{ arm: [[-16, -232], [-100, -196], [-120, -290]], hand: 'open' }, { arm: [[88, -236], [170, -272], [182, -366]], axe: [-74, 92, 64, -1, 60] }] });
  const y0 = 398, a = [912, y0 - 10], b = [716, y0 + 8];
  F.solid(() => { X.take10(C, course, F, [806, y0 + 104], 70, { seed: 6 }); if (course !== 'void') X.coat10(C, course, [b, lerp(b, a, 0.33), lerp(b, a, 0.66), a], 46, F.outline, { seed: 6, life: 50 }); });
  if (course === 'void') { E9.tornBand(C, [[a[0] + 14, a[1]], lerp(a, b, 0.5), [b[0] - 14, b[1] + 2]], 27, { seed: 5, cuts: [0.36, 0.8] }); for (let i = 0; i < 6; i++) M.lick(C, course, [b[0] + 14 + i * 34, y0 - 4 - i * 1.8], 44 + (i * 37 % 30), { seed: 20 + i }); }
  if (course === 'frost') for (const [i, l, g, w] of [[0, 40, -100, 17], [0.9, 66, -94, 22], [1.7, 34, -84, 15], [2.7, 52, -98, 19], [3.7, 80, -90, 25], [4.7, 44, -84, 17], [5.6, 62, -92, 21], [6.5, 36, -86, 15], [7.3, 54, -80, 19], [8, 30, -76, 14]]) M.chunk(C, [b[0] + 8 + i * 24, y0 + 8 - i * 1.6], g, l, w, { seed: 20 + i * 7 });
  if (course === 'lightning') for (let i = 0; i < 5; i++) M.arc(C, [b[0] + 20 + i * 44, y0 - 2], [b[0] + 4 + i * 46, y0 - 84 - (i * 31 % 40)], { w: 9, w1: 1, s: 0.2, seed: 30 + i, br: 2 });
  F.eyes();
  const m = him7(C, null, [], { torso: 10, head: 2 }, { p: [268, 842], k: 1.14, course, bag: false, lit: { rim: cl } }, (at, s) => ({ n: { to: [at[0] + 148 * s, at[1] - 96 * s], grip: 2, bend: 1, len: 1.05 }, f: { to: [at[0] + 60 * s, at[1] - 40 * s], bend: 1 } }));
  m.draw(); const w = m.wr_n; X.strikeRod(C, [w[0] - 64, w[1] + 4], [b[0] - 4, b[1] + 2], 8, course); m.top('n'); m.eye(); m.veins('n');
  M.light(C, course, [b[0] + 4, b[1]], 46, 0.9); if (course !== 'water' && course !== 'toxin') M.lick(C, course, [b[0] - 8, b[1] - 8], 40, { seed: 4 }); PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
