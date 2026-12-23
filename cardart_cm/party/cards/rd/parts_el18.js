'use strict';
// parts_el18.js (builder EJ, 2026-12-23): a sweep over all Elementalist cards. What a course does to a foe's cloth BELOW a hit: lightning was a stick man (burst with two arms, trunk forking into two legs), frost lay there as torn paper, shadow as small stars.
const X = require('./parts_el17'), { E9, K, A, PV, M, G, P } = X, { smooth } = K, rng = PV.rng11, D2 = Math.PI / 180, lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// take18: in place of take, take6, take10, take11. h = the middle of the hit, R its size, old = () => the old call (fire, water, slime keep it).
// lightning: ONE crooked bolt that leaves the burst sideways and runs to the hem, one short twig; bolt: false = the burst alone (small foes, foes in a row). frost: nothing loose. shadow: two long burns; burn: 1 = one, 0 = none
function take18(C, course, F, h, R, old, { bolt = true, burn = 2, drift = 0.3, foot, w, seed = 6, twigs = [[0.42, 1, 0.5]], k = 1 } = {}) {
  const reg = () => (C._foes = C._foes || []).push(F.outline), ys = F.outline.map(p => p[1]), y1 = Math.max(...ys), sd = drift < 0 ? -1 : 1;
  if (course === 'frost') { reg(); return A.clipTo(C, F.outline, () => M.light(C, course, h, R * 1.6, 0.28)); }
  if (course === 'lightning') { reg(); if (!bolt) return A.clipTo(C, F.outline, () => M.light(C, course, h, R * 1.6, 0.28));
    const H = Math.min(y1, 640) - h[1], e = foot || [h[0] + drift * H, h[1] + H * 0.94], s = [h[0] + sd * R * 0.2, h[1] + R * 0.12]; return A.clipTo(C, F.outline, () => { M.light(C, course, lerp(s, e, 0.5), R * 1.3, 0.3); X.bolt17(C, [s, [s[0] + (e[0] - s[0]) * 0.62, s[1] + (e[1] - s[1]) * 0.26], [s[0] + (e[0] - s[0]) * 0.5, s[1] + (e[1] - s[1]) * 0.6], e], w || Math.max(4.5, R * 0.12), { seed, step: Math.max(13, H / 9), twigs }); }); }
  if (course === 'void') { reg(); if (!burn) return; return A.clipTo(C, F.outline, () => { const H = y1 - h[1]; X.burn17(C, [h[0] + sd * R * 0.22, h[1] + Math.min(H * 0.55, R * 1.45)], R * 0.28 * k, R * 0.58 * k, { seed, a: sd * 12 }); if (burn > 1) X.burn17(C, [h[0] - sd * R * 0.36, h[1] + Math.min(H * 0.8, R * 2.25)], R * 0.16 * k, R * 0.28 * k, { seed: seed + 5, a: -sd * 18 }); }); }
  return old && old(); }
Object.assign(module.exports, X, { take18 });
