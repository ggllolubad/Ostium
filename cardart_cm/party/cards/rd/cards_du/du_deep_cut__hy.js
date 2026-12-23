'use strict';
// Long Blade (redrawn in its old staging, 2026-12-22). He has turned through a rising cut with a long bright blade -> the edge has gone up across the foe's breast and torn the robe open in one thin slanting cut -> the foe reels back, guard thrown wide, its cleaver flung out behind it, open to the next blow. The swing hangs in the air as one thin arc, apart from the wound.
// Anchor: the long blade, over both. Place: a mown hayfield, low sun. Layers: sky, field, haycocks -> arc -> foe, gash -> him -> blade.
const K = require('../r2kit'), F8 = require('../parts_fix8'), F5 = require('../parts_fix5'), U = require('../parts_du2'), Y = require('../parts_x2'), F6 = require('../parts_fix6'), LV = require('../parts_lvd'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_deep_cut', { land: [740, 300] }), L = [560, 90], lit = '#ffdca0'; F6.hayStubble(C);
  const c0 = [366, 196], g = [446, 226], a = -27, l = 392, tip = [g[0] + Math.cos(a * U.D2) * l, g[1] + Math.sin(a * U.D2) * l], rr = Math.hypot(tip[0] - c0[0], tip[1] - c0[1]); F6.swing(C, c0, rr, 44, U.ang(c0, tip), 17);
  const M = Y.foe(C, [[826, 670], [836, 516], [858, 376], [884, 270], [900, 212]], 0.84, -1, { L, lit, eyes: 'wide', seed: 5, head: -14, rimW: 4, glow: 0.12, wind: 0.2 });
  F6.noGlow(C, () => M.cleaver([908, 330], [982, 372], [1026, 306], -62, 1, 1.05)); M.arm([864, 334], [782, 372], [736, 306], 'open', true);
  { const BM = require('../parts_bm'); BM.onRobe(C, M, () => BM.cut(C, [[824, 440], [858, 428], [896, 404], [928, 378]], 15, [[-20, 74, 6], [22, 44, 4.6]], { seed: 6, at: 0.6 })); }   // high across the breast, thin, torn cloth: an upright gash reads crudely
  const R = U.fit(C, 'duelist', { torso: 10, head: -4, cape: 40, sash: 26 }, { at: [330, 344], scale: 1.0, hide: ['rapier', 'dagger'] }, { n: g, f: [190, 290], feet: { n: [410, 568], f: [236, 572] }, aimF: 140 }); U.feetShadow(C, [420, 246], 596);
  F6.him(C, R, { dx: 6, dy: 5, rim: lit }); LV.held(C, R, 'f', 140, 118, { k: 1, dagger: true }); F6.longBlade(C, R, g, a, l, { w: 11, kh: 1.05 }); { const u = [Math.cos(a * U.D2), Math.sin(a * U.D2)], n = [-u[1], u[0]], P = (t, o) => [g[0] + u[0] * l * t + n[0] * o, g[1] + u[1] * l * t + n[1] * o]; require('../parts_du9').edgeSmear(C, [P(0.44, -9.4), P(0.62, -9), P(0.8, -8.4), P(0.95, -4)], 12, 1, { seed: 7 }); }
  return C.svg();
};
