'use strict';
// Fire Flask (hybrid): the flask in flight, wick blazing, its fire streaming back along the throw; it lands burning on
// the foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('fl_fire', { land: [860, 340] }), F = hy.foe(C, 'recoil', { at: [930, 600], h: 520 });
  hy.stream(C, 'fire', [[80, 120], [260, 170], [420, 230], [520, 270]], 46);
  hy.V.thrown(C, 'fl_fire', { at: [560, 290], h: 380, rot: 64, from: [-1, -0.3], land: [850, 360], R: 160, on: F });
  return C.svg();
};
