'use strict';
// Drain (hx-J 2026-12-22). A ruined bath at evening. She stands straight, a hand on the long stem of a white clay pipe, and breathes in -> a dark red mist is drawn out of the foe's breast, across, and down into the pipe's bowl -> the foe sags where it stands, its eyes gone hollow, arms hanging.
// Anchor: the red mist going into the bowl. Layers: bath -> foe -> mist -> her -> pipe -> fist -> mist's end in the bowl.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hxz'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('drain', { land: [560, 300] }), lit = '#ffe4ac'; require('../parts_pvr').patched('./parts_hx4', [["B5.roundPillar(C, 648, 25, 372, 430, { lx: 1, n: 2, seed: 9, cap: false, haze: 0.2 });", ''], [', [648, 372, 25]]) body', ']) body']]).ruinedBath(C);
  const M = Y.foe(C, [[208, 592], [212, 500], [204, 408], [214, 324], [240, 276]], 1, 1, { L: [660, 120], lit, eyes: 'slit', seed: 5, rimW: 4, head: 16 }); J.hollow(C, M); M.arm([246, 362], [304, 414], [306, 470], 'open', true); M.arm([164, 362], [112, 420], [106, 478], 'open', true);
  // she holds a wide bowl out before her breast in both hands: one under it, one round its side; the blood falls into it
  const HW = require('../parts_hxw'), HR = require('../parts_hxr'), HV = require('../parts_hxv'), s = 1.08, bc = [672, 300], bW = 62, bh = 56, e = [bc[0] + bW - 10, bc[1] + 29], o = { at: [890, 376], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] };
  const R = HV.fit(C, 'hexweaver', { torso: 4, head: 8, skirt: 22 }, o, { n: [774, 324], f: [738, 382], feet: { n: [846, 562], f: [950, 556] } }, {}), wn = R.J('hand_n'), wf = R.J('hand_f'), bt = [bc[0] + 4, bc[1] + bh + 1];
  HR.wetWound(C, [250, 350], 17, 12, { a: 20, runs: [[-0.3, 60, 5], [0.5, 34, 4]], drops: 3, to: -30, seed: 4 });
  H.shade(C, 826, 590, 70, 9, 0.8); H.shade(C, 930, 584, 70, 9, 0.8); J.litClean(C, R, { dx: 7, dy: 4, rim: lit }); Z.firmFeet(C, R); HW.cupHand(C, wf, bt, 26, 'back'); HR.wraps(C, wf, U.ang(R.J('forearm_f'), wf), 14, { n: 3 }); HR.gripBack(C, wn, e, 178, 0.66); HW.clayBowl(C, bc, bW, bh);
  HR.fingersOver(C, e, 178, 0.66, { len: [36, 45, 44, 34], back: 14 }); HR.wraps(C, wn, U.ang(R.J('forearm_n'), wn), 15, { n: 3 });
  Z.bloodRope(C, [[252, 346], [330, 318], [404, 262], [494, 200], [590, 184], [650, 222], [666, 303]], 14); C.raw('<ellipse cx="667" cy="304" rx="15" ry="3.4" fill="none" stroke="#ff9a84" stroke-width="1.8" opacity="0.7"/>');
  return C.svg();
};
