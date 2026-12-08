'use strict';
// Lantern (hybrid): the lantern swung on its ring; a spark leaps from it onto the foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('el_second_spark', { land: [860, 330], course: 'fire' });
  const F = hy.foe(C, 'recoil', { at: [930, 600], h: 520 });
  hy.V.swing(C, 'el_second_spark', { at: [470, 330], h: 400, rot: -30, pivot: [300, 40] });
  hy.stream(C, 'fire', [[540, 300], [680, 260], [850, 330]], 18);
  hy.hit(C, [860, 340], 120, [1, 0.3], { on: F });
  return C.svg();
};
