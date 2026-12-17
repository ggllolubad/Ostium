'use strict';
// Pillar, round 2: the bulwark IS the pillar. Seen from low and close he fills the card top to bottom like a column,
// door planted, while blades land on him from both sides and he does not move; the floor cracks under his feet.
const K = require('../r2kit'), P = require('../r2parts'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_hold_the_line', { land: [560, 250] });
  const pose = { torso: 0, head: -4, thigh_n: -12, shin_n: 12, thigh_f: 12, shin_f: -6, upperarm_f: -10, forearm_f: -4, upperarm_n: -24, forearm_n: -40, hand_n: 40 };
  const o = { at: [500, 700], scale: 1.55, rot: 0 };
  const R = hy.heroProbe(C, 'bulwark', pose, o);
  const edge = R.most('door', [0.3, -1]), back = R.most('torso', [-1, -0.3]);
  // floor cracks radiating from his feet
  // the flagstones cracking under his feet: dry-brush cracks running out, chips lifted at their roots
  for (const [dx, dy, L] of [[-1, 0.06, 260], [-1, -0.08, 200], [1, 0.05, 240], [1, -0.1, 180], [-0.8, 0.3, 120], [0.8, 0.3, 120]]) P.crack(C, [500 + dx * 40, 598], [dx, dy], L);
  for (const [x, y, a] of [[430, 590, 20], [580, 594, -30], [380, 600, 60], [620, 602, 10]]) P.chip(C, [x, y], a, 0.8);
  K.lit(C, () => R.draw());
  hy.foeAt(C, 'hack', 'blade', [edge[0] + 10, edge[1] - 6], { h: 440 });
  hy.foeAt(C, 'chop', 'blade', [back[0] - 6, back[1] + 10], { h: 520, flip: true });
  hy.hit(C, [edge[0], edge[1] + 6], 110, [-1, 0.6]);
  hy.hit(C, [back[0] + 4, back[1] + 8], 90, [1, 0.5]);
  return C.svg();
};
