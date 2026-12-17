'use strict';
// Overhand (hybrid): the bulwark, upright and leaning slightly into it, has brought the mace over from above his
// shoulder: arm driven out straight for leverage, the wrist cocked so the haft rises from the fist, head up; it lands
// on top of the foe's hood. The smear follows the head's arc as the elbow and wrist snap through.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_over_the_rim', { land: [740, 240] }), pal = C.pal;
  const pose = { torso: 6, head: 2, upperarm_n: -96, forearm_n: 100, hand_n: 4, thigh_n: -36, shin_n: 40, thigh_f: 30 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [260, 640], scale: 1.18, rot: 2, hand: 'hand_n', act: 'strike', weapon: 'mace' }), head = R.tip('mace'), fist = R.J('hand_n'), shoulder = R.J('upperarm_n');
  const F = hy.foeAt(C, 'stand', 'head', [head[0] + 34, head[1] + 60], { h: 520, feet: 612, fit: true });
  const arc = hy.swingArc(R.J('forearm_n'), head, 75);
  C.smear(arc[0], arc[arc.length - 1], -Math.hypot(head[0] - R.J('forearm_n')[0], head[1] - R.J('forearm_n')[1]) * 0.33, 60, { op: 0.5 });
  R.draw();
  hy.hit(C, [head[0] + 4, head[1] - 2], 100, [0.3, -1], { on: F });
  return C.svg();
};
