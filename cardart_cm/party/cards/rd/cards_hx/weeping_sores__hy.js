'use strict';
// Weeping Sores (hx-b3 2026-12-22). Before the shut gate of a leper-house on a wet green day. The foe's robe is open down its side from armpit to hip, its arm flung up out of the way -> she draws off the long stained bandage, one hand high -> under it the bared flank is raw: six open sores, each weeping yellow and red down over the next.
// Anchor: the flank. Layers: gate -> foe -> bared flesh, sores -> cloth edge -> its arms -> her -> bandage -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), HX = require('../parts_hx'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('weeping_sores', { land: [740, 400] }), L = [420, 60], lit = '#e4ecc0'; H.leperGate(C);
  const M = Y.foe(C, [[866, 800], [872, 640], [876, 480], [872, 330], [846, 236]], 1.36, -1, { L, lit, eyes: 'wide', seed: 5, head: -10, rimW: 4.6, alw: 4, near: { sh: [916, 330], el: [1052, 270], wr: [984, 132], hand: 'open', flip: true }, far: { sh: [800, 330], el: [690, 356], wr: [664, 258], hand: 'open', flip: true } });
  const fl = [[768, 344], [812, 330], [872, 334], [914, 356], [930, 430], [926, 520], [914, 640], [778, 640], [760, 540], [758, 430]], fd = smooth(fl, true, 0.8);
  C.raw(`<path d="${fd}" fill="#040303" stroke="#040303" stroke-width="22"/>`); X.body(C, fd, { col: '#a08876', dark: '#2c1c20', lite: '#f4e8c4', w: 5, r: 30, sh: [-14, 8], inside: () => { for (const q of [[[764, 380], [820, 402], [900, 388]], [[760, 446], [830, 470], [920, 452]], [[764, 512], [830, 540], [926, 520]]]) { X.line(C, q, 13, '#5c4444', 0.45, 'filter="url(#soft)"'); X.line(C, q.map(p => [p[0], p[1] - 11]), 5, '#f4e4c8', 0.4, 'filter="url(#soft)"'); } A.veinTree(C, [922, 370], 150, 130, 4, { seed: 4, cols: ['#4a2434', '#7a4450'], op: 0.6 }); A.veinTree(C, [924, 520], 200, 120, 4, { seed: 7, cols: ['#4a2434', '#7a4450'], op: 0.6 }); } });
  for (const [x, y, a, b, d, w, k] of [[890, 376, 22, 14, 60, 50, 3], [812, 384, 36, 19, -14, 60, 5], [872, 456, 44, 24, 20, 70, 9], [796, 500, 24, 17, 70, 46, 11], [886, 548, 30, 18, -20, 40, 13]]) H.ulcer(C, [x, y], a, b, d, w, k);
  for (const [q, w] of [[[[762, 334], [752, 420], [754, 520], [770, 640]], [16, 24, 22, 14]], [[[916, 344], [944, 430], [946, 520], [926, 650]], [14, 24, 26, 18]]]) { const d = A.ribD(q, w, 40, 0.1, 5); C.raw(`<path d="${d}" fill="#0c0807" stroke="${lit}" stroke-width="3.6"/>`); X.line(C, q.map(p => [p[0] + 3, p[1]]), 2, '#5c5440', 0.6); }
  // what is still wound round it, lower down
  H.linen(C, [[752, 588], [840, 606], [944, 584]], 44, { end: false, stains: [[0.3, 16], [0.7, 20]], seed: 7 });
  const o = { at: [206, 470], scale: 1.3, hide: ['pin', 'poppet'] }, gn = [440, 214], gf = [562, 352], R = U.fit(C, 'hexweaver', { torso: 0, head: 2 }, o, { n: gn, f: gf }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  H.linen(C, [[812, 556], [764, 548], [690, 492], [616, 412], gf, [506, 278], gn, [412, 250], [404, 330], [428, 410], [414, 490]], 50, { tw: [0.36, 0.74], stains: [[0.06, 22], [0.14, 18, 'pus'], [0.22, 24], [0.31, 16], [0.5, 20], [0.62, 16, 'pus'], [0.84, 20], [0.94, 16]], seed: 4 });
  R.top(['hand_f']); R.top(['hand_n']);
  return C.svg();
};
