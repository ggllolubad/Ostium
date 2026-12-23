'use strict';
// Steady Hands (pv-b2, 2026-12-22; hands, bow and breath redrawn the same day). An attic at first light, the dormer open on the roofs across the street. He stands at the window with his bow spanned and loaded, held low and level in both hands -> he looks down at it and lets one long breath go: it hangs white over the string -> nothing else moves.
// Layers: attic, window -> him, bow, fists -> breath.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Z = require('../parts_pv3'), G = require('../parts_pv4'), V = require('../parts_pv5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_steady_hands', { land: [430, 380] }), lit = '#ffe4b8'; const Q = V.gableWindow(C);
  const s = 1.2, by = 398, o = { at: [640, by + 194 * 1.2], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, R = G.bowman(C, { torso: 3, head: 4 }, o, { deg: 0, state: 'empty', cant: 20, span: 1.12, gf: 2.02, after: () => { const X = R.X, a = X.Pz(X.sA + 0.03, 22, 0), b = X.Pz(X.PA + 0.42, 22, 0); PV.bolt(C, b, [b[0] - a[0], b[1] - a[1]], Math.hypot(b[0] - a[0], b[1] - a[1]), { w: 13, head: 'iron', vane: '#f4e4bc', halo: 0 }); } });
  { const x = 318, y = Q.P(x, 494)[1]; V.blanketRoll(C, [x + 22, y + 10], 104, y + 10 - (by + 10)); } R.put();
  // the breath: from his mouth, down over the string, thinning toward the window
  const m = R.P('head', [380, 238]), q = R.X.apex(0); void q; PV.steamJet(C, [[m[0] - 10, m[1] + 2], [m[0] - 62, m[1] + 10], [m[0] - 128, m[1] + 2], [m[0] - 206, m[1] - 22], [m[0] - 280, m[1] - 60]], 5, 30, { op: 0.42, col: '#f4f6f4', cool: '#c8ccd0', hot: '#ffffff', seed: 5, licks: [[0.6, 40, 22], [0.8, 50, -20]] });
  return C.svg();
};
