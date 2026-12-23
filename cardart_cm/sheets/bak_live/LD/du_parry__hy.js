'use strict';
// Parry (redrawn 2026-12-22). A covered timber bridge, the river behind it. A foe lunges and cuts down at his head -> he sways back and meets it on the strong of his rapier, close to the hilt -> the two blades stand crossed, large, against the bright water sky, a few sparks run off; his dagger waits in the other hand for the answer.
// Anchor: the crossing. Light: the sky beyond the bridge, middle. Layers: river -> bridge -> foe -> its sword -> him -> rapier, fist -> sparks.
const K = require('../r2kit'), U = require('../parts_du2'), D6 = require('../parts_du6'), Y = require('../parts_x2'), BM = require('../parts_bm'), W = require('../parts_bw'), X1 = require('../parts_fix1'), { hy } = K;
module.exports = () => { const C = hy.card('du_parry', { land: [560, 180] }), lit = '#fff2cc', L = [580, 210]; X1.coveredBridge(C); BM.shade(C, 340, 602, 190); BM.shade(C, 890, 600, 190);
  const X = [566, 186], g = [462, 322], ra = Math.atan2(X[1] - g[1], X[0] - g[0]) / U.D2, wr = [776, 262], u = [X[0] - wr[0], X[1] - wr[1]], fa = Math.atan2(u[1], u[0]) / U.D2;
  const foe = () => Y.foe(C, [[1004, 600], [986, 538], [956, 460], [918, 376], [888, 306]], 0.9, -1, { L, lit, glow: 0.14, rimW: 4.4, eyes: 'wide', seed: 6, head: 2, wind: 0.6, far: { el: [1010, 420], wr: [1062, 350], hand: 'fist' } });
  let M = foe(); BM.foeLeg(C, M, [930, 500], [806, 492], [800, 572], 180, 0.86); M = foe(); M.sword([884, 366], [812, 366], wr, fa, 312, 13);
  const o = { at: [368, 362], scale: 0.94, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: -6, head: 6, cape: 26, sash: 14 }, o, { n: g, f: [206, 304], feet: { n: [492, 560], f: [236, 562] } });
  D6.steel(C, g, ra, 306, { w: 11, part: 'blade' }); K.lit(C, () => R.draw(), { dx: -5, dy: 4, rim: lit }); D6.steel(C, g, ra, 306, { w: 11, part: 'hilt' }); D6.dag(C, [206, 304], -112, 116); R.top(['hand_n']); R.top(['hand_f']);
  X1.fewSparks(C, X, [[66, 38, 20, 3], [96, 34, 26, 3], [120, 46, 14, 2.6], [84, 78, 12, 2.4]]); return C.svg(); };
