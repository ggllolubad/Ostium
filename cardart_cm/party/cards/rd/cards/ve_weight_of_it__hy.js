'use strict';
// Millstone (hybrid): the millstone comes down flat on the floor and the foe goes down under the shock of it.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('ve_weight_of_it', { land: [560, 470] });
  hy.foe(C, 'kneel', { at: [930, 560], h: 470 });
  hy.V.crash(C, 've_weight_of_it', { at: [520, 0], h: 300, rot: -8, floor: 500 });
  return C.svg();
};
