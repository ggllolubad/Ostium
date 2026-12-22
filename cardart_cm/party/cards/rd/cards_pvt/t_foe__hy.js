'use strict';
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_quarrel', { land: [700, 270] });
  A.stoneRoom(C, { floorY: 470, L: [560, 260] });
  A.cloak(C, { spine: [[200, 590], [200, 450], [196, 320], [200, 230], [205, 175]], k: 0.72, face: 1, L: [560, 260] });
  A.cloak(C, { spine: [[560, 600], [575, 460], [610, 330], [660, 240], [680, 180]], k: 0.8, face: -1, L: [400, 260], head: -14, eyes: 'wide', near: { el: [560, 330], wr: [500, 250], hand: 'open' }, far: { el: [760, 330], wr: [800, 240], hand: 'open', flip: true } });
  A.cloak(C, { spine: [[930, 600], [960, 470], [950, 360], [890, 290], [850, 280]], k: 0.8, face: -1, L: [400, 260], head: 20, eyes: 'shut', near: { el: [900, 420], wr: [840, 380] } });
  return C.svg();
};
