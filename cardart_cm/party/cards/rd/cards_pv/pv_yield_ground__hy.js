'use strict';
// Yield Ground (BLOCKOUT). Wide, two heroes, no foe. Chain: the Pursuivant steps backward (leaning back, his far foot
// reaching behind him), his bow carried at the hip -> with his far arm he waves the next hero forward past him -> the
// Bulwark strides forward past him, nearer to us, door-shield up (Retreat 1: the company changes places). The two
// overlap a little with a clear value gap between them. Floor fades.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_yield_ground', { land: [800, 200] });
  const s = 0.72, base = { torso: -10, thigh_f: 26, shin_f: 10, thigh_n: -14, shin_n: 8 }, o = { at: [380, 390], scale: s };
  const R0 = A.hero(C, base, o), hj = R0.J('head');
  // the Bulwark strides past, nearer us and a little ahead; his far hand claps the Bulwark's back-plate below the
  // shoulder, pushing him on
  const Bw = hy.heroProbe(C, 'bulwark', { thigh_f: -30, shin_f: 10, thigh_n: 24, torso: 6 }, { at: [600, 410], scale: 0.8 });
  const bb = Bw.bbox('torso'), back = [bb[0] + 18, bb[1] + 60];
  const rf = A.reach(C, base, 'f', back, o, { ua: [-180, 60, 5], fa: [-150, 20, 5] });
  const R = A.hero(C, rf.pose, o); R.put();
  Bw.draw(); R.over(['hand_f']);
  A.blk(C, [[0, 598], [1120, 598], [1120, 612], [0, 612]], '#3a2e24', 'floor (fades)');
  A.log('pv_yield_ground', `rf ${rf.d.toFixed(1)} pose ${JSON.stringify(rf.pose)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
