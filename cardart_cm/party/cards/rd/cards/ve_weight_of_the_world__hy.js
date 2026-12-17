'use strict';
// World's Weight (hybrid): the orb slams down; the floor caves in under it and the foe beside it is beaten to its knee.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('ve_weight_of_the_world', { land: [560, 480] });
  hy.foe(C, 'kneel', { at: [930, 560], h: 470 });
  hy.V.crash(C, 've_weight_of_the_world', { at: [540, 0], h: 440, rot: -14, floor: 500 });
  return C.svg();
};
