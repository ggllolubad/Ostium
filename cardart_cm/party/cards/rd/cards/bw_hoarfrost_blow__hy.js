'use strict';
// Rimed Mace (hybrid): the mace brought over from above the shoulder, arm driven out straight, the haft rising from
// the cocked wrist, head up; a rime trail follows its head round the arc and bursts in frost on top of the foe's hood.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_hoarfrost_blow', { land: [740, 240] }), pal = C.pal;
  const pose = { torso: 6, head: 2, upperarm_n: -96, forearm_n: 100, hand_n: 4, thigh_n: -36, shin_n: 40, thigh_f: 30 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [260, 640], scale: 1.18, rot: 2, hand: 'hand_n', act: 'strike', weapon: 'mace' }), head = R.tip('mace'), fist = R.J('hand_n'), shoulder = R.J('upperarm_n');
  const F = hy.foeAt(C, 'stand', 'head', [head[0] + 34, head[1] + 60], { h: 500, feet: 612, fit: true });
  hy.stream(C, 'frost', hy.swingArc(R.J('forearm_n'), head, 80, 10).slice(0, -1), 26);
  R.draw();
  hy.hit(C, [head[0] + 6, head[1] + 4], 100, [0.3, -1], { on: F });
  return C.svg();
};
