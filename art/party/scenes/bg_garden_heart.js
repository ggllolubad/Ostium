// World XIV, the Blighted Garden: THE ROOT CELLAR (battle room `garden_heart`, round 2, Living Ink).
// Under the garden: the old house's stone cellar, broken open from below by the roots of the garden's heart. Its far end
// is still a barrel-vaulted stone tunnel; the near end has fallen into a cave of loam and roots, roots hanging in
// curtains from the earth overhead and running across the floor. At the tunnel mouth the roots knot into the heart's
// root-mass, a mouth of thorn teeth in it, eyes in its bark, and pale foxfire caps on it: the only light. Encounter: The
// Root Cellar (the roots have mouths). The boss (the Antlered Mother) has her own room (`garden_boss`).
// Kind of space: underground and tight, low earth overhead. Light: darkness with a cold lilac-white foxfire on the knot
// (stepped halo, never a neon glow). Shapes: tangled curving roots, hanging root curtains, the broken barrel vault.
// Usage: node scenes/bg_garden_heart.js [outDir]
'use strict';
const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', 'out', 'scenes', 'battle', 'XIV');
const { S, B, G } = require('./battle_kit_g5').make(14401, '#0c0a0c', '#1a1420', '#1c1820');
const { P, K, p2, pp, f1, INK, raw, layer, cel, chip, hatch3, mix, R, smooth, inkW } = S;
const PB = require('./polish_b')(S);   // the B pass: ground structure and light
const { line, pline, fillP, fillS, inkP, inkS, blob, jag, box, mould, bracket, caps, pustules, tornVoid, eye, quiet } = B;
const { W, H, air, rose, foliage, bigCap, shaft } = G;
const MV = require('./materials_v2')(S);
const PINK = '#d4a0b2', LILAC = '#b4a0cc', YEL = '#ded68e', LOAM = '#1e1812', ROOT = '#2a2224', FOX = '#e6e0f2', MOULD = '#8a8098', BONE = '#d4ccb8', MURK = B.MURK;
const KN = [0.4, 0, 17];                  // the heart's knot (world)
const knS = P(KN[0], 1.4, KN[2]);
const near = (x, y, r = 420) => Math.max(0, 1 - Math.hypot(x - knS[0], (y - knS[1]) * 1.4) / r);

