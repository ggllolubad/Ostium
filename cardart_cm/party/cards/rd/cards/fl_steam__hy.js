'use strict';
// Steam Flask (hybrid): the flask spins through the air shedding scalding steam and bursts hot on the foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('fl_steam', { land: [840, 300] });
  const F = hy.foe(C, 'recoil', { at: [930, 600], h: 520 });
  for (let i = 0; i < 5; i++) C.raw(`<ellipse cx="${300 + i * 60}" cy="${310 - i * 4}" rx="${60 + i * 12}" ry="${36 + i * 6}" fill="#e8e2d6" opacity="${0.18 - i * 0.02}" filter="url(#soft2)"/>`);
  hy.V.thrown(C, 'fl_steam', { at: [480, 290], h: 400, rot: 70, from: [-1, 0.1], land: [830, 320], R: 160, on: F });
  return C.svg();
};
