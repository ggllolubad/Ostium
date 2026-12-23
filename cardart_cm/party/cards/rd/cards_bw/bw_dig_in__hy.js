'use strict';
// Dig In (batch bw-A, redrawn 2026-12-22). The floor of a great church, seen from low down, the east window blazing behind. A foe has come up the nave with a squared beam and drives it at his door with all its weight ->
// he gives way by inches: the door's foot has gone down through the paving and ploughs a furrow the length of the beam, flagstones standing up along it like broken ice and heaped before his heels ->
// and there it stops. Anchor: the furrow and the door's foot in it. Layers: nave -> foe -> furrow (back) -> him -> door -> his fingers -> beam -> furrow (front) -> stone flying.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), OE = require('../parts_grip'), Z = require('../parts_bw5'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_dig_in', { land: [500, 540] }), L = [770, 200], lit = '#ffe8b4', G1 = '#9c988e'; Z.churchAisle(C, { v: [800, 372] });
  // the way he has been pushed: a trench through the paving from under the foe to the door's foot
  F2.furrowTrench(C, [[470, 566], [640, 548], [800, 532], [930, 518]], [[470, 612], [650, 588], [810, 560], [934, 534]], { seed: 6 });
  for (const [s, t, sd] of [[[[716, 520], [786, 486], [806, 512], [742, 540]], [5, 17], 21], [[[838, 508], [884, 478], [906, 500], [866, 522]], [5, 14], 23], [[[618, 542], [672, 500], [700, 520], [650, 556]], [7, 20], 24]]) Z.flag(C, s, t, { seed: sd, col: G1, lit: '#f4f0e0' });
  Z.soft(C, 1010, 592, 140, 12, 0.6); const F = Y.foe(C, [[1064, 588], [1054, 486], [1024, 384], [984, 300], [960, 264]], 0.92, -1, { L, lit, eyes: 'open', seed: 9, head: 2, rimW: 4 });
  const R = W.him(C, { torso: 20, head: -10 }, { at: [198, 350], scale: 0.9, feet: { n: [66, 552], f: [296, 556] } }, { n: { to: [396, 404], len: 1.7, bend: 1 }, f: { to: [386, 246], len: 1.75, bend: 1 } });
  R.shadow(600); F2.noFists(C, R, () => R.draw());
  const q = [[384, 116], [552, 84], [590, 580], [424, 620]]; Z.hisDoor(C, q, { edge: 'l', th: [-26, -8], kn: 'r', lx: 1 });
  OE.overEdge(C, [394, 246], 2, 1.2); OE.overEdge(C, [407, 404], 2, 1.2);
  // the ram: its iron shoe seated in the plank it has stove in; the foe carries it level with its chest, on both hands
  const b0 = [1150, 400], b1 = [508, 352], at = x => b1[1] + (x - b1[0]) * (b0[1] - b1[1]) / (b0[0] - b1[0]); F2.dentAt(C, [496, 356], 27, 62);
  F.arm([1056, 372], [1122, 482], [1062, 448], null); F.arm([984, 362], [924, 494], [874, 440], null); C.raw(`<path d="M900,392L980,380L960,450L926,470L904,446Z" fill="${F.col}"/>`);
  Z.timber(C, b0, b1, 34); { const y = b1[1]; F2.body(C, F2.PL([[500, y - 34], [560, y - 30], [562, y + 30], [502, y + 27], [494, y - 4]]), { col: '#5c6269', dark: '#0c0d10', lite: '#f4ecd8', w: 6, r: 9 }); F2.line(C, [[504, y - 18], [558, y - 14]], 3, '#ffffff', 0.7); for (const e of [[548, y - 16], [549, y + 16]]) F2.riv(C, e, 5); }
  for (const [x, w] of [[1056, [1072, 462]], [866, [884, 462]]]) F2.cupHand(C, [x, at(x) + 24], 46, 0.92, { col: F.col, rim: lit, thumb: false, wrist: w });
  for (const [x, y, w, n, sd] of [[470, 606, 80, 14, 5], [660, 606, 90, 12, 8], [800, 584, 90, 10, 9], [330, 606, 50, 7, 11]]) F2.pebbles(C, x, y, w, n, sd);
  // paving stones thrown out along the near side and heaped before the door's foot
  for (const [s, t, sd] of [[[[356, 612], [386, 560], [478, 548], [462, 604]], [10, 22], 3], [[[520, 640], [540, 588], [640, 598], [634, 640]], [-10, 18], 12], [[[676, 604], [742, 582], [792, 606], [730, 628]], [2, 20], 15], [[[828, 572], [876, 556], [914, 574], [868, 590]], [2, 16], 17]]) Z.flag(C, s, t, { seed: sd, col: G1, lit: '#f4f0e0' });
  return C.svg();
};
