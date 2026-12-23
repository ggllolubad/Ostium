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
  const c0 = [852, 266], k = 0.46, sp = [[926, 520], [930, 474], [914, 424], [900, 384], [894, 360]], fo = { L: [700, 260], lit, eyes: 'wide', seed: 5, far: null, near: null, w: [112, 96, 84, 80, 42] };
  // legs bent under the load, both boots flat on the flags; the robe hitched to the knee
  V.shade(C, 896, 598, 130, 12, 0.75); { const M0 = PV.cloak(C, { spine: sp.map((p, i) => [-600 + i, i * 10]), k: 0.1, shadow: false, L: [700, 260], lit }); BM.foeLeg(C, M0, [946, 484], [964, 536], [984, 578], 172, 0.56); BM.foeLeg(C, M0, [906, 486], [852, 524], [862, 580], 178, 0.6); }
  const F = require('../parts_x2').foe(C, sp, k, -1, { ...fo, shadow: false });
  // the shield tilted up over its head: we see its inner side, boards, rim and grip bar
  BM.bucklerBack(C, c0, 104, 50, -9, { seed: 4 });
  // the beam
  const B = C6.timber(C, T(0), T(1), w, { seed: 21 }); for (const t of [0.985, 0.62]) { const a = T(t); for (const [z, col] of [[26, INK], [18, '#6c6a68']]) C.raw(`<path d="M${f(B.Q(B.l * t, -w / 2)[0])},${f(B.Q(B.l * t, -w / 2)[1])}L${f(B.Q(B.l * t, w / 2)[0])},${f(B.Q(B.l * t, w / 2)[1])}" stroke="${col}" stroke-width="${z}"/>`); void a; }
  C6.timber(C, [70, 600], [70, 30], 44, { seed: 9 });
  // its arm lies along the boards: elbow low at the rim, forearm under the strap, the fist shut round the grip bar
  { const el = [786, 326], wr = [872, 262], a = C6.dg(el, wr), g = C6.FR(wr, a + 90), sh = F.at(25.5, 0.55), bar = (p, q, w, c) => { C6.L(C, [p, q], w + 7, INK); C6.L(C, [p, q], w, c); C6.L(C, [p, q].map(e => [e[0] - 2, e[1] - 2]), w * 0.22, '#f0cc98', 0.9); };
    bar(g(-30, 2), g(28, 2), 12, '#9a6438'); for (const x of [-31, 29]) { const p = g(x, 2); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="6.4" fill="#c8d0d4" stroke="${INK}" stroke-width="3"/>`); }
    F.arm(sh, el, [wr[0] - 6, wr[1] + 4], null); F.grip(wr, a - 90, 1.05);
    const t = C6.FR(M.lerp(el, wr, 0.46), a + 90), st = [t(-29, 0), t(-14, -5), t(4, -6), t(28, 0)]; C6.L(C, st, 21, INK); C6.L(C, st, 14, '#a86c3c'); C6.L(C, st.map(p => [p[0] - 3, p[1] - 3]), 2.6, '#f0c088', 0.9); for (const x of [-27, 26]) { const p = t(x, 0); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4.4" fill="#e0e4e4" stroke="${INK}" stroke-width="2.4"/>`); } }
  C6.foeSword(C, F, F.at(25, -0.5), [990, 440], [1034, 372], -66, 190, 12);
  // must running down through the slats, thin spray at the edge of the board
  C6.mustRuns(C, 104, 350, 392, 508); for (const [p, a0, n, q] of [[[354, 366], -38, 30, 4], [[364, 414], -16, 16, 6], [[100, 366], -140, 20, 8]]) C6.spray(C, p, a0, n, { seed: q });
  C6.crunch(C, [860, 219], 104, { a: 4, n: 10 }); { const n = [728, 205]; C6.timber(C, [n[0] - 40, n[1] + 14], [n[0] + 38, n[1] + 19], 28, { seed: 15 }); V.P(C, V.pl([[n[0] - 16, n[1] + 34], [n[0] - 4, n[1] + 12], [n[0] + 12, n[1] + 13], [n[0] + 22, n[1] + 36]]), '#24120a', C6.ST(4)); C6.L(C, [[n[0] - 11, n[1] + 30], [n[0] - 2, n[1] + 16]], 3.4, '#ffe0a0', 0.9); for (const [x, y, l, t] of [[-26, 46, 16, 40], [30, 48, 18, -30], [4, 44, 12, 80]]) C6.L(C, [[n[0] + x, n[1] + y], [n[0] + x + Math.cos(t) * l, n[1] + y + Math.sin(t) * l]], 3.4, '#f0cc90'); }
  V.P(C, 'M372,520L436,526L442,540L372,538Z', '#8a7e6a', C6.ST(5)); C6.sheetFall(C, 408, 438, 534, 566, { dx: 8 }); C6.woodTub(C, [434, 640], 66, 76); 
  const at = [588, 452], sc = 0.76, G = t => M.lerp([724, 250], [556, 650], t), g = C6.dg(G(1), G(0));
  const R = M.monk(C, { torso: -9, head: 8 }, { at, scale: sc, lit: { rim: '#d8b888', dx: -4 } }, { n: { to: M.add(G(0.47), [-9, -3]), grip: g, bend: 1 }, f: { to: M.add(G(0.26), [-9, -2]), grip: g, bend: 1 } });
  C6.inked(C, () => R.draw(), { k: 1.12 }); C6.timber(C, G(1), G(0), 23, { seed: 30 }); V.bright(C, 1.12, () => { R.top('f', ['hand']); R.top('n', ['hand']); });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
