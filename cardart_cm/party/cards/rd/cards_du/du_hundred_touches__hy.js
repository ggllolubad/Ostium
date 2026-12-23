'use strict';
// Bout (batch du-F, 2026-12-22). The end wall of a tilt-yard at noon, fresh limewash. A foe has its back to it -> the rapier has gone in all round it, touch after touch, so close that the slits stand where its outline stood; others went through its cloak and the white shows in them -> it is sagging, a hand on the one that told, and his point is just coming out of the last slit, a hand from its shoulder.
// Anchor: the outline of holes. Layers: wall -> foe's shadow -> holes -> foe, light holes -> him -> blade.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), W = require('../parts_bw'), T3 = require('../parts_du3'), { hy, f } = K;
module.exports = () => { const C = hy.card('du_hundred_touches', { land: [330, 300] }), L = [700, 40], lit = '#fff0c8'; T.tiltWall(C);
  // the touches that went by it, where it was a moment ago
  const last = [478, 300]; for (const [x, y, l, a, q] of [[402, 96, 38, 12, 2], [300, 128, 36, 100, 3], [462, 176, 40, 84, 4], [560, 236, 34, 98, 5], [488, 432, 38, 78, 6]]) T.stab(C, [x, y], l, a, q); T.stab(C, last, 40, 92, 9);
  // it gives way to the left, half turned, off the wall: a foot already out, sword up between them, a hand on the touch that told
  const F0 = B2.F0(C, { L, lit, glow: 0.2 }); T.ell(C, 236, 592, 130, 11, '#3a2810', 0.5, 'filter="url(#soft)"'); BM.foeLeg(C, F0, [216, 470], [160, 526], [116, 562], 172, 0.94); BM.foeLeg(C, F0, [286, 480], [300, 540], [326, 570], 8, 0.94);
  const M1 = Y.foe(C, [[262, 556], [262, 478], [252, 388], [230, 304], [216, 252]], 0.94, 1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.12, shadow: false }); M1.arm([216, 330], [138, 330], [104, 236], null); W.sword(C, [104, 236], [52, 74], { w: 10 }); M1.grip([104, 236], -108);
  T.clothTear(C, [230, 430], 32, 74, 44, 3); T.clothTear(C, [292, 500], 30, 100, 0, 4); T.clothTear(C, [216, 506], 28, 84, 34, 5); T3.thinRun(C, [[292, 424], [297, 470], [293, 520]], 6, 5); T3.thinRun(C, [[304, 424], [310, 446], [308, 474]], 4.4, 9); M1.arm([272, 338], [352, 396], [300, 412], 'open', true);
  const o = { at: [812, 350], scale: 0.94, mirror: true, hide: ['rapier', 'dagger'] }, g = [846, 246], e = [last[0] + 16, last[1]], a = U.ang(g, e), Lb = Math.hypot(e[0] - g[0], e[1] - g[1]); U.feetShadow(C, [700, 904], 600, 1);
  const R = U.fit(C, 'duelist', { torso: 0, head: 2, cape: 40, sash: 26 }, o, { n: g, f: [690, 184], feet: { n: [694, 572], f: [904, 574] } });
  K.lit(C, () => R.draw(), { dx: -5, dy: 5, rim: lit }); T.steel(C, g, a, Lb, { w: 10, k: 1.3 }); T.rimArm(C, R, ['upperarm_n', 'forearm_n', 'hand_n'], { col: '#fff0c8' });
  // lime and crumbs drawn out after the point
  C.raw('<path d="M482,292Q496,280 512,290T548,284Q540,302 516,304T478,306Z" fill="#fff8e4" opacity="0.75" filter="url(#soft)"/>'); for (const [x, y, z] of [[492, 316, 4], [508, 330, 3], [486, 338, 5], [522, 312, 2.6]]) C.raw(`<path d="M${x - z},${y}L${x},${y - z}L${x + z},${y}L${x},${y + z * 0.8}Z" fill="#f4e8c8" stroke="#6c5430" stroke-width="1.8"/>`); return C.svg(); };
