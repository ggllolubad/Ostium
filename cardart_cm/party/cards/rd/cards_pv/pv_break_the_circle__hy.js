'use strict';
// Break the Circle (BLOCKOUT). Reversed, wide, a little from above. Chain: the Pursuivant (mirrored, at the right) kicks
// his boot through a chalk ward-circle drawn on the floor (rings and straight chords, glowing pale, no letters) -> the
// lines his boot breaks scatter into chalk dust and the glow goes out along them -> the hooded caster standing in the
// circle at the left recoils as its ward fails (loses Ward).
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_break_the_circle', { land: [330, 260] });
  const s = 0.82, base = { thigh_n: -80, shin_n: 30, torso: -14, thigh_f: 10, shin_f: 4 }, o = { at: [780, 400], scale: s, mirror: true };
  const R = A.hero(C, base, o); R.put();
  A.blk(C, A.ellP([420, 560], 300, 60), 'rgba(220,235,240,0.35)', 'chalk circle (perspective)');
  const F = hy.foe(C, 'recoil', { at: [330, 590], h: 460, flip: true });
  A.blk(C, A.ellP([620, 560], 50, 20), '#e8e4dc', 'dust where the boot breaks it');
  A.log('pv_break_the_circle', `foot ${R.J('foot_n').map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
