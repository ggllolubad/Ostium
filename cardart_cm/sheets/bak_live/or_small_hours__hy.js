'use strict';
// Small Hours (repair 2026-12-21). High in a clock tower, the great dial lit from behind, hands at three. The clock-keeper throws her weight on a lever -> the great
// pendulum bob swings across into the first foe -> who goes over against the second. Anchor: the bob at the first foe's breast.
// Layers: tower, dial, works -> second foe -> first foe -> rod and bob -> lever -> her -> her fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_small_hours', { land: [560, 260] }), L = [560, 236], lit = '#ffe2a8'; O.clockTower(C, { c: [540, 238], R: 206 });
  const F2 = { spine: [[1000, 652], [1004, 550], [998, 460], [1012, 390], [1044, 326]], k: 1.0, face: -1, head: -4, L, lit, eyes: 'wide', seed: 9, glow: 0.3, far: { el: [1090, 440], wr: [1104, 330], hand: 'open' } }; PV.cloak(C, F2);
  const F1 = { spine: [[726, 650], [770, 566], [822, 488], [872, 428], [930, 376]], k: 1.02, face: -1, head: -18, L, lit, eyes: 'wide', seed: 5, glow: 0.3, wind: 0.2, far: { el: [962, 500], wr: [1020, 560], hand: 'open' } }; const M = PV.cloak(C, F1);
  const bob = [708, 438]; O.pendulum(C, [470, -60], bob, 82); PV.sleeve(C, [838, 436], [772, 352], [686, 330], 1.0, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', lw: 3.2 }); O.knockLines(C, [788, 470], 20);
  const top = [410, 226], ft = [318, 584]; U.feetShadow(C, [96, 240], 604); O.lever(C, ft, top); const o = { at: [176, 430], scale: 1.1 }, R = O.orac(C, 'oracle_chronomancer', { torso: 24, head: 2 }, o, { n: U.L2(ft, top, 0.66), f: U.L2(ft, top, 0.84), off: [52, 0] }); R.draw({ far: false }); K.lit(C, () => { R.F.top(['forearm_n', 'hand_n']); R.top(['forearm_n', 'hand_n']); });
  return C.svg();
};
