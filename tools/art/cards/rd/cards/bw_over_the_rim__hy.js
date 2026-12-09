'use strict';
// Overhand (hybrid): the bulwark stands over the door's rim, slightly forward, elbow just below the chest and the mace
// held up the way a mace is held, head above the elbow; it has come over from behind the shoulder and lands on top of
// the foe's hood. The smear follows the head's arc round the fist.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_over_the_rim', { land: [740, 240] }), pal = C.pal;
  const pose = { torso: 12, head: 4, upperarm_n: -50, forearm_n: -25, hand_n: 65, thigh_n: -36, shin_n: 40, thigh_f: 30 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [290, 545], scale: 1.12, rot: 4, hand: 'hand_n' }), head = R.tip('mace'), fist = R.J('hand_n');
  const F = hy.foeAt(C, 'stand', 'head', [head[0] + 30, head[1] + 74], { h: 520, feet: 612, fit: true });
  const arc = hy.swingArc(fist, head, 120);
  C.smear(arc[0], arc[arc.length - 1], -Math.hypot(head[0] - fist[0], head[1] - fist[1]) * 0.55, 60, { op: 0.5 });
  R.draw();
  hy.hit(C, [head[0] + 4, head[1] - 2], 100, [0.3, -1], { on: F });
  return C.svg();
};
