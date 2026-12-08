'use strict';
// Knucklebones (hybrid): the bones cast across the floor; where they fall, the void opens under the foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('or_knucklebones', { land: [820, 380] });
  C.fill('M0,500L1120,490L1120,612L0,612Z', '#0c0810');
  const F = hy.foe(C, 'recoil', { at: [900, 590], h: 500 });
  hy.V.thrown(C, 'or_knucklebones', { at: [480, 360], h: 300, rot: 8, from: [-1, -0.2], land: [820, 440], R: 150, on: F });
  return C.svg();
};
