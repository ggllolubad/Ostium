'use strict';
// Blade Wheel (hybrid): the duelist turns full circle with the blade out; the wheel of the cut goes through every foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('du_blade_wheel', { land: [560, 300] }), pal = C.pal;
  hy.foe(C, 'recoil', { at: [170, 590], h: 460, back: true, flip: true });
  const pose = { torso: 10, head: -6, upperarm_n: -42, forearm_n: -4, hand_n: -6, upperarm_f: -80, forearm_f: -10, thigh_n: -40, shin_n: 40, thigh_f: 34, cape: -70 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [430, 480], scale: 0.95, rot: 4, hand: 'hand_n' });
  const tip = R.tip('rapier'), hand = R.J('hand_n'), cx = hand[0] - 40, rx = tip[0] - cx + 20;
  hy.foeAt(C, 'recoil', 'chest', [tip[0] + 40, tip[1] + 10], { h: 480, feet: 610 });
  C.raw(`<ellipse cx="${cx}" cy="${tip[1] + 30}" rx="${rx}" ry="120" fill="none" stroke="${pal[2]}" stroke-width="46" opacity="0.5"/><ellipse cx="${cx}" cy="${tip[1] + 30}" rx="${rx}" ry="120" fill="none" stroke="${pal[3]}" stroke-width="10" opacity="0.8" stroke-dasharray="900 300"/>`);
  R.draw();
  hy.hit(C, [tip[0] + 10, tip[1]], 110, [1, 0]);
  return C.svg();
};
