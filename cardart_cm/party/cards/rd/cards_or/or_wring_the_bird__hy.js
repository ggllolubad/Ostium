'use strict';
// Blood Feather (or_wring_the_bird; new picture HX2, 2026-12-22: no hand, no wound). The augurs' place on a mountain top at first light: a round floor of worn slabs, its low kerb, the peaks below in cloud, birds turning in one wide ring. In the middle an old stone cup -> one great black feather stands in it, tip and lower barbs drenched red -> one slow run goes down the cup and over its foot. The small life has been paid; what is left is the sign.
// Anchor: the feather. Layers: sky, birds, peaks -> floor -> cup's back lip -> feather -> cup, blood.
const K = require('../r2kit'), H = require('../parts_hx3'), Z = require('../parts_hxt'), N = require('../parts_hxu'), { hy } = K;
module.exports = () => {
  const C = hy.card('or_wring_the_bird', { land: [600, 330] }); N.augurFloor(C);
  const cup = N.stoneCup(C, [560, 412], 92, 572); cup.back();
  N.bloodFeather(C, [556, 458], [716, 26], 82, { wet: 0.4 });
  cup.front();
  { const p = cup.at(-0.34, 1.0); N.poolOn(C, [p[0] - 6, p[1] + 9], 46, 9); }
  N.unevenRun(C, [cup.at(-0.34, 0.0), cup.at(-0.36, 0.12), cup.at(-0.27, 0.3), cup.at(-0.2, 0.48), cup.at(-0.1, 0.62), cup.at(-0.13, 0.8), cup.at(-0.3, 0.93), cup.at(-0.34, 1.04)], [[0, 14], [0.2, 9], [0.42, 14], [0.6, 7], [0.8, 11], [1, 16]], 5);
  return C.svg();
};
