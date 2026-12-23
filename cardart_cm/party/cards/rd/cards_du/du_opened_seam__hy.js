'use strict';
// Opened Seam (helper G, 2026-12-22). A tailor's loft under the roof. The foe has its cleaver up, so its side is bare -> his point has gone in under the arm and run all the way down the side seam of its quilted coat -> tow stuffing springs out of it, and blood behind the tow.
// Anchor: the open seam and the point at its end. Layers: loft, stands -> foe, coat -> seam, tow, blood -> cleaver arm -> him -> blade -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T3 = require('../parts_du3'), X = require('../parts_x1'), T = require('../parts_du7'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_opened_seam', { land: [440, 380] }), L = [560, 120], lit = '#ffecc0'; T.tailorLoft(C);
  T.dressStand(C, [112, 560], 430, { coat: '#7c3428', dim: 0.25 }); T.dressStand(C, [1052, 530], 390, { dim: 0.3, lx: -1 });
  let q; const M = Y.foe(C, [[366, 720], [374, 580], [384, 440], [396, 326], [410, 262]], 1.08, 1, { L, lit, eyes: 'wide', seed: 5, head: -14, rimW: 4.4, glow: 0.12, pre: m => { q = T.quilted(C, m, {}); } });
  M.cleaver([350, 338], [262, 300], [236, 186], -84, 1, 1);
  M.arm([446, 336], [548, 352], [582, 268], 'open', true);
  const G = T.towGap(C, q.at, 0.0, 0.7, 24, 38, {}); for (const [v, o, d, R, n] of [[0.2, 34, -10, 34, 16], [0.42, 38, 30, 40, 18], [0.56, -20, 150, 26, 10]]) T.tow(C, G.P(v, o), d, R, { seed: Math.round(v * 90), n }); for (const [x, y, R, s] of [[470, 440, 15, 3], [500, 508, 13, 6], [452, 520, 11, 8]]) T.tow(C, [x, y], s * 70, R, { seed: s, n: 9 });
  const p = q.at(0.68), g = [706, 344], a = U.ang(g, p), len = Math.hypot(p[0] - g[0], p[1] - g[1]);
  for (const [x, y, L0, w, s] of [[-14, -20, 104, 9, 3], [0, -8, 132, 13, 5], [15, -26, 74, 8, 8]]) T3.drip(C, [p[0] + x, p[1] + y], L0, w, s);
  const o = { at: [842, 432], scale: 1.04, mirror: true, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 10, head: 6, cape: 6, sash: 14 }, o, { n: g, f: [930, 400], feet: { n: [760, 700], f: [960, 720] } }); K.lit(C, () => R.draw(), { dx: -6, dy: 5, rim: '#ffecc0' });
  const B = U.rapier(C, g, a, len + 4, { k: 1.6 }); T.smear(C, B.at, 0.74, 1, 1.6); R.top(['hand_n']);
  return C.svg();
};
