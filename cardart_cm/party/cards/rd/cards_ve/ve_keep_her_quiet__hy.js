'use strict';
// Silence. In a churchyard deep in snow he lays a finger to his lips; round the shouting foe's hood stands a ball of still dark water, and its whole shout goes up in it as one bubble.
// Anchor: his finger on his lips and the ball. Layers: churchyard -> foe (sword arm behind) -> ball, bubble -> him, near arm, finger.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), D = require('../parts_ve7'), { hy } = K;
module.exports = () => { const C = hy.card('ve_keep_her_quiet', { land: [820, 200] }), lit = '#e4ecff'; D.snowYard(C, {});
  const F = B.foe(C, [850, 830], 720, -1, { bend: [10, 6, 0, -14, -30], dy: [0, 0, 0, 0, 0], head: 4, L: [610, 90], lit, eyes: 'wide', seed: 4 });
  F.arm(F.sh(1), [742, 452], [640, 408], 'open'); V.dagger(C, F, F.sh(-1), [1010, 430], [1030, 300], -78, 250, 1.1);
  const e = F.eyesAt || [790, 200]; console.log('eyes', e);
  D.waterBall(C, [806, 172], 146, { foot: [[676, 262], [702, 318], [744, 336], [800, 330], [860, 326], [912, 306], [930, 262]], bubble: [724, 112, 34], beads: [[694, 352, 8], [712, 386, 5], [926, 350, 6]] });
  const R = M.monk(C, { torso: 3, head: 4 }, { at: [262, 500], scale: 1.18, lit: { rim: lit } }, { n: { to: [364, 274], open: true, view: 'back', point: -94, fold: [1, 2, 3], curls: [0.02, 1, 1, 1], thumb: [-0.1, 0.3], hand: 84, bend: 1, drop: 46 }, f: { to: [508, 432], flat: true, point: 6, flip: true, bend: 1, drop: 40, len: 1.05 } });
  PV.halo(C, [280, 300], 300, 0.3, '#dfe8fa'); V.bright(C, 1.16, () => R.draw(), [0.98, 1, 1.05]); console.log('mouth', R.mouth());
  D.flakes(C, 70); return C.svg(); };