// a root: a tapering, kinked polyline (screen pts), bark lines, a cold rim of foxfire on the side toward the knot
function root(pts, w0, w1, o = {}) {
  // a smooth tapering body: outline offset either side of the path, filled, inked; bark lines along it; a thin cold rim
  // of foxfire on the side toward the knot
  const col = o.col || ROOT, n = pts.length, Lp = [], Rp = [], rim = [];
  for (let j = 0; j < n; j++) { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, ww = (w0 + (w1 - w0) * j / (n - 1)) / 2 * (1 + 0.15 * Math.sin(j * 2.1));
    Lp.push([pts[j][0] + nx * ww, pts[j][1] + ny * ww]); Rp.push([pts[j][0] - nx * ww, pts[j][1] - ny * ww]);
    const tx = knS[0] - pts[j][0], ty = knS[1] - pts[j][1], side = tx * nx + ty * ny > 0 ? 1 : -1; rim.push([pts[j][0] + side * nx * ww * 0.7, pts[j][1] + side * ny * ww * 0.7, near(pts[j][0], pts[j][1])]); }
  // (after review: the strand drew only a pale outline here, so roots read as wire) a filled tube on a smooth path through
  // the points, dark underside, bark streaks; the foxfire rim is added below
  const cp = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < 6; j++) { const t = j / 6, p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2_ = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)]; cp.push([0, 1].map(d => 0.5 * (2 * p1[d] + (-p0[d] + p2_[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2_[d] - p3[d]) * t * t + (-p0[d] + 3 * p1[d] - 3 * p2_[d] + p3[d]) * t * t * t))); } cp.push(pts[n - 1]);
  const [td, TL, TR] = G.tube(cp, w0, w1);
  let s = `<path d="${td}" fill="${INK}" stroke="${INK}" stroke-width="${f1(Math.max(1, w0 * 0.06))}"/><path d="${td}" fill="${col}"/><path d="${td}" fill="url(#mottle)" opacity="0.4"/>`;
  if (w0 > 6) for (let q = 0; q < 2; q++) { const f = 0.3 + q * 0.35, seg = cp.map((p, i) => [TL[i][0] + (TR[i][0] - TL[i][0]) * f, TL[i][1] + (TR[i][1] - TL[i][1]) * f]).filter((_, i) => i % 2 === 0); s += `<path d="${smooth(seg, false, 0.5)}" stroke="${mix(col, INK, 0.6)}" stroke-width="${f1(Math.max(0.6, w0 * 0.04))}" fill="none" opacity="0.6"/>`; }
  const lm = Math.max(...rim.map(r => r[2])); if (lm > 0.08 && w0 > 3) s += `<path d="${smooth(rim.map(r => [r[0], r[1]]), false, 0.5)}" stroke="${FOX}" stroke-width="${f1(Math.max(0.6, w0 * 0.08))}" fill="none" opacity="${f1(Math.min(0.55, lm * 0.8))}" stroke-linecap="round"/>`;
  return s;
}
// a wandering root path from a to b with n kinks
const wander = (a, b, n = 5, amp = 0.06) => { const o = [a], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let i = 1; i < n; i++) { const t = i / n; o.push([a[0] + (b[0] - a[0]) * t + (R() - 0.5) * L * amp, a[1] + (b[1] - a[1]) * t + (R() - 0.5) * L * amp * 0.6]); } o.push(b); return o; };
// a mouth in a root mass: a ring of thorn teeth round a black throat
function mouth(x, y, r, Z) {
  let s = fillS(blob(x, y, r * 1.25, r * 0.95, 14, 0.15), mix(ROOT, '#4a3a40', 0.3)) + fillS(blob(x, y, r, r * 0.72, 14, 0.12), '#050305');
  for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, p = [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.72], q = [x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.4]; s += fillP([[p[0] - Math.sin(a) * r * 0.1, p[1] + Math.cos(a) * r * 0.07], q, [p[0] + Math.sin(a) * r * 0.1, p[1] - Math.cos(a) * r * 0.07]], BONE) + inkP([[p[0] - Math.sin(a) * r * 0.1, p[1] + Math.cos(a) * r * 0.07], q, [p[0] + Math.sin(a) * r * 0.1, p[1] - Math.cos(a) * r * 0.07]], 0.5); }
  return s + inkS(blob(x, y, r * 1.25, r * 0.95, 14, 0.15), 1.2, 0.4);
}

