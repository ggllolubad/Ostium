'use strict';
// Steady Hands (pv-b2, 2026-12-22; hands, bow and breath redrawn the same day). An attic at first light, the dormer open on the roofs across the street. He stands at the window with his bow spanned and loaded, held low and level in both hands -> he looks down at it and lets one long breath go: it hangs white over the string -> nothing else moves.
// Layers: attic, window -> him, bow, fists -> breath.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Z = require('../parts_pv3'), G = require('../parts_pv4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_steady_hands', { land: [430, 380] }), lit = '#ffe4b8'; Z.atticRoom(C);
  const s = 1.2, o = { at: [842, 590], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, R = G.bowman(C, { torso: 14, head: 12 }, o, { deg: 1, hold: [876, 430], over: false, state: 'loaded', cant: 44, span: 1.12, gn: 1.0, gf: 2.42, head: 'iron', vane: '#f4e4bc' }); R.put();
  // the breath: from his mouth, down over the string, thinning toward the window
  const m = R.P('head', [380, 238]), q = R.X.apex(0); void q; PV.steamJet(C, [[m[0] - 10, m[1] + 6], [m[0] - 58, m[1] + 30], [m[0] - 128, m[1] + 34], [m[0] - 210, m[1] + 8], [m[0] - 280, m[1] - 26]], 5, 30, { op: 0.42, col: '#f4f6f4', cool: '#c8ccd0', hot: '#ffffff', seed: 5, licks: [[0.6, 40, 22], [0.8, 50, -20]] });
  return C.svg();
};
