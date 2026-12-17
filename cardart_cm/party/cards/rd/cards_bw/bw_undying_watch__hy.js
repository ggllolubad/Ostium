'use strict';
// Undying Watch. Chain: a skull set on a pike, planted at the edge of the camp -> a candle burns inside it and its light
// shows through the eye sockets -> it keeps the watch: out in the dark the foes' eyes hang back beyond its light (others
// shed stress).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), S = require('../scene2'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_undying_watch', { land: [560, 220] });
  K.eyes(C, [[120, 300, 1, 0.7], [210, 470, 1.3, 0.9], [960, 260, 1, 0.8], [1040, 450, 1.4, 0.9], [880, 130, 0.6, 0.5]]);
  C.glow(560, 220, 260, '#ffc870', 0.35);
  P.haft(C, [560, 640], [560, 300], { r: 12, col: '#6a4a2c' });
  P.ground(C, 560, 90);
  const id = 'bw_undying_watch', at = [560, 220], h = 300;
  K.obj(C, id, { at, h });
  for (const q of [[100, 330], [330, 350]]) { const p = P.objPt(id, at, h, 0, q); C.glow(p[0], p[1], 40, '#ffd27a', 0.9); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="9" fill="#ffe8a8"/>`); }
  return C.svg();
};
