// Cover painting kit (Cole, 2026-12-04: "brand new art instead of meshing together existing assets"). New illustrations
// for the itch.io cover (630 x 500), drawn from scratch in the game's Living Ink style: the scene kit's ink, hatching,
// wobble and grit (art/party/scenes/lik.js), plus what a cover needs and a room does not: rim-lit silhouettes of the
// party, light beams, motes, cast shadows, a vignette. Titles are set afterwards in Python (art/cover/paint/title.py).
'use strict';
const fs = require('fs');
const path = require('path');
module.exports = function Kit(seed = 7, opt = {}) {
  // opt: W, H and the camera (HZ, E, FL, CX) for pictures other than the 630x500 cover (the abbey mock-ups, 2026-12-05)
  const W = opt.W || 630, H = opt.H || 500;
  const S = require('../../party/scenes/lik')({ W, H, HZ: opt.HZ ?? 250, E: opt.E ?? 1.6, FL: opt.FL ?? 400, CX: opt.CX ?? W / 2, seed, wob: { f: 0.12, s: 0.7 }, gritF: 1.6,
    minInk: 0.7, minHeavy: 1.1, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.5, minBand: 1.0, shadowTint: '#140e0c' });
  const { f1, INK, raw, layer, cel, mix, glow, id, DEFS, p2 } = S;
  const smooth = require('../../party/engine').smooth;
  const R = require('../../party/engine').rng(seed);
  layer('main');

  const P = pts => p2(pts);
  const fill = (pts, col, op = 1, sm = false) => `<path d="${sm ? smooth(pts, true, 0.9) : P(pts)}" fill="${col}"${op < 1 ? ` opacity="${f1(op * 100) / 100}"` : ''}/>`;
  const ink = (pts, w = 1.2, closed = true, sm = false, col = INK, op = 1) => `<path d="${sm ? smooth(pts, closed, 0.9) : (closed ? P(pts) : 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L'))}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const line = (a, b, w, col = INK, op = 1) => `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  // a linear gradient fill between two points
  const lin = (x1, y1, x2, y2, stops) => { const g = id('lg'); DEFS.push(`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`); return `url(#${g})`; };
  const rad = (cx, cy, r, stops) => { const g = id('rg'); DEFS.push(`<radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`); return `url(#${g})`; };
  const blur = (sd) => { const g = id('bl'); DEFS.push(`<filter id="${g}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`); return `url(#${g})`; };

  // ---- stone: courses of ashlar as Living Ink cels, each block's colour from shade(x, y)
  function ashlar(x0, y0, x1, y1, shade, o = {}) {
    let s = '', y = y0;
    const ch = o.course || 26;
    while (y < y1) {
      const h = Math.min(ch + Math.floor(R() * 6) - 3, y1 - y);
      let x = x0 - Math.floor(R() * 40);
      while (x < x1) {
        const w = (o.block || 46) + Math.floor(R() * 26);
        const cx = x + w / 2, cy = y + h / 2;
        s += cel([[x + 1, y + 1], [x + w - 1, y + 1], [x + w - 1, y + h - 1], [x + 1, y + h - 1]], { Z: 5, fill: shade(cx, cy, R()), band: 1.4, tex: 'url(#mottle)', texOp: 0.5, inkW: 0.8, heavy: 1.2 });
        if (R() < 0.18) s += line([x + 6 + R() * (w - 16), y + 4 + R() * (h - 8)], [x + 10 + R() * (w - 16), y + 6 + R() * (h - 8)], 0.7, INK, 0.5);
        x += w;
      }
      y += h;
    }
    return s;
  }
  // a pointed (two-centred) arch from the left springing to the right, n points
  function pointed(cx, spring, hw, apex, n = 24) {
    const h = spring - apex, Rr = (hw * hw + h * h) / (2 * hw), cl = cx - hw + Rr, cr = cx + hw - Rr, at = Math.atan2(h, cx - cl), pts = [];
    for (let i = 0; i <= n; i++) { const a = Math.PI + (at - Math.PI) * i / n; pts.push([cl + Rr * Math.cos(a), spring - Rr * Math.sin(a)]); }
    for (let i = 1; i <= n; i++) { const a = (Math.PI - at) * (1 - i / n); pts.push([cr + Rr * Math.cos(a), spring - Rr * Math.sin(a)]); }
    return pts;
  }
  function round(cx, spring, hw, n = 30) { const pts = []; for (let i = 0; i <= n; i++) { const a = Math.PI + Math.PI * i / n; pts.push([cx + hw * Math.cos(a), spring + hw * Math.sin(a)]); } return pts; }
  // an arch ring of wedge stones between two curves (same point count)
  function ring(outer, inner, nStones, shade, o = {}) {
    let s = '';
    const N = outer.length - 1;
    for (let i = 0; i < nStones; i++) {
      const a = Math.round(i / nStones * N), b = Math.round((i + 1) / nStones * N);
      const q = outer.slice(a, b + 1).concat(inner.slice(a, b + 1).reverse());
      const mid = outer[Math.round((a + b) / 2)];
      s += cel(q, { Z: 4, fill: shade(mid[0], mid[1], i), band: 1.8, tex: 'url(#mottle)', texOp: 0.45, inkW: 1, heavy: 1.6 });
    }
    return s + ink(outer, 1.8, false) + ink(inner, 1.4, false);
  }

  // ---- light
  const motes = (n, x0, y0, x1, y1, col, rMax = 1.6, op = 0.8) => Array.from({ length: n }, () => `<circle cx="${f1(x0 + R() * (x1 - x0))}" cy="${f1(y0 + R() * (y1 - y0))}" r="${f1(0.4 + R() * rMax)}" fill="${col}" opacity="${f1((0.3 + R() * 0.7) * op * 100) / 100}"/>`).join('');
  // god rays: thin translucent wedges fanning from (cx, cy) between angles a0..a1 (radians, 0 = right, + = down)
  function rays(cx, cy, a0, a1, n, len, col, op) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * (i + R() * 0.6) / n, w = 0.012 + R() * 0.03, L = len * (0.6 + R() * 0.4);
      s += `<path d="M${f1(cx)} ${f1(cy)} L${f1(cx + Math.cos(a - w) * L)} ${f1(cy + Math.sin(a - w) * L)} L${f1(cx + Math.cos(a + w) * L)} ${f1(cy + Math.sin(a + w) * L)} Z" fill="${lin(cx, cy, cx + Math.cos(a) * L, cy + Math.sin(a) * L, [[0, col, op], [1, col, 0]])}"/>`;
    }
    return s;
  }
  function vignette(op = 0.7, cy = 0.5) { return `<rect width="${W}" height="${H}" fill="${rad(W / 2, H * cy, W * 0.72, [[0.45, '#000', 0], [1, '#050302', op]])}"/>`; }

  // ---- the party, as rim-lit silhouettes seen from behind (they face into the picture, toward the light)
  // unit figure: feet at y 0, crown near y -100, x centred; drawn at h px tall
  // drawn after the party's own figures (assets/art/rigs_li): the Bulwark's great helm, door-shield and mace; the
  // Duelist bare-headed with cloak and rapier; the Elementalist hooded, a flame held up; the Hexweaver hunched and ragged
  // with candles burning on her head
  const HEROES = {
    bulwark: () => [
      `M-14 0 L-15 -8 L-12 -34 L-2 -36 L-2 -8 L-4 0 Z`, `M4 0 L2 -8 L2 -36 L12 -34 L15 -8 L14 0 Z`,
      `M-21 -30 L-24 -12 L24 -12 L21 -30 Z`,
      `M-19 -30 C-21 -44 -22 -56 -20 -64 L20 -64 C22 -56 21 -44 19 -30 Z`,
      `M-25 -60 C-25 -68 -16 -70 -10 -66 L-12 -58 C-18 -56 -23 -56 -25 -60 Z`, `M25 -60 C25 -68 16 -70 10 -66 L12 -58 C18 -56 23 -56 25 -60 Z`,
      `M-10 -63 L-10.5 -82 C-10 -85 10 -85 10.5 -82 L10 -63 Z`,
      `M-47 -86 L-26 -88 L-25 -2 L-46 0 Z`,
      `M21 -32 L24 -32 L31 -78 L28 -78 Z`, `M25 -80 C24 -89 36 -89 35 -80 C35 -73 25 -73 25 -80 Z`, `M29.5 -90 L30.5 -84 L28.5 -84 Z`, `M37 -82 L33 -79 L33 -82 Z`, `M23 -82 L27 -79 L27 -82 Z`],
    duelist: () => [
      `M-6 0 L-8 -6 L-6 -38 L-1 -38 L-1 -6 L-3 0 Z`, `M3 0 L1 -6 L1 -38 L6 -38 L8 -6 L7 0 Z`,
      `M-9 -36 C-10 -50 -11 -60 -10 -66 L10 -66 C11 -58 10 -48 9 -36 Z`,
      `M-11 -66 C-17 -52 -25 -36 -32 -22 C-24 -24 -17 -28 -9 -34 Z`,
      `M-5.5 -67 C-7.5 -81 7.5 -81 5.5 -67 Z`, `M-2.5 -80 C-3 -85 3 -85 2.5 -80 Z`,
      `M9 -60 C13 -56 15 -50 15 -42 L12 -41 C12 -48 10 -53 8 -56 Z`, `M12.5 -43 L14 -44 L48 -4 L46.5 -3 Z`, `M11 -46 C15 -48 18 -44 15 -40 C12 -39 10 -42 11 -46 Z`,
      `M-9 -60 C-13 -56 -15 -50 -15 -44 L-12 -43 L-11 -52 Z`, `M-14 -44 L-12 -44 L-16 -58 Z`],
    elementalist: () => [
      `M-20 0 C-18 -26 -16 -46 -14 -64 L14 -64 C16 -46 18 -26 22 0 Z`,
      `M-15 -60 C-20 -64 -14 -70 -8 -70 L8 -70 C14 -70 20 -64 15 -60 Z`,
      `M-11 -64 C-13 -80 -6 -86 0 -86 C6 -86 13 -80 11 -64 Z`,
      `M10 -62 C16 -66 20 -74 22 -84 L18 -85 C16 -77 13 -70 9 -66 Z`,
      `M-23 -40 L-12 -40 L-11 -26 L-22 -26 Z`],
    hexweaver: () => [
      `M-20 0 L-16 -4 L-12 0 L-8 -5 L-3 0 L2 -5 L7 0 L12 -4 L17 0 C15 -20 12 -40 10 -58 L-10 -60 C-13 -40 -17 -20 -20 0 Z`,
      `M-14 -56 C-17 -66 -6 -73 4 -71 C12 -69 16 -62 12 -54 Z`,
      `M-1 -66 C-3 -78 11 -80 10 -68 Z`,
      `M0 -76 L2.5 -76 L2.5 -83 L0 -83 Z`, `M4 -78 L6.5 -78 L6.5 -86 L4 -86 Z`, `M8 -75 L10.5 -75 L10.5 -81 L8 -81 Z`,
      `M11 -58 C15 -62 17 -68 18 -74 L20 -73 C19 -66 16 -60 13 -55 Z`, `M18.5 -74 L25 -92 L26 -91.5 L20 -73.5 Z`,
      `M-12 -54 C-16 -48 -18 -42 -18 -36 L-15 -36 C-15 -42 -13 -48 -10 -52 Z`, `M-19 -36 C-20 -40 -14 -40 -15 -36 C-14 -32 -19 -31 -19 -36 Z`],
  };
  // lights a hero carries: [x, y, colour, size] in unit coordinates
  const CARRIED = { elementalist: [[20, -92, '#ff9a40', 1.4]], hexweaver: [[1.2, -86, '#ffd27a', 0.6], [5.2, -89, '#ffd27a', 0.6], [9.2, -84, '#ffd27a', 0.6]] };
  // the hero, filled dark, with a rim of light on the side facing the light (lx, ly: direction toward the light, screen)
  function hero(kind, x, foot, h, o = {}) {
    const s = h / 100, fl = o.flip ? -1 : 1, g = id('rim');
    const rimW = (o.rimW || 1.6) / s, lx = o.lx ?? 0, ly = o.ly ?? -1, Ln = Math.hypot(lx, ly) || 1;
    const dx = -lx / Ln * rimW * fl, dy = -ly / Ln * rimW;
    DEFS.push(`<filter id="${g}" x="-30%" y="-30%" width="160%" height="160%"><feOffset in="SourceAlpha" dx="${f1(dx)}" dy="${f1(dy)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feGaussianBlur in="e" stdDeviation="${f1(0.25 / s * 2) / 2}" result="eb"/><feFlood flood-color="${o.rim || '#ffe2a8'}"/><feComposite in2="eb" operator="in" result="r"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="r"/><feMergeNode in="r"/></feMerge></filter>`);
    const parts = HEROES[kind]().map(d => `<path d="${d}"/>`).join('');
    let out = `<g transform="translate(${f1(x)} ${f1(foot)}) scale(${f1(s * fl * 1000) / 1000} ${f1(s * 1000) / 1000})"><g filter="url(#${g})" fill="${o.fill || '#0d0908'}" stroke="${INK}" stroke-width="${f1(1.2 / s * 10) / 10}" stroke-linejoin="round">${parts}</g>`;
    if (o.carried !== false) for (const [lx_, ly_, lc, ls] of CARRIED[kind] || []) out += `<circle cx="${lx_}" cy="${ly_}" r="${f1(16 * ls)}" fill="${rad(lx_, ly_, 16 * ls, [[0, lc, 0.6], [1, lc, 0]])}"/><path d="M${lx_} ${f1(ly_ + 3 * ls)} C${f1(lx_ - 3 * ls)} ${f1(ly_ + 1 * ls)} ${f1(lx_ - 1.5 * ls)} ${f1(ly_ - 3 * ls)} ${lx_} ${f1(ly_ - 5.5 * ls)} C${f1(lx_ + 1.5 * ls)} ${f1(ly_ - 3 * ls)} ${f1(lx_ + 3 * ls)} ${f1(ly_ + 1 * ls)} ${lx_} ${f1(ly_ + 3 * ls)} Z" fill="#fff0c0"/>`;
    return out + `</g>`;
  }
  // the shadow a figure throws away from a light: from its feet toward (dx, dy) per px of height, soft at the end
  function castShadow(x, foot, h, w, dx, dy, op = 0.6) {
    const ex = x + dx * h, ey = foot + dy * h;
    const q = [[x - w / 2, foot], [x + w / 2, foot], [ex + w * 0.7, ey], [ex - w * 0.7, ey]];
    return `<path d="${P(q)}" fill="${lin(x, foot, ex, ey, [[0, '#050302', op], [1, '#050302', 0]])}" filter="${blur(Math.max(1.5, w * 0.08))}"/>`;
  }

  // any drawing given a rim of light on the side toward (lx, ly), width w px
  function rimmed(svg, o = {}) {
    const g = id('rm'), lx = o.lx ?? -1, ly = o.ly ?? 0, L = Math.hypot(lx, ly) || 1, w = o.w || 2;
    DEFS.push(`<filter id="${g}" x="-10%" y="-10%" width="120%" height="120%"><feOffset in="SourceAlpha" dx="${f1(-lx / L * w)}" dy="${f1(-ly / L * w)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feGaussianBlur in="e" stdDeviation="${o.soft || 0.6}" result="eb"/><feFlood flood-color="${o.col || '#ffd8a0'}" flood-opacity="${o.op ?? 1}"/><feComposite in2="eb" operator="in" result="r"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="r"/></feMerge></filter>`);
    return `<g filter="url(#${g})">${svg}</g>`;
  }
  // a card of the game, face up: a dark frame, a parchment face, the cost in a gem, an art window with an emblem,
  // a title bar; at (x, y) centre, w wide, turned rot degrees; glow: the colour it burns with
  function card(x, y, w, rot, emblem, o = {}) {
    const h = w * 1.42, x0 = -w / 2, y0 = -h / 2, r = w * 0.07, gc = o.glow || '#ffd27a';
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})">`;
    s += `<rect x="${f1(x0 - 10)}" y="${f1(y0 - 10)}" width="${f1(w + 20)}" height="${f1(h + 20)}" rx="${f1(r * 3)}" fill="${gc}" opacity="0.35" filter="${blur(6)}"/>`;
    s += `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="#2a1e14" stroke="${INK}" stroke-width="1.6"/>`;
    s += `<rect x="${f1(x0 + w * 0.06)}" y="${f1(y0 + w * 0.06)}" width="${f1(w * 0.88)}" height="${f1(h - w * 0.12)}" rx="${f1(r * 0.6)}" fill="#e2d2a8" stroke="${INK}" stroke-width="1"/>`;
    s += `<rect x="${f1(x0 + w * 0.06)}" y="${f1(y0 + w * 0.06)}" width="${f1(w * 0.88)}" height="${f1(h - w * 0.12)}" rx="${f1(r * 0.6)}" fill="url(#mottle)" opacity="0.5"/>`;
    // the art window
    const ax = x0 + w * 0.14, ay = y0 + w * 0.26, aw = w * 0.72, ah = h * 0.42;
    s += `<rect x="${f1(ax)}" y="${f1(ay)}" width="${f1(aw)}" height="${f1(ah)}" fill="${o.ground || '#3a3024'}" stroke="${INK}" stroke-width="1.1"/>`;
    s += `<g transform="translate(${f1(ax + aw / 2)} ${f1(ay + ah / 2)}) scale(${f1(aw / 50 * 100) / 100})">${EMBLEM[emblem] || ''}</g>`;
    // title bar and text lines
    s += `<rect x="${f1(x0 + w * 0.12)}" y="${f1(ay + ah + w * 0.06)}" width="${f1(w * 0.76)}" height="${f1(w * 0.12)}" fill="#8a2a1c" stroke="${INK}" stroke-width="0.9"/>`;
    for (let i = 0; i < 3; i++) s += `<path d="M${f1(x0 + w * 0.18)} ${f1(ay + ah + w * 0.28 + i * w * 0.08)} L${f1(x0 + w * (0.82 - (i === 2 ? 0.2 : 0)))} ${f1(ay + ah + w * 0.28 + i * w * 0.08)}" stroke="#5a4a34" stroke-width="${f1(w * 0.02)}" opacity="0.7"/>`;
    // the cost gem
    s += `<circle cx="${f1(x0 + w * 0.14)}" cy="${f1(y0 + w * 0.14)}" r="${f1(w * 0.12)}" fill="${o.gem || '#c84a2a'}" stroke="${INK}" stroke-width="1.2"/><circle cx="${f1(x0 + w * 0.11)}" cy="${f1(y0 + w * 0.11)}" r="${f1(w * 0.035)}" fill="#fff" opacity="0.6"/>`;
    return s + `</g>`;
  }
  // emblems for card art, about 40 units across, centred
  const EMBLEM = {
    shield: `<path d="M-12 -14 L12 -14 L12 0 C12 8 6 13 0 16 C-6 13 -12 8 -12 0 Z" fill="#8a8a8a" stroke="${INK}" stroke-width="1.6"/><path d="M0 -14 L0 16 M-12 -2 L12 -2" stroke="${INK}" stroke-width="1.2"/><path d="M-10 -12 L-2 -12 L-2 -4 L-10 -4 Z" fill="#c84a2a"/>`,
    blade: `<path d="M-14 14 L10 -12 L14 -14 L12 -10 L-12 16 Z" fill="#d8d8d0" stroke="${INK}" stroke-width="1.4"/><path d="M-9 6 L-4 11 M-16 12 L-12 16" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
    flame: `<path d="M0 16 C-12 12 -12 0 -4 -8 C-4 -2 0 0 0 -4 C0 -10 4 -14 4 -18 C10 -10 14 0 10 8 C8 12 4 16 0 16 Z" fill="#f08a30" stroke="${INK}" stroke-width="1.4"/><path d="M0 14 C-5 11 -4 4 0 0 C2 4 5 8 2 12 Z" fill="#ffe08a"/>`,
    eye: `<path d="M-16 0 C-8 -10 8 -10 16 0 C8 10 -8 10 -16 0 Z" fill="#e2d2a8" stroke="${INK}" stroke-width="1.4"/><circle r="5" fill="#6a3aa0" stroke="${INK}" stroke-width="1.2"/><circle r="2" fill="${INK}"/>`,
    needle: `<path d="M-14 14 L12 -14 L13 -13 L-13 15 Z" fill="#c8c8c0" stroke="${INK}" stroke-width="1"/><path d="M10 -10 C2 -16 -8 -8 -4 0 C0 8 12 4 8 -4" stroke="#a82a2a" stroke-width="1.6" fill="none"/>`,
  };

  // a tapered stroke along a Catmull-Rom curve through pts, w0 wide at the start to w1 at the end; returns
  // { d: outline path, pts: the sampled centre line, side(t, k): a point k widths out from the centre at t }
  function taper(pts, w0, w1, steps = 14) {
    const c = [];
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < steps; k++) { const t = k / steps, t2 = t * t, t3 = t2 * t; c.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
    c.push(pts[pts.length - 1]);
    const N = c.length - 1, L = [], Rt = [], nrm = [];
    for (let i = 0; i <= N; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / N) / 2; nrm.push([-dy / l, dx / l]); L.push([c[i][0] - dy / l * w, c[i][1] + dx / l * w]); Rt.push([c[i][0] + dy / l * w, c[i][1] - dx / l * w]); }
    const d = 'M' + L.concat(Rt.reverse()).map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L') + ' Z';
    return { d, pts: c, side: (t, k) => { const i = Math.round(t * N), w = (w0 + (w1 - w0) * t) / 2; return [c[i][0] + nrm[i][0] * w * k, c[i][1] + nrm[i][1] * w * k]; } };
  }

  function write(out) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, S.svgLayer('main'));
  }
  return { S, W, H, R, f1, INK, raw, cel, mix, glow, id, DEFS, smooth, P, fill, ink, line, lin, rad, blur, ashlar, pointed, round, ring, motes, rays, vignette, hero, castShadow, rimmed, card, taper, write };
};
