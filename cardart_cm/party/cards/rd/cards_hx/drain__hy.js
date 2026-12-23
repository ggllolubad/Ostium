'use strict';
// Drain (hx-J 2026-12-22). A ruined bath at evening. She stands straight, a hand on the long stem of a white clay pipe, and breathes in -> a dark red mist is drawn out of the foe's breast, across, and down into the pipe's bowl -> the foe sags where it stands, its eyes gone hollow, arms hanging.
// Anchor: the red mist going into the bowl. Layers: bath -> foe -> mist -> her -> pipe -> fist -> mist's end in the bowl.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('drain', { land: [560, 300] }), lit = '#ffe4ac'; require('../parts_pvr').patched('./parts_hx4', [["B5.roundPillar(C, 648, 25, 372, 430, { lx: 1, n: 2, seed: 9, cap: false, haze: 0.2 });", ''], [', [648, 372, 25]]) body', ']) body']]).ruinedBath(C);
  const M = Y.foe(C, [[208, 592], [212, 500], [204, 408], [214, 324], [240, 276]], 1, 1, { L: [660, 120], lit, eyes: 'slit', seed: 5, rimW: 4, head: 16 }); J.hollow(C, M); M.arm([246, 362], [304, 414], [306, 470], 'open', true); M.arm([164, 362], [112, 420], [106, 478], 'open', true);
  const o = { at: [880, 394], scale: 1.08, mirror: true, hide: ['pin', 'poppet', 'hand_f'] }, tilt = -8, b = [640, 262]; let R;
  const fitR = (n, fr) => require('../parts_hxv').fit(C, 'hexweaver', { torso: -4, head: -4, skirt: 22 }, o, { n, f: fr, feet: { n: [836, 578], f: [940, 572] } }, { back: 26 });
  R = fitR([730, 270], [806, 380]); const m = J.headAt(R, tilt, 1.08, true, 70, -5), P0 = J.clayPipe(new (require('../kit').Card)('x', { back: false }), m, b, { k: 1.15 }), g = P0.at(0.5); R = fitR(g, [712, 356]);
  const HW = require('../parts_hxw'), HR = require('../parts_hxr'), wf = R.J('hand_f'), a = U.ang(R.J('forearm_f'), wf);
  HR.wetWound(C, [250, 350], 17, 12, { a: 20, runs: [[-0.3, 60, 5], [0.5, 34, 4]], drops: 3, to: -30, seed: 4 });
  H.shade(C, 890, 588, 130); J.litClean(C, R, { dx: 7, dy: 4, rim: lit }); HW.cupHand(C, wf, [652, 340], 26, 'back'); HR.wraps(C, wf, a, 14, { n: 3 }); J.clayPipe(C, m, b, { k: 1.15 }); HW.cupHand(C, wf, [652, 340], 26, 'front'); R.top(['hand_n']);
  HW.bloodDraw(C, [[254, 346], [338, 322], [424, 262], [506, 206], [580, 184], [628, 206], [641, 262]], 10);
  return C.svg();
};
