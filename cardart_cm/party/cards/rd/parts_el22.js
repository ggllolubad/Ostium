'use strict';
// parts_el22.js (builder EN, 2026-12-23): fourth repairs of the Elementalist. Hands on parts_el19 and the new helpers of parts_el21.
const X = require('./parts_el19'), N21 = require('./parts_el21'), { E9, K, A, PV, M, E, E4, E5, E6, V3, hy, f, smooth, lerp } = X, { mix } = require('./parts_bw');
const INK = K.INK || '#0b0705', G = v => (+v).toFixed(1), rng = PV.rng11, D2 = Math.PI / 180, SOFT = 'filter="url(#soft)"', len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const pl = (q, z = true) => 'M' + q.map(p => G(p[0]) + ',' + G(p[1])).join('L') + (z ? 'Z' : ''), S = (q, t = 0.8) => smooth(q, true, t), { clip, lin } = V3;
const N = module.exports = { ...X, swap21: N21.swap21, spray21: N21.spray21, fallTo21: N21.fallTo21, inkFall21: N21.inkFall21, sleeveOver21: N21.sleeveOver21, pl, G };
// reed22: a pen cut from a reed: cane with two joints; the end cut away in one long scoop, the pale hollow seen in it, down to a tongue split in the middle and cut off square. nib = the tip, a = from the tip up the cane
N.reed22 = (C, nib, a, l, w, { ink = '#0a0806', inkTo = 0.55 } = {}) => { const c = Math.cos(a * D2), s = Math.sin(a * D2), P = (x, y) => [nib[0] + x * c - y * s, nib[1] + x * s + y * c], x0 = w * 3.7, body = [P(x0 - w * 0.9, 0), P(l * 0.6, w * 0.06), P(l, 0)];
  // the tongue: the far wall of the cane, flat edge at the tip
  const up = [[0, -0.2], [0.9, -0.22], [1.5, -0.3], [2.1, -0.5], [2.9, -0.53], [x0 / w, -0.54]], dn = [[x0 / w, 0.54], [3.1, 0.52], [2.5, 0.36], [1.8, 0.27], [0.9, 0.24], [0, 0.24]], q = [...up, ...dn].map(([x, y]) => P(x * w, y * w)), d = 'M' + smooth(q.slice(0, 6), false, 0.7).slice(1) + 'L' + smooth(q.slice(6), false, 0.7).slice(1) + 'Z';
  A.tube(C, body, w, w * 1.1, { col: '#c0a25c', dark: '#4a3818', lite: '#fbeebc', w: 3.4, cap: 'flat' });
  for (let i = 0; i < 9; i++) { const y = (-0.38 + i * 0.095) * w, t = l * (0.34 + (i * 0.37) % 0.42); C.raw(`<path d="${pl([P(t, y), P(t + l * 0.2, y)], false)}" stroke="#7a6028" stroke-width="1.6" opacity="0.65"/>`); }
  for (const t of [0.5, 0.88]) { const e = k => [P(l * t + w * k, -w * 0.62), P(l * t + w * (k + 0.1), 0), P(l * t + w * k, w * 0.62)]; C.raw(`<path d="${smooth(e(0), false)}" stroke="#5a4218" stroke-width="${G(w * 0.2)}" fill="none"/><path d="${smooth(e(0.16), false)}" stroke="#fff0c0" stroke-width="${G(w * 0.13)}" fill="none"/>`); }
  C.raw(`<ellipse cx="${G(P(l, 0)[0])}" cy="${G(P(l, 0)[1])}" rx="${G(w * 0.2)}" ry="${G(w * 0.55)}" transform="rotate(${G(a)} ${G(P(l, 0)[0])} ${G(P(l, 0)[1])})" fill="#2a1a0a" stroke="${INK}" stroke-width="2.6"/><ellipse cx="${G(P(l, 0)[0])}" cy="${G(P(l, 0)[1])}" rx="${G(w * 0.2)}" ry="${G(w * 0.55)}" transform="rotate(${G(a)} ${G(P(l, 0)[0])} ${G(P(l, 0)[1])})" fill="none" stroke="#e8d090" stroke-width="1.6"/>`);
  C.raw(`<path d="${d}" fill="#d8bf7c" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`);
  // the scoop: pith, its shaded hollow, the lit lip of the cut running up both sides
  const sc = S([[1.7, 0], [2.2, -0.24], [3.0, -0.4], [3.75, -0.36], [4.2, 0], [3.75, 0.4], [3.0, 0.38], [2.3, 0.2]].map(([x, y]) => P(x * w, y * w)), 0.9); C.raw(`<path d="${sc}" fill="#8a6a34" stroke="#3a280e" stroke-width="2.2"/><path d="${S([[2.5, -0.04], [3.1, -0.26], [3.7, -0.24], [4.0, 0], [3.6, 0.14], [3.0, 0.08]].map(([x, y]) => P(x * w, y * w)))}" fill="#3a260e"/><path d="${smooth([[1.75, 0.1], [2.4, 0.3], [3.1, 0.46], [3.8, 0.46]].map(([x, y]) => P(x * w, y * w)), false)}" stroke="#fff2c8" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  if (inkTo) C.raw(`<path d="${pl([[-0.02, -0.2], [inkTo * 0.8, -0.21], [inkTo, -0.02], [inkTo * 0.7, 0.24], [-0.02, 0.24]].map(([x, y]) => P(x * w, y * w)))}" fill="${ink}"/>`);
  C.raw(`<path d="${pl([P(0, w * 0.02), P(w * 1.55, w * 0.01)], false)}" stroke="#1a0e06" stroke-width="2.2"/><path d="${pl([P(inkTo * w, w * 0.08), P(w * 1.4, w * 0.07)], false)}" stroke="#fff0c0" stroke-width="1.3"/>`); return { at: v => P(v, 0) }; };
// THE SIGNS of the courses (director, 23 Dec): the ones el_crib_notes draws in the air. The old toxin sign (lozenge, crossed feet) and lightning sign (bar over three strokes) read as runes: whoever loads this file gets the new ones from parts_el runePts.
// fire: peak with a small lozenge; frost: three soft chevrons; lightning: a round spiral; water: three soft waves; toxin: a drop with a ring in it; void: a lozenge in a lozenge, no feet
{ const EL = require('./parts_el'), L = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n)), chev = y => L(14, u => { const x = (u - 0.5) * 2; return [x * 29, y + 10 - 21 * (Math.sqrt(x * x + 0.05) - 0.22) / 0.8]; }), sg = {
  frost: [-34, -2, 30].map(chev), water: [-29, 0, 29].map(y => L(20, u => [(u - 0.5) * 84, y + 5.6 * Math.sin(u * 4 * Math.PI)])),
  lightning: [L(40, u => { const g = u * 5.2 * Math.PI, r = 5 + 38 * u; return [Math.cos(g) * r, Math.sin(g) * r]; })],
  toxin: [L(24, u => { const g = u * 2 * Math.PI, b = Math.pow(Math.sin(g / 2), 1.5); return [-Math.sin(g) * 37 * b, 14 - Math.cos(g) * (Math.cos(g) > 0 ? 62 : 28)]; }), L(12, u => [Math.cos(u * 2 * Math.PI) * 9, 18 + Math.sin(u * 2 * Math.PI) * 9])],
  void: EL.RUNES.void }; N.signs22 = sg; Object.assign(EL.RUNES, sg); }
N.plain22 = fn => fn();
