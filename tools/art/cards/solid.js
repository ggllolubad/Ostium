// Solid props for the card art (Cole, 2026-12-07: "the art is unrefined and not up to the level of detail, quality and
// polish as the rest of the game"). The older card objects are freehand outlines shaded the way a figure's limb is (one
// shifted crescent), covered in a mottle and in dozens of marks drawn at a size the 170 px card cannot show, so on the
// card they read as felt shapes in noise. A solid prop is built the way the abbey's props and the battle rooms are:
//   - constructed: a turned thing is a lathe (true ellipses at every height, bands and staves running round the form,
//     the rim seen with its thickness), a block is an extruded face with its sides; one view, one tilt, no wobbly outline
//   - lit by the one key light (upper left): cel bands laid round the form (lit, mid, shadow, reflected light), the
//     shadow hatched in the scene's hatching, the material deciding the bands (polished metal: a hard highlight and a
//     dark reflection; wax: soft and warm; wood: matte with grain)
//   - inked at the card's own size: contour, inner lines and hatching given in card px and drawn at that weight however
//     the prop is scaled (S.px = object px per card px, set by objcomp before the final build), so on the card they
//     match the weight of the fight figures and rooms on screen
//   - a few details big enough to read (rivets, a keyhole, a seam), not texture noise
'use strict';
const K = require('./card_kit');
const { E, INK } = K;
const { add, sub, mul, lerp, mix } = E;