// ======================================================================== FAR
layer('far');
raw(`<rect width="${W}" height="${H}" fill="${MURK}"/>`);
// ---- distance: the cellar's barrel-vaulted stone tunnel running on into the dark beyond the knot, roots through its crown
{
  const XW = 2.8, SP = 1.7, z0 = 15.5, z1 = 34;
  raw(fillP([P(-XW, 0, z1), P(XW, 0, z1), P(XW, SP, z1), P(0, SP + XW, z1), P(-XW, SP, z1)], '#050405'));
  for (const sx of [-1, 1]) { const at = (s, t) => [sx * XW, t, z0 + s]; raw(S.ashlar(at, z1 - z0, SP, '#3a3436', { vary: 0.2, chip: 0.5, mortar: 0.6, rough: true, roughP: 0.4, scale: 0.6 }) + hatch3(at, 0, z1 - z0, 0, SP, 0.8, { op: 0.5 })); }
  // vault courses: arcs across the tunnel at each course, lit faintly near the mouth
  for (let z = z0; z < z1; z += 0.45 + R() * 0.15) { const arc = []; for (let k = 0; k <= 12; k++) { const a = Math.PI - k / 12 * Math.PI; arc.push(P(Math.cos(a) * XW, SP + Math.sin(a) * XW, z)); } raw(line(arc, Math.max(0.6, K(z) * 0.02), mix('#4a4448', MURK, Math.min(0.9, (z - z0) / 14)), 0.9)); }
  for (let z = z0; z < z1; z += 1.6) { const a = P(-XW, SP, z), b = P(XW, SP, z); raw(pline([a, b], 0.5, INK, 0.0)); }
  // roots breaking through the vault's crown and hanging into the tunnel
  for (let k = 0; k < 7; k++) { const z = z0 + 1 + R() * 12, x = (R() - 0.5) * 3, a = P(x, SP + XW * 0.9, z), b = P(x + (R() - 0.5), 0.4 + R() * 1.2, z); raw(root(wander(a, b, 5), K(z) * 0.1, K(z) * 0.02, { col: '#1e181a' })); }
}
// ---- the cave: loam walls, stones and old foundation courses showing in them; the earth overhead
{
  // back loam wall round the tunnel mouth (a ragged arch of earth)
  const back = [[-10, 0], [W + 10, 0], [W + 10, 380], [P(5, 0, 15.5)[0] + 60, 330], P(2.8, 1.7, 15.5), P(2.0, 3.6, 15.5), P(0, 4.5, 15.5), P(-2.0, 3.6, 15.5), P(-2.8, 1.7, 15.5), [P(-5, 0, 15.5)[0] - 60, 330], [-10, 380]];
  raw(fillP(back, '#241e1c') + `<path d="${p2(back)}" fill="url(#mottle)" opacity="0.5"/>` + `<path d="${p2(back)}" fill="${S.hatchA(14)}" opacity="0.45"/>`);
  // stones of the old foundation in the loam, round the mouth
  for (let k = 0; k < 26; k++) { const a = Math.PI * (0.05 + R() * 0.9), r = 3.4 + R() * 2.5, X = Math.cos(a) * r * 1.3, Y = Math.sin(a) * r * 0.8 + 0.5, c = P(X, Y, 15.6); if (c[1] < -10) continue; const w = 6 + R() * 10, h = 4 + R() * 6, bp = S.blobST(c[0], c[1], w, h, 9, 0.3); raw(`<path d="${smooth(bp, true, 0.4)}" fill="${mix('#2a2422', '#6a6480', near(c[0], c[1]) * 0.35)}" stroke="#141010" stroke-width="0.8"/>` + `<path d="${smooth(bp.slice(1, 5), false, 0.4)}" stroke="#0e0a0a" stroke-width="${f1(Math.max(1, h * 0.25))}" fill="none" opacity="0.6"/>` + `<path d="${smooth(bp.slice(6, 9), false, 0.4)}" stroke="#8a84a0" stroke-width="0.8" fill="none" opacity="${f1(0.2 + near(c[0], c[1]) * 0.4)}"/>`); }   // set in the loam: shadowed under, lit on top, low contrast (they floated)
  // roots crossing the loam wall, arcing down into the floor
  for (let k = 0; k < 11; k++) { const x0 = R() * W, a = [x0, -10], b = [x0 + (R() - 0.5) * 300, 260 + R() * 80]; raw(root(wander(a, b, 5, 0.08), 10 + R() * 12, 4 + R() * 4, { col: '#1a1416' })); }
}
// ---- the floor: loam with roots running across it toward us (converging into the knot), puddles holding the foxfire
{
  raw(fillP([[-10, 300], [W + 10, 300], [W + 10, H + 5], [-10, H + 5]], '#1e1814') + `<path d="M-10 300 H${W + 10} V${H + 5} H-10 Z" fill="url(#mottle)" opacity="0.5"/>`);
  for (let k = 0; k < 14; k++) { const X = (R() - 0.5) * 18, a = P(KN[0] + (R() - 0.5) * 2, 0.1, KN[2] - 0.5), b = P(X, 0.1, 4.5 + R() * 3); raw(root(wander(a, b, 7, 0.08), Math.max(2, K(KN[2]) * 0.18), K(5) * (0.15 + R() * 0.15))); }
  for (const [X, Z, w] of [[-3.4, 11, 1.6], [3.6, 9.5, 2.0]]) { const c = P(X, 0, Z); raw(fillS(blob(c[0], c[1], K(Z) * w, K(Z) * w * 0.07, 14, 0.3), '#3a3448', 0.9) + line([[c[0] - K(Z) * w * 0.5, c[1]], [c[0] + K(Z) * w * 0.3, c[1] - 1]], 1, FOX, 0.6)); }
  // what the roots crushed: a cask burst into its staves and hoops, a fallen shelf of jars
  { const Z = 12.5, c = P(-5.4, 0, Z), k = K(Z); for (let i = 0; i < 7; i++) { const a = -0.3 + i * 0.12, p = [c[0] + i * k * 0.13, c[1]], q = [p[0] + Math.cos(-1.2 - a) * k * 0.6, p[1] + Math.sin(-1.2 - a) * k * 0.6]; raw(line([p, q], k * 0.07 + 1.5, INK) + line([p, q], k * 0.07, '#4a3a2a')); } raw(`<ellipse cx="${f1(c[0] + k * 0.4)}" cy="${f1(c[1] - k * 0.05)}" rx="${f1(k * 0.6)}" ry="${f1(k * 0.12)}" fill="none" stroke="${INK}" stroke-width="2.4"/>`); }
  { const Z = 13.5, a = P(5.0, 1.4, Z), b = P(7.4, 0.2, Z), k = K(Z); raw(line([a, b], k * 0.08 + 2, INK) + line([a, b], k * 0.08, '#4a3a2a')); for (let i = 0; i < 4; i++) { const u = 0.15 + i * 0.22, c = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - k * 0.12]; raw(cel([[c[0] - k * 0.08, c[1] + k * 0.1], [c[0] + k * 0.08, c[1] + k * 0.1], [c[0] + k * 0.07, c[1] - k * 0.1], [c[0] - k * 0.07, c[1] - k * 0.1]], { Z, fill: i % 2 ? '#5a6a5a' : '#6a5a4a', band: 1 })); } }
}
// ---- THE HEART'S KNOT at the tunnel mouth: roots twisting down into a mass that sinks into the floor, a mouth of
// thorn teeth in it, eyes in its bark, pale foxfire caps on it (the only light)
{
  const k = K(KN[2]), c = P(KN[0], 1.2, KN[2]);
  // the stepped halo of the foxfire (cold lilac-white; a soft light, not a neon glow)
  raw(S.glow(c[0], c[1] - k * 0.8, 520, 300, '#cfc4e6', 0.55) + S.glow(c[0], c[1] - k * 1.1, 200, 130, '#f2eefa', 0.6));   // soft (the stepped rings read as drawn circles)
  // the roots twisting down into the knot from the vault and the earth
  for (let i = 0; i < 12; i++) { const a = [c[0] + (R() - 0.5) * k * 8, -10], b = [c[0] + (R() - 0.5) * k * 1.6, c[1] + k * 0.6]; raw(root(wander(a, [c[0] + (b[0] - c[0]) * 0.5 + (R() - 0.5) * k, c[1] - k * 1.2], 4, 0.06).concat([b]), k * (0.45 + R() * 0.3), k * 0.35, { col: '#241c1e' })); }
  // the mass (after review: one faceted polygon, a geometric rock): swollen lobes of root grown together, smooth and
  // bulging, each lit on its crown by the caps and dark beneath, fissured where they meet, sunk into heaped loam
  { const g = S.id('kg'); S.DEFS.push(`<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4e5c"/><stop offset="0.45" stop-color="#2e2628"/><stop offset="1" stop-color="#141012"/></linearGradient>`);
    const lobes = [[-0.55, -0.15, 1.2, 1.25], [0.5, -0.25, 1.15, 1.2], [0.05, 0.25, 1.6, 0.95], [-0.95, 0.35, 0.8, 0.7], [1.0, 0.35, 0.8, 0.65], [0.1, -0.55, 0.9, 0.7]];
    raw(`<path d="${smooth(S.blobST(c[0], c[1] + k * 0.95, k * 4.4, k * 0.6, 12, 0.3), true, 0.5)}" fill="#1a1416"/>`);
    for (const [dx, dy, w, h] of lobes) { const pts = S.blobST(c[0] + dx * k * 1.25, c[1] + dy * k * 1.1, k * w * 1.6, k * h * 1.5, 12, 0.18), d = smooth(pts, true, 0.55); raw(`<path d="${d}" fill="url(#${g})" stroke="${INK}" stroke-width="${f1(Math.max(1, k * 0.04))}"/><path d="${d}" fill="url(#mottle)" opacity="0.4"/>` + `<path d="${smooth(pts.slice(8, 12).concat([pts[0]]), false, 0.5)}" stroke="#cfc4e6" stroke-width="${f1(Math.max(1, k * 0.035))}" fill="none" opacity="0.5"/>`); }
    raw(`<path d="${smooth(S.blobST(c[0], c[1] + k * 1.0, k * 3.8, k * 0.4, 11, 0.4), true, 0.5)}" fill="#241c1e"/>`); }
  for (let i = 0; i < 9; i++) { const a = [c[0] - k * 1.4 + R() * k * 2.8, c[1] - k * 1], b = [a[0] + (R() - 0.5) * k, c[1] + k * 0.9]; raw(line(wander(a, b, 4, 0.15), Math.max(1, k * 0.06), '#141012', 0.8)); }
  raw(mouth(c[0] + k * 0.25, c[1] + k * 0.1, k * 0.55, KN[2]));
  for (const [dx, dy, r] of [[-1.0, -0.5, 0.16], [1.1, -0.7, 0.12], [-0.6, 0.6, 0.1]]) raw(eye(c[0] + dx * k, c[1] + dy * k, k * r, { white: '#d8d0c4', iris: '#7a6a8a', open: 0.4 }));
  for (const [dx, dy, h] of [[-1.2, -1.0, 0.9], [0.7, -1.2, 0.75], [1.6, -0.4, 0.55], [-1.8, 0.1, 0.5], [0.1, -1.35, 0.6]]) raw(caps(c[0] + dx * k, c[1] + dy * k, k * h, KN[2], { col: '#fbf9ff', stem: '#e8e4f2', n: 5, spots: '#ffffff' }));
  for (let i = 0; i < 10; i++) R(); R(); R();   // (after review: the small caps hung in the air on nothing; removed, the stream kept)
  raw(pustules(c[0] - k * 0.3, c[1] - k * 0.5, k * 0.4, 7, PINK, KN[2]));
}
// ---- the earth overhead: a low ragged ceiling of loam and rootlets across the top
{ const e = []; for (let k = 0; k <= 40; k++) e.push([k * W / 40, 40 + Math.sin(k * 0.7) * 12 + R() * 10 + Math.abs(k - 20) * 1.2]); raw(fillP([[-10, -10], [W + 10, -10], ...e.slice().reverse()], '#16120e') + hatch3((s, t) => [s, t, 6], -10, 10, 3, 6, 0.8, { op: 0.4 }));
  for (let k = 0; k < 120; k++) { const p = e[Math.floor(R() * e.length)], l = 10 + R() * 60, pts = [[p[0] + (R() - 0.5) * 20, p[1] - 2], [p[0] + (R() - 0.5) * 12, p[1] + l * 0.5], [p[0] + (R() - 0.5) * 16, p[1] + l]]; raw(line(pts, 1 + R() * 1.5, R() < 0.2 ? '#4a3c3a' : '#0a0808', 0.85)); } }
