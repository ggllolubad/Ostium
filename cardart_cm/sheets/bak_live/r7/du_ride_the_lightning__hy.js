'use strict';
// Lightning Step (batch du-b2, 2026-12-22). The roof of a tower in a storm. One bolt has come down out of the cloud, branching, and he is the end of it: body flat out behind his point -> the blade is through the armed foe that held the roof -> what is left of the light runs off its back.
// Anchor: the bolt into the man into the blade. Layers: sky, roof -> bolt -> foe -> him, blade -> small light.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), B = require('../parts_bw3'), T = require('../parts_du4'), T3 = require('../parts_du3'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_ride_the_lightning', { land: [760, 330] }), L = [300, 100], lit = '#d8e0ff'; T.stormTower(C);
  T.lightRiver(C, [[60, -30], [150, 40], [150, 116], [250, 128], [310, 190], [420, 214]], 12, { seed: 8, branches: 7 });
  const M = Y.foe(C, [[930, 606], [922, 500], [900, 400], [864, 310], [830, 256]], 0.94, -1, { L, lit, eyes: 'wide', seed: 5, head: 10, rimW: 4, glow: 0.14, wind: 0.4 });
  M.axe([916, 320], [1002, 270], [1000, 176], -100, 100, 78, 1, 100);
  const g = [674, 350], a = 5; T3.through(C, [930, 374], a, 130); M.arm([880, 400], [900, 490], [980, 512], 'open', true);
  const o = { at: [400, 318], scale: 0.94, rot: 48, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 24, head: -44, cape: 30, sash: 20 }, o, { n: [624, 348], f: [404, 196], feet: { n: [226, 452], f: [152, 352] }, heel: { n: 16, f: 20 } });
  const h = R.fist ? R.fist('n') : g; U.rapier(C, h, a, 858 - h[0], { k: 1.15 }); K.lit(C, () => R.draw(), { dx: -6, dy: 5, rim: '#e8ecff' }); R.top(['hand_n']); T3.pinch(C, [852, h[1] + 16], a, 44, { lit: '#6c7290' });
  T.lightRiver(C, [[1050, 384], [1090, 420], [1130, 410]], 4, { seed: 9, branches: 2 });
  B.rain(C, 70, -30, { col: '#d8e0ff', op: 0.45 });
  return C.svg();
};
