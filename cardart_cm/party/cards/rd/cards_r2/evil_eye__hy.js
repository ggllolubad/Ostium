'use strict';
// Evil Eye, round 2: the hexweaver holds the charm out on its cord, hanging from her fist, and the foe it is turned on
// cringes from its look. Hero and charm sit under the same scene light.
const K = require('../r2kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('evil_eye', { land: [800, 250] });
  const pose = { torso: 4, head: 2, upperarm_n: -80, forearm_n: 72, hand_n: 30, upperarm_f: 60, forearm_f: -30 };
  const o = { at: [300, 500], scale: 1.12, rot: 2, hide: ['pin', 'poppet'], hand: 'hand_n' };
  const R = hy.heroProbe(C, 'hexweaver', pose, o);
  const low = R.most('hand_n', [0, 1]);
  const F = hy.foe(C, 'cower', { at: [920, 600], h: 480 });
  K.lit(C, () => R.draw());
  const eyeAt = [low[0] + 4, low[1] + 118];
  // the cord out of the bottom of the fist, a slight sag, then the charm
  C.line(`M${f(low[0])},${f(low[1] - 6)}Q${f(low[0] - 4)},${f(low[1] + 30)} ${f(eyeAt[0])},${f(eyeAt[1] - 52)}`, { w: 5, col: '#1a120c' });
  K.obj(C, 'evil_eye', { at: eyeAt, h: 110, rot: 3, halo: false });
  const tgt = F.head;
  for (const [w, op] of [[26, 0.12], [10, 0.3], [3, 0.85]]) C.line(`M${f(eyeAt[0] + 40)},${f(eyeAt[1] - 4)}L${f(tgt[0] - 30)},${f(tgt[1] + 4)}`, { w, col: C.pal[3], op });
  hy.hit(C, [tgt[0] - 14, tgt[1] + 8], 90, [1, 0], { on: F });
  return C.svg();
};
