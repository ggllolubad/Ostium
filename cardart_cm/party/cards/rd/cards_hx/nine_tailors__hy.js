'use strict';
// Running Sand (hx-J 2026-12-22). A paved court in late sun with a sundial in it. She leans at her ease on the frame of an hour-glass taller than she is -> its lower bulb has cracked through and the sand runs out, heaps, and goes across the flags in one long tongue -> its edge is already at the hems of three foes, who draw back from it.
// Anchor: the great glass and its running sand. Layers: court, sundial -> foes -> sand -> her -> glass -> pour -> her hand on the post.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O3 = require('../parts_or3'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hxz'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('nine_tailors', { land: [560, 500] }), lit = '#fff0c4'; J.dialCourt(C); J.sundial4(C, [528, 442], 150);
  const o = { L: [900, 80], lit, eyes: 'wide', rimW: 4, alw: 3.4 };
  { const M = Y.foe(C, [[404, 494], [398, 438], [392, 384], [382, 336], [370, 310]], 0.5, 1, { ...o, seed: 4, head: 6 }); M.arm([370, 358], [344, 396], [346, 432], 'open', true); M.cleaver([398, 358], [440, 384], [450, 342], -78, -1, 1); }
  { const M = Y.foe(C, [[252, 538], [244, 470], [236, 404], [222, 344], [208, 312]], 0.6, 1, { ...o, seed: 8, head: 10 }); M.arm([210, 374], [178, 424], [182, 468], 'open', true); J.up(C, M, [242, 376], [294, 420], [284, 366]); }
  { const M = Y.foe(C, [[94, 594], [88, 510], [82, 428], [74, 352], [66, 312]], 0.74, 1, { ...o, seed: 6, head: 14 }); M.arm([52, 392], [22, 460], [30, 516], 'open', true); J.up(C, M, [96, 392], [150, 446], [138, 382]); }
  const g = { p: [690, 596], H: 520, W: 112 }, up = { up: 0.3, lo: 0.52, broken: -0.95, thread: true };
  require('../parts_hxw').softSand(C, [[700, 560], [636, 544], [560, 530], [500, 512], [440, 506], [404, 518], [368, 534], [310, 544], [262, 556], [206, 568], [158, 580], [140, 594], [176, 606], [300, 612], [450, 610], [640, 614], [716, 606]], {});
  const s = 1.06, oo = { at: [986, 376], scale: s, mirror: true, hide: ['pin', 'poppet'] };
  const R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 6, head: -6, skirt: 22 }, oo, { n: [790, 268], f: [792, 392], feet: { n: [944, 566], f: [1040, 562] } }, { back: 32 }); H.shade(C, 926, 592, 70, 9, 0.8); H.shade(C, 1022, 588, 70, 9, 0.8); J.litClean(C, R, { dx: 7, dy: 4, rim: lit }); Z.firmFeet(C, R);
  H.shade(C, g.p[0], g.p[1], 150, 14); const G = require('../parts_pvr').patched('./parts_or3', [ ['if (top) A.tube(C, [Q(0, cap), Q(0, H - cap)]', 'if (0) A.tube(C, [Q(0, cap), Q(0, H - cap)]'], // no rear post: it stood behind the glass like a rod through it
    // the hole is full of the sand it lets out: darker, sliding to the break, only the broken rim pale; the falling thread ends on the heap in a small dimple
    ['fill="#1c0e06" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>', 'fill="${lg(C, [[0, "#6c451a"], [0.5, "#a87830"], [1, "#e0b45c"]], hole[0], hole[1] - R * 0.4, hole[0], hole[1] + R * 0.4)}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>'],
    ['e = [n[0], Q(0, Y(-0.9))[1]]', 'e = [n[0], Q(0, Y(-1 + 0.98 * lo))[1] - 13]'], ["n, L2(n, e, 0.5), e], 3.4, sand[0]); });", "n, L2(n, e, 0.5), e], 3.4, sand[0]); line(C, [[e[0] - 13, e[1] + 1], [e[0], e[1] + 6], [e[0] + 13, e[1] + 1]], 3, sand[2]); });"]]).sandGlass(C, g.p, g.H, g.W, up);
  J.sandPour(C, [G.hole[0] - 6, G.hole[1] + 12], [558, 552], 12); Z.sandCone(C, [552, 596], 100, 66);  J.glassBits(C, [[498, 586, 15, 20], [610, 602, 18, 130], [474, 566, 10, 70], [636, 588, 11, -30]]);
  R.top(['hand_f']); R.top(['hand_n']);
  return C.svg();
};
