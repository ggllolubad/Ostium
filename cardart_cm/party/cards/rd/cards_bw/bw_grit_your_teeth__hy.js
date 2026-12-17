'use strict';
// Clenched Gauntlet. Chain: a foe brings its cleaver down on the bulwark -> he puts up his bare gauntleted hand (door and
// mace down) and closes it on the blade -> it stops dead in his fist, sparks off the steel fingers (Block); he holds it
// and does not flinch (stress shed).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_grit_your_teeth', { land: [560, 240] });
  const pose = { upperarm_n: -100, forearm_n: 50, torso: -4, head: -6, upperarm_f: 20, forearm_f: -10 };
  const R = P.bulwark(C, pose, [400, 520], 0.88, { hide: ['door', 'mace'] }), fist = R.most('hand_n', [0.5, -0.5]);
  // the foe's blade, its edge in his fist: foe first, then the hero, so his fingers close over the steel
  hy.foeAt(C, 'hack', 'blade', [fist[0] + 6, fist[1] + 4], { h: 520 });
  R.put();
  for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.05 + C.r() * 0.9), d = 30 + C.r() * 80, q = [fist[0] + Math.cos(a) * d, fist[1] + Math.sin(a) * d]; C.line(`M${f(fist[0] + Math.cos(a) * d * 0.4)},${f(fist[1] + Math.sin(a) * d * 0.4)}L${f(q[0])},${f(q[1])}`, { w: 2.5, col: '#ffd890', op: 0.9 }); }
  return C.svg();
};
