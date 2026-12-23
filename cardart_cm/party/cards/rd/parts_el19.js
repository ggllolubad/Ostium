'use strict';
// parts_el19.js (builder EK, 2026-12-23): second repairs of nine Elementalist cards. Everything of parts_el13 is handed on, with take18.
const X = require('./parts_el13'), { take18 } = require('./parts_el18'), { K, A, PV, M, E, E4, E5, E9, hy, f, smooth, lerp, PL, len, ang, clip, G, P, ln, SOFT, D2, U } = X, rng = PV.rng11;
module.exports = { ...X, take18 };
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
// taper19: a course hurled along pts as a jet that is widest at its root (W) and thins to its end (W * k1), its back torn into tongues: no even tube, no bark. root: how much of its start fades in
const FP = ['#a83c0c', '#dc5f14', '#f88a20', '#ffb23e', '#ffd87c', '#fff6d4'];
function fireJet(C, pts, W, { seed = 4, k1 = 0.3, licks = 9, up = 1, w0 = 0.8 } = {}) { const T = E9.track(pts), { at, cv, L } = T, r = rng(seed), id = 'fj' + C.id_(), h = t => W * (t < 0.14 ? w0 + (1 - w0) * t / 0.14 : 1 - (1 - k1) * Math.pow((t - 0.14) / 0.86, 0.8)) * (t > 0.9 ? 1 - Math.pow((t - 0.9) / 0.101, 1.7) * 0.9 : 1);
  C.def(`<filter id="${id}" ${E9.box(cv, W * 3 + 40)}><feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="${G(Math.min(26, W * 0.62))}" xChannelSelector="R" yChannelSelector="G"/></filter>`);
  for (const t of [0.15, 0.45, 0.8]) PV.halo(C, at(t), h(t) * 2.6 + 14, 0.4, '#ff7a24');
  const LK = Array.from({ length: licks }, (_, i) => { const t = 0.08 + 0.8 * (i + r() * 0.6) / licks; return [t, (i % 4 === 2 ? 1 : -1) * up, 0.8 + r() * 1.0, 0.2 + r() * 0.12]; });
  const lay = (k, c, op, lk, sh) => { const n = 26, a = [], b = []; for (let i = 0; i <= n; i++) { const t = i / n * (1 - sh * 0.1) + sh * 0.015, w = h(t) * k; a.push(at(t, -w * (0.86 + 0.26 * Math.sin(i * 1.9 + seed)))); b.unshift(at(t, w * (0.8 + 0.24 * Math.sin(i * 2.3 + seed)))); } let d = `<path d="${smooth([...a, ...b], true, 0.7)}" fill="${c}"/>`;
    if (lk) for (const [t, s, l, wd] of LK) { const w = h(t), ll = l * (W * 0.55 + w * 0.6); d += `<path d="${A.ribD([at(t - 0.05, s * w * 0.2 * k), at(t + 0.4 * ll / L, s * w * (0.7 + 0.25 * lk)), at(t + 1.1 * ll / L, s * (w * 0.95 + ll * 0.32 * lk)), at(t + 1.9 * ll * lk / L, s * (w * 1.0 + ll * 0.75 * lk))], [w * wd * 4 * k, w * wd * 3.4 * k, w * wd * 1.6 * k, 0.3], 22, 0.05, seed)}" fill="${c}"/>`; } return `<g opacity="${op}">${d}</g>`; };
  X.fadeIn(C, at(0), at(Math.min(0.45, W * 3.2 / L)), () => C.raw(`<g filter="url(#${id})">${lay(1.0, FP[0], 0.85, 1, 0)}${lay(0.88, FP[1], 1, 0.88, 0.3)}${lay(0.72, FP[2], 1, 0.7, 0.6)}${lay(0.5, FP[3], 1, 0.5, 0.9)}${lay(0.27, FP[4], 1, 0.3, 1.3)}${lay(0.09, FP[5], 1, 0, 1.9)}</g>`), 0);
  for (let i = 0; i < 12; i++) PV.fleck(C, at(0.15 + r() * 0.8, (r() < 0.8 ? -1 : 1) * up * W * (0.9 + r() * 1.2)), 1.2 + r() * 1.8, [1, -0.5]); return T; }
function taper19(C, course, pts, W, { seed = 4, k1 = 0.3, licks = 9, up = 1 } = {}) {
  if (course === 'fire') return fireJet(C, pts, W, { seed, k1, licks, up });
  if (course === 'frost') { for (let i = 1; i < pts.length; i++) { const t = i / (pts.length - 1); X.iceRush(C, pts[i - 1], pts[i], W * (1 - (1 - k1) * t) * 0.72, W * (1 - (1 - k1) * t) * 0.8, 22, { z: 1.1, seed: seed + i, haze: 0.4 }); } return; }
  if (course === 'lightning') return X.stream10(C, course, pts, W, { seed, w0: 0.8, end: 0.9 });
  const pr = t => (1 - (1 - k1) * Math.min(1, Math.max(0, t))) * (0.9 + 0.16 * Math.sin(t * 9 + seed));
  const at = E9.track(pts); let R; X.fadeIn(C, at.at(0), at.at(Math.min(0.4, W * 2.4 / at.L)), () => { R = E9.flux(C, course, pts, W * (course === 'void' ? 1.1 : 1), { seed, prof: pr, end: course === 'toxin' ? 0.74 : 0.66, drops: 26, down: course === 'toxin' ? 0.7 : 1 }); }, 0); return R; }
Object.assign(module.exports, { taper19, fireJet });
