'use strict';
// Bout (batch du-F, 2026-12-22). The end wall of a tilt-yard at noon, fresh limewash. A foe has its back to it -> the rapier has gone in all round it, touch after touch, so close that the slits stand where its outline stood; others went through its cloak and the white shows in them -> it is sagging, a hand on the one that told, and his point is just coming out of the last slit, a hand from its shoulder.
// Anchor: the outline of holes. Layers: wall -> foe's shadow -> holes -> foe, light holes -> him -> blade.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), W = require('../parts_bw'), T3 = require('../parts_du3'), D9 = require('../parts_du9'), { hy, f } = K;
module.exports = () => { const C = hy.card('du_hundred_touches', { land: [330, 300] }), L = [700, 40], lit = '#fff0c8'; T.tiltWall(C);
  // the touches that went by it, where it was a moment ago
  const last = [478, 300]; for (const [x, y, l, a, q] of [[402, 98, 51, 12, 2], [318, 134, 48, 100, 3], [462, 176, 53, 84, 4], [560, 236, 46, 98, 5], [488, 432, 51, 78, 6]]) T.stab(C, [x, y], l, a, q); T.stab(C, last, 53, 92, 9);
  // it gives way to the left, half turned, off the wall: a foot already out, sword up between them, a hand on the touch that told
  const F0 = B2.F0(C, { L, lit, glow: 0.2 }); T.ell(C, 236, 592, 130, 11, '#3a2810', 0.5, 'filter="url(#soft)"'); BM.foeLeg(C, F0, [230, 470], [214, 520], [196, 572], 10, 0.78);
  const M1 = Y.foe(C, [[254, 590], [256, 500], [250, 392], [232, 286], [216, 212]], 0.77, 1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.12, shadow: false, w: [118, 98, 90, 82, 42] });
  D9.robeSlit(C, [288, 446], [276, 588], [332, 578], () => BM.foeLeg(C, { ...F0, rim: '#2a2018' }, [280, 420], [306, 506], [312, 568], 4, 0.78));
  M1.arm([212, 290], [142, 296], [104, 210], null); W.sword(C, [104, 210], [58, 62], { w: 10 }); M1.grip([104, 210], -107);
  T.clothTear(C, [308, 410], 34, 100, 28, 4); T.clothTear(C, [196, 486], 34, 84, 26, 5); T.clothTear(C, [254, 540], 32, 96, 0, 6);
  // the one that told: high under the ribs, a hand pressed on it, the blood running down that side
  T3.thinRun(C, [[212, 334], [208, 372], [211, 408], [206, 446]], 6.4, 5); T3.thinRun(C, [[225, 336], [227, 362], [224, 388]], 4.6, 9); M1.arm([264, 288], [346, 344], [264, 326], 'open', true);
  const o = { at: [812, 350], scale: 0.94, mirror: true, hide: ['rapier', 'dagger'] }, g = [846, 246], e = [last[0] + 16, last[1]], a = U.ang(g, e), Lb = Math.hypot(e[0] - g[0], e[1] - g[1]); U.feetShadow(C, [700, 904], 600, 1);
  const R = U.fit(C, 'duelist', { torso: 0, head: 2, cape: 40, sash: 26 }, o, { n: g, f: [690, 184], feet: { n: [694, 572], f: [904, 574] } });
  K.lit(C, () => R.draw(), { dx: -5, dy: 5, rim: lit }); T.steel(C, g, a, Lb, { w: 10, k: 1.3 }); T.rimArm(C, R, ['upperarm_n', 'forearm_n', 'hand_n'], { col: '#fff0c8' });
  // lime and crumbs drawn out after the point
  C.raw('<path d="M482,292Q496,280 512,290T548,284Q540,302 516,304T478,306Z" fill="#fff8e4" opacity="0.75" filter="url(#soft)"/>'); for (const [x, y, z] of [[494, 330, 3.4], [505, 392, 2.4]]) C.raw(`<path d="M${x - z},${y}L${x},${y - z}L${x + z},${y - z * 0.3}L${x + z * 0.4},${y + z}Z" fill="#fff8e4" stroke="#8c744c" stroke-width="1.4"/>`); return C.svg(); };
