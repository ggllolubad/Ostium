'use strict';
// Rimed Mace (hybrid): the mace held head up above the elbow swings over from behind the shoulder, a rime trail
// following its head round the arc, and bursts in frost on top of the foe's hood.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_hoarfrost_blow', { land: [740, 240] }), pal = C.pal;
  const pose = { torso: 12, head: 4, upperarm_n: -50, forearm_n: -20, hand_n: 60, thigh_n: -36, shin_n: 40, thigh_f: 30 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [290, 545], scale: 1.12, rot: 4, hand: 'hand_n' }), head = R.tip('mace'), fist = R.J('hand_n');
  const F = hy.foeAt(C, 'stand', 'head', [head[0] + 34, head[1] + 60], { h: 500, feet: 612, fit: true });
  hy.stream(C, 'frost', hy.swingArc(fist, head, 115, 10).slice(0, -1), 26);
  R.draw();
  hy.hit(C, [head[0] + 6, head[1] + 4], 100, [0.3, -1], { on: F });
  return C.svg();
};
