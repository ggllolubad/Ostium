'use strict';
// Oak Settle: the settle dragged out and stood across the line as a barricade, its high back taking a volley: arrows
// stand in the oak, one has split a board, a few lie broken at its foot.
const K = require('../r2kit'), P = require('../r2parts'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_close_ranks', { land: [600, 240] }), at = [520, 330], h = 470;
  C.raw(`<ellipse cx="${at[0]}" cy="${at[1] + h * 0.5}" rx="${h * 0.62}" ry="24" fill="#000" opacity="0.45" filter="url(#soft2)"/>`);
  K.obj(C, 'bw_close_ranks', { at, h, rot: -4 });
  for (const [x, y, dx, dy, L] of [[430, 190, 1, -0.32, 190], [560, 160, 1, -0.4, 200], [640, 250, 1, -0.22, 170], [480, 280, 1, -0.3, 150], [700, 150, 1, -0.45, 180]]) P.arrow(C, [x, y], [dx, dy], L);
  P.dry(C, [[560, 168], [552, 200], [560, 226], [554, 254]], 6, '#140a06', { dry: 0.8, op: 0.85, bristles: 3 });   // the plank split by the arrow
  for (const [x, y, a] of [[290, 590, 12], [760, 586, -168], [860, 596, 8]]) P.brokenArrow(C, [x, y], a, 0.9);
  return C.svg();
};
