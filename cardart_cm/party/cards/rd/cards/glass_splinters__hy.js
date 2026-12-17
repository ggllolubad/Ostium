'use strict';
// Glass Splinters (hybrid): the hexweaver flings a fistful of black glass; the splinters fly in a fan into the foe.
const hy = require('../hy');
const { poly } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const C = hy.card('glass_splinters', { land: [860, 300] }), pal = C.pal;
  const F = hy.foe(C, 'recoil', { at: [920, 600], h: 520 });
  const pose = { torso: 18, head: -10, upperarm_n: 20, forearm_n: 0, hand_n: -10, upperarm_f: 60, forearm_f: -30, thigh_n: -40, shin_n: 40, thigh_f: 34 };
  const R = hy.heroProbe(C, 'hexweaver', pose, { at: [300, 480], scale: 1.1, rot: 3, hide: ['pin'], hand: 'hand_n' }), hand = R.J('hand_n');
  R.draw();
  for (let i = 0; i < 16; i++) { const t = 0.25 + C.r() * 0.75, a = (C.r() - 0.5) * 0.5, x = hand[0] + (840 - hand[0]) * t, y = hand[1] + Math.sin(a) * 260 * t;
    C.streaks({ from: [x, y], dir: [1, Math.sin(a) * 0.6], n: 2, len: 120, spread: 4, col: pal[3], op: 0.5 });
    P.at(C, x, y, a * 57, 0.7 + C.r() * 0.6, C2 => C2.cel(poly([[-26, -5], [26, 0], [-26, 6]]), '#2a2236', { w: 2.5, rim: [2, 2] })); }
  hy.hit(C, [850, hand[1] + 10], 120, [1, 0], { on: F });
  return C.svg();
};
