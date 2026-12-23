'use strict';
// Hot Iron (batch du-b1, 2026-12-22). A guardroom at night. He leans back and draws his blade out of a brazier heaped with live coals -> it comes out white at the point, orange, red, cold steel at his fist, cinders dropping off it -> a cloaked guard with an axe stands in the doorway beyond.
// Anchor: the blade over the coals. Layers: room -> foe -> brazier -> him, blade -> cinders.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du3'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_hot_iron', { land: [740, 330] }), L = [760, 330], lit = '#ffb868'; T.guardroom(C); PV.halo(C, [742, 372], 450, 0.8, '#ff8a30');
  { const M = Y.foe(C, [[1022, 520], [1022, 440], [1018, 366], [1010, 300], [1004, 262]], 0.62, -1, { L, lit, eyes: 'wide', seed: 4, head: 4, glow: 0.08, rimW: 3.8 }); M.arm([984, 326], [934, 378], [884, 316], 'point', true); M.axe([1038, 318], [1084, 300], [1084, 226], -80, 88, 60, -1, 110); }
  T.brazier(C, [742, 412], 172, 118, 596, { glow: false });
  const g = [392, 196], o = { at: [240, 338], scale: 0.94, rot: 2, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [106, 356], 598);
  const R = U.fit(C, 'duelist', { torso: -12, head: 10, cape: 30, sash: 14 }, o, { n: g, f: [118, 300], feet: { n: [350, 566], f: [104, 566] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffb868' });
  const B = T.hotBlade(C, g, 24, 398, 13, 1.15); R.top(['hand_n']);
  T.coals(C, [[762, 368, 22, 3, 0], [728, 380, 21, 5, 1], [792, 384, 20, 8, 0]]);
  T.cinders(C, [[690, 344, 7, 2, 18], [650, 372, 6, 1, 26], [612, 420, 6, 2, 30], [566, 356, 4.5, 1, 20], [588, 498, 5, 1, 30]]); Y.sparksUp(C, [640, 880, 130, 340], 26, 5);
  return C.svg();
};
