'use strict';
// Blasting Powder (hybrid): the keg goes up; the blast throws back every foe round it.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('fl_blast', { land: [560, 320] });
  hy.foe(C, 'recoil', { at: [830, 570], h: 440, back: true });
  hy.foe(C, 'recoil', { at: [930, 600], h: 500 });
  hy.foe(C, 'recoil', { at: [210, 600], h: 480, flip: true });
  hy.V.shatter(C, 'fl_blast', { at: [560, 320], h: 330, rot: -12, R: 230 });
  return C.svg();
};
