'use strict';
// Watering Can (hybrid): the can tipped, a long stream laying a wet line on the floor at the foes' feet.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('el_lay_the_ground', { land: [800, 500] });
  C.fill('M0,520L1120,510L1120,612L0,612Z', '#0a1218');
  hy.foe(C, 'stand', { at: [900, 560], h: 480 });
  hy.foe(C, 'stand', { at: [1040, 540], h: 420, back: true });
  hy.V.pour(C, 'el_lay_the_ground', { at: [330, 260], h: 400, rot: 22, flip: true, mouth: [560, 330], land: [740, 520], R: 130, w: 28 });
  return C.svg();
};
