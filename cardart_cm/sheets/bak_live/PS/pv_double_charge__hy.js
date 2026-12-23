'use strict';
// Double Charge (repair 2026-12-21; arms and bow redrawn 2026-12-22). Straight down onto a scarred bench by candlelight: his bow lies on it, wound, the string hard back
// on the nut -> two bolts lie side by side in the one groove -> his fist is round both of them, pressing them down and back on the string, the other holds the stock.
// 3D: seen from above, so the prod shows its whole curve; he stands at the lower right, both his arms come in from there.
// Layers: bench, candle -> bow -> arm on the stock -> bolts -> arm, fist round both.
const K = require('../r2kit'), A = require('../parts_pv'), G = require('../parts_pv4'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_double_charge', { land: [330, 300] }), a = 197 * Math.PI / 180, lit = '#ffd8a0';
  A.bench(C, { L: [250, 120], seed: 4 }); A.candle(C, [176, 128], 1.1);
  const X = G.bow(C, { butt: [986, 430], dir: [Math.cos(a), Math.sin(a)] }, { s: 1.62, cant: 82, draw: 1, span: 1.08 });
  C.raw(`<g opacity="0.6" filter="url(#soft)" transform="translate(12,22)"><path d="M${X.P(0, 0, 0).map(f)}L${X.P(4, 0, 0).map(f)}" stroke="#000" stroke-width="54"/><path d="M${X.tip(-1).map(f)}Q${X.P(4.1, 0, 0).map(f)} ${X.tip(1).map(f)}" stroke="#000" stroke-width="24" fill="none"/></g>`);
  // the two bolts, side by side in the one groove, nocks on the string
  const bl = (l, dx, vane) => { const q0 = X.P(2.3 + dx, 22, l), q1 = X.P(4.3 + dx, 22, l); A.bolt(C, q1, [q1[0] - q0[0], q1[1] - q0[1]], Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), { w: 14, head: 'heavy', vane }); return t => [q0[0] + (q1[0] - q0[0]) * t, q0[1] + (q1[1] - q0[1]) * t]; };
  const mid = X.P(3.14, 22, 0), gr = 197, o = { at: [900, 900], scale: 1.7, only: 'arms', lit: { dx: -4, dy: -3, rim: lit } };
  G.man(C, {}, o, { f: { from: [1290, 700], to: X.P(0.66, 8, 0), hand: 'fist', grip: gr, elbow: 1, fore: [1.1, 1.1], s: 26 }, n: { from: [720, 900], to: [mid[0] + 6, mid[1] + 12], hand: 'clasp', span: 1.05, grip: gr, elbow: -1, fore: [1.5, 1.25], s: 26 },
    mid: H => { H.card(() => { X.back(); X.front(); }); H.arm('f'); H.back('f'); H.hand('f'); H.card(() => { bl(-9.5, 0, ['#f4ead0', '#d8c8a0']); bl(9.5, 0.07, ['#c05a3c', '#8a3422']); }); H.arm('n'); H.back('n'); H.hand('n'); } }).put();
  return C.svg();
};
