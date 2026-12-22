'use strict';
// Vow of Silver (pv-b2, 2026-12-22). STILL. An altar in a small apse by one thick candle at the right. The book of the vow lies open on the linen -> across both its pages somebody has laid down a bolt cast whole in silver; the leaves dip under its weight and its shadow lies on the writing away from the flame.
// Nobody reads, so the book is free to face us. Anchor: the silver bolt. Layers: apse, linen -> book, writing -> shadow -> bolt -> candle.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_vow_of_silver', { land: [560, 420] }); Z.candleAltar(C);
  C.raw('<path d="M150,536L800,556L820,576L170,570Z" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const B = Z.book3(C, [486, 536], [316, 12], [26, -208], [0, -36], { bow: 0.75, th: 0.6, cover: '#33404c' }), Lp = (u, v) => B(-1, 1 - u, v), Rp = (u, v) => B(1, u, v);
  Z.nameRow(C, Lp, 0.12, 0.17, { h: 0.045, n: 9, w: 4, seed: 7, step: 0.05 }); Z.script(C, Lp, { rows: 6, u0: 0.12, u1: 0.9, v0: 0.22, v1: 0.96, h: 0.034, step: 0.0125, w: 2.1, seed: 6 }); Z.script(C, Rp, { rows: 7, u0: 0.1, u1: 0.9, v0: 0.06, v1: 0.96, h: 0.034, step: 0.0125, w: 2.1, seed: 15 });
  const a = [226, 510], b = [772, 354];
  C.raw(`<path d="M${a[0] - 14},${a[1] + 26}L${b[0] - 60},${b[1] + 40}L${b[0] - 26},${b[1] + 34}L${b[0] - 50},${b[1] + 66}L${a[0] + 10},${a[1] + 48}Z" fill="#140a04" opacity="0.9" filter="url(#soft)"/>`);
  Z.silverBolt(C, a, b, 25);
  Z.taperLit(C, [918, 470], 150, 66, { glow: 420, op: 0.9 });
  return C.svg();
};
