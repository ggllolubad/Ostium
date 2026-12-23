'use strict';
// Cutpurse (thiefs_glass; hx-M 2026-12-22, second picture). A night fair, lanterns on lines, people going by. She stands beside the foe and holds a gilt hand glass up before its hood -> it cannot take its eyes off itself, one hand reaching for the glass, the other at its hood -> below, her small bright knife has just gone through the string at its belt, and the fat leather purse drops.
// Anchor: the knife and the falling purse. Layers: fair -> foe's far arm -> foe, belt, cut string -> her far arm, her -> mirror, fist -> purse -> knife, near fist.
const K = require('../r2kit'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), HU = require('../parts_hxu'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), J = require('../parts_hx4'), Z6 = require('../parts_hx6'), Z = require('../parts_hx7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('thiefs_glass', { land: [560, 430] }), lit = '#ffd890'; Z.nightFair(C);
  const M = Y.foe(C, [[796, 690], [794, 575], [792, 455], [786, 356], [774, 294]], 1.06, -1, { L: [560, 120], lit, eyes: 'wide', seed: 5, rimW: 4.4, alw: 3.6, head: 4, shadow: false, far: { el: [716, 384], wr: [662, 322], hand: 'open', drop: 0, flip: true } });
  const b = Z.foeBelt(C, M, 17.2), e = [b[4][0] - 4, b[4][1] - 2]; M.arm([830, 376], [910, 442], [884, 346], 'open');
  // what is left of the string on the belt
  { const q = [e[0], e[1] + 8]; U.ropeLine(C, [q, [q[0] - 1, q[1] + 14], [q[0] - 4, q[1] + 26]], 6.4, { col: '#e8cc98' }); U.frayed(C, [q[0] - 4, q[1] + 26], 95, 12, 6, 3, '#f8e8c0'); }
  const s = 1.2, w = [574, 484], gf = [558, 272], o = { at: [356, 546], scale: s, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 2, head: 0 }, o, { n: w, f: gf }); C.raw('<ellipse cx="484" cy="376" rx="34" ry="40" fill="#2c1c12" filter="url(#soft)"/>'); J.litClean(C, R, { dx: 6, dy: 4, rim: lit, solid: 1 });
  require('../parts_hxz').farArm(C, [426, 364], [492, 446], [550, 292], s); Z6.overArm(C, R, null, false);
  const m = [592, 172]; Z.handGlass(C, m, 42, 56, 112, 50, () => Z.smallFoe(C, [m[0], m[1] + 10], 52, 1), { tilt: 8 }); { const h = R.J('hand_f'), a = U.ang([492, 446], [550, 292]); require('../parts_el3').handFist(C, h, a, 0.33 * s, { sk: '#b8967a', light: 0, side: 1 }).draw(); HR.wraps(C, h, a, 18); }
  PV.halo(C, [e[0] - 14, e[1] + 130], 110, 0.5, '#ffd080'); Z.purse2(C, [e[0] - 12, e[1] + 82], 104, -8);
  Z.cutKnife(C, w, [e[0] + 9, e[1] + 40], { up: 1 }); Z6.clean(C, () => R.top(['hand_n'])); Z.glint(C, [e[0] - 34, e[1] + 46], 24, 10);
  return C.svg();
};
