'use strict';
// Verdict (batch du-b2, 2026-12-22). A court of law by day. From the high bench, leaning over it, he reads the writ out: a long sheet, lettered, sealed, curling at both ends -> the foe on the floor of the court has heard its name; it has turned, sword in hand, and is running for the door.
// Anchor: the writ. Layers: room -> foe -> him -> bench -> writ, fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_pronounce_sentence', { land: [460, 240] }), L = [620, 60], lit = '#fff0c4'; T.courtRoom(C);
  const M = Y.foe(C, [[800, 606], [828, 510], [866, 420], [906, 336], [926, 282]], 0.86, 1, { L, lit, eyes: 'wide', seed: 5, head: 0, rimW: 4, glow: 0.12, wind: 0.5 });
  M.arm([916, 370], [990, 400], [1040, 340], 'open'); M.sword([866, 362], [786, 372], [742, 302], -132, 150, 10);
  const o = { at: [170, 430], scale: 1.05, hide: ['rapier', 'dagger'] }, g = [336, 206], R = U.fit(C, 'duelist', { torso: 14, head: 6, cape: 10, sash: 6 }, o, { n: g, f: [262, 384], feet: { n: [230, 760], f: [130, 760] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim: '#fff0c4' });
  T.judgeBench(C, 420, 418);
  PV.writ(C, g, 190, 270, { lean: -5, at: 0.12, seal: true, rows: 8 }); C.raw('<path d="M352,300Q372,276 372,214L390,214Q392,290 366,322Z" fill="#3a240c" opacity="0.4" filter="url(#soft)"/>'); K.lit(C, () => require('../parts_du8').foreLight(C, R, 'n', ['upperarm_n', 'forearm_n', 'hand_n']), { dx: 0, dy: 0 });
  return C.svg();
};