raw(`<ellipse cx="${f1(knS[0])}" cy="${f1(knS[1] - 40)}" rx="1100" ry="520" fill="${G.radGrad('#030203', 1, [[0, 0], [0.4, 0], [0.75, 0.55], [1, 0.85]])}"/>`);
raw(quiet([[236, 0.12], [270, 0.12], [306, 0.12], [350, 0.12]], { hop: 0.16 }));
// the floor in the fighters' band: wet loam with root ridges in perspective, puddles catching the foxfire, scattered stones
for (let k = 0; k < 18; k++) { const Z = 5 + R() * 8, X = (R() - 0.5) * Z * 2, c = P(X, 0, Z), r = K(Z) * (0.05 + R() * 0.08); raw(cel(chip(blob(c[0], c[1] - r * 0.3, r, r * 0.5, 7, 0.3), 0.4), { Z, fill: mix('#3a3230', '#8a84a0', near(c[0], c[1]) * 0.4), band: 1 })); }
for (const [X, Z, w] of [[-6.5, 7.5, 1.2], [5.5, 6.8, 1.6], [-1, 12.5, 0.9]]) { const c = P(X, 0, Z); raw(fillS(blob(c[0], c[1], K(Z) * w, K(Z) * w * 0.06, 14, 0.3), '#4a4460', 0.9) + line([[c[0] - K(Z) * w * 0.5, c[1]], [c[0] + K(Z) * w * 0.3, c[1] - 1]], 1, FOX, 0.7)); }
{ let m = ''; for (let k = 0; k < 80; k++) m += `<circle cx="${f1(knS[0] + (R() - 0.5) * 600)}" cy="${f1(knS[1] - R() * 260)}" r="${f1(0.5 + R())}" fill="${FOX}" opacity="${f1(0.3 + R() * 0.5)}"/>`; raw(m); }

