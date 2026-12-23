'use strict';
// Cover the Fire (repair 2026-12-23). A guest hall by night: he kneels at the great hearth and lowers a domed clay curfew by its handle over the banked embers,
// the other hand shielding them -> the same fire goes on burning inside his breast. Anchor: the bed of embers.
// Layers: hall, hearth -> embers -> him -> curfew over the embers -> fist on its handle -> glow on his palm.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), M2 = require('../parts_vs2'), M = require('../parts_ve4'), H = require('../parts_ve11'), Z = require('../parts_ve12'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ve_cover_the_fire', { land: [760, 440] }), e = [800, 502], cf = [800, 412], R0 = 104;
  M2.guestHearth(C, { L: [800, 470] });
  PV.halo(C, e, 240, 0.9, '#ff9a3a'); C.raw(`<path d="${smooth([[640, 524], [676, 494], [736, 472], [800, 466], [876, 474], [936, 494], [976, 524]], false)}Z" fill="#6a625c" stroke="${INK}" stroke-width="4"/>`); Z.embers(C, [806, 490], 150, 32, { seed: 6, size: 19 }); PV.flames(C, [[758, 484, -98, 40, 16], [780, 476, -92, 52, 19], [806, 472, -86, 58, 20], [832, 476, -94, 50, 18], [856, 484, -82, 38, 15]].map(([x, y, a, L2, w], i) => ({ b: [x, y], a, L: L2, w, s: 4, ph: i })), {});
  const h = [cf[0] + 14, cf[1] - R0 * 1.2], R = M.monk(C, { torso: 24, head: 8 }, { at: [522, 392], scale: 0.98, lit: { dx: 5, rim: '#ffc080' }, legs: { n: { k: [548, 538], a: [398, 566] }, f: { a: [652, 566] } } }, { n: { to: h, grip: 6, bend: 1, len: 1.2, drop: 12 }, f: { to: [682, 382], open: true, view: 'palm', point: -68, bend: 1, spread: 0.16, drop: 34, len: 1.06 } }), T = { k: 1.12, tint: [1.06, 1, 0.92], w: 3.4 };
  R.shadow(536, 596, 190); H.crisp(C, () => R.draw({ near: false }), T); R.heart('fire', 60, 0.8); R.veins('f', 'fire', 0.8, 0.3);
  M2.curfew(C, cf, R0, 6); H.crisp(C, () => R.top('n'), T); R.veins('n', 'fire', 0.8);
  const r = PV.rng11(4); for (let i = 0; i < 12; i++) PV.fleck(C, [700 + r() * 190, 440 - r() * 60], 1.8 + r() * 2, [0.2 - r() * 0.4, -1]);
  return C.svg();
};
module.exports = require('../parts_mx').livingSkin(module.exports);
