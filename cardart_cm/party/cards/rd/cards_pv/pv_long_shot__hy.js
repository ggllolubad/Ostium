'use strict';
// Long Shot (repair 2026-12-21). Sundown over bare hills. He stands on a far rise at the right, small, black against the sun, the
// bow just loosed -> one bright arc climbs over the whole valley and falls -> into the one foe it was meant for, close to us at the
// left, struck high in the breast from above, thrown back with its arms out, laid open (Vulnerable).
// 3D: the foe stands on the near slope; between the two only empty ground.
// Layers: sky, sun, hills -> him on the rise -> near slope -> foe -> arc -> bolt.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../parts_pvs'), G = S.G, { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_long_shot', { land: [760, 260] }), sun = [884, 218], lit = '#ffb868';
  A.sunHills(C, { sun, sr: 142, seed: 6 });
  const s = 0.44, him = G.bowman(C, { torso: -8, head: -6, thigh_f: -12, thigh_n: 10 }, { at: [892, 195], scale: s, mirror: true, lit: { dx: -4, dy: 3, rim: '#ffd890' } }, { deg: -26, cant: 40, span: 1.35 }), m0 = him.X.muzzle; him.put();
  A.nearSlope(C, { seed: 3 });
  const F = { spine: [[206, 592], [220, 500], [214, 410], [194, 334], [172, 282]], k: 0.8, face: 1, head: 6, L: [700, 240], lit, eyes: 'wide', seed: 11, glow: 0.3, wind: 0.2, far: { el: [92, 300], wr: [60, 206], hand: 'open', sh: [150, 348] }, near: { el: [286, 452], wr: [352, 478], hand: 'open' } }, hit = [236, 372], u = [-0.56, 0.828];
  A.cloak(C, F);
  // the arc: a throw from his bow to the foe's breast, its end lying along the bolt
  const L = 176, tail = [hit[0] - u[0] * (L - 60), hit[1] - u[1] * (L - 60)], arc = Array.from({ length: 61 }, (_, i) => { const t = i / 60, p1 = [m0[0] - 190, m0[1] - 46], p2 = [tail[0] - u[0] * 190, tail[1] - u[1] * 190], q = 1 - t; return [0, 1].map(j => q * q * q * m0[j] + 3 * q * q * t * p1[j] + 3 * q * t * t * p2[j] + t * t * t * tail[j]); });
  A.arcStreak(C, arc, 2, 13, { col: '#fff0c8' });
  S.shot(C, hit, u, { L, out: L - 66, w: 14, k: 1.05, head: 'heavy', runs: [[2, 96, 3.6], [-9, 44, 2.8]], seed: 6, vane: ['#fff0cc', '#d8b888'], halo: 1 });
  for (const [dx, dy, k] of [[34, -10, 3.4], [50, 8, 2.8]]) S.drop(C, [hit[0] + dx, hit[1] + dy], k);
  return C.svg();
};
