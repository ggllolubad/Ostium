'use strict';
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_quarrel', { land: [700, 270] });
  const dir = d => [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)];
  let i = 0; for (const [x, y, d, st, c, s] of [[40, 160, 0, 'loosed', 40, 1], [40, 440, 0, 'loaded', 40, 1], [560, 160, -12, 'loaded', 35, 0.75], [1080, 200, 180, 'loosed', 45, 0.8], [1080, 450, 168, 'loaded', 40, 1], [560, 420, 30, 'empty', 40, 0.6]]) { const X = A.bow3(C, { butt: [x, y], dir: dir(d) }, { s, cant: c, state: st }); X.back(); X.front(); }
  return C.svg();
};