// ======================================================================== MID
// the B pass: the heart's glow lying on the root-floor of the hollow below it, violet and pink, the roots catching it
raw(PB.pool(-4, 12, 7, 3, '#d8a8d0', 0.3) + PB.pool(-4, 12, 2.6, 1.2, '#f0d0e8', 0.25));
layer('mid');
{ // a root breaking up out of the floor behind the fighters, its rootlets clutching a skull; low. (After review: it was
  // drawn black with a white edge, lit by nothing, on a floor the heart's glow lights lilac.) Now in the same light as
  // the floor round it: its back in the glow, its top catching the lilac, its underside dark, the loam heaped where
  // it leaves the ground and where it goes back in, its shadow on the floor away from the heart
  const Z = 9.6, a = P(-2.8, 0, Z), b = P(-1.6, 0.6, Z), c = P(-0.4, 0, Z - 0.3), k = K(Z);
  const ctl = [a, [a[0] + k * 0.3, a[1] - k * 0.4], b, [b[0] + k * 0.4, b[1] + k * 0.2], c], pts = []; for (let i = 0; i < ctl.length - 1; i++) for (let j = 0; j < 8; j++) { const t = j / 8, p0 = ctl[Math.max(0, i - 1)], p1 = ctl[i], p2_ = ctl[i + 1], p3 = ctl[Math.min(ctl.length - 1, i + 2)]; pts.push([0, 1].map(d => 0.5 * (2 * p1[d] + (-p0[d] + p2_[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2_[d] - p3[d]) * t * t + (-p0[d] + 3 * p1[d] - 3 * p2_[d] + p3[d]) * t * t * t))); } pts.push(c);
  raw(S.glow((a[0] + c[0]) / 2 + k * 0.3, a[1] + k * 0.03, k * 0.9, k * 0.08, '#0a080c', 0.6));
  const [d, Lt, Rt] = G.tube(pts.map((p, i) => [p[0], p[1] + Math.sin(i * 1.3) * k * 0.02]), k * 0.26, k * 0.07), body = mix('#3a2e36', '#9a88a8', 0.18);
  raw(`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="1.4"/><path d="${d}" fill="${body}"/><path d="${d}" fill="url(#mottle)" opacity="0.45"/>`);
  const up = Lt[Math.floor(Lt.length / 2)][1] < Rt[Math.floor(Rt.length / 2)][1] ? Lt : Rt, dn = up === Lt ? Rt : Lt;
  raw(`<path d="${smooth(dn.map((p, i) => [(p[0] * 3 + pts[i][0]) / 4, (p[1] * 3 + pts[i][1]) / 4]), false, 0.5)}" stroke="#120e12" stroke-width="${f1(k * 0.06)}" fill="none" opacity="0.6"/>`);
  raw(`<path d="${smooth(up.map((p, i) => [(p[0] * 4 + pts[i][0]) / 5, (p[1] * 4 + pts[i][1]) / 5]), false, 0.5)}" stroke="#d8b8d8" stroke-width="${f1(Math.max(1, k * 0.03))}" fill="none" opacity="0.55"/>`);
  for (let i = 0; i < 3; i++) { const i0 = 2 + Math.floor(R() * 10), seg = pts.slice(i0, i0 + 10).map((p, j) => [p[0] + (Lt[i0 + j][0] - p[0]) * (0.3 - i * 0.25), p[1] + (Lt[i0 + j][1] - p[1]) * (0.3 - i * 0.25)]); if (seg.length > 2) raw(`<path d="${smooth(seg, false, 0.5)}" stroke="#1a141a" stroke-width="1" fill="none" opacity="0.6"/>`); }
  for (let i = 0; i < 5; i++) { const p0 = pts[pts.length - 6 + i], l = k * (0.15 + R() * 0.2), an = 0.3 + R() * 2.4; raw(line([p0, [p0[0] + Math.cos(an) * l, p0[1] + Math.abs(Math.sin(an)) * l * 0.4 + 2]], Math.max(1, k * 0.012), '#2a2228', 0.9)); }
  for (const e of [a, c]) raw(`<path d="${smooth(S.blobST(e[0], e[1] + 1, k * 0.36, k * 0.1, 9, 0.35), true, 0.5)}" fill="#2a2228"/><path d="${smooth(S.blobST(e[0], e[1] - k * 0.01, k * 0.26, k * 0.05, 7, 0.3), true, 0.5)}" fill="#5a4a5a" opacity="0.6"/>`);
  const sk = [b[0] - k * 0.1, a[1] - k * 0.12]; raw(cel(blob(sk[0], sk[1], k * 0.11, k * 0.09, 10, 0.1), { Z, fill: mix(BONE, '#8a7a9a', 0.35), band: 2 }) + fillS(blob(sk[0] - k * 0.04, sk[1], k * 0.025, k * 0.02, 6, 0.2), '#050405'));
}

// ======================================================================== FORE
layer('fore');
{ // left: a curtain of roots hanging from the earth to the floor at the frame edge, rootlets and a mouth
  for (let k = 0; k < 6; k++) { const x0 = -20 + k * 16 + R() * 10, a = [x0, -10], b = [x0 + 10 + R() * 20, H + 10]; raw(root(wander(a, b, 8, 0.06), 18 - k * 1.5, 10, { col: '#1e181a' })); }
  raw(mouth(46, 250, 26, 4) + eye(30, 140, 11, { white: '#d0c8bc', iris: '#7a6a8a', open: 0.35 }));
  // right: a root as thick as a man arching in from the top right down to the floor, rootlets hanging off it
  const arc = [[W + 20, 60], [W - 60, 110], [W - 110, 220], [W - 104, 360], [W - 80, H + 10]]; raw(root(arc, 50, 34, { col: '#221c1e' }));
  for (let k = 0; k < 10; k++) { const p = arc[1 + Math.floor(R() * 2)], l = 30 + R() * 70; raw(line([[p[0] + (R() - 0.5) * 30, p[1]], [p[0] + (R() - 0.5) * 30, p[1] + l]], 1.4, '#0a0808', 0.9)); }
  raw(caps(W - 120, 230, 28, 4, { col: FOX, n: 3 }) + pustules(W - 96, 300, 18, 4, PINK, 4) + mould(W - 100, 400, 20, 30, { col: MOULD, n: 40 }));
}

G.write(OUT, 'garden_heart');
