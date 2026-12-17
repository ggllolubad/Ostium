'use strict';
// Frost Phial (hybrid): the phial cracks against a foe's shoulder; the cold blooms out of the break and rimes it.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('fl_frost', { land: [700, 320] }), F = hy.foeAt(C, 'recoil', 'chest', [800, 360], { h: 520, feet: 610 });
  hy.V.shatter(C, 'fl_frost', { at: [620, 300], h: 420, rot: -36, R: 220, on: F });
  return C.svg();
};
