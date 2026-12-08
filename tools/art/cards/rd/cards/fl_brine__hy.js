'use strict';
// Brine Flask (hybrid): the gourd in flight, end over end, bursting in a sheet of brine on the foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('fl_brine', { land: [840, 300] });
  const F = hy.foe(C, 'recoil', { at: [920, 600], h: 520 });
  hy.V.thrown(C, 'fl_brine', { at: [470, 280], h: 380, rot: 60, from: [-1, 0.25], land: [820, 380], R: 140, on: F });
  return C.svg();
};
