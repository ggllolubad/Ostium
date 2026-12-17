'use strict';
// Light Feet. Chain: a foe sweeps its cleaver low across the floor at the duelist's legs -> he has sprung lightly up off
// the floor, knees tucked, and the blade passes under his boots (Dodge) -> the sweep's path is brushed in behind the
// cleaver, under him -> his shadow lies on the empty floor below; his rapier stays up in guard, ready to go on (Momentum).
// Anchor: the foe's cleaver (hy.foe's measured blade): the sweep is brushed from it; the hero is placed clear above it.
// Layers: foe, floor shadows, sweep, take-off dust and lift streaks, hero.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_light_feet', { land: [520, 460] });
  const pose = { torso: -6, head: 8, thigh_n: -76, shin_n: 104, foot_n: 10, thigh_f: -16, shin_f: 62, foot_f: 30, upperarm_n: -30, forearm_n: -30, hand_n: -10, upperarm_f: -20, forearm_f: -150, cape: -60 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [360, 326], scale: 0.86, hand: 'hand_n' });
  // the foe, its cleaver swept low and level across the floor where his legs were
  const F = hy.foe(C, 'chop', { at: [750, 612], h: 480, F: [[-150, -170], [-250, -126]] });
  P.ground(C, 360, 120, 600, 0.38); P.ground(C, 770, 150);
  // the sweep's speed: streaks trailing back off the cleaver along its path, under his boots
  const b = F.blade; for (const [dy, w, op] of [[-30, 7, 0.5], [6, 10, 0.6], [34, 6, 0.4]]) P.dry(C, [[b[0] + 210, b[1] + dy - 40], [b[0] + 150, b[1] + dy - 8], [b[0] + 80, b[1] + dy + 4]], w, C.pal[3], { dry: 1, op, bristles: 4, body: false, profile: t => 0.3 + 0.7 * t });
  // the spring: dust still hanging where he pushed off, and the lift streaked up under him
  D.dust(C, [372, 598], [-0.4, 0], { w: 46, h: 44 });
  C.streaks({ from: [372, 560], dir: [0, -1], n: 5, len: 90, spread: 90, col: C.pal[3], op: 0.4 });
  K.lit(C, () => R.draw());
  return C.svg();
};
