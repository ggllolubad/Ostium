'use strict';
// Cover the Fire (repair 2026-12-22). A guest hall by night: he kneels at the great hearth and lowers a domed clay curfew by its handle over the banked embers,
// the other hand shielding them -> the same fire goes on burning inside his breast. Anchor: the bed of embers.
// Layers: hall, hearth -> embers -> him -> curfew over the embers -> fist on its handle -> glow on his palm.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), M = require('../parts_vs2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ve_cover_the_fire', { land: [760, 440] }), e = [800, 502], cf = [800, 412], R0 = 104;
  M.guestHearth(C, { L: [800, 470] });
  PV.halo(C, e, 240, 0.9, '#ff9a3a'); C.raw(`<path d="${smooth([[640, 524], [676, 494], [736, 472], [800, 466], [876, 474], [936, 494], [976, 524]], false)}Z" fill="#6a625c" stroke="${INK}" stroke-width="4"/>`); PV.coalBed(C, [806, 488], 138, 34, { seed: 6, size: 24 }); PV.flames(C, [[716, 486, -100, 46, 14], [752, 476, -92, 58, 17], [800, 472, -86, 62, 18], [850, 476, -94, 54, 16], [892, 486, -80, 42, 13]].map(([x, y, a, L2, w], i) => ({ b: [x, y], a, L: L2, w, s: 4, ph: i })), {});
  const h = [cf[0] + 14, cf[1] - R0 * 1.2], R = M.monk(C, { torso: 22, head: 12 }, { at: [476, 372], scale: 1.0, legs: { n: { k: [512, 512], a: [340, 540] }, f: { a: [624, 562] } } }, { n: { to: h, grip: 6, bend: 1, len: 1.5 }, f: { to: [664, 372], open: true, bend: 1, wrist: -34, spread: 0.35, len: 1.1 } });
  R.shadow(500, 596, 190); R.draw({ near: false }); R.heart('fire', 78, 1); R.veins('f', 'fire', 1, 0.3);
  const P = W.D; M.curfew(C, cf, R0, 6); R.top('n'); R.veins('n', 'fire', 0.9);
  const r = PV.rng11(4); for (let i = 0; i < 12; i++) PV.fleck(C, [700 + r() * 190, 440 - r() * 60], 1.8 + r() * 2, [0.2 - r() * 0.4, -1]);
  return C.svg();
};
