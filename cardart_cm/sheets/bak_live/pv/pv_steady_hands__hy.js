'use strict';
// Steady Hands (pv-b2, 2026-12-22). An attic at first light, the dormer open on the roofs across the street. Close at the right he leans over his spanned bow; one fist holds the stock, the other lays the bolt down into its groove -> a drop of sweat hangs from his brow, another has fallen on the stock -> nothing else moves.
// Anchor: the bolt going into the groove. Layers: attic, window -> him -> bow -> bolt -> fists -> sweat.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_steady_hands', { land: [430, 380] }), lit = '#ffe4b8'; Z.atticRoom(C);
  const s = 1.62, B = { butt: [884, 498], dir: [-1, -0.06] }, bw = PV.bow3(C, B, { s, cant: 68, state: 'empty', span: 1.05 }), P = bw.P;
  const R = Z.him(C, { torso: 30, head: 6 }, { at: [962, 640], scale: 1.42, mirror: true }, { n: P(1.35, -14, 8), f: P(2.86, 50, 0) }, { lit, dx: -5 }); PV.log('sh', JSON.stringify([P(2.2, 18, 0), P(3.42, 0, 0), R.J('head')])); R.put();
  bw.back(); bw.front(); { const a = P(2.36, 56, 0), b = P(4.0, 40, 0), l = Math.hypot(b[0] - a[0], b[1] - a[1]); PV.bolt(C, b, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l, { w: 20, head: 'heavy', vane: '#f4e4bc' }); }
  R.over(['hand_f']); R.over(['hand_n']);
  // the sweat: beads at his temple, one hanging off his nose, one burst on the stock
  { const b = R.bbox('head'), q = (x, y) => [b[0] + (b[2] - b[0]) * x, b[1] + (b[3] - b[1]) * y]; PV.log('sh', JSON.stringify(b)); const n = q(0.40, 0.76); X.holyDrop(C, [n[0], n[1] + 17], 7.5, [0, 1], 1.6); for (const [x, y, w] of [[0.6, 0.66, 3.8]]) X.holyDrop(C, q(x, y), w, [0, 1], 1.4); const z = [n[0] + 2, P(1.9, 14, 0)[1]]; for (const [dx, dy] of [[-13, -7], [12, -9]]) X.line(C, [[z[0] + dx * 0.4, z[1] + dy * 0.3], [z[0] + dx, z[1] + dy]], 3.4, '#f4fbff'); C.raw(`<ellipse cx="${f(z[0])}" cy="${f(z[1] + 1)}" rx="13" ry="4.6" fill="#dcf0fc" stroke="#6a8ca0" stroke-width="1.6"/>`); }
  return C.svg();
};
