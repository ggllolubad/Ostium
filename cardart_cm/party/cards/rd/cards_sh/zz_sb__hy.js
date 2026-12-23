'use strict';
const K = require('../r2kit'), H = require('../parts_sh2'), E3 = require('../parts_el3'), Q = require('../parts_or4'), { hy } = K;
module.exports = () => { const C = hy.card('the_vigil', { land: [560, 420] }); H.rect(C, 0, 0, 1120, 612, '#8c8078');
  const h = E3.handCup(C, [200, 260], -6, 1.6, {}); h.draw('far'); H.el(C, ...h.P(70, -30), 10, 10, '#f00'); h.draw('near');
  const h2 = E3.handCup(C, [900, 560], -6, 1.6, { side: -1 }); h2.draw('far'); h2.draw('near');
  try { Q.palmUp(C, [700, 200], 0, 1.6, {}); } catch (e) { console.log(e.message); }
  return C.svg(); };
