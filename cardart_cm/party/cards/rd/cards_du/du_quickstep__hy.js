'use strict';
// Quickstep. Chain: the duelist and the bulwark trade places in the line -> the bulwark steps back, door up, giving
// ground -> the duelist darts past in front of him into the place he left, low and quick, his rear boot pushing off
// and kicking up grit (Swap) -> his rush streaks out behind him from where he stood behind the bulwark (Momentum).
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_quickstep', { land: [620, 330] });
  // the bulwark stepping back, a little behind
  P.ground(C, 330, 170, 600, 0.4);
  const B = P.bulwark(C, { torso: -6, head: -4, thigh_n: -10, shin_n: 20, thigh_f: 34, shin_f: 30, upperarm_f: -10, forearm_f: -4 }, [330, 452], 0.8);
  B.put();
  // the duelist's rush: streaks from behind the bulwark to his back, and grit off his pushing boot
  const pose = { torso: 20, head: -14, thigh_n: -50, shin_n: 40, thigh_f: 0, shin_f: 40, upperarm_n: -6, forearm_n: -10, upperarm_f: -40, forearm_f: -150, cape: -64 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [700, 446], scale: 0.98, hand: 'hand_n' });
  C.streaks({ from: [560, 330], dir: [-1, 0.02], n: 10, len: 330, spread: 240, col: C.pal[3], op: 0.6 });
  P.ground(C, 700, 190);
  // his path along the floor, in front of the bulwark's feet: grit kicked up at each push, oldest (furthest back)
  // thinnest and highest, the last at his rear boot
  const heel = R.J('foot_f');
  for (const [x, k] of [[150, 0.55], [330, 0.75]]) P.puffs(C, [x, 598], 70 * k + 20, { w: 40 * k + 10, n: 3, drift: -0.6, col: '#b8a890', shade: '#4a3e30', op: 0.35 + 0.2 * k });
  D.dust(C, [heel[0] - 10, 596], [-1, 0], { w: 44, h: 56 });
  K.lit(C, () => R.draw());
  return C.svg();
};
