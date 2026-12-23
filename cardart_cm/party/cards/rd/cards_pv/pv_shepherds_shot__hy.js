'use strict';
// Shepherd's Shot (repairs 2026-12-21, 2026-12-22: both men's arms and the bow drawn whole). Dusk by a sheepfold: a foe has got to the Vessel and is lunging for him, both hands out; he has shrunk back,
// hands up -> from the rise behind it the hunter has loosed -> the bolt has gone in at its back and stands out of its breast, a hand
// short of the man it wanted.
// 3D: left to right: the Vessel at the hurdles, the foe a stride off, open turf, the hunter on the rise, further away, half their size.
// Layers: sky, hill, sheep, hurdles -> hunter -> streak -> Vessel -> bolt -> foe over it -> exit, blood.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), G = require('../parts_pv4'), VS = require('../parts_vs2'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_shepherds_shot', { land: [620, 240] }), s = 0.5, lit = '#e8dcb0';
  A.sheepfold(C, { seed: 6 });
  const F = { spine: [[668, 604], [650, 500], [600, 408], [536, 350], [486, 326]], k: 0.86, face: -1, head: 2, L: [760, 80], lit, eyes: 'slit', seed: 9, glow: 0.24, wind: 0.5, far: { el: [432, 412], wr: [368, 352], hand: 'open', sh: [516, 372] }, near: { el: [466, 440], wr: [396, 426], hand: 'open', sh: [532, 392] } }, M = A.cloakAt(C, F);
  const T = [612, 420], base = { torso: 6, thigh_f: -14, thigh_n: 10 }, at = [962, 268], hj = G.man(C, base, { at, scale: s, mirror: true }, {}).J('head'), bt = [hj[0] - 12 * s, hj[1] - 14 * s], dg = Math.atan2(T[1] - bt[1], bt[0] - T[0]) * 180 / Math.PI;
  G.soft(C, 962, 422, 74, 7, 0.55); const R = G.bowman(C, base, { at, scale: s, mirror: true, lit: { dx: 4, dy: 3, rim: lit } }, { deg: dg, span: 1.3, cant: 42 }); R.put();
  const m = R.X.muzzle, l = Math.hypot(T[0] - m[0], T[1] - m[1]), u = [(T[0] - m[0]) / l, (T[1] - m[1]) / l], P1 = a => [m[0] + u[0] * a, m[1] + u[1] * a], cr = A.crossings(M.outline, m, u), e0 = cr[0], e1 = cr[cr.length - 1];
  C.raw(`<ellipse cx="190" cy="600" rx="110" ry="12" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  const V = VS.monk(C, { torso: -12, head: 10 }, { at: [190, 380], scale: 0.7, lit: { dx: 5, dy: 3, rim: lit } }, { n: { to: [236, 304], bend: 1, len: 1 }, f: { to: [322, 296], open: true, curl: 0.25, spread: 0.5, bend: 1, len: 1.12, wrist: -42 } }); V.draw();
  A.arcStreak(C, [P1(8), P1((e0 - 90) / 2), P1(e0 - 90)], 2, 9, { col: '#fff2c8' });
  C.raw('<g filter="url(#fig)">'); A.bolt(C, P1(e1 + 78), u, e1 - e0 + 78 + 108, { w: 16, head: 'heavy', vane: ['#fff0cc', '#d8b888'] }); C.raw('</g>');
  A.cloak(C, F); { const q = P1(e0 + 7), dd = Math.atan2(u[1], u[0]) * 180 / Math.PI; C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="9" ry="17" transform="rotate(${f(dd)} ${f(q[0])} ${f(q[1])})" fill="#5a0c08" stroke="#050303" stroke-width="3"/>`); A.bleed(C, [q[0] - 5, q[1] + 8], 74, 4.4, 5); A.bleed(C, [q[0] - 14, q[1] + 7], 34, 3, 8); }
  { const z = P1(e1 - 8); A.tear(C, z, u, 34, { n: 5, seed: 3, lit: '#d8c890' }); C.raw('<g filter="url(#fig)">'); A.bolt(C, P1(e1 + 78), u, e1 - e0 + 186, { w: 16, head: 'heavy', keep: [0, 74] }); C.raw('</g>'); for (const [dx, L2, w] of [[14, 88, 4.6], [3, 32, 3], [25, 54, 3.4]]) A.bleed(C, [z[0] + dx, z[1] + 10], L2, w, dx + 7); for (const [d, dy, k] of [[104, 14, 4.6], [128, 26, 3.8], [146, 18, 3]]) P.bloodDrop(C, [z[0] + u[0] * d, z[1] + u[1] * d + dy], k); }
  return C.svg();
};
