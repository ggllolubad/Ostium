'use strict';
// Acid Flask (hybrid): the flask bursts on the floor in front of a foe; the acid spits up round its feet.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('fl_acid', { land: [560, 380] });
  const F = hy.foe(C, 'cower', { at: [930, 600], h: 500 });
  hy.foe(C, 'cower', { at: [170, 590], h: 460, back: true, flip: true });
  hy.V.shatter(C, 'fl_acid', { at: [560, 330], h: 440, rot: -18, R: 210, on: F });
  return C.svg();
};
