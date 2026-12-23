'use strict';
// Shepherd's Shot (repairs 2026-12-21, 2026-12-22: both men's arms and the bow drawn whole). Dusk by a sheepfold: a foe has got to the Vessel and is lunging for him, both hands out; he has shrunk back,
// hands up -> from the rise behind it the hunter has loosed -> the bolt has gone in at its back and stands out of its breast, a hand
// short of the man it wanted.
// 3D: left to right: the Vessel at the hurdles, the foe a stride off, open turf, the hunter on the rise, further away, half their size.
// Layers: sky, hill, sheep, hurdles -> hunter -> streak -> Vessel -> bolt -> foe over it -> exit, blood.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../parts_pvs'), G = S.G, VS = require('../parts_ve4'), C6 = require('../parts_ve6'), T9 = require('../parts_pvt'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_shepherds_shot', { land: [620, 240] }), s = 0.5, lit = '#e8dcb0';
  A.sheepfold(C, { seed: 6 }); G.soft(C, 520, 462, 60, 26, 0.5);
  const F = { spine: [[668, 604], [650, 500], [600, 408], [536, 350], [486, 326]], k: 0.86, face: -1, head: 2, L: [760, 80], lit, eyes: 'slit', seed: 9, glow: 0.12, wind: 0.5, near: { el: [470, 446], wr: [398, 410], hand: 'open', sh: [532, 392] } }, M = A.cloakAt(C, F);
  const T = [612, 420], base = { torso: 6, thigh_f: -14, thigh_n: 10 }, at = [962, 268], hj = G.man(C, base, { at, scale: s, mirror: true }, {}).J('head'), bt = [hj[0] - 12 * s, hj[1] - 14 * s], dg = Math.atan2(T[1] - bt[1], bt[0] - T[0]) * 180 / Math.PI;
  G.soft(C, 962, 422, 74, 7, 0.55); const R = G.bowman(C, base, { at, scale: s, mirror: true, lit: { dx: 4, dy: 3, rim: lit } }, { deg: dg, span: 1.3, cant: 42 }); R.put();
  const m = R.X.muzzle, l = Math.hypot(T[0] - m[0], T[1] - m[1]), u = [(T[0] - m[0]) / l, (T[1] - m[1]) / l], P1 = a => [m[0] + u[0] * a, m[1] + u[1] * a], cr = A.crossings(M.outline, m, u), e0 = cr[0], e1 = cr[cr.length - 1];
  C.raw(`<ellipse cx="190" cy="600" rx="110" ry="12" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  const V = VS.monk(C, { torso: -12, head: 10 }, { at: [190, 380], scale: 0.7, lit: { dx: 5, dy: 3, rim: lit } }, { n: { to: [262, 322], open: true, view: 'palm', point: -70, bend: 1, spread: 0.2, drop: 40 }, f: { to: [308, 262], open: true, view: 'palm', point: -78, bend: 1, spread: 0.22, len: 1.05 } }); C6.inked(C, () => V.draw(), { k: 1.06 });
  A.arcStreak(C, [P1(8), P1((e0 - 8) / 2), P1(e0 - 8)], 1.4, 5, { col: '#fff2c8' });
  G.armedBehind(C, [552, 336], [498, 208], [404, 164], 0.86, -168, { rim: '#d0c8a0', side: 1 }); A.cloak(C, F); S.gore(C, P1(e0 + 16), 0.9, { runs: [[2, 70, 3.2]], seed: 4 });
  // it has gone nearly through: half its shaft and the head stand out of the breast, wet
  { const B = G.BOLT(s * 1.7), z = P1(e1 - 3), out = 76; C.raw('<g filter="url(#fig)">'); A.bolt(C, P1(e1 + out), u, B.L, { w: B.w, head: 'iron', keep: [0, out + 2] }); C.raw('</g>'); C.raw(`<path d="M${P1(e1).map(f)}L${P1(e1 + out * 0.5).map(f)}" stroke="#8a120c" stroke-width="${f(B.w * 0.62)}" stroke-linecap="round" opacity="0.9"/>`); S.gore(C, z, 0.8, { runs: [[3, 96, 3.4], [-8, 34, 2.6]], seed: 5 }); for (const [d, dy, k] of [[34, 22, 3.6], [58, 34, 3], [92, 26, 3.4]]) P.bloodDrop(C, [z[0] + u[0] * d, z[1] + u[1] * d + dy], k); }
  return C.svg();
};
module.exports = require('../parts_mx').livingSkin(module.exports);
