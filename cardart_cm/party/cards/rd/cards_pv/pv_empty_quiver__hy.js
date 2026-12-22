'use strict';
// Empty Quiver (pv-b1, 2026-12-22). The wall-walk at dusk; nobody on it. On the broad parapet his quiver lies tipped over against a merlon, torn down its side, its strap hanging -> the last bolt has slid head first out of its mouth on to the stone -> far down the road over the plain the foes are coming, a long file of them with torches.
// Anchor: the one bolt. Layers: sky, plain, road -> foes -> parapet, merlon -> strap, quiver -> bolt, lip.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_empty_quiver', { land: [300, 200] }), c = Z.wallTop(C), lit = '#ffb070', L = [250, 60];
  for (const [x, y, k, t] of [[332, 162, 0.05], [346, 166, 0.055, 1], [358, 172, 0.06], [372, 179, 0.066], [354, 185, 0.072, 1], [374, 192, 0.078], [340, 200, 0.088], [362, 209, 0.095, 1], [330, 217, 0.105], [356, 232, 0.115], [322, 244, 0.125, 1], [372, 256, 0.135], [336, 276, 0.15], [402, 284, 0.155, 1], [366, 312, 0.175], [436, 324, 0.18], [314, 322, 0.18, 1]]) { Y.foe(C, [[x, y], [x, y - 98 * k], [x, y - 188 * k], [x + 6 * k, y - 266 * k], [x + 10 * k, y - 306 * k]], k, 1, { L, lit, eyes: k > 0.13 ? 'open' : 'none', seed: Math.round(x), rimW: 1.8, folds: 2, glow: 0.1 }); if (t) { X.line(C, [[x + 66 * k, y - 230 * k], [x + 80 * k, y - 420 * k]], 14 * k + 1, '#2a1810'); PV.halo(C, [x + 80 * k, y - 450 * k], 150 * k + 8, 0.9, '#ffb040'); PV.flames(C, [{ b: [x + 80 * k, y - 415 * k], a: -84, L: 110 * k + 6, w: 50 * k + 3, s: 1, ph: 1 }], { glow: 0 }); } }
  Z.parapetTop(C, c);
  const p = [830, 244], a = -122, u = [Math.sin(a / 57.2958), -Math.cos(a / 57.2958)], H = 430;
  C.raw(`<path d="${smooth([[330, 566], [560, 520], [800, 420], [900, 380], [900, 430], [760, 540], [520, 610]], true)}" fill="#0c0808" opacity="0.6" filter="url(#soft2)"/>`);
  Z.strap(C, [[784, 214], [700, 176], [640, 230], [600, 330], [560, 420]], 24, { seed: 5, col: '#6a3e22' });
  Z.quiverTorn(C, p, a, H, 66, 80, 'body');
  const m = [p[0] + u[0] * H, p[1] + u[1] * H], bu = [-0.93, 0.36], tip = [m[0] - 318, m[1] + 96];
  PV.log('eq', JSON.stringify([m, tip]));
  { const l = Math.hypot(m[0] - tip[0], m[1] - tip[1]), d = [(tip[0] - m[0]) / l, (tip[1] - m[1]) / l]; C.raw(`<path d="M${tip[0] + 6},${tip[1] + 22}L${m[0] + 10},${m[1] + 60}" stroke="#0a0606" stroke-width="20" opacity="0.5" filter="url(#soft)" stroke-linecap="round"/>`); PV.bolt(C, tip, d, l + 40, { w: 24, head: 'heavy', vane: '#f0dcb0' }); }
  Z.quiverTorn(C, p, a, H, 66, 80, 'lip');
  return C.svg();
};
