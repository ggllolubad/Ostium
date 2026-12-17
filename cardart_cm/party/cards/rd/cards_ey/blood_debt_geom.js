'use strict';
// shared placement of the Pactbound's arm in Blood Debt (the card and its tracing probe use the same numbers)
const Y = require('../parts_ey'), X = Y.HX;
const arm = ['upperarm_n', 'forearm_n', 'hand_n'], sc = 4.4, pose = { upperarm_n: 8, forearm_n: -6, hand_n: 4 };
const P0 = X.probe(pose, { at: [0, 0], scale: sc, rot: -6 }), e0 = P0.J('forearm_n'), o = { at: [250 - e0[0], 380 - e0[1]], scale: sc, rot: -6, hide: ['pin', 'poppet'] };
module.exports = { arm, sc, pose, o };
