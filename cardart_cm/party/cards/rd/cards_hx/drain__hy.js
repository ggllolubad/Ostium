'use strict';
// Drain (hx-J 2026-12-22). A ruined bath at evening. She stands straight, a hand on the long stem of a white clay pipe, and breathes in -> a dark red mist is drawn out of the foe's breast, across, and down into the pipe's bowl -> the foe sags where it stands, its eyes gone hollow, arms hanging.
// Anchor: the red mist going into the bowl. Layers: bath -> foe -> mist -> her -> pipe -> fist -> mist's end in the bowl.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('drain', { land: [560, 300] }), lit = '#ffe4ac'; J.ruinedBath(C);
  const M = Y.foe(C, [[208, 592], [212, 500], [204, 408], [214, 324], [240, 276]], 1, 1, { L: [660, 120], lit, eyes: 'slit', seed: 5, rimW: 4, head: 16 }); J.hollow(C, M); M.arm([246, 366], [306, 430], [304, 500], 'open', true); M.arm([164, 366], [112, 436], [108, 508], 'open', true);
  const o = { at: [880, 406], scale: 1.08, mirror: true, hide: ['pin', 'poppet'] }, tilt = -8, b = [556, 262]; let R;
  const fitR = (n, fr) => U.fit(C, 'hexweaver', { torso: -4, head: -4, skirt: 22 }, o, { n, f: fr, feet: { n: [836, 590], f: [940, 586] } });
  R = fitR([730, 270], [806, 380]); const m = J.headAt(R, tilt, 1.08, true, 70, -5), P0 = J.clayPipe(new (require('../kit').Card)('x', { back: false }), m, b, { k: 1.15 }), g = P0.at(0.5); R = fitR(g, [980, 400]);
  H.shade(C, 890, 598, 130); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit }); J.clayPipe(C, m, b, { k: 1.15 }); R.top(['hand_n']);
  J.redMist(C, [[252, 398], [330, 410], [412, 350], [462, 238], [520, 186], [556, 214], [557, 258]]);
  return C.svg();
};
