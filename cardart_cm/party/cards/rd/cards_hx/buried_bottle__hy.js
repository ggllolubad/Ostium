'use strict';
// Buried Bottle (buried_bottle; hx-L 2026-12-22). From the side, the ground cut open under a doorstep by day. Her two bare wrapped arms come down from above into a fresh hole and lower a round-bellied stoneware bottle, pins standing in its wax, into the dark in under the threshold stone -> over it the company goes out at the door, boot after boot, and knows nothing.
// Anchor: the bottle in her hands. Layers: yard, earth, hole -> stone, door frame -> boots -> far arm -> bottle -> near arm, fingers.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), E6 = require('../parts_el6'), J = require('../parts_hx4'), Z = require('../parts_hx6'), HR = require('../parts_hxr'), HV = require('../parts_hxv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('buried_bottle', { land: [700, 380] }), lit = '#fff2cc', sy = 150;
  Z.underStep(C, { sx1: 640, sy, hole: [[676, 162], [640, 220], [560, 236], [506, 280], [496, 380], [524, 490], [600, 552], [730, 562], [842, 524], [900, 430], [926, 310], [956, 214], [990, 156]] });
  const boots = (cls, at, k, feet, m) => { const R = U.fit(C, cls, { torso: 4 }, { at, scale: k, mirror: m, hide: ['rapier', 'dagger', 'door', 'mace'] }, { feet }); K.lit(C, () => R.draw(), { dx: 5, dy: 3, rim: lit }); return R; };
  boots('duelist', [222, -196], 1.12, { n: [146, 116], f: [282, 112] }); boots('bulwark', [478, -186], 1.1, { n: [418, 112], f: [542, 108] });
  // far arm behind the bottle, its fingers come round the belly's left side; near arm before it, the hand spread over the right side
  HV.bentArm(C, [840, -330], [770, -70], [642, 344], 2.6, { cuff: 0.36, cords: true, seed: 5 }); Z.body(C, Z.S([[612, 334], [672, 348], [694, 400], [690, 474], [640, 486], [614, 462], [600, 420], [602, 372]], 0.8), { col: J.SK, dark: '#3a281e', lite: '#f0d8b8', w: 6, r: 16, sh: [-6, 9] }); HR.wraps(C, [646, 330], 107, 34, { n: 4 });
  PV.halo(C, [716, 400], 230, 0.5, '#e8b070'); const B = Z.witchBottle(C, [716, 522], 250, -5), e = B.Q(-0.345, -0.33); Z.overTop(C, e, 12, 0.92, 1);
  const wr = [872, 372], a = 150, H = E6.hand6(C, wr, a, 0.82, { sk: J.SK, light: 0, side: -1, spread: 0.5 }); HV.bentArm(C, [980, -360], [946, -90], [wr[0] + 8, wr[1] - 6], 3.0, { cuff: 0.38, cords: true, seed: 8 }); J.plain(C, () => H.draw()); HR.wraps(C, [wr[0] + 10, wr[1] - 14], 108, 38, { n: 4 });
  return C.svg();
};
