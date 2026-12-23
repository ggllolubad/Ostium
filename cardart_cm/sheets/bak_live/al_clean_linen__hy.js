'use strict';
// Clean Linen (repair 2026-12-22). A wash house in the morning, sheets on the poles, the copper steaming. He has been cut on the far arm; he holds it out level and has wound it tight in boiled linen from the elbow
// up, turn lapping turn -> his near fist hauls the end down hard -> the blood has come through in one soft stain and stopped there. A tub of clean rolls stands by on the bench.
// Anchors: the turns go round the sleeve of the arm that is drawn (its own shoulder and elbow); the end leaves from under the last turn and goes through the near fist.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), A2 = require('../parts_al2'), A5 = require('../parts_al5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_clean_linen', { land: [560, 270] });
  M4.lay(C, () => A5.washHouse(C), { wash: ['#0a0b0c', 0.3], pool: [520, 270, 420, '#fff0cc', 0.2], dim: 0.55, soften: 1.1 });
  // the bench with the tub of rolled linen
  { const W = { col: '#7a5a3c' }; void W; A2.shadow(C, 908, 604, 190, 14, 0.7); for (const x of [776, 1016]) A5.poly(C, [[x, 496], [x + 30, 496], [x + 36, 606], [x - 6, 606]], '#4e3724', 4.4); A5.poly(C, [[748, 470], [1052, 470], [1076, 492], [724, 492]], '#a07c54', 4.6); A5.poly(C, [[724, 492], [1076, 492], [1076, 514], [724, 514]], '#6a4c30', 4.6); A5.line(C, [[750, 480], [900, 482], [1040, 480]], 2, '#d8b484', 0.5);
    C.raw('<ellipse cx="892" cy="484" rx="92" ry="9" fill="#000" opacity="0.5" filter="url(#soft)"/>'); const v = A5.staveTub(C, [884, 480], 84, 92, { e: 0.2, inside: '#1a120a' }), t = v.top.c; C.raw(`<g>`); for (const [x, y, R, a] of [[-6, -38, 19, -14], [-54, -20, 21, -10], [14, -18, 21, -22], [-34, 4, 21, 6]]) A5.roll(C, [t[0] + x, t[1] + y], R, 0.94, { a }); C.raw('</g>');
    const q = v.ring(92, -1, 1, 30), q2 = v.ring(70, -1, 1, 30); C.raw(`<path d="${A5.PL([...q, ...q2.reverse()])}" fill="#8a6540" stroke="${INK}" stroke-width="4"/>`); for (let i = -6; i <= 6; i++) { const u = Math.sin(i / 7 * 1.5); C.raw(`<path d="${A5.PL([v.at(91, u), v.at(71, u)], false)}" stroke="#1a0f06" stroke-width="2.2" opacity="0.8"/>`); } C.raw(`<path d="${A5.PL(v.ring(90, -0.95, 0.4, 24), false)}" stroke="#e8c494" stroke-width="2.4" fill="none" opacity="0.6"/>`);
    A5.tail(C, [[t[0] - 62, t[1] - 4], [t[0] - 84, t[1]], [t[0] - 92, t[1] + 24], [t[0] - 86, t[1] + 54], [t[0] - 95, t[1] + 80]], 23, { seed: 6, fray: false }); }
  const o = { at: [236, 646], scale: 1.52, fore: [1, 1.3], lit: { dx: -6, dy: 5 } }, fA = { to: [618, 190], front: true, elbow: 1 }, pose = { torso: 5, head: 12 }, R0 = M4.man(C, pose, o, { f: fA, n: {} }), S = R0.f.S, E = R0.f.E, mid = [S[0] + (E[0] - S[0]) * 0.62, S[1] + (E[1] - S[1]) * 0.62], fist = [mid[0] - 26, mid[1] + 150], und = [mid[0] - 10, mid[1] + 20];
  const T = C2 => A5.tail(C2, [und, [(und[0] + fist[0]) / 2 + 3, (und[1] + fist[1]) / 2], [fist[0] + 2, fist[1]], [fist[0] - 8, fist[1] + 50], [fist[0] + 8, fist[1] + 96], [fist[0] + 2, fist[1] + 128]], 38, { seed: 4, fray: false });
  const R = M4.man(C, pose, o, { f: fA, n: { to: fist, grip: -80, held: T } }); R.put();
  const w = A5.wrap(C, R.f.S, R.f.E, { n: 6, t0: 0.38, t1: 0.86, h0: 41, h1: 39, slant: 0.5, bow: 13, dir: 1 }); A5.soak(C, w.at(0.52, 0.3), 13, w.clip, { a: 78, seed: 5 }); A5.soak(C, w.at(0.57, -0.02), 9, w.clip, { a: 20, seed: 8 }); A5.soak(C, w.at(0.5, 0.72), 7, w.clip, { a: 96, seed: 11 });
  return C.svg();
};
