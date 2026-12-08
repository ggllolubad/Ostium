'use strict';
// Raven (hybrid): the raven comes down out of the dark at a foe, wings back, the void trailing off it.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('prophet_of_doom', { land: [860, 300] });
  const F = hy.foe(C, 'cower', { at: [930, 600], h: 500 });
  hy.V.thrown(C, 'prophet_of_doom', { at: [500, 260], h: 360, rot: 14, from: [-1, -0.3], land: [820, 320], R: 130, on: F });
  return C.svg();
};
