'use strict';
// Greek Fire (hybrid): the amphora tipped over a foe, liquid fire pouring out of its mouth and taking where it lands.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('al_greek_fire', { land: [800, 400] });
  const F = hy.foe(C, 'cower', { at: [870, 600], h: 500 });
  hy.V.pour(C, 'al_greek_fire', { at: [420, 250], h: 420, rot: 70, mouth: [590, 300], land: [800, 420], R: 170, w: 40, on: F });
  return C.svg();
};
