'use strict';
// Long Shot (repair 2026-12-21). Sundown over bare hills. He stands on a far rise at the right, small, black against the sun, the
// bow just loosed -> one bright arc climbs over the whole valley and falls -> into the one foe it was meant for, close to us at the
// left, struck high in the breast from above, thrown back with its arms out, laid open (Vulnerable).
// 3D: the foe stands on the near slope; between the two only empty ground.
// Layers: sky, sun, hills -> him on the rise -> near slope -> foe -> arc -> bolt.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_long_shot', { land: [760, 260] }), sun = [884, 218], lit = '#ffb868';
  A.sunHills(C, { sun, sr: 128, seed: 6 });
  const s = 0.34, o = { at: [884, 222], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: -8, thigh_f: -8, thigh_n: 6 };
  const R0 = A.hero(C, base, o), hj = R0.J('head'), Q = A.aim(C, base, o, { butt: [hj[0] - 14 * s, hj[1] - 18 * s], deg: 205, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] }), b3 = { s, state: 'loosed', cant: 40, span: 1.35 }, X = A.bow3(new (require('../kit').Card)('x', { back: false }), Q.B, b3), m0 = X.muzzle;
  A.log('pv_long_shot', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} m ${m0.map(Math.round)} feet ${R0.J('foot_f').map(Math.round)} ${R0.J('foot_n').map(Math.round)}`);
  A.bowman(C, Q, o, b3);
  A.nearSlope(C, { seed: 3 });
  const F = { spine: [[206, 592], [220, 500], [214, 410], [194, 334], [172, 282]], k: 0.8, face: 1, head: 6, L: [700, 240], lit, eyes: 'wide', seed: 11, glow: 0.3, wind: 0.2, far: { el: [92, 300], wr: [60, 206], hand: 'open', sh: [150, 348] }, near: { el: [286, 452], wr: [352, 478], hand: 'open' } }, hit = [236, 372], u = [-0.56, 0.828];
  A.cloak(C, F);
  // the arc: a throw from his bow to the foe's breast, its end lying along the bolt
  const L = 176, tail = [hit[0] - u[0] * (L - 34), hit[1] - u[1] * (L - 34)], arc = Array.from({ length: 61 }, (_, i) => { const t = i / 60, p1 = [m0[0] - 210, m0[1] - 128], p2 = [tail[0] - u[0] * 190, tail[1] - u[1] * 190], q = 1 - t; return [0, 1].map(j => q * q * q * m0[j] + 3 * q * q * t * p1[j] + 3 * q * t * t * p2[j] + t * t * t * tail[j]); });
  A.arcStreak(C, arc, 2, 13, { col: '#fff0c8' });
  A.pierce(C, hit, u, 1, { runs: [[0, 92], [9, 40], [-8, 56]], lit, seed: 6 }); C.raw('<g filter="url(#fig)">'); A.bolt(C, [hit[0] + u[0] * 34, hit[1] + u[1] * 34], u, L, { w: 14, head: 'heavy', keep: [36, L + 9], vane: ['#fff0cc', '#d8b888'] }); C.raw('</g>');
  for (const [dx, dy, k] of [[34, -14, 4], [52, 4, 3.2], [28, 20, 3.6]]) P.bloodDrop(C, [hit[0] + dx, hit[1] + dy], k);
  return C.svg();
};
