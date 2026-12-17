'use strict';
// Killing Thrust: "The whole fight was spent arriving at this one inch of steel." Close on the duelist's face down
// the length of his arm and blade; the point at the end of it catches the only light.
const { Card, DK, f } = require('../kit');
const { rigFig } = require('../rig');
module.exports = () => {
  const pal = ['#3a0c0a', '#080202', '#8a1e14', '#ffe2b0'], C = new Card('kt', { seed: 71, pal, focus: [900, 300], rays: 26, core: 0.9 });
  const pose = { torso: 30, head: -18, upperarm_n: -80, forearm_n: -4, hand_n: -6, upperarm_f: 120, forearm_f: 40, thigh_n: -60, shin_n: 60, thigh_f: 50 };
  const o = { at: [80, 760], scale: 2.1, rot: -4 };
  const R0 = rigFig(new Card('x', { back: false }), 'duelist', pose, o), tip = R0.tip('rapier'), hand = R0.J('hand_n');
  C.streaks({ from: tip, dir: [-1, 0.05], n: 16, len: 520, spread: 300, col: pal[3], op: 0.28 });
  rigFig(C, 'duelist', pose, Object.assign({ filter: 'url(#fig)' }, o));
  C.line(`M${f(hand[0])},${f(hand[1])}L${f(tip[0])},${f(tip[1])}`, { w: 2.5, col: '#fff', op: 0.8 });
  C.glow(tip[0], tip[1], 170, '#fff2d0', 0.95);
  const t = tip; C.raw(`<path d="M${t[0]},${t[1] - 100}L${t[0] + 11},${t[1] - 11}L${t[0] + 100},${t[1]}L${t[0] + 11},${t[1] + 11}L${t[0]},${t[1] + 100}L${t[0] - 11},${t[1] + 11}L${t[0] - 100},${t[1]}L${t[0] - 11},${t[1] - 11}Z" fill="#ffffff"/>`);
  return C.svg();
};
