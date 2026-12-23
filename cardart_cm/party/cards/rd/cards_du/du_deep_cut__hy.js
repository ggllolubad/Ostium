'use strict';
// Long Blade (redrawn in its old staging, 2026-12-22). He has turned through a rising cut with a long bright blade -> the edge has gone up the foe's body from hip to breast and laid the robe open in one long slanting gash -> the foe reels back, guard thrown wide, its cleaver flung out behind it, open to the next blow. The swing hangs in the air as one thin arc, apart from the wound.
// Anchor: the long blade, over both. Layers: backdrop, floor -> arc -> foe, gash -> him -> blade.
const K = require('../r2kit'), U = require('../parts_du2'), Y = require('../parts_x2'), F4 = require('../parts_fix4'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_deep_cut', { land: [740, 300] }), L = [560, 90], lit = '#ffdca0'; F6.darkFloor(C, 486, [640, 560]);
  const c0 = [366, 196], g = [446, 226], a = -27, l = 392, tip = [g[0] + Math.cos(a * U.D2) * l, g[1] + Math.sin(a * U.D2) * l], rr = Math.hypot(tip[0] - c0[0], tip[1] - c0[1]); F6.swing(C, c0, rr, 44, U.ang(c0, tip), 17);
  const M = Y.foe(C, [[838, 584], [844, 476], [860, 376], [884, 288], [902, 236]], 0.92, -1, { L, lit, eyes: 'wide', seed: 5, head: -14, rimW: 4, glow: 0.12, wind: 0.2 });
  F6.noGlow(C, () => M.cleaver([908, 330], [982, 372], [1026, 306], -62, 1, 1.05)); M.arm([864, 334], [782, 372], [736, 306], 'open', true);
  for (const [p, n, w, s] of [[[820, 470], 46, 5, 3], [[844, 436], 96, 6.6, 4], [[868, 400], 58, 5, 6]]) F4.redRunDown(C, p, n, w, s); F6.veinCut(C, [792, 500], [894, 348], 13);
  const R = U.fit(C, 'duelist', { torso: 10, head: -4, cape: 40, sash: 26 }, { at: [330, 344], scale: 1.0, hide: ['rapier'] }, { n: g, f: [190, 290], feet: { n: [410, 568], f: [236, 572] }, aimF: 140 }); U.feetShadow(C, [420, 246], 596);
  F6.him(C, R, { dx: 6, dy: 5, rim: lit }); F6.longBlade(C, R, g, a, l, { w: 11, kh: 1.05, wet: [0.5, 0.96] });
  return C.svg();
};
