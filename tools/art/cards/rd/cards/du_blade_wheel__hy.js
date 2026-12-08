'use strict';
// Blade Wheel (hybrid): the duelist turns full circle with the blade out; the wheel of the cut goes through every foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('du_blade_wheel', { land: [560, 300] }), pal = C.pal;
  hy.foe(C, 'recoil', { at: [950, 580], h: 460, back: true });
  hy.foe(C, 'doubled', { at: [820, 600], h: 500 });
  hy.foe(C, 'recoil', { at: [170, 590], h: 460, back: true, flip: true });
  const pose = { torso: 10, head: -6, upperarm_n: -94, forearm_n: -4, hand_n: 0, upperarm_f: -80, forearm_f: -10, thigh_n: -40, shin_n: 40, thigh_f: 34, cape: -70 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [500, 480], scale: 1.0, rot: 4, hand: 'hand_n' });
  C.raw(`<ellipse cx="520" cy="330" rx="420" ry="120" fill="none" stroke="${pal[2]}" stroke-width="46" opacity="0.5" transform="rotate(-8 520 330)"/><ellipse cx="520" cy="330" rx="420" ry="120" fill="none" stroke="${pal[3]}" stroke-width="10" opacity="0.8" stroke-dasharray="900 300" transform="rotate(-8 520 330)"/>`);
  R.draw();
  hy.hit(C, [840, 330], 110, [1, 0]);
  return C.svg();
};
