'use strict';
// The Great Bell (hx-N 2026-12-22). A tidal river at dead low water, first light. A vast bronze bell, green with the sea, lies on its side half sunk in the mud. She stands under its lip, no taller than it, and swings her staff up against it with both hands -> the bell sounds: rings shiver out over every pool round it -> on the dyke across the river three foes stop where they are.
// Anchor: the bell. Layers: sky, dyke -> foes -> river, mud, pools -> bell -> mud at its foot -> staff -> her -> fists -> stroke.
const K = require('../r2kit'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), HU = require('../parts_hxu'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), H5 = require('../parts_hx5'), J = require('../parts_hx4'), Z = require('../parts_hx6'), Z7 = require('../parts_hx7'), N = require('../parts_hx8'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('the_great_bell', { land: [500, 220] }), lit = '#fff0c0'; N.tideRiver(C, { by: 246 });
  const o = { L: [330, 100], lit, eyes: 'wide', rimW: 3, alw: 2.8, shadow: false }, foe = (x, y, k, seed, head, fn, lean = 0) => fn(Y.foe(C, [[x, y], [x + 1, y - 122 * k], [x - 1 + lean * 0.4, y - 240 * k], [x - 8 + lean, y - 340 * k], [x - 26 + lean, y - 408 * k]], k, -1, { ...o, seed, head }), (a, b) => [x + a * k, y - b * k]);
  { const x = 88, y = 256, k = 0.31, q = (a, b) => [x + a * k, y - b * k], M = Y.foe(C, [[x, y], [x, y - 122 * k], [x, y - 240 * k], [x + 6, y - 340 * k], [x + 22, y - 408 * k]], k, 1, { ...o, seed: 4, head: 4 }); HS.swordK(C, M, q(-50, 312), q(-116, 220), q(-110, 120), 104, 62, 0.4); M.arm(q(50, 312), q(112, 214), q(96, 110), 'open'); }
  foe(886, 258, 0.33, 7, 6, (M, q) => Z7.overEars(C, M, q(50, 316), q(-50, 316)));
  foe(1006, 254, 0.31, 9, -4, (M, q) => { M.arm(q(-54, 312), q(-126, 240), q(-150, 140), 'open'); HS.swordK(C, M, q(50, 312), q(120, 230), q(150, 170), 20, 60, 0.4); }, 12);
  N.moorStake(C, [1072, 404], 96, 10, 8); N.moorStake(C, [1010, 380], 62, 8, -6);
  N.mudPool(C, [[336, 456], [400, 446], [470, 440], [520, 470], [452, 494], [400, 486], [352, 492], [322, 482], [290, 474], [318, 466]], [[470, 468, 190]]);
  Z.shade(C, 780, 530, 420, 40, 0.6);
  const B = N.bellDown(C, [566, 336], 236, 12, 420, { e: 0.42, inside: P => { const b = P(1, 190, 0.68), t = P(1, 72, 0.62), l = [b, [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2], t]; Z.line(C, l, 25, INK); Z.line(C, l, 18, '#4c5248'); Z.line(C, l.map(p => [p[0] - 5, p[1] - 3]), 3.4, '#b8c8a4', 0.6); J.ell(C, t[0], t[1], 74, 78, '#050908', 0.95, 'filter="url(#soft2)"'); J.ell(C, b[0], b[1], 36, 33, Z.rg(C, [[0, '#a8b498'], [0.4, '#5c6456'], [1, '#141814']], [b[0] - 12, b[1] - 14, 48]), 1, `stroke="${INK}" stroke-width="6"`); } });
  N.weed(C, B.P(0.9, 96), B.P(0.9, 132), 60, 5); N.weed(C, B.P(0.15, 60), B.P(0.15, 120), 56, 8);
  // the mud it has sunk into, wet along the bronze
  const m = [[470, 532], [512, 514], [560, 508], [630, 512], [710, 500], [800, 506], [900, 494], [990, 498], [1080, 486], [1150, 490]]; C.raw(`<path d="${smooth([[-30, 586], [240, 588], [380, 570], ...m, [1150, 660], [-30, 660]], true, 0.6)}" fill="${Z.lg(C, [[0, '#665b49'], [0.4, '#4c4438'], [1, '#26221c']])}"/>`); Z.line(C, m, 5, '#1c1812', 0.8); Z.line(C, m.map(([x, y]) => [x, y + 6]), 3, '#e8d8a8', 0.6);
  N.mudPool(C, [[600, 556], [650, 544], [720, 550], [780, 538], [860, 541], [930, 534], [1010, 546], [1130, 548], [1130, 584], [1040, 580], [960, 592], [890, 582], [820, 590], [740, 578], [690, 582], [640, 572]], [[800, 536, 330]]);
  const g1 = [322, 336], g2 = [386, 272], u = [0.707, -0.707], at = t => [g2[0] + u[0] * t, g2[1] + u[1] * t], s = 0.92, oo = { at: [176, 372], scale: s, hide: ['pin', 'poppet', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 10, head: -14, skirt: 22 }, oo, { n: g1, f: g2, feet: { n: [84, 534], f: [284, 530] } });
  Z.shade(C, 92, 556, 80, 10); Z.shade(C, 294, 552, 80, 10); N.her(C, R, s, { dx: -6, dy: 4, rim: lit }, { k: 1.3 });
  H.thornStaff(C, at(-156), at(108), 12, { bend: 7, lite: '#ffe8b8' }); HU.farFist(C, R, s, {}); HR.wraps(C, R.J('hand_f'), U.ang(R.J('forearm_f'), R.J('hand_f')), 14); R.top(['forearm_n', 'hand_n']);
  H5.ding(C, [504, 198], 50, [150, 330], 7); H.clang(C, [508, 196], -112, 46, [58, 98, 138], { col: '#fff6d8', w: 7 });
  for (const [x, y, z] of [[450, 520, 6], [430, 498, 4], [468, 488, 3], [416, 532, 5], [700, 480, 4], [820, 486, 5], [760, 470, 3], [940, 474, 4]]) J.ell(C, x, y, z, z * 1.2, '#3a3022');
  return C.svg();
};
