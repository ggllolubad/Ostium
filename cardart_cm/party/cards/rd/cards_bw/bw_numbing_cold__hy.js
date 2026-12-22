'use strict';
// Numbing Cold (repair 2026-12-22). Close, in an ice cellar: his two mailed fists, white with rime, clap shut on a foe's wrists -> frost runs up its sleeves from
// the grip in ferny plates, its fingers stand out stiff -> two more behind are whitening already. Anchor: the foe's wrists.
// Layers: cellar -> foes behind -> foe -> its arms -> frost on them -> him, big, at the left -> fists over the wrists -> rime, breath of cold.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_numbing_cold', { land: [600, 300] }), L = [600, 40], lit = '#bfe0f4';
  W.iceCellar(C, { L });
  const back = (sp, k, face, o) => { const F = Object.assign({ spine: sp, k, face, L, lit, eyes: 'wide', glow: 0.26, shadow: false }, o); PV.cloak(C, F); W.frostOn(C, PV.cloakAt(C, F), { amt: 0.8, seed: o.seed }); };
  back([[1066, 640], [1076, 540], [1070, 450], [1046, 380], [1030, 340]], 0.74, -1, { seed: 4, head: 16, near: { el: [1000, 470], wr: [984, 390], hand: 'open' } });
  back([[34, 640], [40, 540], [48, 440], [62, 370], [76, 334]], 0.74, 1, { seed: 9, head: 10 });
  const w1 = [606, 186], w2 = [710, 446], e1 = [712, 330], e2 = [812, 596], F = { spine: [[930, 700], [936, 600], [924, 490], [892, 400], [874, 352]], k: 1.36, face: -1, head: -12, L, lit, eyes: 'wide', seed: 6, glow: 0.2, shadow: false };
  const M = PV.cloak(C, F), dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, arm = (sh, el, w, fl) => { const u = dir(el, w), g = X => PV.sleeve(X, sh, el, [w[0] + u[0] * 26, w[1] + u[1] * 26], 1.36, { col: M.col, rim: M.rim, op: 0.85, hand: 'open', drop: 26, lw: 3.6, flip: fl }); g(C); return A.handPaths(C, g); };
  const cl = (ps, fn) => { const id = 'nc' + C.id_(); C.def(`<clipPath id="${id}">${ps.map(d => `<path d="${d}"/>`).join('')}</clipPath>`); C.raw(`<g clip-path="url(#${id})">`); fn(); C.raw('</g>'); };
  for (const [sh, el, w, fl, sd] of [[[850, 450], e1, w1, false, 3], [[880, 510], e2, w2, false, 8]]) { const ps = arm(sh, el, w, fl), u = dir(el, w), up = [w[0] + u[0] * 118, w[1] + u[1] * 118]; cl(ps, () => { W.ferns(C, [[w[0] - 4, w[1] - 4], [w[0] * 0.5 + el[0] * 0.5, w[1] * 0.5 + el[1] * 0.5], [el[0] + 14, el[1] - 8], [el[0] * 0.55 + sh[0] * 0.45, el[1] * 0.55 + sh[1] * 0.45]], 60, { seed: sd }); W.ferns(C, [w, [w[0] + u[0] * 60, w[1] + u[1] * 60], up], 60, { seed: sd + 1, n: 7 }); }); }
  const R = W.him(C, { torso: 13, head: 2 }, { at: [222, 690], scale: 1.6 }, { n: { to: w2, len: 1.62, bend: 1, grip: Math.atan2(w2[1] - e2[1], w2[0] - e2[0]) / Math.PI * 180 }, f: { to: w1, len: 1.55, bend: 1, grip: Math.atan2(w1[1] - e1[1], w1[0] - e1[0]) / Math.PI * 180 } });
  R.draw(); for (const [k, sd] of [['f', 5], ['n', 7]]) { const e = R['el_' + k], w = R['wr_' + k], u = dir(e, w), n = u[0] * 1 > 0.5 ? [u[1], -u[0]] : [-u[1], u[0]], P = (t, o) => [e[0] + (w[0] - e[0]) * t + (k === 'n' ? u[1] : -1) * o * (k === 'n' ? 1 : 0.95), e[1] + (w[1] - e[1]) * t - (k === 'n' ? u[0] : 0.2) * o]; W.whiten(C, () => R.top(k, ['fore', 'hand']), { grad: [[e[0] - u[0] * 10, e[1] - u[1] * 10], [e[0] + (w[0] - e[0]) * 0.7, e[1] + (w[1] - e[1]) * 0.7]] });
    if (k === 'n') { W.crust(C, [P(0.25, 30), P(0.5, 28), P(0.8, 27)], 9, { seed: 3 }); W.crust(C, [P(0.92, 44), P(1.12, 46), P(1.3, 40)], 10, { seed: 4 }); for (const [t, l] of [[0.35, 26], [0.46, 44], [0.6, 30], [0.72, 52], [0.8, 24]]) W.icicle(C, P(t, -15), l, 5, { seed: t * 50 }); } else W.crust(C, [[w[0] - 22, w[1] - 42], [w[0], w[1] - 48], [w[0] + 26, w[1] - 40]], 10, { seed: 6 }); }
  for (const w of [w1, w2]) { PV.halo(C, w, 120, 0.4, '#d8f0ff'); PV.steamJet(C, [[w[0] + 10, w[1] - 30], [w[0] + 30, w[1] - 80], [w[0] - 10, w[1] - 130], [w[0] + 30, w[1] - 190]], 12, 40, { seed: w[0], op: 0.28, col: '#e8f6ff', cool: '#8fb4cc', hot: '#ffffff' }); }
  return C.svg();
};
