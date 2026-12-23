'use strict';
// Shepherd's Shot (repair 2026-12-21). Dusk by a sheepfold: a foe has got to the Vessel and is lunging for him, both hands out; he has shrunk back,
// hands up -> from the rise behind it the hunter has loosed -> the bolt has gone in at its back and stands out of its breast, a hand
// short of the man it wanted.
// 3D: left to right: the Vessel at the hurdles, the foe a stride off, open turf, the hunter on the rise, further away, half their size.
// Layers: sky, hill, sheep, hurdles -> hunter -> streak -> Vessel -> bolt -> foe over it -> exit, blood.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_shepherds_shot', { land: [620, 240] }), s = 0.5, lit = '#e8dcb0', o = { at: [968, 268], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: 6, thigh_f: -14, thigh_n: 10 };
  A.sheepfold(C, { seed: 6 });
  const F = { spine: [[668, 604], [650, 500], [600, 408], [536, 350], [486, 326]], k: 0.86, face: -1, head: 2, L: [760, 80], lit, eyes: 'slit', seed: 9, glow: 0.24, wind: 0.5, far: { el: [420, 330], wr: [352, 262], hand: 'open', sh: [516, 372] }, near: { el: [452, 432], wr: [364, 398], hand: 'open', sh: [532, 392] } }, M = A.cloakAt(C, F);
  const R0 = A.hero(C, base, o), hj = R0.J('head'), bt = [hj[0] - 14 * s, hj[1] - 18 * s], T = [612, 420], dg = Math.round(Math.atan2(T[1] - bt[1], T[0] - bt[0]) * 180 / Math.PI), Q = A.aim(C, base, o, { butt: bt, deg: dg, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] }), b3 = { s, state: 'loosed', cant: 40, span: 1.3 };
  const X = A.bowman(C, Q, o, b3), m = X.muzzle, l = Math.hypot(T[0] - m[0], T[1] - m[1]), u = [(T[0] - m[0]) / l, (T[1] - m[1]) / l], P1 = a => [m[0] + u[0] * a, m[1] + u[1] * a], cr = A.crossings(M.outline, m, u), e0 = cr[0], e1 = cr[cr.length - 1];
  A.log('pv_shepherds_shot', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} deg ${dg} m ${m.map(Math.round)} cr ${cr.map(Math.round)} out ${P1(e1).map(Math.round)}`);
  C.raw(`<ellipse cx="190" cy="600" rx="110" ry="12" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  const V = hy.heroProbe(C, 'vessel', A.vesselPose(-13, 8, { un: -20, fn: 92, uf: -34, ff: -36 }), { at: [190, 386], scale: 0.69, hide: ['sleeve_n', 'sleeve_f'] }); V.draw();
  A.arcStreak(C, [P1(8), P1((e0 - 90) / 2), P1(e0 - 90)], 2, 9, { col: '#fff2c8' });
  C.raw('<g filter="url(#fig)">'); A.bolt(C, P1(e1 + 78), u, e1 - e0 + 78 + 108, { w: 16, head: 'heavy', vane: ['#fff0cc', '#d8b888'] }); C.raw('</g>');
  A.cloak(C, F); A.pierce(C, P1(e0 + 26), u, 0.7, { runs: [[0, 60], [-9, 34]], lit, seed: 5 });
  { const z = P1(e1 - 8); A.tear(C, z, u, 34, { n: 5, seed: 3, lit: '#d8c890' }); C.raw('<g filter="url(#fig)">'); A.bolt(C, P1(e1 + 78), u, e1 - e0 + 186, { w: 16, head: 'heavy', keep: [0, 74] }); C.raw('</g>'); for (const [dx, L2, w] of [[14, 74, 6], [0, 48, 5], [24, 40, 4]]) A.bleed(C, [z[0] + dx, z[1] + 10], L2, w, dx + 7); for (const [d, dy, k] of [[104, 14, 4.6], [128, 26, 3.8], [146, 18, 3]]) P.bloodDrop(C, [z[0] + u[0] * d, z[1] + u[1] * d + dy], k); }
  return C.svg();
};
