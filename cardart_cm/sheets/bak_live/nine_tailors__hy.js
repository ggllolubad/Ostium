'use strict';
// Running Sand (hx-J 2026-12-22). A paved court in late sun with a sundial in it. She leans at her ease on the frame of an hour-glass taller than she is -> its lower bulb has cracked through and the sand runs out, heaps, and goes across the flags in one long tongue -> its edge is already at the hems of three foes, who draw back from it.
// Anchor: the great glass and its running sand. Layers: court, sundial -> foes -> sand -> her -> glass -> pour -> her hand on the post.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O3 = require('../parts_or3'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('nine_tailors', { land: [560, 500] }), lit = '#fff0c4'; J.dialCourt(C); J.sundial4(C, [528, 442], 150);
  const o = { L: [900, 80], lit, eyes: 'wide', rimW: 4, alw: 3.4 };
  { const M = Y.foe(C, [[404, 494], [398, 438], [392, 384], [382, 336], [370, 310]], 0.5, 1, { ...o, seed: 4, head: 6 }); M.arm([370, 358], [344, 396], [346, 432], 'open', true); M.cleaver([398, 358], [440, 384], [450, 342], -78, 1, 1); }
  { const M = Y.foe(C, [[252, 538], [244, 470], [236, 404], [222, 344], [208, 312]], 0.6, 1, { ...o, seed: 8, head: 10 }); M.arm([210, 374], [178, 424], [182, 468], 'open', true); J.up(C, M, [242, 376], [294, 420], [284, 366]); }
  { const M = Y.foe(C, [[94, 594], [88, 510], [82, 428], [74, 352], [66, 312]], 0.74, 1, { ...o, seed: 6, head: 14 }); M.arm([52, 392], [22, 460], [30, 516], 'open', true); J.up(C, M, [96, 392], [150, 446], [138, 382]); }
  const g = { p: [690, 596], H: 520, W: 112 }, up = { up: 0.3, lo: 0.52, broken: -0.95, thread: true };
  J.sandFlood(C, [[704, 566], [640, 548], [560, 534], [480, 512], [424, 498], [392, 502], [414, 518], [356, 528], [292, 538], [250, 548], [280, 562], [220, 572], [150, 584], [98, 598], [150, 608], [300, 606], [450, 604], [640, 612], [720, 608]], null);
  const s = 1.06, oo = { at: [986, 398], scale: s, mirror: true, hide: ['pin', 'poppet'] };
  const R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 6, head: -6, skirt: 22 }, oo, { n: [790, 268], f: [792, 392], feet: { n: [944, 590], f: [1040, 588] } }, { back: 32 }); H.shade(C, 990, 596, 130); J.litClean(C, R, { dx: 7, dy: 4, rim: lit });
  H.shade(C, g.p[0], g.p[1], 150, 14); const G = O3.sandGlass(C, g.p, g.H, g.W, up);
  J.sandPour(C, [G.hole[0] - 6, G.hole[1] + 12], [560, 552], 13); J.sandHeap(C, [554, 594], 84, 58); J.glassBits(C, [[498, 586, 15, 20], [610, 602, 18, 130], [474, 566, 10, 70], [636, 588, 11, -30]]);
  R.top(['hand_f']); R.top(['hand_n']);
  return C.svg();
};
