'use strict';
// Lightning Step (batch du-b2, 2026-12-22). The roof of a tower in a storm. One bolt has come down out of the cloud, branching, and he is the end of it: body flat out behind his point -> the blade is through the armed foe that held the roof -> what is left of the light runs off its back.
// Anchor: the bolt into the man into the blade. Layers: sky, roof -> bolt -> foe -> him, blade -> small light.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), B = require('../parts_bw3'), T = require('../parts_du4'), T3 = require('../parts_du3'), F3 = require('../parts_fix3'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_ride_the_lightning', { land: [760, 330] }), L = [300, 100], lit = '#d8e0ff'; T.stormTower(C);
  T.lightRiver(C, [[60, -30], [150, 40], [150, 116], [250, 128], [310, 190], [420, 214]], 12, { seed: 8, branches: 7 });
  // the blade comes out of the foe's back: drawn behind the body, so steel and blood start at the robe's own edge
  T.lightRiver(C, [[1084, 388], [1100, 420], [1136, 412]], 3, { seed: 9, branches: 1 }); F6.outOf(C, [940, 377], 5, 144, 9);
  const M = Y.foe(C, [[930, 592], [926, 490], [908, 390], [876, 300], [846, 246]], 0.94, -1, { L, lit, eyes: 'wide', seed: 5, head: 10, rimW: 4, glow: 0.14 });
  M.axe([922, 316], [1010, 284], [1008, 188], -92, 104, 74, -1, 74); M.arm([896, 344], [868, 446], [786, 474], 'open');
  const g = [674, 350], a = 5, o = { at: [400, 318], scale: 0.94, rot: 48, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 24, head: -44, cape: 30, sash: 20 }, o, { n: [624, 348], f: [404, 196], feet: { n: [226, 452], f: [152, 352] }, heel: { n: 16, f: 20 } });
  F6.him(C, R, { dx: -6, dy: 5, rim: '#e8ecff' });
  { const h = R.fist ? R.fist('n') : g, e = [856, h[1] + (856 - h[0]) * Math.tan(a * U.D2)]; F6.rapierIn(C, R, h, a, Math.hypot(e[0] - h[0], e[1] - h[1]) + 10, { k: 1.25, kh: 1.0 }); F6.intoCloth(C, e, a, 1); }
  B.rain(C, 70, -30, { col: '#d8e0ff', op: 0.45 });
  return C.svg();
};
