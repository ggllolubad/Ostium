'use strict';
// parts_el20.js (builder EL, 2026-12-23): second repairs of thirteen Elementalist cards (Crib Notes ... Hair Trigger). Everything of parts_el13 and parts_el16 is handed on. Notes: cheat/el_EL.md
const X = require('./parts_el13'), X16 = require('./parts_el16'), { K, A, PV, W, M, E, E4, E5, E6, E9, hy, f, smooth, INK, mix, G, SOFT, D2, rng, CC, warp, lerp, PL, len, ang, clip, P } = X;
const S = module.exports = { ...X, ...X16, P, X16 };
const U = a => [Math.cos(a * D2), Math.sin(a * D2)], ln = (C, q, w, col, op = 1) => C.raw(`<path d="${smooth(q, false, 0.8)}" stroke="${col}" stroke-width="${f(w)}" stroke-opacity="${op}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
// arms20: the foe's arms laid once more, whole from the shoulder, over what has come down on him (list = the arm objects given to foe10); n small flames on each upper side when fl
S.arms20 = (C, F, arms, { k = 1.1, rim, op = 0.75, lick = 0, seed = 3 } = {}) => { const ks = F.k * 0.66 * k, q = p => F.q(p[0], p[1] - 45); for (const [i, a] of arms.entries()) { const s = q(a.sh), e = q(a.el), w = q(a.wr); PV.sleeve(C, s, e, w, ks, { col: F.col || '#100b09', rim: rim || F.rim, op, drop: 0, lw: 3, hand: a.hand, flip: !!a.flip });
  const c = lerp(s, e, 0.05), z = 40 * ks; C.raw(`<ellipse cx="${G(c[0])}" cy="${G(c[1])}" rx="${G(z)}" ry="${G(z * 0.9)}" fill="${F.col || '#100b09'}"/>`);
  if (lick) for (const [t, z] of [[0.45, 1], [0.86, 0.75]]) { const p = lerp(s, e, t); M.lick(C, 'fire', [p[0], p[1] - 20 * ks], lick * z, { seed: seed + i * 5 + Math.round(t * 9) }); } } };
