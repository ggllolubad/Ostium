'use strict';
// Drawn Sword. Chain: battered, scarred and bloodied, the bulwark draws his sword and holds it up -> the blade catches the
// light over the field -> his fear falls away (shed stress per Scars), and at Death's Door it steels him (Might).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_defiance', { land: [600, 180] });
  const pose = { upperarm_n: -100, forearm_n: 50, torso: -2, head: -6, upperarm_f: -10, forearm_f: -4 };
  const R = P.bulwark(C, pose, [440, 520], 0.82, { hide: ['mace'] });
  const wr = R.J('hand_n'), el = R.J('forearm_n'), fa = Math.atan2(wr[1] - el[1], wr[0] - el[0]);
  const g = [wr[0] + Math.cos(fa) * 14, wr[1] + Math.sin(fa) * 14];   // the middle of the fist
  C.glow(g[0] + 120, g[1] - 140, 160, '#fff4d8', 0.4);
  // the sword first, its grip's middle at the fist, blade up; then the hero, so his fingers close over the grip
  P.pinAlong(C, 'bw_defiance', [540, 100], [44, 1005], g, -52, 380);
  R.put();
  for (const [x, y] of [[R.J('head')[0] - 6, R.J('head')[1] - 10], [R.J('torso')[0] + 20, R.J('torso')[1] - 50]]) P.blood(C, [x, y], 6, { runs: 1, run: 30, fleck: 1 });
  return C.svg();
};
