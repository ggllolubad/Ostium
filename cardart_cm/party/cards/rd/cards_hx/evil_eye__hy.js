'use strict';
// Evil Eye (hx-J 2026-12-22). A dark room, one rushlight. Her face so near that the frame's edge cuts it down the middle: under the ragged hood one pale green eye, wide open -> on its wet curve, whole and small in a lit doorway, the foe it is fixed on flings up both hands and drops its cleaver.
// Anchor: the eye. Layers: dark wall -> rushlight -> face, eye, what it shows -> hair -> hood.
const K = require('../r2kit'), PV = require('../parts_pv'), A2 = require('../parts_al2'), J = require('../parts_hx4'), { hy } = K;
module.exports = () => {
  const C = hy.card('evil_eye', { land: [452, 304] }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#15100e"/>'); PV.halo(C, [1010, 250], 420, 0.75, '#c87c3c');
  J.darkBoards(C, 600, 1130, [1010, 250]); J.rushHolder(C, [1042, 560], 236, { k: 1.05 });
  J.evilFace(C, E => J.foeInEye(C, E));
  return C.svg();
};
