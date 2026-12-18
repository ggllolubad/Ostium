'use strict';
// Yield Ground . Wide, two heroes, no foe. Chain: the Pursuivant steps backward (leaning back, his far foot
// reaching behind him), his bow carried at the hip -> with his far arm he waves the next hero forward past him -> the
// Bulwark strides forward past him, nearer to us, door-shield up (Retreat 1: the company changes places). The two
// overlap a little with a clear value gap between them. Floor fades.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_yield_ground', { land: [800, 200] });
  P.inkDefs(C);
  S.floorFade(C, 500, { col: '#3e3226', op: 0.85, band: 90 });
  const s = 0.72, base = { torso: -10, thigh_f: 26, shin_f: 10, thigh_n: -14, shin_n: 8 }, o = { at: [415, 388], scale: s };
  const R0 = A.hero(C, base, o), hj = R0.J('head');
  // the Bulwark strides past, nearer us and a little ahead; his far hand claps the Bulwark's back-plate below the
  // shoulder, pushing him on
  const Bw = hy.heroProbe(C, 'bulwark', { thigh_f: -30, shin_f: 10, thigh_n: 24, torso: 6 }, { at: [615, 405], scale: 0.76 });
  const bb = Bw.bbox('torso'), back = [bb[0] + 26, bb[1] + (bb[3] - bb[1]) * 0.22];   // the back-plate, on the shoulder blade
  const rf = A.reach(C, base, 'f', back, o, { ua: [-180, 60, 5], fa: [-150, 20, 5] });
  const R = A.hero(C, rf.pose, o); R.put();
  Bw.draw(); R.over(['hand_f']);
  A.log('pv_yield_ground', `rf ${rf.d.toFixed(1)} pose ${JSON.stringify(rf.pose)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
