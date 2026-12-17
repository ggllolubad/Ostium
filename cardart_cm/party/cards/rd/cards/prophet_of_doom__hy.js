'use strict';
// Raven (hybrid): the raven on its perch, turned on the foe, croaks its doom; the void goes out of its beak and opens
// in the foe's chest.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('prophet_of_doom', { land: [840, 330] });
  const F = hy.foe(C, 'cower', { at: [900, 600], h: 500 });
  hy.obj(C, 'prophet_of_doom', { at: [320, 330], h: 400, rot: 6, flip: true });
  const beak = [520, 180];
  hy.stream(C, 'void', [beak, [660, 230], [F.chest[0] - 10, F.chest[1]]], 40);
  hy.hit(C, F.chest, 130, [1, 0.3], { on: F });
  return C.svg();
};
