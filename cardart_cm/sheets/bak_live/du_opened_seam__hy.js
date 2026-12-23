'use strict';
// Opened Seam (helper G, 2026-12-22). A tailor's loft under the roof. The foe has its cleaver up, so its side is bare -> his point has gone in under the arm and run all the way down the side seam of its quilted coat -> tow stuffing springs out of it, and blood behind the tow.
// Anchor: the open seam and the point at its end. Layers: loft, stands -> foe, coat -> seam, tow, blood -> cleaver arm -> him -> blade -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T3 = require('../parts_du3'), X = require('../parts_x1'), T = require('../parts_du7'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('du_opened_seam', { land: [440, 380] }), L = [560, 120], lit = '#ffecc0'; T.tailorLoft(C);
  T.dressStand(C, [1046, 536], 400, { coat: '#7c3428', dim: 0.3, lx: -1 });
  let q; const M = Y.foe(C, [[318, 900], [326, 700], [338, 500], [354, 330], [374, 244]], 1.36, 1, { L, lit, eyes: 'wide', seed: 5, head: -12, rimW: 5, glow: 0.12, pre: m => { q = T.quilted(C, m, { n: 6, belt: 8, diamond: true }); } });
  M.cleaver([288, 356], [160, 318], [128, 196], -84, 1, 1);
  M.arm([426, 344], [560, 366], [604, 258], 'open', true);
  const T1 = 0.6, p = q.at(T1), g = [732, 372], a = U.ang(g, p), len = Math.hypot(p[0] - g[0], p[1] - g[1]), Z = (v, o) => { const e = q.at(v); return [e[0] + o, e[1]]; };
  T.slitSeam(C, q.at, 0.0, T1 + 0.02, 24);
  for (const [v, o, L0, w, s] of [[0.46, -16, 210, 8, 3], [0.54, 2, 200, 12, 5], [0.5, 20, 170, 7, 8]]) { const e = Z(v, o); T.run(C, [e, [e[0] - 3, e[1] + L0 * 0.35], [e[0] + 3, e[1] + L0 * 0.7], [e[0] - 3, e[1] + L0]], w, s); }
  T.strawBurst(C, q.at, 0.03, T1 - 0.06, 74, {});
  { const c = [0.05, 0.16, 0.28, 0.4, 0.52, T1].map((v, i) => Z(v, i % 2 ? 3 : -2)); C.raw(`<path d="${require('../parts_al').ribD(c, [1, 5, 8, 10, 12, 5], 50, 0.2, 4)}" fill="#ac1a10" stroke="#2c0403" stroke-width="4.5"/>`); X.line(C, c.slice(1).map(z => [z[0] + 2, z[1]]), 6, '#4c0806', 0.9); X.line(C, c.slice(1, 5).map(z => [z[0] - 5, z[1]]), 2.6, '#ff9a80', 0.8); }
  for (const [x, y, d] of [[470, 520, 20], [520, 560, -40], [492, 590, 60], [448, 566, -10], [548, 520, 35]]) { const u = [Math.cos(d * U.D2) * 13, Math.sin(d * U.D2) * 13]; for (const [c2, z] of [[INK, 8], ['#f0dcac', 4]]) X.line(C, [[x - u[0], y - u[1]], [x, y - 4], [x + u[0], y + u[1]]], z, c2); }
  const o = { at: [880, 470], scale: 1.16, mirror: true, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 10, head: 6, cape: 6, sash: 14 }, o, { n: g, f: [990, 440], feet: { n: [790, 760], f: [1010, 790] } }); K.lit(C, () => R.draw(), { dx: -6, dy: 5, rim: '#ffecc0' });
  const B = U.rapier(C, g, a, len + 4, { k: 1.7 }); T.smear(C, B.at, 0.76, 1, 1.7); R.top(['hand_n']);
  return C.svg();
};
