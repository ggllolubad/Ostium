'use strict';
// Pawned Charm (Hexweaver, Blood Debt). Chain: the Duelist kneels, spent, facing right -> the Hexweaver stands at his
// back and knots a cord at the nape of his neck with both fists -> on the cord a small bone charm hangs on his breast
// (the ward and the ease she lends) -> from her own belt, at her back hip, hangs a notched tally stick on a thong: the debt is counted.
// Anchor: his measured neck (rig joint); her near fist solved to the knot at his nape (elbow low); the cord runs from the knot
// round his neck to the charm on his breast; the tally hangs from her measured belt.
// Layers: her (behind) -> the tally on her belt -> him -> the cord and the charm -> her fists again over his nape.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), X = require('../parts_hx'), O = require('../parts_or'), Y = require('../parts_ey'), CV = require('../parts_cv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pawned_charm', { land: [600, 220] }); P.inkDefs(C); Y.defs(C);
  const floor = 578, dsc = 1.0, dat = [680, 418];
  const dp = { thigh_n: -80, shin_n: 90, thigh_f: 10, shin_f: 55, torso: 6, head: 10, upperarm_n: 40, forearm_n: 30, upperarm_f: 30, forearm_f: 20 };
  const A = EL.ally(C, 'duelist', dp, dat, dsc, { hide: ['rapier', 'dagger'] });
  const neck = A.J('head'), hb = A.bbox('head'), nape = [hb[0] + 8, neck[1] + 4];
  const sc = 1.3, o = { at: [400, floor - 125 * sc], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: 12, head: -10, thigh_n: -6, shin_n: 10, thigh_f: 10, shin_f: 4, upperarm_f: 118, forearm_f: -40 };
  // her near fist at the knot, the elbow kept low (the forearm rising to his nape); her far arm hangs
  const nr = X.reachPick(base, o, 'n', [nape[0] - 4, nape[1] + 6], R => -R.J('forearm_n')[1], { tol: 6 }), pose = nr.pose;
  P.ground(C, dat[0] + 30, 260, floor + 4, 0.5); P.ground(C, o.at[0], 170, floor + 4, 0.5);
  X.draw(C, pose, o);
  const R = X.probe(pose, o), pv = R.J('pelvis');
  // the tally stick on a thong from her belt, at her back hip
  const belt = [pv[0] - 52 * sc, pv[1] + 8], tt = [belt[0] - 4, belt[1] + 40];   // at her back hip, clear of him
  X.thread(C, [belt, [belt[0] - 4, belt[1] + 22], tt], 3, { col: '#8a6a44', edge: '#1a120c', lite: '#c8a878' });
  Y.tallyStick(C, tt, [tt[0] + 8, tt[1] + 120], 18, { notches: [0.2, 0.32, 0.44, 0.56, 0.68, 0.8], seed: 3 });
  A.put();
  // the cord: from the knot at his nape round the side of his neck and down to the charm on his breast
  const tb = A.bbox('torso'), chest = [hb[2] - 6, tb[1] + (tb[3] - tb[1]) * 0.26];
  const cord = [nape, [neck[0] + 4, neck[1] + 20], [chest[0] - 16, chest[1] - 14], chest];
  X.thread(C, cord, 4, { col: '#c8b48a', edge: '#1a120c', lite: '#f4e8c8' });
  O.knuckle(C, [chest[0] + 4, chest[1] + 24], 80, 1.9);
  X.draw(C, pose, o, { only: ['hand_n'] });
  CV.dbg(C, [neck, nape, chest, belt]);
  return C.svg();
};
