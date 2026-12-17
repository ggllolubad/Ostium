'use strict';
// Numbing Cold. Chain: the bulwark's mittens hang on their cord from a peg, steaming in the cold -> out on the field
// the cold has hold of every foe: frost crusts them (2 Frost to every foe) -> the two standing in water are frozen into
// it to the ankle, the puddle gone to ice round their feet (1 more to each foe with Water).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_numbing_cold', { land: [760, 260], course: 'frost' }); P.inkDefs(C);
  // the foes: two in a puddle gone to ice, one beside on dry ground
  const Fs = [hy.foe(C, 'cower', { at: [760, 610], h: 430 }), hy.foe(C, 'stand', { at: [930, 610], h: 470 }), hy.foe(C, 'stand', { at: [1040, 610], h: 400, back: true })];
  for (const F of Fs) P.frostFoe(C, F);
  P.drift(C, 660, 1090, 602, 26);   // the snow they stand in, over their feet
  // the mittens on their cord over a peg, at the left
  const id = 'bw_numbing_cold', at = [260, 330], h = 360, cord = P.objFr(id, at, h, 0, [0.5, 0.97]);
  K.obj(C, id, { at: [at[0], at[1] + 0], h, rot: 180 });
  P.peg(C, [at[0], at[1] - h / 2 + 8], 1.3);
  return C.svg();
};
