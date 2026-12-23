'use strict';
// Rime Coat (repair 2026-12-22). A frozen river bank: he stands braced, surcoat and mail frozen into a thick shell of rime hung with icicles -> a foe has struck his
// flank -> the frost is climbing the blade to its hand and up its sleeve; it cannot let go. Anchor: the shell at his flank, where the blade stops.
// Layers: river, willows -> him -> whitened -> shell plates, crusts, icicles -> foe -> blade -> frost on it -> foe's arm whitening.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K, { mix, D } = W;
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
  const hit = T(104, -40), hand = [738, 392], F = { spine: [[964, 640], [960, 540], [938, 450], [902, 380], [884, 342]], k: 1.06, face: -1, head: 10, L, lit, eyes: 'wide', seed: 5, glow: 0.24, far: { el: [846, 494], wr: [774, 428], hand: 'fist', sh: [886, 430] } }; const M = PV.cloak(C, F);
  const B = W.sword(C, hand, hit, { w: 11 }), arm = X => PV.sleeve(X, [920, 432], [846, 446], [hand[0] + 24, hand[1] + 4], 1.06, { col: M.col, rim: M.rim, op: 0.85, hand: 'fist', drop: 28, lw: 3.4 });
  W.ferns(C, [B.P(B.l - 4, 0), B.P(B.l * 0.6, 0), B.P(B.l * 0.3, 0), B.P(36, 0)], 17, { seed: 4, n: 5 }); W.crust(C, [B.P(B.l * 0.96, -11), B.P(B.l * 0.7, -12), B.P(B.l * 0.4, -11), B.P(60, -10)], 7, { seed: 9 }); for (const [x, l] of [[0.86, 34], [0.74, 22], [0.6, 40], [0.46, 20], [0.32, 28]]) W.icicle(C, B.P(B.l * x, 8), l, 5, { seed: x * 90 });
  arm(C); const ps = A.handPaths(C, arm), id = 'ar' + C.id_(); C.def(`<clipPath id="${id}">${ps.map(d => `<path d="${d}"/>`).join('')}</clipPath>`); C.raw(`<g clip-path="url(#${id})">`); W.ferns(C, [[hand[0] - 24, hand[1] - 2], [hand[0] + 30, hand[1] + 6], [836, 434], [890, 440]], 44, { seed: 6 }); C.raw('</g>');
  // where the edge stopped: chips of rime, no blood
  for (let i = 0; i < 12; i++) { const a = -0.9 + r() * 1.8, k = 16 + r() * 60, x = hit[0] + Math.cos(a) * k, y = hit[1] + Math.sin(a) * k - 6, z = 3 + r() * 6; C.raw(`<path d="${D([0, 1, 2, 3].map(j => { const b = j * 1.57 + r(); return [x + Math.cos(b) * z, y + Math.sin(b) * z]; }))}" fill="#eefaff" stroke="#24506e" stroke-width="1.8"/>`); }
  return C.svg();
};
