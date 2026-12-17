'use strict';
// Counterweight (hybrid): the plumb swings in on its chain and drags the foe forward off its feet.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_counterweight', { land: [760, 330] });
  hy.foe(C, 'pulled', { at: [880, 600], h: 520 });
  hy.V.swing(C, 'bw_counterweight', { at: [620, 360], h: 400, rot: -48, pivot: [300, 40] });
  hy.hit(C, [700, 380], 120, [1, 0.2]);
  return C.svg();
};
