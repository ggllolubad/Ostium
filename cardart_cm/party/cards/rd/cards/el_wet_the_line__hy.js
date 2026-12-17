'use strict';
// Kettle (hybrid): the kettle swung along the whole line, one stream of boiling water across every foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('el_wet_the_line', { land: [800, 330] });
  hy.foe(C, 'cower', { at: [1020, 580], h: 450, back: true });
  const F = hy.foe(C, 'cower', { at: [880, 600], h: 490 });
  hy.foe(C, 'cower', { at: [720, 590], h: 440, back: true });
  hy.V.pour(C, 'el_wet_the_line', { at: [300, 260], h: 400, rot: 24, flip: true, mouth: [520, 300], land: [800, 360], R: 150, w: 40, on: F });
  return C.svg();
};
