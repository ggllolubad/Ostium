'use strict';
// Hourglass (hybrid): the hourglass lifted and turning, its sand hanging round it in the air.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('or_hourglass', { land: [560, 280] });
  hy.V.rise(C, 'or_hourglass', { at: [560, 300], h: 480, rot: 28 });
  return C.svg();
};
