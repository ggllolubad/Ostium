'use strict';
// Lifeblood. Chain: the bulwark holds his arm out over the cup set for the wounded hero -> he has opened his forearm above
// the gauntlet with the fleam (in his other hand) -> the blood runs down over the gauntlet and drips off his fingers into
// the cup (Lose HP; another hero heals).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_bleed_for_them', { land: [560, 260] });
  const pose = { upperarm_n: -60, forearm_n: 60, hand_n: 30, upperarm_f: -40, forearm_f: 10, torso: 8, head: 16 };
  const R = P.bulwark(C, pose, [380, 500], 0.88, { hide: ['door', 'mace'] });
  const el = R.J('forearm_n'), wr = R.J('hand_n'), tip = R.most('hand_n', [0.4, 1]);
  const cup = [tip[0] + 6, 520];
  P.ground(C, cup[0], 120);
  K.obj(C, 'blood_offering', { at: cup, h: 230 });
  R.put();
  // the fleam in his far fist, its blade bloody
  const hf = R.J('hand_f');
  K.obj(C, 'bw_bleed_for_them', { at: [hf[0] + 20, hf[1] - 20], h: 150, rot: 40 });
  // the cut on the forearm and the blood running from it over the gauntlet, then dripping into the cup
  const cut = [el[0] + (wr[0] - el[0]) * 0.55, el[1] + (wr[1] - el[1]) * 0.55 + 6];
  P.blood(C, cut, 10, { runs: 2, run: 26, fleck: 2 });
  for (let k = 0; k < 4; k++) P.bloodDrop(C, [tip[0] + 4, tip[1] + 30 + k * ((cup[1] - 110 - tip[1]) / 4)], 6 - k * 0.5);
  return C.svg();
};
