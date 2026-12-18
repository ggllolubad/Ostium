'use strict';
// Broadhead (BLOCKOUT). Foreground close crop on the shooter at the left (hat brim, cheek, shoulder cape and the bow,
// cut off by the frame), the foe in depth at mid-right. Chain: the Pursuivant has just loosed -> a barbed broadhead
// bolt (a wide flat head with two swept barbs) -> buried in the foe's thigh: the foe has dropped to one knee, a hand
// clutching above the wound, blood welling round the shaft, running along its underside and dripping, a dark run down
// the robe and drops on the floor (Bleed).
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_broadhead', { land: [760, 330] });
  const s = 1.45, o = { at: [90, 800], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), hj = R0.J('head');
  const F = hy.foe(C, 'kneel', { at: [840, 612], h: 420 });
  const hit = [F.front[0] + 30, F.front[1] + 40];
  const aimAt = deg => A.aim(C, {}, o, { butt: [hj[0] + 22 * s, hj[1] - 40 * s], deg, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  let Q = aimAt(10); Q = aimAt(Math.round(Math.atan2(hit[1] - Q.B.boltTip[1], hit[0] - Q.B.boltTip[0]) * 180 / Math.PI));
  A.blk(C, [hit, [hit[0] - 120, hit[1] - 20]], '#c0b090', 'broadhead shaft', { close: false, w: 8 });
  A.blk(C, A.ellP([hit[0] + 4, hit[1] + 40], 10, 40), '#8a1a14', 'blood run');
  A.blk(C, [[0, 598], [1120, 598], [1120, 612], [0, 612]], '#3a2e24', 'floor (fades)');
  Q.R.put();
  A.log('pv_broadhead', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} tip ${Q.B.boltTip.map(Math.round)} hit ${hit.map(Math.round)} head ${Q.R.bbox('head').map(Math.round)}`);
  return C.svg();
};
