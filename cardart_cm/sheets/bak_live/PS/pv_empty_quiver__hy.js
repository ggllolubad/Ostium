'use strict';
// Empty Quiver (pv-b1, 2026-12-22). The wall-walk at dusk; nobody on it. On the broad parapet his quiver lies tipped over against a merlon, torn down its side, its strap hanging -> the last bolt has slid head first out of its mouth on to the stone -> far down the road over the plain the foes are coming, a long file of them with spears.
// Anchor: the one bolt. Layers: sky, plain, road -> foes -> parapet, merlon -> strap, quiver -> bolt, lip.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), V = require('../parts_pv5'), Q6 = require('../parts_pv6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_empty_quiver', { land: [300, 200] }), c = Z.wallTop(C), lit = '#ffb070', L = [250, 60];
  // five of them on the road, spread out, each on its own feet with its own weapon
  for (const [x, y, k, w] of [[346, 178, 0.1, 'spear'], [402, 206, 0.13, 'spear'], [298, 240, 0.165, 'axe'], [430, 290, 0.215, 'spear'], [236, 374, 0.29, 'cleaver']]) { X.line(C, [[x - 60 * k, y + 2], [x + 70 * k, y + 2]], 16 * k, '#160e10', 0.6, 'filter="url(#soft)"'); const M = Y.foe(C, [[x, y], [x, y - 110 * k], [x + 2 * k, y - 220 * k], [x + 8 * k, y - 310 * k], [x + 14 * k, y - 368 * k]], k, 1, { L, lit, eyes: k > 0.12 ? 'open' : 'none', seed: Math.round(x), rimW: 1 + 7 * k, folds: 3, glow: 0.1, alw: 1 + 6 * k }), P = (a, b) => [x + a * k, y - b * k];
    M.arm(P(-58, 296), P(-120, 210), P(-86, 150), 'fist'); if (w === 'spear') { M.arm(P(60, 296), P(124, 214), P(150, 292), null); const g = P(150, 292); X.line(C, [P(146, 30), P(156, 560)], 13 * k + 1.6, '#120b08'); X.line(C, [P(146, 30), P(156, 560)], 7 * k + 0.6, '#8a5c38'); C.raw(`<path d="M${P(138, 556).map(f)}L${P(157, 650).map(f)}L${P(176, 556).map(f)}Z" fill="#e8d0b0" stroke="#120b08" stroke-width="${f(1 + 5 * k)}"/>`); M.grip(g, -88); }
    else if (w === 'axe') M.axe(P(60, 296), P(134, 216), P(146, 322), -76, 116 * k, 66 * k, 1, 60 * k); else V.withRaw(C, t => t.replace(/ filter="url\(#[^"]*"/g, ''), () => M.cleaver(P(60, 296), P(130, 216), P(150, 316), -70, -1)); }
  V.withRaw(C, t => t.includes('#ffd49a') ? t.replace('#ffd49a', '#a07a58').replace(/stroke-width="5"/, 'stroke-width="3"') : t, () => Z.parapetTop(C, c));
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
