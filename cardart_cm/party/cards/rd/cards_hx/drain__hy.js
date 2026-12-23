'use strict';
// Drain (hx-J 2026-12-22). A ruined bath at evening. She stands straight, a hand on the long stem of a white clay pipe, and breathes in -> a dark red mist is drawn out of the foe's breast, across, and down into the pipe's bowl -> the foe sags where it stands, its eyes gone hollow, arms hanging.
// Anchor: the red mist going into the bowl. Layers: bath -> foe -> mist -> her -> pipe -> fist -> mist's end in the bowl.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('drain', { land: [560, 300] }), lit = '#ffe4ac'; J.ruinedBath(C);
  const M = Y.foe(C, [[208, 592], [212, 500], [204, 408], [214, 324], [240, 276]], 1, 1, { L: [660, 120], lit, eyes: 'slit', seed: 5, rimW: 4, head: 16 }); J.hollow(C, M); M.arm([246, 362], [304, 414], [306, 470], 'open', true); M.arm([164, 362], [112, 420], [106, 478], 'open', true);
  const o = { at: [880, 394], scale: 1.08, mirror: true, hide: ['pin', 'poppet'] }, tilt = -8, b = [640, 262]; let R;
  const fitR = (n, fr) => require('../parts_hxv').fit(C, 'hexweaver', { torso: -4, head: -4, skirt: 22 }, o, { n, f: fr, feet: { n: [836, 578], f: [940, 572] } }, { back: 26 });
  R = fitR([730, 270], [806, 380]); const m = J.headAt(R, tilt, 1.08, true, 70, -5), P0 = J.clayPipe(new (require('../kit').Card)('x', { back: false }), m, b, { k: 1.15 }), g = P0.at(0.5); R = fitR(g, [668, 346]);
  H.shade(C, 890, 588, 130); J.litClean(C, R, { dx: 7, dy: 4, rim: lit }); J.clayPipe(C, m, b, { k: 1.15 }); R.top(['hand_f']); R.top(['hand_n']);
  J.redBreath(C, [[250, 344], [338, 338], [424, 288], [506, 218], [580, 186], [630, 208], [641, 262]], 23, 2.6);
  return C.svg();
};
