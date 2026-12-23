'use strict';
// Blessed Font. OBJECT: one big octagonal font floating alone, tipped a few degrees; its water stays level.
// Chain: a carved stone font hangs in the dark -> it is brim-full of water with a cold light in it -> tipped, it brims at
// its low lip and spills there, straight down, breaking into rope and round drops.
// 3D: a real solid. Axis tipped TILT deg to the right in the picture plane; camera pitched 22 deg down. A point at radius r,
// angle a, height h: x = r cos a, z = r sin a (toward us); tip: X = x cosT + h sinT, Y = h cosT - x sinT; screen = X, -Y
// cos22 + z sin22. The water is the level plane Y = the low lip's height cut by the bowl's inner wall, so more of the
// inner wall shows at the high side. Faces shaded from their normals; everything carved is drawn in its panel's u,v.
// Layers: glow -> far inner wall -> water -> near rim -> bowl faces (far to near) + tracery -> under-bowl -> stem -> foot -> spill.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_blessed_font', { land: [560, 150] }), r = A.rng11(14);
  A.crypt(C, { L: [560, 190], R: 640, lit: '#8fb0b8', stone: '#343c42', fy: 470, far: [60, 330, 790, 1060] }); C.raw('<ellipse cx="556" cy="556" rx="260" ry="24" fill="#000" opacity="0.75" filter="url(#soft)"/><ellipse cx="540" cy="560" rx="420" ry="44" fill="#5aa8d8" opacity="0.16" filter="url(#soft2)"/>');
  const T = 1.6 * Math.PI / 180, ph = 22 * Math.PI / 180, O = [548, 196], cT = Math.cos(T), sT = Math.sin(T), cP = Math.cos(ph), sP = Math.sin(ph), a0 = 11 * Math.PI / 180;
  const W3 = (rr, a, h) => { const x = rr * Math.cos(a), z = rr * Math.sin(a); return [x * cT + h * sT, h * cT - x * sT, z]; }, S2 = p => [O[0] + p[0], O[1] - p[1] * cP + p[2] * sP], V = (rr, i, h) => S2(W3(rr, a0 + i * Math.PI / 4, h));
  const Dp = (q, c = true) => 'M' + q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  const mix = (a, b, t) => '#' + [1, 3, 5].map(k => Math.round(parseInt(a.slice(k, k + 2), 16) * (1 - t) + parseInt(b.slice(k, k + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  // light on a face: soft light from the upper left front, a cold one from the water on what faces up
  const lit = (i, slope) => { const m = a0 + (i + 0.5) * Math.PI / 4, nx = Math.cos(m) * Math.cos(slope), nz = Math.sin(m) * Math.cos(slope), ny = Math.sin(slope); return Math.max(0.04, Math.min(1, 0.34 - 0.42 * nx + 0.26 * nz + 0.42 * ny)); };
  const stone = t => mix('#23262c', '#b4b8be', t), faces = [0, 1, 2, 3, 7, 4].filter(i => Math.sin(a0 + (i + 0.5) * Math.PI / 4) > -0.12);
  // one ring of faces between (r0,h0) and (r1,h1), top to bottom, stone-textured, with worn lit arrises
  const ring = (r0, h0, r1, h1, { w = 2, seams = true } = {}) => { const slope = Math.atan2(r1 - r0, h0 - h1); for (const i of faces) { const q = [V(r0, i, h0), V(r0, i + 1, h0), V(r1, i + 1, h1), V(r1, i, h1)], t = lit(i, slope);
    const id = 'st' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(q[0][0])}" y1="${f(q[0][1])}" x2="${f(q[3][0])}" y2="${f(q[3][1])}"><stop offset="0" stop-color="${stone(Math.min(1, t + 0.1))}"/><stop offset="1" stop-color="${stone(t * 0.72)}"/></linearGradient>`);
    C.cel(Dp(q), `url(#${id})`, { w, tone: 0.1, hatch: 0, rough: false }); if (seams) C.raw(`<path d="${Dp([q[0], q[3]], false)}" stroke="#dfe6ee" stroke-width="1.6" opacity="${f(0.25 + 0.4 * t)}"/>`);
    C.raw(`<path d="${Dp([q[0], q[1]], false)}" stroke="#e8f0f6" stroke-width="1.8" opacity="${f(0.2 + 0.5 * t)}"/>`); } };
  const RO = 262, RI = 222, H0 = 0;
  A.halo(C, [O[0], O[1]], 520, 0.5, '#5aa8e0');
  // ---- foot and stem first (the bowl overhangs them)
  // the broken underside: the foot was torn off its bed; a ragged edge, crumbs of mortar still dropping from it
  ring(118, -330, 135, -331); ring(134, -331, 150, -340); ring(150, -340, 150, -374); ring(118, -312, 118, -330); ring(98, -294, 118, -312); ring(74, -272, 98, -294); ring(66, -258, 74, -272);
  ring(64, -164, 66, -258);
  // the stem's shallow blind niches, one per face
  for (const i of faces) { const F = (u, v) => { const a = V(64, i, -170), b = V(64, i + 1, -170), c = V(66, i + 1, -254), d = V(66, i, -254), l = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], m = [d[0] + (c[0] - d[0]) * u, d[1] + (c[1] - d[1]) * u]; return [l[0] + (m[0] - l[0]) * v, l[1] + (m[1] - l[1]) * v]; };
    const arch = []; for (let k = 0; k <= 8; k++) { const t = k / 8; arch.push(F(0.24 + 0.26 * t, 0.36 - 0.24 * Math.sin(t * Math.PI / 2))); } for (let k = 1; k <= 8; k++) { const t = 1 - k / 8; arch.push(F(0.76 - 0.26 * t, 0.36 - 0.24 * Math.sin(t * Math.PI / 2))); } arch.push(F(0.76, 0.9), F(0.24, 0.9));
    C.raw(`<path d="${Dp(arch)}" fill="#14161a" opacity="0.6"/><path d="${Dp(arch)}" fill="none" stroke="#cfd6de" stroke-width="1.3" opacity="0.4" transform="translate(1.4,1.4)"/>`); }
  ring(84, -150, 64, -164); ring(84, -138, 84, -150); ring(70, -128, 84, -138);
  // ---- the under-bowl: a hollow slope, then the panel band, then the moulded rim
  ring(150, -112, 74, -130); ring(214, -98, 150, -112); ring(236, -84, 214, -98);
  ring(244, -24, 236, -84);
  const PF = (i, u, v) => { const a = V(244, i, -26), b = V(244, i + 1, -26), c = V(237, i + 1, -82), d = V(237, i, -82), l = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], m = [d[0] + (c[0] - d[0]) * u, d[1] + (c[1] - d[1]) * u]; return [l[0] + (m[0] - l[0]) * v, l[1] + (m[1] - l[1]) * v]; };
  for (const i of faces) { const t = lit(i, 0), carve = (pts, dk = 0.7) => { C.raw(`<path d="${Dp(pts)}" fill="#111318" opacity="${dk}"/><path d="${Dp(pts)}" fill="none" stroke="#e4ecf4" stroke-width="1.6" opacity="${f(0.2 + 0.5 * t)}" transform="translate(0.8,1.8)"/><path d="${Dp(pts)}" fill="none" stroke="#000" stroke-width="1.6" opacity="0.7" transform="translate(-0.4,-0.8)"/>`); };
    const sunk = [PF(i, 0.06, 0.1), PF(i, 0.94, 0.1), PF(i, 0.94, 0.92), PF(i, 0.06, 0.92)]; C.raw(`<path d="${Dp(sunk)}" fill="${stone(t * 0.6)}"/><path d="${Dp([sunk[3], sunk[0], sunk[1]], false)}" stroke="#000" stroke-width="3" fill="none" opacity="0.6"/><path d="${Dp([sunk[1], sunk[2], sunk[3]], false)}" stroke="#e4ecf4" stroke-width="2" fill="none" opacity="${f(0.25 + 0.5 * t)}"/>`);
    // tracery: a quatrefoil in a ring at the middle, a pointed trefoil-headed light either side (px aspect: u 1 = ~190, v 1 = ~58)
    const as = 58 / 192, ci = (u, v, R, n = 14, s = 0, e = 1) => Array.from({ length: n + 1 }, (_, k) => { const a = (s + (e - s) * k / n) * Math.PI * 2; return PF(i, u + Math.cos(a) * R * as, v + Math.sin(a) * R); });
    const quad = []; for (let q = 0; q < 4; q++) { const c = [Math.cos(q * Math.PI / 2), Math.sin(q * Math.PI / 2)]; for (let k = 0; k <= 8; k++) { const a = q * Math.PI / 2 - Math.PI * 0.62 + k / 8 * Math.PI * 1.24; quad.push(PF(i, 0.5 + (c[0] * 0.15 + Math.cos(a) * 0.15) * as, 0.51 + c[1] * 0.15 + Math.sin(a) * 0.15)); } }
    C.raw(`<path d="${Dp(ci(0.5, 0.51, 0.385))}" fill="${stone(Math.min(1, t * 0.95 + 0.06))}" stroke="#0c0e12" stroke-width="1.6"/>`); carve(quad, 0.85);
    for (const u0 of [0.215, 0.785]) { const L = []; const hw = 0.085; L.push(PF(i, u0 - hw, 0.86), PF(i, u0 - hw, 0.46)); for (let k = 1; k < 6; k++) L.push(PF(i, u0 - hw * (1 - k / 6), 0.46 - 0.28 * Math.sin(k / 6 * Math.PI / 2))); L.push(PF(i, u0, 0.17)); for (let k = 5; k > 0; k--) L.push(PF(i, u0 + hw * (1 - k / 6), 0.46 - 0.28 * Math.sin(k / 6 * Math.PI / 2))); L.push(PF(i, u0 + hw, 0.46), PF(i, u0 + hw, 0.86)); carve(L, 0.75); const m = [PF(i, u0, 0.4), PF(i, u0, 0.86)]; C.raw(`<path d="${Dp(m, false)}" stroke="${stone(Math.min(1, t + 0.1))}" stroke-width="3"/>`); } }
  ring(256, -14, 244, -24); ring(RO, H0, 256, -14);
  // ---- the rim's top face, the inner wall and the level water
  const lowY = Math.min(...Array.from({ length: 8 }, (_, i) => W3(RI, a0 + i * Math.PI / 4, 0)[1])) - 1.5, cut = i => { const a = a0 + i * Math.PI / 4, x = RI * Math.cos(a), h = (lowY + x * sT) / cT; return S2(W3(RI, a, h)); };
  const outer = Array.from({ length: 8 }, (_, i) => V(RO, i, 0)), inner = Array.from({ length: 8 }, (_, i) => V(RI, i, 0)), wat = Array.from({ length: 8 }, (_, i) => cut(i));
  { const id = 'rt' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#d4dae0"/><stop offset="1" stop-color="#7c828a"/></linearGradient>`); C.cel(Dp(outer) + Dp(inner), `url(#${id})`, { w: 0, tone: 0.1, hatch: 0, rough: false }); C.raw(`<path d="${Dp(outer)}" fill="url(#${id})" stroke="${INK}" stroke-width="2.6"/>`); }
  C.def(`<clipPath id="inr"><path d="${Dp(inner)}"/></clipPath>`); C.raw(`<path d="${Dp(inner)}" fill="#1d3a50"/><g clip-path="url(#inr)">`);
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, m = a0 + (i + 0.5) * Math.PI / 4; if (Math.sin(m) > 0.5) continue; const q = [inner[i], inner[j], wat[j], wat[i]], id = 'iw' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(Math.min(q[0][1], q[1][1]))}" x2="0" y2="${f(Math.max(q[2][1], q[3][1]))}"><stop offset="0" stop-color="#5d7f98"/><stop offset="1" stop-color="#bfe8ff"/></linearGradient>`); C.raw(`<path d="${Dp(q)}" fill="url(#${id})" stroke="#24465e" stroke-width="1.4"/>`); }
  C.raw('</g>');
  const wc = 'wt' + C.id_(), wg = 'wg' + C.id_(); C.def(`<clipPath id="${wc}i"><path d="${Dp(inner)}"/></clipPath><clipPath id="${wc}"><path d="${Dp(wat)}"/></clipPath><radialGradient id="${wg}" gradientUnits="userSpaceOnUse" cx="${O[0] - 10}" cy="${O[1] + 16}" r="230" gradientTransform="translate(0 ${f((O[1] + 16) * 0.6)}) scale(1 0.4)"><stop offset="0" stop-color="#9ccfff"/><stop offset="0.25" stop-color="#5cb0f8"/><stop offset="0.55" stop-color="#3c96d6"/><stop offset="1" stop-color="#0f3a64"/></radialGradient>`);
  C.raw(`<g clip-path="url(#${wc}i)"><path d="${Dp(wat)}" fill="url(#${wg})"/><g clip-path="url(#${wc})">`);
  // light in the water: slow caustic loops, and the surface drawn toward the low lip
  for (let i = 0; i < 26; i++) { const x = O[0] - 190 + r() * 380, y = O[1] - 66 + r() * 150, w = 18 + r() * 40, b = (r() - 0.5) * 14; C.raw(`<path d="M${f(x - w)},${f(y)}Q${f(x)},${f(y + b)} ${f(x + w)},${f(y + 3)}" stroke="#ffffff" stroke-width="${f(1 + r() * 2.2)}" fill="none" opacity="${f(0.2 + r() * 0.45)}" stroke-linecap="round"/>`); }
  C.raw(`<path d="${Dp(wat)}" fill="none" stroke="#b8ecff" stroke-width="5" opacity="0.7"/></g></g>`);
  // the light itself, deep in the bowl: a core under the surface, screened so it stays cold; on the water, the inner walls,
  // the rim's inner edge, and up into the air over it
  { const id = 'lc' + C.id_(); C.def(`<radialGradient id="${id}"><stop offset="0" stop-color="#3a9cff"/><stop offset="0.3" stop-color="#2a84ee" stop-opacity="0.8"/><stop offset="1" stop-color="#1c6cb0" stop-opacity="0"/></radialGradient>`);
    C.raw(`<g clip-path="url(#inr)" style="mix-blend-mode:screen"><ellipse cx="${O[0] - 6}" cy="${O[1] + 20}" rx="150" ry="58" fill="url(#${id})"/><ellipse cx="${O[0] - 6}" cy="${O[1] + 20}" rx="150" ry="58" fill="url(#${id})" opacity="0.7"/><ellipse cx="${O[0] - 30}" cy="${O[1] - 24}" rx="250" ry="70" fill="url(#${id})" opacity="0.45"/></g>`);
    C.raw(`<g style="mix-blend-mode:screen"><ellipse cx="${O[0]}" cy="${O[1] - 10}" rx="330" ry="190" fill="url(#${id})" opacity="0.3"/><path d="${Dp(inner)}" fill="none" stroke="#4aa8e8" stroke-width="16" opacity="0.5" filter="url(#soft)"/></g>`); }
  C.raw(`<path d="${Dp(inner)}" fill="none" stroke="#0e1a24" stroke-width="2"/><path d="${Dp(inner)}" fill="none" stroke="#dff6ff" stroke-width="2.4" opacity="0.7" transform="translate(0,1.6)"/><path d="${Dp(outer)}" fill="none" stroke="#f0f8ff" stroke-width="1.6" opacity="0.5" transform="translate(0,1.4)"/>`);
  // wear: chips along the rim, foot and band, lichen in patches, a crack
  const chip = (p, s, a) => C.raw(`<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${a})"><path d="M${-s},0L${f(-s * 0.4)},${f(s * 0.75)}L${f(s * 0.35)},${f(s * 0.55)}L${s},0Z" fill="#5c6068"/><path d="M${f(-s * 0.4)},${f(s * 0.75)}L${f(s * 0.35)},${f(s * 0.55)}L${s},0" stroke="#e4e8ee" stroke-width="1.6" fill="none"/><path d="M${f(-s * 0.4)},${f(s * 0.7)}L${f(s * 0.1)},1" stroke="#1c1e22" stroke-width="1.3"/></g>`);
  const on = (R, i, t, h) => { const a = V(R, i, h), b = V(R, i + 1, h); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  chip(on(RO, 1, 0.3, 0), 10, 4); chip(on(RO, 2, 0.62, 0), 14, -4); chip(on(RO, 3, 0.2, 0), 8, -30); chip(on(150, 1, 0.7, -340), 9, 2); chip(on(150, 2, 0.35, -340), 12, 0); chip(on(236, 1, 0.55, -84), 9, 6); chip(on(236, 2, 0.8, -84), 11, 0);
  const lichen = (c, n, s) => { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * s, R = 2 + r() * 5; C.raw(`<path d="${K.smooth(Array.from({ length: 7 }, (_, k) => [c[0] + Math.cos(a) * d + Math.cos(k * 0.9) * R * (0.7 + r() * 0.6), c[1] + Math.sin(a) * d * 0.55 + Math.sin(k * 0.9) * R * 0.7 * (0.7 + r() * 0.6)]), true, 0.8)}" fill="${['#8a9068', '#a4a06c', '#6c7a5c'][i % 3]}" opacity="0.6"/>`); } };
  lichen(on(228, 1, 0.75, -88), 16, 20); lichen(on(150, 1, 0.9, -356), 18, 22); lichen(on(150, 2, 0.6, -352), 10, 12); lichen(on(66, 1, 0.6, -236), 9, 11); lichen(on(258, 2, 0.4, -8), 12, 13);
  { let p = on(RO, 1, 0.78, 0), d = `M${f(p[0])},${f(p[1])}`; for (let i = 0; i < 4; i++) { p = [p[0] + (r() - 0.6) * 12, p[1] + 9 + r() * 9]; d += `L${f(p[0])},${f(p[1])}`; } C.raw(`<path d="${d}" stroke="#0c0d10" stroke-width="2.6" fill="none"/><path d="${d}" stroke="#d8dee6" stroke-width="1" fill="none" opacity="0.5" transform="translate(1.6,0.6)"/>`); }
  // ---- the spill at the low lip: over the rim, down the outside, then free: a sheet, ropes, round drops, straight down
  { const lip = on(RI, 0, 0.42, 0), edge = on(RO, 0, 0.42, 0);
    for (const i of [0]) { const q = [on(RO, 0, 0.2, 0), on(RO, 0, 0.72, 0), on(244, 0, 0.7, -80), on(244, 0, 0.3, -80)]; C.raw(`<path d="${Dp(q)}" fill="#0c1620" opacity="0.4" filter="url(#soft)"/>`); }   // the damp under it
    // over the lip: one clear sheet, its edges uneven, blue where it is thick; then ropes; then round drops, plumb
    const x0 = edge[0], y0 = edge[1], L = [on(RI, 0, 0.7, 0), on(RO, 0, 0.66, 0), [x0 - 24, y0 + 30], [x0 - 15, y0 + 70], [x0 - 17, y0 + 112], [x0 - 9, y0 + 140]], Rr = [[x0 + 13, y0 + 150], [x0 + 20, y0 + 104], [x0 + 27, y0 + 62], [x0 + 30, y0 + 24], on(RO, 0, 0.18, 0), on(RI, 0, 0.16, 0)], gd = 'sp' + C.id_(), d = K.smooth([...L, [x0 - 3, y0 + 124], [x0 + 4, y0 + 144], ...Rr], true, 0.6);
    C.def(`<linearGradient id="${gd}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9adcfc"/><stop offset="0.45" stop-color="#4a9ed2"/><stop offset="1" stop-color="#a8e4ff"/></linearGradient>`);
    C.raw(`<path d="${d}" fill="#8fd4ff" opacity="0.4" filter="url(#soft)"/><path d="${d}" fill="url(#${gd})" opacity="0.82"/>`);
    C.raw(`<path d="${d}" fill="none" stroke="#5cb8f0" stroke-width="9" opacity="0.5" filter="url(#soft)" style="mix-blend-mode:screen"/><ellipse cx="${f(x0 - 2)}" cy="${f(y0 + 26)}" rx="26" ry="46" fill="#7cd4ff" opacity="0.6" filter="url(#soft)" style="mix-blend-mode:screen"/>`);
    for (const [dx, a, b, w] of [[-16, -6, 84, 2.6], [-6, 4, 120, 1.6], [6, -4, 60, 2.2], [15, 10, 128, 1.8], [24, 4, 70, 2.4]]) C.raw(`<path d="M${f(x0 + dx - 12)},${f(y0 + a - 14)}Q${f(x0 + dx)},${f(y0 + a)} ${f(x0 + dx * 0.9)},${f(y0 + b)}" stroke="#dcf6ff" stroke-width="${w}" fill="none" opacity="0.8" stroke-linecap="round"/>`);
    for (const [dx, a, b, w] of [[-9, 134, 208, 7], [3, 138, 252, 5.5], [13, 144, 190, 6]]) { const q = [], e = []; for (let i = 0; i <= 10; i++) { const t = i / 10, x = x0 + dx + Math.sin(t * 7 + dx) * 2.2, y = y0 + a + (b - a) * t, ww = w * (1 - 0.75 * t) * (0.8 + 0.35 * Math.sin(t * 11)) / 2 + 0.6; q.push([x - ww, y]); e.unshift([x + ww, y]); } C.raw(`<path d="${K.smooth(q.concat(e), true, 0.7)}" fill="#8cd0f6" opacity="0.9"/><path d="M${f(q[1][0] + 2)},${f(q[1][1])}L${f(q[8][0] + 1)},${f(q[8][1])}" stroke="#e4f8ff" stroke-width="1.2" opacity="0.8"/>`); }
    for (const [dx, y, rr] of [[-9, 224, 6], [-11, 246, 4], [12, 208, 6.5], [15, 232, 4], [3, 270, 7], [1, 294, 4.4], [-10, 282, 5], [13, 268, 5.4], [5, 322, 6], [-8, 330, 3.6], [14, 306, 4], [0, 352, 4.8], [10, 366, 5.4], [-7, 378, 4.6], [4, 398, 3.8]]) if (y0 + y < 548) A.waterDrop(C, [x0 + dx, y0 + y], rr, [0, 1], { op: 0.9 }); }
  // the water it has shed lies round its foot, on the lip's side
  { const p = [860, 560]; C.raw(`<ellipse cx="${p[0] - 20}" cy="${p[1]}" rx="150" ry="17" fill="#2c5a74" opacity="0.85"/><path d="M${p[0] - 140},${p[1] + 3}Q${p[0] - 40},${p[1] + 15} ${p[0] + 100},${p[1] + 4}" stroke="#cfeeff" stroke-width="2.6" fill="none" opacity="0.7" stroke-linecap="round"/><ellipse cx="${p[0] - 46}" cy="${p[1] - 2}" rx="34" ry="5" fill="none" stroke="#dff6ff" stroke-width="2" opacity="0.8"/>`); }
  return C.svg();
};
