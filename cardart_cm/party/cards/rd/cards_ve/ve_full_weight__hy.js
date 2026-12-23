'use strict';
// Winepress. In a press house he has pulled the prop out from under the great beam of a lever press: it has come down across the round shield an armed foe holds over itself, and at its other end the grapes under it burst.
// Anchor: the beam, from the heap at the left to the shield at the right. Layers: room, posts -> heap, boards -> foe, its arm, shield -> beam -> tub -> him, prop, fists.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), BM = require('../parts_bm'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_full_weight', { land: [900, 230] }), c = C6.mustHouse(C, {}); const lit = '#ffd8a0';
  for (const [x, y, R] of [[505, 372, 44], [600, 372, 44]]) C6.caskEnd(C, [x, y], R);
  const T = t => [-30 + 1100 * t, 128 + 74 * t], w = 58;
  // the bed of the press: a stone trough, the heap, the board and blocks the beam bears on; the two posts its end turns between
  V.shade(C, 230, 560, 270, 20, 0.7); V.P(C, 'M54,498H400L424,552H34Z', V.grad(C, [[0, '#a89c88'], [1, '#6c6252']], { y1: 498, y2: 552 }), C6.ST(6)); V.P(C, 'M34,552H424V588H34Z', '#544a3e', C6.ST(6)); C.raw('<path d="M36,556H422" stroke="#d8ccb0" stroke-width="3" opacity="0.7"/>'); V.P(C, 'M74,504H384L394,524H64Z', '#4a1838', C6.ST(3)); C6.L(C, [[96, 512], [220, 508], [360, 512]], 3, '#e898c4', 0.7);
  C6.timber(C, [26, 590], [26, 40], 44, { seed: 8, k: 0.6 });
  C6.grapeHeap(C, 104, 350, 352, 506); C6.pressBasket(C, 96, 358, 398, 510);
  C6.timber(C, [76, 336], [378, 336], 34, { seed: 6 }); for (const x of [130, 228, 326]) C6.timber(C, [x, 318], [x, 288], 62, { seed: x }); C6.timber(C, [92, 270], [362, 270], 36, { seed: 12 }); C6.timber(C, [226, 254], [226, 166], 92, { seed: 14 });
  // the foe under it
  const c0 = [856, 266], F = V.foe(C, [902, 604], 306, -1, { bend: [16, -26, 6, 10, 10], L: [700, 260], lit, eyes: 'wide', seed: 5, far: null, pre: null });
  // the shield tilted up over its head: we see its inner side, boards, rim, the strap round the forearm and the grip in the fist
  BM.bucklerBack(C, c0, 104, 50, -9, { seed: 4 });
  // the beam
  const B = C6.timber(C, T(0), T(1), w, { seed: 21 }); for (const t of [0.985, 0.62]) { const a = T(t); for (const [z, col] of [[26, INK], [18, '#6c6a68']]) C.raw(`<path d="M${f(B.Q(B.l * t, -w / 2)[0])},${f(B.Q(B.l * t, -w / 2)[1])}L${f(B.Q(B.l * t, w / 2)[0])},${f(B.Q(B.l * t, w / 2)[1])}" stroke="${col}" stroke-width="${z}"/>`); void a; }
  C6.timber(C, [70, 600], [70, 30], 44, { seed: 9 });
  F.arm(F.sh(1), [812, 384], [c0[0] - 14, c0[1] + 18], null); { const q = [[c0[0] - 48, c0[1] + 34], [c0[0] - 26, c0[1] + 46], [c0[0] + 2, c0[1] + 28]]; C6.L(C, q, 19, INK); C6.L(C, q, 12, '#9a6438'); C6.L(C, q.map(p => [p[0], p[1] - 3]), 2.6, '#e8b478'); } F.grip([c0[0] - 10, c0[1] + 2], 4, 1.05);
  C6.foeSword(C, F, F.sh(-1), [992, 446], [1034, 372], -66, 190, 12);
  // must running down through the slats, thin spray at the edge of the board
  C6.mustRuns(C, 104, 350, 392, 508); for (const [p, a0, n, q] of [[[354, 366], -38, 30, 4], [[364, 414], -16, 16, 6], [[100, 366], -140, 20, 8]]) C6.spray(C, p, a0, n, { seed: q });
  C6.crunch(C, [860, 219], 104, { a: 4, n: 10 }); { const n = [728, 205]; C6.timber(C, [n[0] - 40, n[1] + 14], [n[0] + 38, n[1] + 19], 28, { seed: 15 }); V.P(C, V.pl([[n[0] - 16, n[1] + 34], [n[0] - 4, n[1] + 12], [n[0] + 12, n[1] + 13], [n[0] + 22, n[1] + 36]]), '#24120a', C6.ST(4)); C6.L(C, [[n[0] - 11, n[1] + 30], [n[0] - 2, n[1] + 16]], 3.4, '#ffe0a0', 0.9); for (const [x, y, l, t] of [[-26, 46, 16, 40], [30, 48, 18, -30], [4, 44, 12, 80]]) C6.L(C, [[n[0] + x, n[1] + y], [n[0] + x + Math.cos(t) * l, n[1] + y + Math.sin(t) * l]], 3.4, '#f0cc90'); }
  V.P(C, 'M372,520L436,526L442,540L372,538Z', '#8a7e6a', C6.ST(5)); C6.sheetFall(C, 408, 438, 534, 566, { dx: 8 }); C6.woodTub(C, [434, 640], 66, 76); 
  const at = [588, 452], sc = 0.76, G = t => M.lerp([724, 250], [556, 650], t), g = C6.dg(G(1), G(0));
  const R = M.monk(C, { torso: -9, head: 8 }, { at, scale: sc, lit: { rim: '#d8b888', dx: -4 } }, { n: { to: M.add(G(0.47), [-9, -3]), grip: g, bend: 1 }, f: { to: M.add(G(0.26), [-9, -2]), grip: g, bend: 1 } });
  C6.inked(C, () => R.draw(), { k: 1.12 }); C6.timber(C, G(1), G(0), 23, { seed: 30 }); V.bright(C, 1.12, () => { R.top('f', ['hand']); R.top('n', ['hand']); });
  return C.svg(); };
