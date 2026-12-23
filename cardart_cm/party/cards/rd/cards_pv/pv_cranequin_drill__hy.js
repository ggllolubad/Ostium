'use strict';
// Cranequin Drill (redrawn 2026-12-22, new place). Sunrise in a castle's exercise yard, tilt and quintain behind. He stands with the bow slung across his front, butt at his hip, its nose up and forward -> the jack sits on the stock, its rack hooked on the string -> his far hand whirls the crank round (the ring its grip has drawn in the air), the string is all but home -> on the cask before him two bolts lie ready for the next.
// 3D: he faces right; the bow lies in his front plane, its upper face turned to us. Layers: yard -> cask, bolts -> him -> bow, rack, gear-box, crank -> arms, fists.
const K = require('../r2kit'), A = require('../parts_pv'), G = require('../parts_pv4'), V = require('../parts_pv5'), X1 = require('../parts_x1'), PR = require('../parts_pvr'), G4 = PR.longGrip(), Q6 = PR.patched('./parts_pv6', [['const p = [600, gy + 74]', 'const p = [806, gy + 66]']]), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_cranequin_drill', { land: [620, 230] }), lit = '#ffe0b0', s = 1.0; Q6.tiltyard(C);
  Q6.barrel(C, 934, 446, 104, 190); for (const [dx, dy, a] of [[-6, -9, 176], [10, 9, 183]]) { const u = [Math.cos(a / 57.3), Math.sin(a / 57.3)], t = [934 - 104 + dx, 440 + dy]; G.soft(C, 934 + dx, 448 + dy, 88, 5, 0.6); A.bolt(C, t, u, 206, { w: 12, head: 'heavy', vane: ['#f4e8c8', '#b04a34'] }); }
  const a = -24 / 57.3, X = G.bow(C, { butt: [286, 412], dir: [Math.cos(a), Math.sin(a)] }, { s: 1.12, cant: 46, draw: 0.8, span: 1.12, stirrup: 1.1 }), CQ = { at: 0.98, turn: 44, k: 1.0, arm: 78 }, Q = G4.cranequin(C, X, CQ), o = { at: [318, 424], scale: s, lit: { dx: -5, dy: 4, rim: lit } };
  // the ring the grip has gone round
  const ring = () => { const T = t => X.P(CQ.at + Math.cos(t) * CQ.arm / (101.28 * 0.847), 98 * X.fat, Math.sin(t) * CQ.arm * X.fat); for (const [t0, t1, k, op] of [[1.5, 5.4, 1, 0.55], [2.2, 5.0, 1.14, 0.3]]) { const c = [0, 1].map(j => (T(0)[j] + T(Math.PI)[j]) / 2), q = Array.from({ length: 22 }, (_, i) => { const p = T(t0 + (t1 - t0) * i / 21); return [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]; }); C.raw(`<path d="${V.taper(q, q.map((_, i) => 0.4 + 3 * i / 21))}" fill="#fff0d0" opacity="${op}"/>`); } };
  G.man(C, { torso: 3, head: 12 }, o, { f: { to: Q.g, hand: 'fist', grip: Q.d, front: true, elbow: 1 }, n: { hand: 'trigger', stock: X.hold(0.4) },
    mid: H => { H.arm('f'); H.card(() => { X.back(); Q.rack(); Q.box(); ring(); }); H.fore('f'); H.back('f'); H.hand('f'); H.card(X.front); H.arm('n'); }, top: H => { H.fore('n'); H.hand('n'); } }).put();
  void X1; void INK; return C.svg();
};
