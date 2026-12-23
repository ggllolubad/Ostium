'use strict';
// Silence. In a churchyard deep in snow he lays a finger to his lips; round the shouting foe's hood stands a ball of still dark water, and its whole shout goes up in it as one bubble.
// Anchor: his finger on his lips and the ball. Layers: churchyard -> foe (sword arm behind) -> ball, bubble -> him, near arm, finger.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), D = require('../parts_ve7'), { hy } = K;
module.exports = () => { const C = hy.card('ve_keep_her_quiet', { land: [820, 200] }), lit = '#e4ecff'; D.snowYard(C, {});
  const F = B.foe(C, [850, 830], 720, -1, { bend: [10, 6, 0, -14, -30], dy: [0, 0, 0, 0, 0], head: 4, L: [610, 90], lit, eyes: 'wide', seed: 4 });
  F.arm(F.sh(1), [742, 470], [716, 560], 'fist'); V.dagger(C, F, F.sh(-1), [1010, 430], [1030, 300], -78, 250, 1.1);
  const R = M.monk(C, { torso: 3, head: 4 }, { at: [262, 500], scale: 1.18, lit: { rim: lit } }, { n: { to: [370, 280], open: true, view: 'back', point: -94, fold: [1, 2, 3], curls: [0.02, 1, 1, 1], thumb: [0.3, 0.3], hand: 100, bend: 1, drop: 46 }, f: { to: [482, 440], flat: true, point: -14, flip: false, cup: 0.5, bend: 1, drop: 26 } });
  PV.halo(C, [280, 300], 300, 0.3, '#dfe8fa'); V.bright(C, 1.16, () => R.draw(), [0.98, 1, 1.05]);
  B.waterRun(C, [[486, 424], [520, 414], [566, 396], [622, 346], [660, 288], [682, 248]], [4, 9, 9, 11, 15, 12], { seed: 6, drops: 7, jit: 0.4 });
  D.waterBall(C, [808, 180], 148, { bubble: [738, 104, 34], beads: [[692, 338, 8], [708, 376, 5]] });
  D.flakes(C, 70); return C.svg(); };
