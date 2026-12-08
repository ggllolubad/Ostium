'use strict';
// Lunge (hybrid): the duelist stretched into one line from the back heel to the point; the point lands in a foe that
// reels back from it.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('du_lunge', { land: [900, 290] }), pal = C.pal;
  C.streaks({ from: [420, 280], dir: [1, -0.12], n: 14, len: 520, spread: 230, col: pal[3], op: 0.4 });
  const pose = { torso: 35, head: -25, thigh_n: -70, shin_n: 75, thigh_f: 55, shin_f: 5, foot_f: -20, upperarm_n: -66, forearm_n: -4, hand_n: -6, upperarm_f: 125, forearm_f: 35, cape: -38 };
  const o = { at: [330, 440], scale: 1.1, rot: 2, hand: 'hand_n' };
  const R0 = hy.heroProbe(C, 'duelist', pose, o), hand = R0.J('hand_n'), tip = R0.tip('rapier');
  hy.foe(C, 'recoil', { at: [900, 600], h: 520 });
  C.fill(`M${hand[0]},${hand[1] - 30}L${tip[0]},${tip[1] - 4}L${tip[0]},${tip[1] + 4}L${hand[0]},${hand[1] + 30}Z`, pal[3], 0.35);
  R0.draw();
  const dv = [tip[0] - hand[0], tip[1] - hand[1]], dl = Math.hypot(dv[0], dv[1]);
  hy.hit(C, [tip[0] + dv[0] / dl * 60, tip[1] + dv[1] / dl * 60], 110, [1, -0.1]);
  return C.svg();
};
