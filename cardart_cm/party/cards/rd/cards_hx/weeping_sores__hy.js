'use strict';
// Weeping Sores (hx-b3 2026-12-22). Before the shut gate of a leper-house on a wet green day. The foe's robe is open down its side from armpit to hip, its arm flung up out of the way -> she draws off the long stained bandage, one hand high -> under it the bared flank is raw: six open sores, each weeping yellow and red down over the next.
// Anchor: the flank. Layers: gate -> foe -> bared flesh, sores -> cloth edge -> its arms -> her -> bandage -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), HX = require('../parts_hx'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('weeping_sores', { land: [740, 400] }), L = [420, 60], lit = '#e4ecc0'; H.leperGate(C); { const X1 = X; X1.block(C, 30, 296, 132, 338, { col: '#7c7f66', dark: '#1c1c14', lite: '#d8dcb0' }); }
  const M = Y.foe(C, [[866, 800], [872, 640], [876, 480], [872, 330], [846, 236]], 1.36, -1, { L, lit, eyes: 'wide', seed: 5, head: -10, rimW: 4.6, alw: 4, near: { sh: [916, 330], el: [1052, 270], wr: [984, 132], hand: 'open', flip: true }, far: { sh: [800, 330], el: [690, 356], wr: [664, 258], hand: 'open', flip: true } });
  H.tornRobe(C, [[934, 336], [876, 362], [830, 408], [790, 460], [764, 528], [752, 616]], [[934, 336], [952, 398], [934, 462], [904, 516], [870, 566], [828, 640], [756, 616]], d => {
    C.raw(`<path d="${d}" fill="${H.lg(C, [[0, '#4c4848'], [0.3, '#b4aca0'], [0.55, '#a49c94'], [1, '#2c282c']], [0, 0, 1, 0.35])}"/>`);
    for (const q of [[[800, 400], [862, 424], [960, 398]], [[780, 456], [850, 482], [950, 458]], [[762, 516], [830, 544], [930, 522]], [[750, 574], [810, 602], [900, 584]]]) { X.line(C, q, 12, '#3a3438', 0.42, 'filter="url(#soft)"'); X.line(C, q.map(p => [p[0], p[1] - 12]), 5, '#e4dccc', 0.35, 'filter="url(#soft)"'); }
    A.veinTree(C, [944, 420], 160, 110, 3.4, { seed: 4, cols: ['#3c3048', '#5c4c64'], op: 0.55 });
    for (const [q, w, k, y] of [[[[884, 492], [886, 532], [880, 580]], 6, 3, 0], [[[848, 500], [846, 556], [838, 606]], 5, 5, 1], [[[904, 392], [908, 416], [905, 440]], 3.6, 7, 0]]) H.bloodRun(C, q, w, k, y ? { ink: '#4a4412', col: '#c8bc60', lite: '#ffffe0', dot: '#ffffff' } : {});
    H.sunkSores(C, [[854, 474, 40, 26, -40], [888, 446, 26, 19, 10], [824, 504, 21, 13, -64], [872, 492, 24, 15, 40]], { seed: 5 }); H.sunkSores(C, [[906, 384, 11, 7, 20]], { seed: 8 }); H.sunkSores(C, [[800, 566, 15, 9, -50], [816, 582, 7, 5, 0]], { seed: 9 }); });
  const o = { at: [206, 470], scale: 1.3, hide: ['pin', 'poppet', 'hand_f'] }, gn = [440, 214], gf = [562, 352], R = U.fit(C, 'hexweaver', { torso: 0, head: 2 }, o, { n: gn, f: gf }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  H.linen(C, [[836, 486], [790, 474], [718, 452], [636, 398], gf, [506, 278], gn, [412, 250], [404, 330], [428, 410], [414, 490]], 50, { tw: [0.36, 0.74], stains: [[0.02, 20], [0.08, 22], [0.14, 18, 'pus'], [0.22, 24], [0.31, 16], [0.5, 20], [0.62, 16, 'pus'], [0.84, 20], [0.94, 16]], seed: 4 });
  // where it is still stuck: its end sunk in the big sore, wet threads drawn up between
  for (const [a, b] of [[[822, 504], [806, 494]], [[838, 508], [822, 498]], [[846, 456], [828, 462]], [[832, 462], [814, 460]]]) { X.line(C, [a, U.L2(a, b, 0.5).map((v, i) => v + (i ? 4 : 0)), b], 5, '#3c080a'); X.line(C, [a, U.L2(a, b, 0.5).map((v, i) => v + (i ? 4 : 0)), b], 2.6, '#d05a48'); }
  { const HU = require('../parts_hxu'); HU.farFist(C, R, 1.3, {}); require('../parts_hxr').wraps(C, R.J('hand_f'), U.ang(R.J('forearm_f'), R.J('hand_f')), 18, { n: 3 }); } R.top(['hand_n']);
  return C.svg();
};
