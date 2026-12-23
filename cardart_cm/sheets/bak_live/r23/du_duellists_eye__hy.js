'use strict';
// Master's Eye (batch du-b1, 2026-12-22). A duelling ground at dawn, mist over the grass. Very close: his face, dead still, one eye catching the light -> it is fixed on the one thing sharp in the near dark, the open seam at the neck of the armed foe whose back fills the frame's edge, a pulse of red in it.
// Anchor: the eye. Layers: field, mist -> him -> foe's back, sword -> seam.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du3'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_duellists_eye', { land: [440, 230] }), L = [520, 60], lit = '#f4e8c8'; T.duelGround(C);
  const o = { at: [200, 1086], scale: 3.3, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 6, head: 2, cape: 10 }, o, { n: [420, 900], f: [0, 900] }); K.lit(C, () => R.draw(), { dx: 9, dy: 4, rim: '#f4e8c8' });
  T.eyeLight(C, R);
  F6.backFoe(C, { L, lit });
  return C.svg();
};
