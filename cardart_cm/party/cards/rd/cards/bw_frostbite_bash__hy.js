'use strict';
// Hailstone (hybrid): the mace brought over from above the shoulder, arm driven out straight, the haft rising from
// the cocked wrist, head up; frost streams off its head along the arc and it lands rimed on the head of a foe
// cowering under the falling ice.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_frostbite_bash', { land: [740, 240] }), pal = C.pal;
  const pose = { torso: 6, head: 2, upperarm_n: -96, forearm_n: 100, hand_n: 4, thigh_n: -36, shin_n: 40, thigh_f: 30 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [260, 640], scale: 1.18, rot: 2, hand: 'hand_n', act: 'strike', weapon: 'mace' }), head = R.tip('mace'), fist = R.J('hand_n'), shoulder = R.J('upperarm_n');
  hy.fall(C, 'frost', [560, 30, 1100, 520], 18, { slant: 0.35 });
  const F = hy.foeAt(C, 'cower', 'head', [head[0] + 34, head[1] + 64], { h: 520, feet: 612, fit: true });
  hy.stream(C, 'frost', hy.swingArc(R.J('forearm_n'), head, 75).slice(0, -1), 18);
  R.draw();
  hy.hit(C, [head[0] + 6, head[1] + 4], 100, [0.3, -1], { on: F });
  return C.svg();
};
