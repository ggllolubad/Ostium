'use strict';
// Rime Coat (repair 2026-12-22). A frozen river bank: he stands braced, surcoat and mail frozen into a thick shell of rime hung with icicles -> a foe has struck his
// flank -> the frost is climbing the blade to its hand and up its sleeve; it cannot let go. Anchor: the shell at his flank, where the blade stops.
// Layers: river, willows -> him -> whitened -> shell plates, crusts, icicles -> foe -> blade -> frost on it -> foe's arm whitening.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), F6 = require('../parts_fix6'), { hy, f, smooth, INK } = K, { mix, D } = W;
module.exports = () => {
  const C = hy.card('bw_rime_coat', { land: [560, 300] }), r = PV.rng11(7), L = [820, 170], lit = '#dcecf4';
  W.willowBank(C);
  const R = W.him(C, { torso: -2, head: 8 }, { at: [370, 362], scale: 0.9, feet: { n: [244, 556], f: [432, 560] }, lit: { rim: '#eef8fc' } }, { n: { to: [270, 330], len: 1.4, bend: 1 }, f: { to: [560, 196], open: true, spread: 0.4, len: 1.5, bend: 1 } });
  R.shadow(606); W.rimeShell(C, () => R.draw(), { r: 6, col: '#8fb9d2' }); W.whiten(C, () => R.draw(), { k: 0.85 });
  const J0 = R.h.J.pelvis.pivot, T = (x, y) => R.P('torso', [J0[0] + x, J0[1] + y]), P = (x, y) => R.P('pelvis', [J0[0] + x, J0[1] + y]), HD = (x, y) => R.P('head', [J0[0] + x, J0[1] + y]);
  // the shell: a crust past his whole outline, broken plates of it over mail and surcoat, icicles from every hem
  C.raw('<g filter="url(#fig)">');
  const hem = (a, b, n, l0, l1, sd) => { const rr = PV.rng11(sd); for (let i = 0; i < n; i++) { const t = (i + 0.2 + rr() * 0.6) / n; W.icicle(C, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4], l0 + rr() * rr() * (l1 - l0) + (i % 3 === 1 ? l1 * 0.3 : 0), 5 + rr() * 5, { seed: sd + i }); } };
  hem(P(-86, 96), P(-10, 116), 7, 30, 90, 3); hem(P(0, 116), P(118, 92), 8, 30, 96, 21);
  C.raw('</g>'); /* belt icicles over the crust */ const late = () => hem(T(-70, 20), T(100, 20), 9, 16, 40, 40);
 W.rimeShell(C, () => R.only(['torso', 'pelvis']), { part: 'front', seed: 11, cover: 0.43 }); W.rimeShell(C, () => R.only(['thigh_n', 'thigh_f', 'shin_n', 'shin_f', 'foot_n', 'foot_f']), { part: 'front', seed: 15, cover: 0.36 }); W.rimeShell(C, () => R.top('n'), { r: 5, seed: 4, col: '#8fb9d2' }); W.whiten(C, () => R.top('n'), { k: 0.85 }); W.rimeShell(C, () => R.top('n'), { part: 'front', seed: 6, cover: 0.4 });
  late();
  // rime on helm, shoulder, forearm; icicles from elbow and helm's edge
  W.crust(C, [HD(-24, -318), HD(10, -334), HD(56, -336), HD(108, -326)], 12, { seed: 2 }); const s = R.sh_n; W.crust(C, [[s[0] - 44, s[1] + 0], [s[0] - 16, s[1] - 30], [s[0] + 22, s[1] - 28], [s[0] + 44, s[1] + 2]], 12, { seed: 4 }); W.crust(C, [[R.el_f[0] - 6, R.el_f[1] - 20], [(R.el_f[0] + R.wr_f[0]) / 2 - 14, (R.el_f[1] + R.wr_f[1]) / 2 - 14], [R.wr_f[0] - 22, R.wr_f[1] - 8]], 7, { seed: 6 });
  for (const [x, y, l, w] of [[s[0] - 30, s[1] + 50, 34, 6], [s[0] - 8, s[1] + 58, 48, 7], [s[0] + 16, s[1] + 56, 28, 5], [R.el_n[0] - 8, R.el_n[1] + 18, 58, 8], [R.el_n[0] + 10, R.el_n[1] + 16, 34, 6], [R.el_f[0], R.el_f[1] + 20, 44, 6]]) W.icicle(C, [x, y], l, w, { seed: x });
  // the foe and its blade
  const hit = T(104, -40), hand = [744, 396], M = Y.foe(C, [[964, 640], [960, 540], [938, 450], [902, 380], [884, 342]], 1.06, -1, { head: 10, L, lit, eyes: 'wide', seed: 5, glow: 0.18, rimW: 4 });
  // the frost has run back along the steel from where it struck: the blade keeps its dark edge and grey core, rime lies on its upper side only, and on the back of the sleeve; the fists on the grip are black
  const a = Math.atan2(hit[1] - hand[1], hit[0] - hand[0]) * 180 / Math.PI, len = Math.hypot(hit[0] - hand[0], hit[1] - hand[1]), B = F6.FR(hand, a); M.arm([886, 424], [840, 486], B(-46, 0), null); F6.foeSword(C, M, null, null, hand, a, len, 15, { s: 1.0, arm: false }); M.grip(B(-46, 0), a, 0.96);
  W.crust(C, [B(len * 0.97, 9), B(len * 0.7, 13), B(len * 0.4, 14), B(40, 14)], 7, { seed: 9 }); for (const [x, l] of [[0.86, 34], [0.72, 20], [0.58, 42], [0.42, 22], [0.28, 30]]) W.icicle(C, B(len * x, -12), l, 5.4, { seed: Math.round(x * 90) });
  M.arm([926, 432], [860, 492], hand, null); M.grip(hand, a, 1.0); W.crust(C, [[772, 398], [800, 414], [832, 434], [858, 448]], 7, { seed: 5 }); W.crust(C, [[728, 382], [742, 372], [758, 378]], 5, { seed: 8 });
  // where the edge stopped: chips of rime, no blood
  for (let i = 0; i < 12; i++) { const a = -0.9 + r() * 1.8, k = 16 + r() * 60, x = hit[0] + Math.cos(a) * k, y = hit[1] + Math.sin(a) * k - 6, z = 3 + r() * 6; C.raw(`<path d="${D([0, 1, 2, 3].map(j => { const b = j * 1.57 + r(); return [x + Math.cos(b) * z, y + Math.sin(b) * z]; }))}" fill="#eefaff" stroke="#24506e" stroke-width="1.8"/>`); }
  return C.svg();
};
