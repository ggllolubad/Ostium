'use strict';
// Open the Vein (redrawn in its old staging, 2026-12-22). The foe reaches for him, cleaver up behind -> he is in under the arm in a low lunge and has drawn his point along the underside of its forearm, elbow to wrist: the point still stands in the end of the cut -> the vein is open for its whole length, and runs down on to the floor (Bleed 4).
// Anchor: the point in the end of the long cut. Place: the walled court of a town house at dusk, a well. Layers: sky, wall, flags, well -> foe, arm -> him -> blade -> cut, runs, pool.
const K = require('../r2kit'), HU = require('../parts_hxu'), U = require('../parts_du2'), Y = require('../parts_x2'), T3 = require('../parts_du3'), F3 = require('../parts_fix3'), F6 = require('../parts_fix6'), F7 = require('../parts_fix7'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_open_the_vein', { land: [700, 300] }), L = [600, 120], lit = '#ffdca0'; const Wl = F6.wellCourt(C); F6.paving(C, 468, { lp: [820, 520] }); Wl.front(); 
  const M = Y.foe(C, [[938, 660], [930, 510], [914, 384], [892, 280], [872, 222]], 0.84, -1, { L, lit, eyes: 'wide', seed: 5, head: 2, rimW: 4, glow: 0.12 });
  F6.noGlow(C, () => M.cleaver([926, 330], [1010, 372], [1030, 286], -82, 1, 1.05)); const el = [792, 336], wr = [668, 280]; M.arm([866, 318], el, wr, 'open');
  const a = [752, 288], b = [724, 341], g = [462, 372], q = [727, 336];   // the cut goes across the forearm, from its upper edge to its lower
  const R = U.fit(C, 'duelist', { torso: 24, head: -14, cape: 34, sash: 22 }, { at: [292, 362], scale: 1.0, hide: ['rapier', 'hand_n'] }, { n: [462, 318], f: [120, 262], feet: { n: [432, 566], f: [120, 570] }, aimF: 100 }); U.feetShadow(C, [440, 128], 594);
  F6.him(C, R, { dx: 5, dy: 5, rim: lit });
  // the fist lies ACROSS the wrapped handle, wrist above it, guard and pommel standing clear on either side
  { const w = R.J('hand_n'), k = 0.8, g2 = [w[0] + 8, w[1] + 54 * k], an = U.ang(g2, q), l = Math.hypot(q[0] - g2[0], q[1] - g2[1]) + 8; U.rapier(C, g2, an, l, { k: 1.25, part: 'blade' }); U.rapier(C, g2, an, l, { k: 1.3, part: 'hilt' }); F7.wrapGlove(C, g2, an, k, -1, { half: 11 }); }
  F3.bloodPool(C, [740, 576], 0.86); HU.unevenRun(C, [[729, 322], [727, 352], [724, 410], [727, 462], [722, 508]], [[0, 9], [0.14, 11], [0.4, 6], [0.75, 4.4], [0.93, 8], [1, 6]], 5); HU.unevenRun(C, [[739, 312], [741, 344], [738, 388]], [[0, 5], [0.3, 6], [0.8, 3.4], [1, 5.4]], 8); F6.veinCut(C, a, b, 10, { runs: [], free: true, seed: 6, peak: 0.6 });
  require('../parts_fix1').bloodDrops(C, [[722, 540, 5]]); return C.svg();
};
