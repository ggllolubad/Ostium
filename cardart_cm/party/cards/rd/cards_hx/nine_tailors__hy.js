'use strict';
// Running Sand (hx-J 2026-12-22). A paved court in late sun with a sundial in it. She leans at her ease on the frame of an hour-glass taller than she is -> its lower bulb has cracked through and the sand runs out, heaps, and goes across the flags in one long tongue -> its edge is already at the hems of three foes, who draw back from it.
// Anchor: the great glass and its running sand. Layers: court, sundial -> foes -> sand -> her -> glass -> pour -> her hand on the post.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O3 = require('../parts_or3'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('nine_tailors', { land: [560, 500] }), lit = '#fff0c4'; J.dialCourt(C); J.sundial4(C, [528, 442], 150);
  const o = { L: [900, 80], lit, eyes: 'wide', rimW: 4, alw: 3.4 };
  { const M = Y.foe(C, [[384, 496], [376, 438], [368, 378], [354, 326], [340, 298]], 0.55, 1, { ...o, seed: 4, head: 6 }); M.arm([344, 350], [314, 392], [316, 432], 'open', true); M.cleaver([374, 350], [420, 376], [430, 330], -78, 1, 1); }
  { const M = Y.foe(C, [[242, 540], [232, 466], [220, 390], [204, 324], [188, 288]], 0.68, 1, { ...o, seed: 8, head: 10 }); M.arm([192, 358], [156, 412], [158, 464], 'open', true); J.up(C, M, [226, 358], [286, 396], [292, 336]); }
  { const M = Y.foe(C, [[84, 594], [74, 500], [66, 406], [56, 322], [48, 276]], 0.84, 1, { ...o, seed: 6, head: 14 }); M.arm([34, 372], [2, 448], [14, 512], 'open', true); J.up(C, M, [84, 366], [138, 430], [128, 356]); }
  const g = { p: [690, 596], H: 520, W: 112 }, up = { up: 0.3, lo: 0.52, broken: -0.95, thread: true };
  J.sandFlood(C, [[704, 566], [640, 548], [560, 534], [480, 512], [424, 498], [392, 502], [414, 518], [356, 528], [292, 538], [250, 548], [280, 562], [220, 572], [150, 584], [98, 598], [150, 608], [300, 606], [450, 604], [640, 612], [720, 608]], null);
  const s = 1.06, oo = { at: [986, 398], scale: s, mirror: true, hide: ['pin', 'poppet'] };
  const R = U.fit(C, 'hexweaver', { torso: 6, head: -6, skirt: 22 }, oo, { n: [790, 268], f: [1062, 392], feet: { n: [944, 590], f: [1040, 588] } }); H.shade(C, 990, 596, 130); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  H.shade(C, g.p[0], g.p[1], 150, 14); const G = O3.sandGlass(C, g.p, g.H, g.W, up);
  J.sandHeap(C, [556, 592], 82, 60); J.sandPour(C, [G.hole[0] - 6, G.hole[1] + 12], [562, 536], 13); J.glassBits(C, [[498, 586, 15, 20], [610, 602, 18, 130], [474, 566, 10, 70], [636, 588, 11, -30]]);
  R.top(['hand_n']);
  return C.svg();
};
