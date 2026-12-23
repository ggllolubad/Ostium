'use strict';
// Opened Seam (helper G, 2026-12-22). A tailor's loft under the roof. The foe has its cleaver up, so its side is bare -> his point has gone in under the arm and run all the way down the side seam of its quilted coat -> tow stuffing springs out of it, and blood behind the tow.
// Anchor: the open seam and the point at its end. Layers: loft, stands -> foe, coat -> seam, tow, blood -> cleaver arm -> him -> blade -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T3 = require('../parts_du3'), X = require('../parts_x1'), T = require('../parts_du7'), D9 = require('../parts_du9'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('du_opened_seam', { land: [440, 380] }), L = [560, 120], lit = '#ffecc0'; T.tailorLoft(C);
  T.dressStand(C, [1046, 536], 400, { coat: '#7c3428', dim: 0.3, lx: -1 });
  const { M, q } = T.quiltCoat(C, o => Y.foe(C, [[318, 900], [326, 700], [338, 500], [354, 330], [374, 244]], 1.36, 1, Object.assign({ L, lit, eyes: 'wide', seed: 5, head: -12, rimW: 5, glow: 0.12 }, o)));
  // the raised arm with the cleaver, the free arm flung up: the coat's own sleeves
  { const wr = [122, 172], u = [Math.cos(-84 * U.D2), Math.sin(-84 * U.D2)]; X.line(C, [[136, 268], [128, 222], [122, 190]], 50, '#ffecc0'); X.line(C, [[136, 268], [128, 222], [122, 190]], 42, '#0d0b09'); T.quiltSleeve(C, [298, 360], [172, 344], [136, 252], 1.12); require('../parts_hx').steelCleaver(C, wr, u, 1, 1.3, {}); C.raw(`<path d="M98,196L150,196L160,243L106,262Z" fill="#0b0807"/>`); M.grip([wr[0] - u[0] * 18, wr[1] - u[1] * 18], -84); }
  PV.foeHand(C, [606, 254], [0.3, -0.95], 1.3, { type: 'open', col: '#0d0b09', rim: '#ffecc0', op: 0.95, lw: 2.6, flip: true }); T.quiltSleeve(C, [424, 356], [556, 372], [600, 268], 1.12);
  const T1 = 0.6, p = q.at(T1), g = [732, 372], a = U.ang(g, p), len = Math.hypot(p[0] - g[0], p[1] - g[1]), Z = (v, o) => { const e = q.at(v); return [e[0] + o, e[1]]; };
  T.openSlit(C, q.at, 0.1, T1 + 0.02, 27);
  for (const [v, o, L0, w, s] of [[0.4, -13, 150, 6, 3], [0.55, 0, 190, 10, 5], [0.47, 15, 92, 6, 8], [0.22, 18, 46, 4.5, 9]]) { const e = Z(v, o); T.run(C, [e, [e[0] - 3, e[1] + L0 * 0.35], [e[0] + 3, e[1] + L0 * 0.7], [e[0] - 2, e[1] + L0]], w, s); }
  D9.wool(C, [[0.15, 4, 17, 14, 0], [0.175, 27, 20, 17, 10], [0.215, 50, 14, 12, 0], [0.215, -4, 20, 17, 10], [0.25, 26, 25, 21, 0], [0.255, -24, 13, 11, 0], [0.3, 2, 24, 20, 0], [0.305, 50, 21, 17, 20], [0.345, 28, 27, 22, 10, 0.25], [0.34, -20, 17, 15, 0], [0.375, 62, 13, 11, 0], [0.395, 3, 23, 19, 0, 0.45], [0.41, 41, 20, 17, 15], [0.425, -23, 18, 15, -10, -0.4], [0.455, 18, 18, 15, 0, 0.5], [0.475, -14, 13, 11, 0, -0.6]].map(([v, o, ...z]) => [...Z(v, o), ...z]));
  for (const q2 of [[Z(0.2, 50), Z(0.185, 64), Z(0.215, 74), Z(0.23, 88)], [Z(0.42, 62), Z(0.46, 70), Z(0.5, 60), Z(0.53, 68)], [Z(0.45, -36), Z(0.48, -47), Z(0.53, -42), Z(0.55, -50)]]) D9.thread(C, q2);
  for (const [x, y, d] of [[486, 516, 20], [510, 566, -30], [548, 540, 60]]) { const u = [Math.cos(d * U.D2) * 12, Math.sin(d * U.D2) * 12]; for (const [c2, z] of [[INK, 8], ['#f0dcac', 4]]) X.line(C, [[x - u[0], y - u[1]], [x + 2, y - 5], [x + u[0], y + u[1]]], z, c2); }
  const o = { at: [880, 470], scale: 1.16, mirror: true, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 10, head: 6, cape: 6, sash: 14 }, o, { n: g, f: [990, 440], feet: { n: [790, 760], f: [1010, 790] } }); K.lit(C, () => R.draw(), { dx: -6, dy: 5, rim: '#ffecc0' });
  T.nearRim(C, R);
  const B = U.rapier(C, g, a, len + 4, { k: 1.7 }); T.smear(C, B.at, 0.76, 1, 1.7); R.top(['hand_n']);
  return C.svg();
};
