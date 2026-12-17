'use strict';
// Crown of Thorns (hybrid): the crown lifted up into the light, iron thorns catching it, the air round it pricked
// with sparks.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_crown_of_iron_thorns', { land: [560, 260] });
  hy.V.rise(C, 'bw_crown_of_iron_thorns', { at: [560, 280], h: 300, rot: -8 });
  return C.svg();
};
