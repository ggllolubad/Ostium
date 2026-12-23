'use strict';
// Strike Across (EF, 2026-12-23). A smugglers' cellar cut in the rock, the sea in its gate. With a match as long as his arm he has struck slantwise across the foe's whole breast, from its far shoulder down to its near side; fist at his own shoulder's height, the match still pressed on at the stroke's end -> along the whole bright scrape the course stands up.
// Drawn with him at the left, turned over at the end. Anchor: the slanting stroke, the match's head at its near end. Layers: cellar -> foe -> stroke -> him -> match -> hand.
const X = require('../parts_el17'), { E9, K, A, PV, M, hy, G, lerp, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_strike_across', { land: [720, 330], course }), cl = M.CC[course][3]; X.seaCellar(C, { gate: [560, 150], Ld: [150, 96] });
  PV.halo(C, [860, 330], 420, 0.5, '#b89a7c'); PV.halo(C, [850, 300], 300, 0.3, '#d8bc98');   // the wall behind it is lit, so that its arm and robe stand clear
  const F = foe10(C, null, [], { p: [806, 776], k: 1.38, hd: 0.6, L: [560, 300], lit: cl, glow: 0.45, bend: [0, 4, 10, 24, 34], dy: [0, 0, 2, 8, 12], face: -1, head: -10, eyes: 'wide', seed: 5, back: [{ arm: [[-20, -232], [-84, -262], [-86, -350]], hand: 'open' }, { arm: [[88, -236], [168, -266], [176, -352]], axe: [-78, 90, 64, -1, 60] }] });
  const b = [712, 446], a = [916, 372], w0 = [504, 340], at = t => lerp(b, a, t), q = [a, [at(0.66)[0], at(0.66)[1] + 7], [at(0.33)[0], at(0.33)[1] + 7], b], up = (t, l) => [at(t)[0] - l * 0.12, at(t)[1] + 6 - l];
  F.solid(() => { X.take17(C, course, F, [806, 424], 66, { seed: 6, c: [812, 520], r: 62, drift: 0.05, twigs: [[0.2, 1, 0.3]] }); X.score17(C, course, q, course === 'void' ? 9 : 6.5, { seed: 5 }); });
  if (course === 'fire') for (const [t, l] of [[0.95, 34], [0.8, 52], [0.66, 44], [0.52, 66], [0.38, 54], [0.24, 74], [0.1, 60]]) M.lick(C, course, up(t, 0), l, { seed: Math.round(t * 40) });
  if (course === 'water') F.solid(() => { E9.flux(C, course, [a, at(0.7), at(0.35), b], 19, { seed: 6, w0: 0.4, prof: t => 0.4 + 0.6 * t, end: 0.95, drops: 14, down: 0.5, hang: [] }); }), [[0.06, 50, 3], [0.36, 42, 5], [0.68, 32, 8]].forEach(([t, R, sd]) => E9.splash(C, up(t, 4), R, 70, sd));
  if (course === 'toxin') F.solid(() => X.slimeBand12(C, [[b[0] - 8, b[1]], at(0.33), at(0.66), a], 10, F.outline, { seed: 6 }));
  if (course === 'lightning') X.bolt17(C, [a, at(0.6), at(0.3), b], 15, { seed: 9, w1: 9, step: 27, wander: 0.4, twigs: [[0.2, -1, 1.1], [0.42, 1, 0.8], [0.6, -1, 1.7], [0.84, 1, 0.7]] });
  if (course === 'void') { E9.night9(C, [a, at(0.62), at(0.3), b], 24, { seed: 6, licks: 5, w0: 0.3, end: 0.96 }); X.score17(C, course, q.map(p => [p[0], p[1] + 14]), 5.5, { seed: 8 }); }
  if (course === 'frost') { const row = L => { for (const [t, y, l, g, w] of L) M.chunk(C, up(t, y), g, l, w, { seed: Math.round(t * 90) + l }); }; row([[0.08, -2, 64, -112, 24], [0.2, 0, 82, -84, 28], [0.42, 0, 56, -106, 26], [0.6, 0, 50, -76, 20], [0.8, 0, 38, -108, 18]]); F.solid(() => { for (const [t, y, x, h] of [[0.12, -8, 34, 13], [0.32, -10, 40, 11], [0.55, -8, 36, 12], [0.76, -7, 30, 9], [0.93, -6, 18, 8]]) M.rime(C, up(t, y), x, h, { seed: Math.round(t * 50), fr: 0, a: -20 }); }); row([[0.02, -10, 34, -70, 20], [0.14, -14, 40, -58, 19], [0.3, -10, 44, -120, 22], [0.35, -12, 26, -64, 16], [0.52, -10, 30, -54, 18], [0.7, -8, 28, -122, 15], [0.9, -8, 24, -72, 13]]); }
  F.eyes();
  const m = him7(C, null, [], { torso: 10, head: 2 }, { p: [268, 842], k: 1.14, course, bag: false, lit: { rim: cl } }, (at, s) => ({ n: { to: w0, grip: X.ang(w0, b) / X.D2, bend: 1, len: 1.05 }, f: { to: [at[0] + 60 * s, at[1] - 40 * s], bend: 1 } }));
  m.draw(); const w = m.wr_n, d = X.ang(w, b); X.match17(C, [w[0] - Math.cos(d) * 34, w[1] - Math.sin(d) * 34], [b[0] - 4, b[1] - 2], 11, course); m.top('n'); m.eye(); m.veins('n');
  PV.halo(C, [b[0] + 8, b[1]], 60, 0.55, cl); if (course === 'fire') M.lick(C, course, [b[0] - 2, b[1] - 16], 40, { seed: 4 }); PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