const S = { px: 1 };                         // object px per card px (objcomp sets it once it knows the scale)
const INKH = 9, INKM = 4.2, INKL = 2.6;       // card px: contour, inner lines, fine lines
const HATCH = 11, HATCH_W = 2.3;              // card px: hatch period and line
const LIGHT = [-0.6, -0.8];                   // toward the key light, screen (as the figures)
const f1 = n => Math.round(n * 10) / 10;
const pd = (pts, close = true) => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L') + (close ? ' Z' : '');
const sm = (pts, close = true) => E.smooth(pts, close, 1);
const w = cardPx => f1(cardPx * S.px);
let NID = 0;
const uid = (f, p) => `sol${p}${f.o.seed}_${(f._nid = (f._nid || 0) + 1)}`;
function note(f, pts) { if (!f.bb) return; const q = E.bbox(pts); f.bb = [Math.min(f.bb[0], q[0]), Math.min(f.bb[1], q[1]), Math.max(f.bb[2], q[2]), Math.max(f.bb[3], q[3])]; if (f.parts) f.parts.push(q); }
function colour(f, c) { if (f.colours && /^#/.test(c)) f.colours.push(c.toLowerCase()); }

// ---- materials: the cel bands across a turned body, from the lit edge (u = -1) to the shadow edge (u = 1)
// each: [u where the band ends, colour]; spec: a hard highlight band [u0, u1, colour]; refl: a dark reflection band
function mat(base, kind = 'matte', o = {}) {
  const lit = o.lit || mix(base, '#fff1d6', kind === 'metal' ? 0.42 : 0.3), mid = base, sh = o.shade || mix(base, '#140c10', kind === 'metal' ? 0.62 : 0.5);
  const refl = mix(sh, base, 0.45), deep = mix(base, '#0a0608', 0.75);
  const m = { kind, base, lit, mid, sh, deep, refl, top: o.top || mix(base, '#fff1d6', kind === 'metal' ? 0.3 : 0.22), hatch: o.hatch ?? (kind === 'metal' ? 0.5 : 0.42), grain: o.grain ?? (kind === 'metal' ? 0.05 : 0.14) };
  m.bands = o.bands || (kind === 'metal' ? [[-0.9, mix(lit, mid, 0.5)], [-0.28, lit], [0.08, mid], [0.5, mix(mid, sh, 0.35)], [0.86, sh], [1, refl]]
    : kind === 'wax' ? [[-0.75, lit], [0.3, mid], [0.82, mix(mid, sh, 0.6)], [1, mix(sh, mid, 0.3)]]
    : [[-0.88, mix(lit, mid, 0.35)], [-0.3, lit], [0.3, mid], [0.86, sh], [1, refl]]);
  m.spec = o.spec !== undefined ? o.spec : kind === 'metal' ? [-0.66, -0.5, mix(lit, '#fffaf0', 0.65)] : kind === 'wax' ? null : null;
  m.dark = o.dark !== undefined ? o.dark : kind === 'metal' ? [-0.12, 0.06, mix(mid, sh, 0.7)] : null;
  m.shadeFrom = kind === 'wax' ? 0.3 : kind === 'metal' ? 0.5 : 0.3;   // where the hatching starts
  return m;
}
const MAT = {
  bronze: () => mat('#8c6a3a', 'metal', { lit: '#e2c28a' }),
  iron: () => mat('#5c5e62', 'metal', { lit: '#b4b6b4' }),
  darkIron: () => mat('#3e3f44', 'metal', { lit: '#8e9090' }),
  pewter: () => mat('#8a8c86', 'metal', { lit: '#d8d8d0' }),
  brass: () => mat('#9a7c3e', 'metal', { lit: '#ecd292' }),
  oak: () => mat('#6e4e30', 'matte', { lit: '#a8845a' }),
  tallow: () => mat('#d6c49a', 'wax', { lit: '#f4e6c2' }),
  blackWax: () => mat('#3a3240', 'wax', { lit: '#6a5e72' }),
};

// ---- the defs every solid prop shares (hatching at the card's weight, a fine grain)
function defs(f) {
  if (f._solDefs) return f._solDefs; const id = uid(f, 'd');
  f.defs.push(`<pattern id="${id}h" patternUnits="userSpaceOnUse" width="${w(HATCH)}" height="${w(HATCH)}" patternTransform="rotate(-38)"><line x1="${w(1)}" y1="0" x2="${w(1)}" y2="${w(HATCH)}" stroke="${INK}" stroke-width="${w(HATCH_W)}"/></pattern>
<pattern id="${id}x" patternUnits="userSpaceOnUse" width="${w(HATCH)}" height="${w(HATCH)}" patternTransform="rotate(42)"><line x1="${w(1)}" y1="0" x2="${w(1)}" y2="${w(HATCH)}" stroke="${INK}" stroke-width="${w(HATCH_W * 0.9)}"/></pattern>
<filter id="${id}gf" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f1(0.09 / S.px * 100) / 100}" numOctaves="2" seed="${f.o.seed + 11}"/><feColorMatrix values="0 0 0 0 0.08  0 0 0 0 0.06  0 0 0 0 0.05  0 0 0 -1.7 1.05"/></filter>`);
  f._solDefs = { hatch: `url(#${id}h)`, xhatch: `url(#${id}x)`, grain: id + 'gf' };
  return f._solDefs;
}
const clipTo = (f, d) => { const id = uid(f, 'c'); f.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); return `clip-path="url(#${id})"`; };
const box = pts => { const b = E.bbox(pts), p = 60 * S.px; return [b[0] - p, b[1] - p, b[2] - b[0] + 2 * p, b[3] - b[1] + 2 * p]; };
function grainOver(f, d, pts, op) { if (!op) return ''; const D = defs(f), b = box(pts); return `<rect x="${f1(b[0])}" y="${f1(b[1])}" width="${f1(b[2])}" height="${f1(b[3])}" filter="url(#${D.grain})" opacity="${op}" ${clipTo(f, d)}/>`; }

// ---- a turned body. prof: [[r, y], ...] top to bottom in the object's own frame (y down); t: how round the sections
// look (+ seen from above: the top face shows; - from below: the mouth shows). F maps local points to figure px.
// o: mat, top ('open' | 'flat' | null), lip (rim thickness, local px), inside (colour in an open mouth), fill (contents
// at depth fill.y with colour fill.col), mouth ('open' when seen from below), noInk
function lathe(f, F, prof, o = {}) {
  const m = o.mat || MAT.iron(), t = o.t ?? 0.22, at = Math.abs(t), n = prof.length, D = defs(f);
  const sx = mirrored(F) ? -1 : 1;   // a mirrored frame: the light stays on the screen's left
  const sec = (r, y, th) => [r * Math.cos(th), y + r * t * Math.sin(th)];   // th = PI/2: the front point
  const front = (u, r, y) => [sx * u * r, y + t * r * Math.sqrt(Math.max(0, 1 - u * u))];
  const [r0, y0] = prof[0], [rb, yb] = prof[n - 1];
  const arcUp = (r, y, a, b, k = 20) => Array.from({ length: k + 1 }, (_, i) => { const th = a + (b - a) * i / k; return [r * Math.cos(th), y - r * at * Math.sin(th)]; });   // upper half (sin > 0 lifts)
  const arcDn = (r, y, a, b, k = 20) => Array.from({ length: k + 1 }, (_, i) => { const th = a + (b - a) * i / k; return [r * Math.cos(th), y + r * at * Math.sin(th)]; });
  const outline = [...prof.map(([r, y]) => [r, y]), ...arcDn(rb, yb, 0, Math.PI).slice(1, -1), ...prof.slice().reverse().map(([r, y]) => [-r, y]), ...arcUp(r0, y0, Math.PI, 0).slice(1, -1).reverse().reverse()];
  // arcUp from PI to 0 runs left to right over the top
  // a band wrapped on a body (o.frontOnly): only its front shows, between the front curves at its top and bottom;
  // its back half is behind the body it wraps (the earlier full silhouette showed through: Cole, 2026-12-07)
  const FU = Array.from({ length: 21 }, (_, i) => -1 + 2 * i / 20);
  const outline2 = o.frontOnly ? [...prof.map(([r, y]) => [sx * r, y]), ...FU.slice().reverse().map(u => front(u, rb, yb)).slice(1, -1), ...prof.slice().reverse().map(([r, y]) => [-sx * r, y]), ...FU.map(u => front(u, r0, y0)).slice(1, -1)] : outline;
  const out = F(outline2), dOut = pd(out);
  note(f, out); colour(f, m.base);
  let g = `<path d="${dOut}" fill="${m.bands[0][1]}"/>`;
  // the cel bands, each a strip between two of the front curves, following the profile
  const strip = (u0, u1) => { const a = prof.map(([r, y]) => front(u0, r, y)), b = prof.map(([r, y]) => front(u1, r, y)).reverse(); return pd(F([...a, ...b])); };
  let u = -1; for (const [u1, col] of m.bands) { if (u1 > u) g += `<path d="${strip(u, u1)}" fill="${col}"/>`; u = u1; }
  if (m.dark) g += `<path d="${strip(m.dark[0], m.dark[1])}" fill="${m.dark[2]}" opacity="0.85"/>`;
  if (m.spec) g += `<path d="${strip(m.spec[0], m.spec[1])}" fill="${m.spec[2]}"/>`;
  // where the profile turns down (a flare) or up (a shoulder) the band darkens or lightens: the section's normal tilts
  for (let i = 0; i < n - 1; i++) { const [ra, ya] = prof[i], [rc, yc] = prof[i + 1], slope = (rc - ra) / Math.max(1, Math.abs(yc - ya));
    if (Math.abs(slope) < 0.35) continue; const pts = [...[-1, -0.5, 0, 0.5, 1].map(uu => front(uu, ra, ya)), ...[1, 0.5, 0, -0.5, -1].map(uu => front(uu, rc, yc))];
    g += `<path d="${pd(F(pts))}" fill="${slope > 0 ? '#0a0608' : '#fff1d6'}" opacity="${f1(Math.min(0.32, (Math.abs(slope) - 0.3) * 0.25) * 100) / 100}"/>`; }
  // hatching over the shadow side, crossed in the core
  g += `<path d="${strip(m.shadeFrom, 1)}" fill="${D.hatch}" opacity="${m.hatch}"/>`;
  g += `<path d="${strip(Math.min(0.92, m.shadeFrom + 0.32), 0.95)}" fill="${D.xhatch}" opacity="${f1(m.hatch * 0.7 * 100) / 100}"/>`;
  g += grainOver(f, dOut, out, m.grain);
  if (o.over) g += o.over({ front, strip, F, prof, sec });
  f.raw(`<g ${clipTo(f, dOut)}>${g}</g>`);
  // the end that shows: the top from above, the mouth from below
  if (t > 0 && o.top) endFace(f, F, r0, y0, at, m, o, 'top', sx);
  if (t < 0 && o.mouth) endFace(f, F, rb, yb, at, m, o, 'mouth', sx);
  if (!o.noInk) {
    f.raw(`<path d="${dOut}" fill="none" stroke="${INK}" stroke-width="${w(INKH)}" stroke-linejoin="round"/>`);
    // the shadow side's contour a little heavier
    const right = F(prof.map(([r, y]) => [sx * r, y])); f.raw(`<path d="${pd(right, false)}" fill="none" stroke="${INK}" stroke-width="${w(INKH * 1.35)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  return { out, front, strip, sec, F, prof, t, mat: m };
}
function endFace(f, F, r, y, at, m, o, which, sx = 1) {
  const E2 = (rr, yy, k = 40) => Array.from({ length: k }, (_, i) => { const th = 2 * Math.PI * i / k; return [rr * Math.cos(th), yy + rr * at * Math.sin(th)]; });
  const rim = F(E2(r, y)), D = defs(f);
  if (which === 'top' && o.top === 'flat') {
    f.raw(`<path d="${pd(rim)}" fill="${m.top}" stroke="${INK}" stroke-width="${w(INKM)}"/>`);
    const back = F(E2(r * 0.92, y).slice(20)); f.raw(`<path d="${pd(back, false)}" fill="none" stroke="${mix(m.top, '#fffaf0', 0.5)}" stroke-width="${w(3)}" opacity="0.8"/>`);
    return;
  }
  // an opening: the rim with its thickness, the inside wall (dark at the near side, the far wall lit where it faces the light)
  const lip = o.lip || r * 0.07, inner = F(E2(r - lip, y)), dIn = pd(inner);
  f.raw(`<path d="${pd(rim)}" fill="${which === 'top' ? m.top : m.sh}" stroke="${INK}" stroke-width="${w(INKM)}"/>`);
  const ins = o.inside || mix(m.base, '#0a0608', 0.7);
  let g = `<path d="${dIn}" fill="${ins}"/>`;
  // the far inside wall catches the light on the right (it faces left, toward the key)
  const farR = F([...Array.from({ length: 13 }, (_, i) => { const th = Math.PI + Math.PI * i / 12; return [-sx * (r - lip) * Math.cos(th), y + (r - lip) * at * Math.sin(th)]; }), [sx * r * 0.2, y + r * at * 0.4]]);
  if (which === 'top') g += `<path d="${sm(farR)}" fill="${mix(ins, m.lit, 0.35)}" opacity="0.8"/>`;
  g += `<path d="${dIn}" fill="${D.hatch}" opacity="0.35"/>`;
  if (o.fill) { const fy = y + (o.fill.d || 0), fr = (r - lip) * (o.fill.k || 0.96), surf = F(E2(fr, fy)); g += `<path d="${pd(surf)}" fill="${o.fill.col}"/>`; colour(f, o.fill.col);
    g += `<path d="${sm(F(Array.from({ length: 9 }, (_, i) => { const th = Math.PI * 1.15 + Math.PI * 0.5 * i / 8; return [sx * fr * 0.75 * Math.cos(th), fy + fr * at * 0.75 * Math.sin(th)]; })), false)}" fill="none" stroke="${o.fill.hi || mix(o.fill.col, '#fffaf0', 0.55)}" stroke-width="${w(4)}" stroke-linecap="round"/>`; }
  f.raw(`<g ${clipTo(f, dIn)}>${g}</g><path d="${dIn}" fill="none" stroke="${INK}" stroke-width="${w(INKM)}"/>`);
  // the lit front edge of the rim
  const fr = F(Array.from({ length: 13 }, (_, i) => { const th = Math.PI * 0.55 + Math.PI * 0.4 * i / 12; return [sx * (r - lip * 0.5) * Math.cos(th), y + (r - lip * 0.5) * at * Math.sin(th)]; }));
  f.raw(`<path d="${pd(fr, false)}" fill="none" stroke="${mix(m.lit, '#fffaf0', 0.4)}" stroke-width="${w(3.2)}" stroke-linecap="round"/>`);
}
// a raised band round a turned body between heights ya and yb (local), proud by dr; drawn as its own little lathe
function band(f, F, prof, ya, yb, o = {}) {
  const rAt = y => { for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; if (y >= y0 && y <= y1) return r0 + (r1 - r0) * (y - y0) / Math.max(1e-6, y1 - y0); } return y < prof[0][1] ? prof[0][0] : prof[prof.length - 1][0]; };
  const k = 4, pr = []; for (let i = 0; i <= k; i++) { const y = ya + (yb - ya) * i / k; pr.push([rAt(y) + (o.dr || 6), y]); }
  return lathe(f, F, pr, Object.assign({ top: null, frontOnly: true }, o, { mat: o.mat }));
}
// a tube along a path (handle, shackle, wire, bail): ink, shadow colour, the base set toward the light, a lit line and
// a highlight, all clipped to the tube
function tube(f, F, pts, wd, m, o = {}) {
  const q = F(pts), d = o.straight ? pd(q, false) : sm(q, false), id = uid(f, 'm');
  note(f, q.map((p, i) => p).concat([add(q[0], [wd / 2, wd / 2]), sub(q[q.length - 1], [wd / 2, wd / 2])])); colour(f, m.base);
  const off = k => `transform="translate(${f1(LIGHT[0] * wd * k)},${f1(LIGHT[1] * wd * k)})"`;
  f.defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><path d="${d}" fill="none" stroke="#fff" stroke-width="${f1(wd)}" stroke-linecap="${o.cap || 'round'}" stroke-linejoin="round"/></mask>`);
  const D = defs(f);
  f.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f1(wd + 2 * w(INKM) * 1.1)}" stroke-linecap="${o.cap || 'round'}" stroke-linejoin="round"/>`);
  f.raw(`<g mask="url(#${id})"><path d="${d}" fill="none" stroke="${m.sh}" stroke-width="${f1(wd)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${D.hatch}" stroke-width="${f1(wd)}" opacity="${m.hatch * 0.8}"/>`
    + `<path d="${d}" ${off(0.16)} fill="none" stroke="${m.mid}" stroke-width="${f1(wd * 0.72)}" stroke-linecap="round"/>`
    + `<path d="${d}" ${off(0.26)} fill="none" stroke="${m.lit}" stroke-width="${f1(wd * 0.36)}" stroke-linecap="round"/>`
    + (m.spec ? `<path d="${d}" ${off(0.3)} fill="none" stroke="${m.spec[2]}" stroke-width="${f1(wd * 0.12)}" stroke-linecap="round"/>` : '') + `</g>`);
  return q;
}
// a flat face (a plate, a block's front): filled, its edges toward the light lit, the far edges inked heavy, a soft
// graded shadow toward the lower right, hatched where it falls in shade (o.lum: 0 shade .. 1 lit, from its normal)
function face(f, pts, m, o = {}) {
  const d = o.smooth ? sm(pts) : pd(pts), lum = o.lum ?? 0.7, D = defs(f); note(f, pts); colour(f, m.base);
  const col = lum > 0.75 ? mix(m.mid, m.lit, (lum - 0.75) * 3) : lum > 0.4 ? mix(m.sh, m.mid, (lum - 0.4) / 0.35) : mix(m.deep, m.sh, lum / 0.4);
  const gid = uid(f, 'g'), b = E.bbox(pts);
  f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="${mix(col, m.lit, 0.25)}"/><stop offset="0.55" stop-color="${col}"/><stop offset="0.56" stop-color="${mix(col, m.sh, 0.3)}"/><stop offset="1" stop-color="${mix(col, m.sh, 0.55)}"/></linearGradient>`);
  let g = `<path d="${d}" fill="url(#${gid})"/>`;
  if (lum < 0.55) g += `<path d="${d}" fill="${D.hatch}" opacity="${f1((0.6 - lum) * m.hatch * 1.6 * 100) / 100}"/>`;
  g += grainOver(f, d, pts, m.grain);
  if (o.over) g += o.over();
  f.raw(`<g ${clipTo(f, d)}>${g}</g>`);
  if (!o.noInk) f.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w(o.ink || INKM)}" stroke-linejoin="round"/>`);
  return d;
}
// an extruded block: the front face pts (screen, figure px) pushed back by depth vector dv (screen); the side faces that
// show are drawn first, each lit by how its normal meets the light, then the front
function slab(f, pts, dv, m, o = {}) {
  const n = pts.length, back = pts.map(p => add(p, dv)); note(f, back);
  let ar = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; } const sg = ar > 0 ? -1 : 1;   // outward normals whichever way the face winds
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], e = sub(b, a), nn = [sg * e[1], -sg * e[0]], l = Math.hypot(...nn) || 1;
    if ((nn[0] * dv[0] + nn[1] * dv[1]) <= 0) continue;   // a side face that turns away from us
    const lum = Math.max(0, Math.min(1, 0.5 + 0.55 * ((nn[0] / l) * LIGHT[0] + (nn[1] / l) * LIGHT[1])));
    face(f, [a, b, back[(i + 1) % n], back[i]], m, { lum: o.sideLum ? o.sideLum(nn[0] / l, nn[1] / l) : lum, ink: INKM }); }
  const d = face(f, pts, m, Object.assign({ lum: o.frontLum ?? 0.72, ink: INKH, smooth: o.smooth }, o.frontO || {}));
  return d;
}
const rivet = (f, p, r, m) => { r = Math.max(r, 4.5 * S.px); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r + w(INKL))}" fill="${INK}"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="${m.sh}"/><circle cx="${f1(p[0] + LIGHT[0] * r * 0.25)}" cy="${f1(p[1] + LIGHT[1] * r * 0.25)}" r="${f1(r * 0.62)}" fill="${m.mid}"/><circle cx="${f1(p[0] + LIGHT[0] * r * 0.4)}" cy="${f1(p[1] + LIGHT[1] * r * 0.4)}" r="${f1(r * 0.28)}" fill="${m.spec ? m.spec[2] : m.lit}"/>`); };
const line = (f, pts, cardW, col = INK, o = {}) => f.raw(`<path d="${o.straight ? pd(pts, false) : sm(pts, false)}" fill="none" stroke="${col}" stroke-width="${w(cardW)}" stroke-linecap="round" stroke-linejoin="round"${o.op ? ` opacity="${o.op}"` : ''}/>`);
const blot = (f, pts, col, o = {}) => f.raw(`<path d="${sm(pts)}" fill="${col}"${o.op ? ` opacity="${o.op}"` : ''}${o.ink ? ` stroke="${INK}" stroke-width="${w(o.ink)}"` : ''}/>`);

// does the frame mirror? (objcomp mirrors a solid prop by drawing it mirrored, so its light does not flip with it)
function mirrored(F) { const [a, b, c] = F([[0, 0], [1, 0], [0, 1]]); return ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 0; }
// the object's frame: turned by ang, mirrored after the turn when o.mirror (the card's flip, L12)
function frameOf(o, ang) { const F0 = E.frame([0, 0], ang, 1); return o.mirror ? pts => F0(pts).map(p => [-p[0], p[1]].concat(p.length > 2 ? [p[2]] : [])) : F0; }
module.exports = { mirrored, frameOf, S, MAT, mat, lathe, band, endFace, tube, face, slab, rivet, line, blot, defs, w, INKH, INKM, INKL, LIGHT, note, colour, clipTo, pd, sm };
