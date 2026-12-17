// Batch 2 relics: seven hoard relics (a world's ruler's prize: a world's material, fine work, never gold unless holy)
// and the Weathervane. Built as the batch-1 examples are: each object made real in 3D (camera space px: x right, y down,
// z toward the camera), lit by the key light (upper left, toward us) and projected; polished metal coloured by what it
// reflects (K.envCol), natural forms shaded with K.organic. Every relic is turned off straight-on.
'use strict';
const K = require('./rl_kit');
const { FA, SO, mix, INK, f1, FX, V, envCol, convexHull } = K;
const { def, turned } = FA;

// ---- local helpers (this file only)
// a Catmull-Rom polyline through 2D points (k steps per span); corners listed in `sharp` (indices) stay sharp
function crPath(pts, k = 6, sharp = []) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
  const sa = sharp.includes(i), sb = sharp.includes(i + 1);
  for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t, m1 = sa ? [0, 0] : [(p2[0] - p0[0]) / 2, (p2[1] - p0[1]) / 2], m2 = sb ? [0, 0] : [(p3[0] - p1[0]) / 2, (p3[1] - p1[1]) / 2];
    out.push([0, 1].map(c => (2 * t3 - 3 * t2 + 1) * p1[c] + (t3 - 2 * t2 + t) * m1[c] + (-2 * t3 + 3 * t2) * p2[c] + (t3 - t2) * m2[c])); } }
  out.push(pts[pts.length - 1]); return out; }
// a depth-sorted list of draw items
const scene = () => { const it = []; return { add: (z, draw) => it.push({ z, draw }), flush: () => { it.sort((a, b) => a.z - b.z).forEach(x => x.draw()); it.length = 0; } }; };
// smooth seeded value noise on a line and a plane (0..1)
const hash2 = (i, j, s) => { let h = (i * 374761393 + j * 668265263 + s * 2147483647) >>> 0; h = ((h ^ (h >> 13)) * 1274126177) >>> 0; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };
const sstep = t => t * t * (3 - 2 * t);
const noise2 = (x, y, s = 1) => { const i = Math.floor(x), j = Math.floor(y), fx = sstep(x - i), fy = sstep(y - j);
  const a = hash2(i, j, s), b = hash2(i + 1, j, s), c = hash2(i, j + 1, s), d = hash2(i + 1, j + 1, s); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
// piecewise-smooth interpolation through control points [[x, v]...] (x ascending)
// (a Catmull-Rom spline, so the slope is continuous: profiles lofted from it shade without rings)
const curve = (cp) => x => { const n = cp.length; if (x <= cp[0][0]) return cp[0][1]; if (x >= cp[n - 1][0]) return cp[n - 1][1];
  let i = 0; while (i < n - 2 && x > cp[i + 1][0]) i++; const [x0, v0] = cp[i], [x1, v1] = cp[i + 1], t = (x - x0) / (x1 - x0);
  const m = k => { const a = cp[Math.max(0, k - 1)], b = cp[Math.min(n - 1, k + 1)]; return (b[1] - a[1]) / Math.max(1e-6, b[0] - a[0]) * (x1 - x0); };
  const m0 = m(i), m1 = m(i + 1), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * v0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * v1 + (t3 - t2) * m1; };

// a tube in camera space about the screen point O: centre line C(s) (px, s 0..1), radius rad(s, ph) round it, the
// section's frame from the tangent and a reference direction (ref(s)); lit per facet by col(n, s, ph, r). Each slice is
// a depth item; its ink is an underlay item a little behind it (every facet of the slice filled in ink and stroked
// wide), so the silhouette is inked, nearer parts ink over farther ones, and no ink nicks a neighbouring fill (F1).
function tube3d(f, S, O, C, rad, col, o = {}) {
  const NS = o.ns || 140, NP = o.np || 40, P = p => [O[0] + p[0], O[1] + p[1]], inkW = SO.w(o.ink || 5.5), back = o.back ?? 6;
  const ref = typeof o.ref === 'function' ? o.ref : () => (o.ref || [0, 0, 1]);
  const FR = []; for (let i = 0; i <= NS; i++) { const s = i / NS, e = 0.5 / NS, a = C(Math.max(0, s - e)), b = C(Math.min(1, s + e)), T = V.norm(V.sub(b, a)), N = V.norm(V.cross(T, ref(s))), B = V.cross(T, N); FR.push({ s, T, N, B, c: C(s) }); }
  const pt = (i, ph, k = 0) => { const F = FR[i], r = rad(F.s, ph) + k; return V.add(F.c, V.add(V.mul(F.N, Math.cos(ph) * r), V.mul(F.B, Math.sin(ph) * r))); };
  const nrm = (i, ph) => { const F = FR[i], d = V.add(V.mul(F.N, Math.cos(ph)), V.mul(F.B, Math.sin(ph))), dp = V.add(V.mul(F.N, -Math.sin(ph)), V.mul(F.B, Math.cos(ph))), e = 1e-3, r = rad(F.s, ph), rp = (rad(F.s, ph + e) - rad(F.s, ph - e)) / (2 * e);
    const i0 = Math.max(0, i - 1), i1 = Math.min(NS, i + 1), rs = (rad(FR[i1].s, ph) - rad(FR[i0].s, ph)) / Math.max(1e-6, V.dot(V.sub(FR[i1].c, FR[i0].c), F.T));
    const kN = o.relief ?? 1; return V.norm(V.sub(V.sub(d, V.mul(dp, kN * rp / Math.max(r, 1e-6))), V.mul(F.T, kN * rs))); };
  for (let i = 0; i < NS; i++) {
    const qs = []; for (let k = 0; k < NP; k++) { const a0 = k / NP * Math.PI * 2, a1 = (k + 1) / NP * Math.PI * 2, am = (a0 + a1) / 2;
      const p3 = [pt(i, a0), pt(i + 1, a0), pt(i + 1, a1), pt(i, a1)], n = V.norm(V.add(nrm(i, am), nrm(i + 1, am)));
      let gn = V.cross(V.sub(p3[2], p3[0]), V.sub(p3[3], p3[1])); if (V.dot(gn, n) < 0) gn = V.mul(gn, -1);
      qs.push({ p3, n, gz: V.norm(gn)[2], z: p3.reduce((s, p) => s + p[2], 0) / 4, s: (FR[i].s + FR[i + 1].s) / 2, ph: am }); }
    const zc = (FR[i].c[2] + FR[i + 1].c[2]) / 2, rr = rad(FR[i].s, 0);
    S.add(zc - rr * back * 0.1 - 0.01, () => { let g = ''; for (const qd of qs) { const d = SO.pd(qd.p3.map(P)); g += `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(inkW * 2)}" stroke-linejoin="round"/>`; } f.raw(g); });
    const soft = o.soft && o.soft(FR[i].s) ? o.softId : null;
    S.add(zc, () => { let g = ''; for (const qd of qs.filter(x => x.gz > -0.02).sort((a, b) => a.z - b.z)) { const c = col(qd.n, qd.s, qd.ph, qd.p3[0]), d = SO.pd(qd.p3.map(P)); g += `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.3)}" stroke-linejoin="round"/>`; } f.raw(soft ? `<g filter="url(#${soft})">${g}</g>` : g); });
  }
  // end caps (a flat disc where the tube ends and faces us)
  for (const [i, sg] of [[0, -1], [NS, 1]]) { if (!o.caps) break; const F = FR[i], n = V.mul(F.T, sg); if (n[2] <= 0.02 || rad(F.s, 0) < 0.5) continue;
    const ring = Array.from({ length: NP }, (_, k) => P(pt(i, k / NP * Math.PI * 2))), c = col(n, F.s, 0, F.c);
    S.add(F.c[2] + 0.5, () => f.raw(`<path d="${SO.pd(ring)}" fill="${c}" stroke="${INK}" stroke-width="${f1(inkW)}" stroke-linejoin="round"/>`)); }
  return { FR, pt, nrm, P, NS, NP };
}

// a flat face filled with a soft ramp across it (lighter toward the key, upper left; darker toward the lower right), so
// no face is one flat colour (rule 4). Returns the fill markup.
function rampFill(f, pts, c, k = 1) { const b = K.E.bbox(pts), id = `rlrf${f.o.seed}_${(f._rlrf = (f._rlrf || 0) + 1)}`;
  f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="${mix(c, '#f4f0e8', 0.16 * k)}"/><stop offset="0.5" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#06080a', 0.3 * k)}"/></linearGradient>`);
  return `url(#${id})`; }
// a natural form of any outline shaded round by the key light: its own silhouette blurred into a height field, lit by a
// distant light from the upper left (SVG lighting), cut into hard cel bands and coloured from the material's ramp. Any
// union of shapes (a fork, a pod, a lump) shades as one fused form. blur: px (about half the form's thickness).
function litFill(f, d, m, blur, o = {}) {
  const id = `rllf${f.o.seed}_${(f._rllf = (f._rllf || 0) + 1)}`, cols = o.cols || [m.deep, m.sh, mix(m.sh, m.mid, 0.5), m.mid, mix(m.mid, m.lit, 0.55), m.lit];
  const hx = c => [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).map(Number), C = cols.map(hx), tv = ch => C.map(c => c[ch]).join(' ');
  f.defs.push(`<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${f1(blur)}" result="b"/><feDiffuseLighting in="b" surfaceScale="${o.relief || 9}" diffuseConstant="1" lighting-color="#ffffff" result="l"><feDistantLight azimuth="${o.az || 225}" elevation="${o.el || 38}"/></feDiffuseLighting><feComponentTransfer in="l"><feFuncR type="discrete" tableValues="${tv(0)}"/><feFuncG type="discrete" tableValues="${tv(1)}"/><feFuncB type="discrete" tableValues="${tv(2)}"/></feComponentTransfer><feComposite in2="SourceAlpha" operator="in"/></filter>`);
  return `<path d="${d}" fill="#ffffff" filter="url(#${id})"/>`;
}
// a flat-sided cel ramp for matte things lit by a normal (camera space)
const matCol = (m, n) => K.celOf(m, K.lumOf(n));

// a forged plate with thickness and bevelled front edges, posed in 3D. poly: the outline (px, local x right, y UP),
// counter-clockwise; th: thickness, bev: bevel width (px); W: the pose (local [x, y, z] with y down -> camera space);
// shade(n, kind, p) -> colour (kind 'wall' | 'bevel' | 'front'); o.ridge: the front is two planes meeting along x = 0
// (a midrib), each tipped by o.ridge; o.z0: the plate's front pushed toward the camera by this much. Ink is an underlay
// (all faces filled in ink and stroked wide), then walls, bevels and the front, far to near. Returns P (3D -> screen).
function inset(poly, d) { const n = poly.length; return poly.map((p, i) => { const a = poly[(i - 1 + n) % n], b = poly[(i + 1) % n];
  const e1 = [p[0] - a[0], p[1] - a[1]], e2 = [b[0] - p[0], b[1] - p[1]], l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1;
  const n1 = [-e1[1] / l1, e1[0] / l1], n2 = [-e2[1] / l2, e2[0] / l2], m = [n1[0] + n2[0], n1[1] + n2[1]], lm = Math.hypot(...m) || 1, mm = [m[0] / lm, m[1] / lm];
  const k = d / Math.max(0.35, mm[0] * n1[0] + mm[1] * n1[1]); return [p[0] + mm[0] * k, p[1] + mm[1] * k]; }); }
function plate3d(f, O, poly, th, bev, W, shade, o = {}) {
  const P = p => [O[0] + p[0], O[1] + p[1]], z0 = o.z0 || 0, L = (x, y, z) => W([x, -y, z + z0]);
  const inn = inset(poly, bev), zf = th / 2, zb = th / 2 - bev * 0.8, n = poly.length, faces = [];
  for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n], e = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...e) || 1, nw = W([e[1] / l, e[0] / l, 0]);
    const w3 = [L(a[0], a[1], zb), L(b[0], b[1], zb), L(b[0], b[1], -zf), L(a[0], a[1], -zf)];
    if (nw[2] > 0.0) faces.push({ k: 'wall', p: w3, n: nw, i });
    const ia = inn[i], ib = inn[(i + 1) % n], b3 = [L(a[0], a[1], zb), L(b[0], b[1], zb), L(ib[0], ib[1], zf), L(ia[0], ia[1], zf)];
    let nb = V.norm(V.cross(V.sub(b3[2], b3[0]), V.sub(b3[3], b3[1]))); const fwd = W([0, 0, 1]); if (V.dot(nb, fwd) < 0) nb = V.mul(nb, -1);
    faces.push({ k: 'bevel', p: b3, n: nb, i }); }
  // the front: one plane, or two halves split at x = 0 (the midrib), each tipped outward
  const half = sg => { const out = []; for (let i = 0; i < n; i++) { const a = inn[i], b = inn[(i + 1) % n], ina = sg * a[0] >= 0, inb = sg * b[0] >= 0;
      if (ina) out.push(a); if (ina !== inb) { const t = a[0] / (a[0] - b[0]); out.push([0, a[1] + (b[1] - a[1]) * t]); } } return out; };
  if (o.ridge) for (const sg of [-1, 1]) { const h = half(sg); if (h.length > 2) faces.push({ k: 'front', p: h.map(([x, y]) => L(x, y, zf)), n: W(V.norm([sg * o.ridge, 0, 1])), sg }); }
  else faces.push({ k: 'front', p: inn.map(([x, y]) => L(x, y, zf)), n: W([0, 0, 1]) });
  let g = ''; for (const fc of faces) g += `<path d="${SO.pd(fc.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w((o.ink || 5.5) * 2)}" stroke-linejoin="round"/>`;
  const ord = { wall: 0, bevel: 1, front: 2 };
  for (const fc of faces.sort((a, b) => ord[a.k] - ord[b.k] || a.p.reduce((s, p) => s + p[2], 0) - b.p.reduce((s, p) => s + p[2], 0))) { const c = shade(fc.n, fc.k, fc); g += `<path d="${SO.pd(fc.p.map(P))}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1)}" stroke-linejoin="round"/>`; }
  f.raw(g);
  return { P, L, inn, faces, zf };
}

// ---- BARROW ARM-RING (Hollow Barrow: Cryo-rot). Look change: an open-ended penannular ring of twisted rods with
// beast-head terminals, turned so it never reads as a closed ring round a hole.
// 3D (rule 7): a heavy silver arm-ring (radius 7 cm, the rod 1.7 cm thick) lying on its side, seen from above and in
// front (tilt 44: the ring is a wide ellipse, its near half low on screen), turned (yaw 18, so the two heads differ in
// size and angle) and leaned (roll -9). The
// rod is three silver rods twisted together with a long lay (three parallel helical grooves that never cross: F10),
// hammered smooth into a moulded collar at each end. Past each collar a beast's head (wolf-like: a swelling skull, two
// two solid flat triangular ears lying back on the skull (base sunk in it, no ink there, point aimed back and out past
// the outline), a step down to a long narrow
// muzzle tapering to a dark nose pad at the tips (which face each other), the jaw open in a dark wedge widening toward the tip with three uneven teeth along it, no eyes:
// eye rule). Silver in hard reflection bands (softened a little on the heads); the ears shaded as cones. The gap is at the front: each head leaves its collar along the ring and curls
// a little tighter, so the two snouts face each other along the chord, 1.7 cm apart, both seen in profile (it reads as
// a C, not a hoop). Section frame: ph 0 points to the ring's centre, PI/2 up, PI out. Silver is shaded by reflection
// (K.envCol, a cold old-silver palette); the grooves are darker (tarnish). Frost-bitten: a lumpy crust of rime with
// thickness on the rod's top (ph PI/2) in patches, thickest on the far side, thinning out before the collars; each patch
// outlined as one piece with a lumpy blue-grey edge, a lit crest, granular crystals inside; a few short icicles hang straight down from the crust's near foot
// on the far half, into the ring's opening. Grave rot: green-black corrosion in the grooves of the INNER face (where it
// lay against the dead man's arm), seen on the far half.
// Anchors: everything from the centre line C(s) (the body an arc of radius R, the heads' curls integrated from the
// collars); the ears stand on the skull's measured top; the frost lies on each slice's top; the icicles hang from the
// crust's measured foot; the rot is laid on the facets whose normal faces the ring's centre. Layers: rod, heads, ears
// and frost depth-sorted (ink underlay per slice) > frost grain and outlines > ears > icicles > carved lines on the heads.
def('rl_barrow_arm_ring', { size: 0.24, Yc: 0.09, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const r = K.rngOf(211), S = scene(), pose = { yaw: 18, tilt: 44, roll: -9 };
  const O = q(0, 0.085), R = 0.07 * u, R0 = 0.0085 * u, Lh = 0.072 * u;
  const W = p => V.rot(p, pose), down = W([0, 1, 0]), up = V.mul(down, -1);
  // the centre line in the ring's own plane (local x right, z toward the front): the body is an arc of radius R round
  // the back; each head leaves its collar along the arc and curls a little tighter so the snouts meet along the chord,
  // facing each other across the front gap (tip to tip 1.2 cm)
  const headPath = (tc, sg) => { const pts = [[Math.cos(tc) * R, Math.sin(tc) * R]]; let a = tc + sg * Math.PI / 2; const a1 = sg > 0 ? Math.PI : 0, n = 40;
    for (let k = 1; k <= n; k++) { const h = k / n, da = (a1 - a) / Math.max(1, n - k + 1) * 1.0; a += da * Math.min(1, 1.6 * h); const p = pts[pts.length - 1]; pts.push([p[0] + Math.cos(a) * Lh / n, p[1] + Math.sin(a) * Lh / n]); } return pts; };
  let tc = 0.3; for (let it = 0; it < 40; it++) { const hp = headPath(tc, 1), x = hp[hp.length - 1][0]; tc += (x - 0.017 * u) / R * 0.8; }
  const tcR = tc, tcL = Math.PI - tc;   // the collars' angles (right and left of the front)
  const hR = headPath(tcR, 1), hL = headPath(tcL, -1);
  const body = []; for (let k = 0; k <= 300; k++) { const t = tcL + (tcR + 2 * Math.PI - tcL) * k / 300; body.push([Math.cos(t) * R, Math.sin(t) * R]); }
  const path = [...hL.slice().reverse(), ...body.slice(1, -1), ...hR], cum = [0]; for (let k = 1; k < path.length; k++) cum.push(cum[k - 1] + Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]));
  const Ltot = cum[cum.length - 1], sb0 = Lh / Ltot, sb1 = 1 - Lh / Ltot;   // the collars in s
  const at2 = s => { const L = s * Ltot; let k = 1; while (k < cum.length - 1 && cum[k] < L) k++; const t = (L - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]); return [path[k - 1][0] + (path[k][0] - path[k - 1][0]) * t, path[k - 1][1] + (path[k][1] - path[k - 1][1]) * t]; };
  const hOf = s => s < sb0 ? (sb0 - s) / sb0 : s > sb1 ? (s - sb1) / (1 - sb1) : -1;   // 0 at the collar .. 1 at the snout tip; -1 in the body
  // the head's profile along h: [across, up-down] half-sizes in R0, and the dip of its centre (the stop down to the snout)
  const hw = curve([[0, 1.0], [0.06, 1.3], [0.13, 1.3], [0.19, 0.98], [0.3, 1.35], [0.4, 1.78], [0.5, 1.64], [0.6, 1.0], [0.75, 0.68], [0.9, 0.48], [0.97, 0.32], [1, 0.12]]);
  const hv = curve([[0, 1.0], [0.06, 1.3], [0.13, 1.3], [0.19, 0.98], [0.3, 1.42], [0.4, 1.92], [0.5, 1.82], [0.56, 1.12], [0.64, 1.02], [0.78, 0.92], [0.9, 0.72], [0.97, 0.46], [1, 0.18]]);
  const dip = curve([[0.25, 0], [0.42, -0.32], [0.52, -0.2], [0.58, 0.24], [0.8, 0.3], [1, 0.32]]);
  // the open jaws: a slot cut through the snout at mid height (ph 0 and PI), widening and deepening to the tip
  const gape = h => h < 0.6 ? 0 : Math.min(1, (h - 0.6) / 0.34);
  const jawW = h => 0.05 + 0.13 * gape(h), slot = (h, ph) => 1 - 0 * Math.min(1, gape(h) * 2) * Math.exp(-Math.pow(Math.sin(ph) / jawW(h), 4));
  const C = s => { const [x, z] = at2(s), h = hOf(s), p = W([x, 0, z]); return h < 0 ? p : V.add(p, V.mul(down, dip(h) * R0)); };
  const OLD = { smooth: false, specAt: 0.9, sky: '#94a6b8', sky2: '#d0dce8', mid: '#6c7a88', hor: '#161a1e', gnd: '#3a444e', gnd2: '#56606a', spec: '#ffffff' };
  const lay = 0.62 / R0;   // the strands' lay: radians of twist per px along the rod (a crest every ~4.4 rod radii)
  const groove = (s, ph) => { if (hOf(s) >= 0) return 1; const fade = Math.min(1, Math.min(s - sb0, sb1 - s) * Ltot / (R0 * 2.2));
    const g = Math.pow((1 + Math.cos(3 * (ph - lay * s * Ltot))) / 2, 0.5); return 1 - fade * 0.4 * (1 - g); };
  const rad = (s, ph) => { const h = hOf(s); if (h < 0) return R0 * groove(s, ph);
    const a = hw(h) * R0, b = hv(h) * R0, c = Math.cos(ph), sn = Math.sin(ph); return slot(h, ph) / Math.sqrt((c / a) ** 2 + (sn / b) ** 2); };
  // grave rot: green-black in the grooves of the inner face (ph near 0), patchy along the ring
  const rotK = (s, ph) => { if (hOf(s) >= 0) return 0; const k = Math.cos(ph); if (k < 0.1) return 0; return Math.min(1, (k - 0.1) * 2) * Math.max(0, Math.min(1, (noise2(s * 26, 0.3, 7) - 0.15) * 2.8)); };
  const col = (n, s, ph) => { const h = hOf(s); if (h > 0.6 && slot(h, ph) < 0.45) return '#0a0c0e';
    const g = Math.max(0, Math.min(1, (groove(s, ph) - 0.83) / 0.17)); let c = envCol(n, OLD, 0.15 + 0.85 * g);
    const rk = rotK(s, ph) * (0.5 + 0.5 * (1 - g)); if (rk > 0.04) c = mix(c, mix('#202c10', '#56702c', K.lumOf(n)), Math.min(0.92, rk * 1.2));
    return c; };
  const sfid = `rlars${f.o.seed}`; f.defs.push(`<filter id="${sfid}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${SO.w(0.95)}"/></filter>`);
  const tb = tube3d(f, S, O, C, rad, col, { ns: 900, np: 96, ref: () => down, ink: 5.5, relief: 0.6, soft: s => hOf(s) >= 0, softId: sfid });
  const iOfS = s => Math.max(0, Math.min(tb.NS, Math.round(s * tb.NS)));
  const headI = (end, h) => iOfS(end ? sb1 + h * (1 - sb1) : sb0 - h * sb0);
  const sOfT = t => { let best = 0, bd = 1e9; for (let k = 0; k <= 400; k++) { const s = k / 400, [x, z] = at2(s), d = Math.hypot(x - Math.cos(t) * R, z - Math.sin(t) * R); if (d < bd && hOf(s) < 0) { bd = d; best = s; } } return best; };
  // frost: a crust of rime with thickness on the rod's top (ph PI/2), lumpy along its length, thickest on the far
  // side, thinning out before the collars: a lit crest, a pale blue flank toward us, a blue-grey line at its foot
  const thick = s => { if (hOf(s) >= 0) return 0; const [x, z] = at2(s), e = Math.min(1, Math.min(s - sb0, sb1 - s) * Ltot / (R0 * 5)), far = 0.35 + 0.65 * Math.max(0, -z / R + 0.25);
    const nz = noise2(s * 22, 0.5, 19), lump = 0.6 + 0.4 * noise2(s * 70, 1.5, 3) + 0.35 * noise2(s * 190, 4.5, 9), crest = Math.pow(Math.max(0, Math.cos(3 * (Math.PI / 2 - lay * s * Ltot))), 0.7); return nz < 0.16 ? 0 : R0 * 0.6 * e * far * lump * (0.4 + 0.6 * crest) * Math.min(1, (nz - 0.16) * 5); };
  const fr = []; for (let i = 0; i <= tb.NS; i += 2) { const s = tb.FR[i].s, th = thick(s); fr.push({ i, th, w: (0.34 + 0.12 * noise2(s * 40, 2.5, 5) + 0.2 * noise2(s * 170, 6.5, 13)) * Math.min(1, th / (R0 * 0.15)) }); }
  for (let j = 0; j < fr.length - 1; j++) { const A = fr[j], B = fr[j + 1]; if (A.th < 0.3 && B.th < 0.3) continue;
    const sec = X => Array.from({ length: 9 }, (_, k) => { const v = -1 + 2 * k / 8; return tb.pt(X.i, Math.PI / 2 + v * X.w, X.th * Math.max(0, 1 - Math.pow(Math.abs(v), 2.5)) + 0.3); });
    const sa = sec(A), sb = sec(B), z = (tb.FR[A.i].c[2] + tb.FR[B.i].c[2]) / 2 + 0.2;
    S.add(z, () => { let g = ''; for (let k = 0; k < 8; k++) { const quad = [sa[k], sb[k], sb[k + 1], sa[k + 1]]; let nn = V.norm(V.cross(V.sub(quad[2], quad[0]), V.sub(quad[3], quad[1]))); if (V.dot(nn, up) < 0) nn = V.mul(nn, -1);
        const l = K.lumOf(nn), c = l > 0.8 ? '#f0f7fc' : l > 0.64 ? '#d2e2ee' : l > 0.5 ? '#aec6d8' : '#86a2ba'; g += `<path d="${SO.pd(quad.map(tb.P))}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`; }
      // the foot line only on the edge that faces the camera (the lower one on screen)
      const e0 = tb.P(sa[0])[1] > tb.P(sa[8])[1] ? 0 : 8;
      g += `<path d="${SO.pd([sa[4], sb[4]].map(tb.P), false)}" stroke="#ffffff" stroke-width="${SO.w(2.2)}" stroke-linecap="round" opacity="${A.th > R0 * 0.25 ? 0.9 : 0}"/>`; g += `<path d="${SO.pd([sa[e0], sb[e0]].map(tb.P), false)}" stroke="#4a6c86" stroke-width="${SO.w(2)}" stroke-linecap="round"/>`;
      f.raw(g); }); }
  S.flush();
  // the twist: an ink seam down each groove between the three rods (where the rods meet), on the visible facets only,
  // so the three strands read as separate twisted rods
  { let seams = ''; for (let m = 0; m < 3; m++) { let run = [];
      const out = () => { if (run.length > 2) seams += `<path d="${SO.pd(run, false)}" stroke="${INK}" stroke-width="${SO.w(3.4)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; run = []; };
      for (let i = 0; i <= tb.NS; i++) { const sx = tb.FR[i].s; if (hOf(sx) >= 0 || Math.min(sx - sb0, sb1 - sx) * Ltot < R0 * 2) { out(); continue; }
        const ph = lay * sx * Ltot + Math.PI / 3 + m * 2 * Math.PI / 3, n = tb.nrm(i, ph); if (n[2] < -0.02) { out(); continue; } run.push(tb.P(tb.pt(i, ph, -0.2))); } out(); }
    f.raw(seams);
    }
  // the frost's grain: each run of crust outlined as one piece with a broken, lumpy blue-grey edge, its crest lit, and
  // granular crystals inside it (pale and blue flecks of uneven size, a few sparkles)
  { let runs = [], cur = []; for (const X of fr) { if (X.th > 0.3) cur.push(X); else if (cur.length) { runs.push(cur); cur = []; } } if (cur.length) runs.push(cur);
    for (const run of runs.filter(rn => rn.length > 2)) { const topC = [], botC = [], crest = [];
      for (const X of run) { const pts = Array.from({ length: 9 }, (_, k) => tb.P(tb.pt(X.i, Math.PI / 2 + (-1 + 2 * k / 8) * X.w, X.th * Math.max(0, 1 - Math.pow(Math.abs(-1 + 2 * k / 8), 2.5)) + 0.3))); const ys = pts.map(p => p[1]);
        topC.push(pts[ys.indexOf(Math.min(...ys))]); botC.push(pts[ys.indexOf(Math.max(...ys))]); crest.push(pts[4]); }
      const lump = topC.map((p, k) => [p[0], p[1] - SO.w(1.5) * noise2(k * 0.9, run[0].i, 97)]), poly = SO.sm([...lump, ...botC.slice().reverse()]);
      let gg = ''; for (let k = 0; k < run.length * 3; k++) { const j = Math.floor(r() * run.length), t = r(), p = [lump[j][0] * (1 - t) + botC[j][0] * t + (r() - 0.5) * SO.w(3), lump[j][1] * (1 - t) + botC[j][1] * t], z = SO.w(0.8 + r() * r() * 2.6), a2 = r() * Math.PI;
        gg += `<path d="M${f1(p[0] + Math.cos(a2) * z)} ${f1(p[1] + Math.sin(a2) * z)} L${f1(p[0] - Math.sin(a2) * z * 0.7)} ${f1(p[1] + Math.cos(a2) * z * 0.7)} L${f1(p[0] - Math.cos(a2) * z)} ${f1(p[1] - Math.sin(a2) * z)} Z" fill="${r() < 0.6 ? '#ffffff' : r() < 0.7 ? '#9cbad0' : '#5a7c96'}" opacity="${f1(0.6 + r() * 0.4)}"/>`; }
      f.raw(`<path d="${SO.sm([...botC.map(p => [p[0] + SO.w(3), p[1] + SO.w(5)]), ...botC.slice().reverse().map(p => [p[0] - SO.w(1), p[1] - SO.w(1)])])}" fill="#0c1014" opacity="0.45"/>`);
      f.raw(`<g ${SO.clipTo(f, poly)}>${gg}</g><path d="${poly}" fill="none" stroke="#2a3640" stroke-width="${SO.w(1.6)}" stroke-linejoin="round" opacity="0.8"/><path d="${SO.sm(lump.slice(1, -1), false)}" stroke="#ffffff" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.9"/>`); } }
  // the ears: two pointed ears laid back flat along the rod from the skull either side (flat
  // leaves of silver, lit on their upper left, the near one showing its hollow); the far ear first
  const earM = SO.mat('#7a8694', 'matte', { lit: '#dce4ec', shade: '#262c34' });
  for (const end of [0, 1]) { const ears = [];
    for (const da of [-0.42, 0.42]) { const i = headI(end, 0.44), F = tb.FR[i], bk = end ? V.mul(F.T, -1) : F.T, side = V.norm(V.cross(bk, up)), nrm0 = tb.nrm(i, Math.PI / 2 + da);
      // a solid flat triangle lying back on the skull: its base sunk in the skull's top, its point aimed back and out
      // past the skull's outline
      const b3 = tb.pt(i, Math.PI / 2 + da, -0.25 * R0), half = V.mul(side, 0.55 * R0), tip3 = V.add(b3, V.add(V.add(V.mul(up, 0.55 * R0), V.mul(bk, 1.4 * R0)), V.mul(nrm0, 0.45 * R0)));
      ears.push({ z: tip3[2], b3, half, tip3 }); }
    ears.sort((a2, b2) => a2.z - b2.z).forEach(({ b3, half, tip3 }) => { const p0 = tb.P(V.sub(b3, half)), p1 = tb.P(V.add(b3, half)), pt2 = tb.P(tip3);
      const ear = [p0, [p0[0] * 0.45 + pt2[0] * 0.55 - SO.w(1.5), p0[1] * 0.45 + pt2[1] * 0.55 - SO.w(1.5)], pt2, [p1[0] * 0.5 + pt2[0] * 0.5, p1[1] * 0.5 + pt2[1] * 0.5], p1];
      const mb = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
      const eg = `rleg${f.o.seed}_${Math.round(p0[0])}`; f.defs.push(`<linearGradient id="${eg}" gradientUnits="userSpaceOnUse" x1="${f1(p0[0])}" y1="${f1(p0[1])}" x2="${f1(p1[0])}" y2="${f1(p1[1])}"><stop offset="0" stop-color="#c2ccd6"/><stop offset="0.35" stop-color="#8a96a2"/><stop offset="0.7" stop-color="#46505a"/><stop offset="1" stop-color="#2a3038"/></linearGradient>`);
      f.raw(`<path d="${SO.pd(ear)}" fill="url(#${eg})"/><path d="${SO.pd([[p0[0] * 0.75 + p1[0] * 0.25, p0[1] * 0.75 + p1[1] * 0.25], pt2], false)}" stroke="#eef2f6" stroke-width="${SO.w(1.6)}" opacity="0.8"/><path d="${SO.pd(ear.slice(0, 4), false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(3.2)}" stroke-linejoin="round"/>`); }); }
  // the heads' carving (cut lines: a dark cut with a lit lower lip): the mouth along the outer side of the snout,
  // curling up at its back corner; a brow ridge arching over the skull's outer side; a nostril slit on the snout's top
  const cut = (pts, wd) => f.raw(`<path d="${SO.sm(pts.map(p => tb.P(p)).map(p => [p[0], p[1] + SO.w(2)]), false)}" fill="none" stroke="#eef4f8" stroke-width="${SO.w(1.8)}" stroke-linecap="round" opacity="0.75"/><path d="${SO.sm(pts.map(tb.P), false)}" fill="none" stroke="#0c0e10" stroke-width="${SO.w(wd)}" stroke-linecap="round"/>`);
  for (const end of [0, 1]) {
    // the mouth: a narrow dark jaw line on the muzzle's outer side, parting a little toward the tip
    const sd0 = tb.nrm(headI(end, 0.85), 0)[2] > tb.nrm(headI(end, 0.85), Math.PI)[2] ? -1 : 1, base0 = sd0 > 0 ? Math.PI : 0, mk2 = (h, k) => tb.P(tb.pt(headI(end, h), base0 - sd0 * k, 0.3)), op = h => Math.min(1, Math.max(0, (h - 0.6) / 0.36));
    const hs = [0.6, 0.68, 0.76, 0.84, 0.91, 0.97], upK = h => 0.24 + 0.85 * op(h), loK = h => 0.16 - 0.1 * op(h);
    { const upL = hs.map(h => mk2(h, upK(h))), loL = hs.map(h => mk2(h, loK(h)));
      f.raw(`<path d="${SO.sm([...upL, ...loL.slice().reverse()])}" fill="#0c0e10" stroke="${INK}" stroke-width="${SO.w(1.4)}" stroke-linejoin="round"/>`);
      // three short teeth along the upper jaw's edge, pointing down into the gap (grey-white, no shine)
      let tt = ''; for (const [h, wv, dp] of [[0.72, 0.026, 0.75], [0.8, 0.012, 0.4], [0.885, 0.018, 0.6]]) { const a2 = mk2(h - wv, upK(h - wv)), b2 = mk2(h + wv * 0.6, upK(h + wv * 0.6)), c2 = mk2(h + wv * 0.3, upK(h) - (upK(h) - loK(h)) * dp);
        tt += `<path d="${SO.pd([a2, c2, b2])}" fill="#c4cace" stroke="${INK}" stroke-width="${SO.w(0.9)}" stroke-linejoin="round"/>`; } f.raw(tt); }
    // the nose pad: a small dark wedge on the top of the muzzle's tip (no highlight in it)
    { const n0 = tb.P(tb.pt(headI(end, 0.92), Math.PI / 2 - 0.7, 0.4)), n1 = tb.P(tb.pt(headI(end, 0.92), Math.PI / 2 + 0.7, 0.4)), n2 = tb.P(tb.pt(headI(end, 1), Math.PI / 2, 0.2));
      f.raw(`<path d="${SO.pd([n0, n1, n2])}" fill="#16181a" stroke="${INK}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`); }
  }
  return { noFx: true };
} });

// ---- THE LAST HOUR'S HAND (White Silence: Absolute Zero). A long iron clock hand, the hour hand, pointing up, a
// star-shaped rivet at its root.
// 3D (rule 7): a turret clock's hour hand forged from one iron plate 6 mm thick (35 cm long): a round hub over the
// pivot, a short paddle counterpoise below it, a long shaft with a lozenge knop, and a spade (the ace-of-spades head
// clock hands carry, pierced on its midline by a pointed teardrop opening) near the top ending in a point. The front is forged with a midrib (two planes meeting down the
// middle, the lit half clearly lighter than the shaded half) and bevelled edges, its bevels lit hard white on the left, a dark reflection band down the right. It points up, tipped back 22 degrees (pitch: its face looks a little up,
// so it mirrors the sky), turned -30 degrees (yaw: its right edge, 9 mm thick, shows) and leaned a little (roll 6). The rivet in the hub is a
// six-pointed star with a domed head (rounded points swelling to its centre, lit as a round form; no ring: eye rule). The spade is
// broad (12 cm across its lobes) and frosted paler than the dark shaft, so the clock-hand head reads at 22 px. Blued iron is
// shaded by reflection (K.envCol, a cold blued-steel palette) mixed with the cel ramp; a soft band of reflected sky
// crosses the front; a chased line follows the spade's outline inside its bevel; hoar frost blooms in from its top edges. Frost: a crust with thickness on
// the edges that look up (the spade's two upper edges, the knop's and the hub's upper edges), short icicles hanging
// straight down from the edges that look down (the spade's lobes, the knop, the hub).
// Anchors: every part in the plate's own outline (local metres, the pivot at 0, 0); the star on the pivot; frost and
// icicles on measured outline edges (their outer wall at mid thickness, projected). Layers: ink underlay > walls >
// bevels > front halves > light ramp, chased line, sheen and hoar (clipped to the front) > the star (all
// masked by the opening) > the opening's inner wall >
// frost crusts > icicles.
def('rl_last_hours_hand', { size: 0.33, Yc: 0.14, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const r = K.rngOf(97), pose = { pitch: 22, yaw: -30, roll: 6 }, W = p => V.rot(p, pose), O = q(0.0, 0.1);
  const IR = { smooth: true, specAt: 0.9, sky: '#5674a2', sky2: '#9cb4d6', mid: '#2c3c5a', hor: '#0c1220', gnd: '#1a2436', gnd2: '#243048', spec: '#f4f8fc' };
  const im = SO.mat('#3a4a66', 'matte', { lit: '#94acd0', shade: '#0e1420' });
  const shade = (n, k, fc) => { const l = K.lumOf(n); let c = mix(envCol(n, IR), K.celOf(im, l), k === 'front' ? 0.85 : 0.4);
    if (k === 'front' && fc && fc.sg) c = fc.sg < 0 ? mix(c, '#4a6cb0', 0.55) : mix(c, '#101a34', 0.55);
    if (k === 'bevel') { const nx = n[0] - n[1] * 0.3; c = nx < -0.15 ? '#eef4ff' : nx > 0.15 ? '#0a1020' : mix(c, '#2a3a60', 0.4); }
    return k === 'wall' ? mix(c, '#0a0e18', 0.3) : c; };
  // the left half of the outline, tip to tail (the right half mirrors it)
  const spade = crPath([[0, 0.3], [-0.005, 0.288], [-0.014, 0.271], [-0.034, 0.25], [-0.054, 0.228], [-0.061, 0.207], [-0.055, 0.188], [-0.041, 0.178], [-0.025, 0.179], [-0.014, 0.19], [-0.009, 0.176], [-0.008, 0.166]], 5, [0, 9]);
  const shaft = [[-0.009, 0.124], [-0.019, 0.106], [-0.0105, 0.09], [-0.011, 0.048], [-0.015, 0.031]];
  const hub = Array.from({ length: 15 }, (_, k) => { const a = Math.PI * (0.58 + 0.84 * k / 14); return [Math.cos(a) * 0.038, Math.sin(a) * 0.038]; });
  const tail = crPath([[-0.011, -0.03], [-0.012, -0.046], [-0.016, -0.058], [-0.01, -0.067], [0, -0.069]], 4);
  const left = [...spade, ...shaft, ...hub, ...tail.slice(1, -1)];
  const poly = [...left, ...left.slice(1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x * u, y * u]);   // counter-clockwise (down the left side, up the right)
  // the pierced spade: a teardrop opening through the spade on its midline (the fretwork clock hands carry; pointed at
  // both ends, so never a round hole), cut out of everything drawn on the hand by a mask
  const holeL = (z) => crPath([[0, 0.262], [-0.0035, 0.252], [-0.0068, 0.238], [-0.0072, 0.226], [-0.0045, 0.217], [0, 0.213]], 5).concat(crPath([[0, 0.213], [0.0045, 0.217], [0.0072, 0.226], [0.0068, 0.238], [0.0035, 0.252], [0, 0.262]], 5).slice(1)).map(([x, y]) => [O[0] + W([x * u, -y * u, z])[0], O[1] + W([x * u, -y * u, z])[1]]);
  const holeF = holeL(0.0045 * u), holeB = holeL(-0.0045 * u), hm2 = `rlhm${f.o.seed}`;
  f.defs.push(`<mask id="${hm2}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="#fff"/><path d="${SO.sm(holeF)}" fill="#000"/></mask>`);
  f.raw(`<g mask="url(#${hm2})">`);
  const hand = plate3d(f, O, poly, 0.009 * u, 0.0034 * u, W, shade, { ridge: 0.55 });
  // hammer marks: shallow facets on the front catching the light a little differently (irregular, not a pattern)
  const front = hand.faces.filter(x => x.k === 'front').map(x => SO.pd(x.p.map(hand.P))).join(' ');
  // hammer marks: shallow forged facets, crisp-edged, a little lighter (upper left) or darker than the plane round them
  // the front's light: lighter toward the key (upper left), falling off toward the tail and the shadow edge
  { const b = K.E.bbox(hand.faces.filter(x => x.k === 'front').flatMap(x => x.p.map(hand.P))), gid = `rlhg${f.o.seed}`;
    f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="#e8f0f6" stop-opacity="0.3"/><stop offset="0.45" stop-color="#e8f0f6" stop-opacity="0"/><stop offset="0.7" stop-color="#05070a" stop-opacity="0"/><stop offset="1" stop-color="#05070a" stop-opacity="0.4"/></linearGradient>`);
    f.raw(`<g ${SO.clipTo(f, front)}><rect x="${f1(b[0])}" y="${f1(b[1])}" width="${f1(b[2] - b[0])}" height="${f1(b[3] - b[1])}" fill="url(#${gid})"/></g>`); }
  // chased lines: a fine engraved line following the spade's outline just inside its bevel, and one round the hub (a dark
  // cut with a lit lower lip)
  const chase = pts => { const P2 = pts.map(([x, y]) => hand.P(W([x * u, -y * u, 0.0032 * u]))); f.raw(`<path d="${SO.sm(P2.map(p => [p[0] + SO.w(1.2), p[1] + SO.w(1.6)]), false)}" stroke="#c8d2da" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.7"/><path d="${SO.sm(P2, false)}" stroke="#0c0e10" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/>`); };
  const spClosed = [...spade, ...spade.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x * u, y * u]);   // counter-clockwise
  const spIn = inset(spClosed, 0.008 * u).map(([x, y]) => [x / u, y / u]), k0 = spIn.reduce((b, p, i) => p[1] < spIn[b][1] ? i : b, 0);
  { const ring = [...spIn.slice(k0), ...spIn.slice(0, k0)], runs = [[]]; ring.forEach(p => { if (p[1] > 0.2) runs[runs.length - 1].push(p); else if (runs[runs.length - 1].length) runs.push([]); }); runs.filter(x => x.length > 3).forEach(chase); }
  // the blued steel's sheen: one soft diagonal band of reflected sky across the front, and hoar frost feathering in from
  // the edges that look up (a soft white bloom clipped to the front, thickest under the crusts)
  { const fb = K.E.bbox(hand.faces.filter(x => x.k === 'front').flatMap(x => x.p.map(hand.P))), sid = `rlhs${f.o.seed}`, hid = `rlhh${f.o.seed}`;
    f.defs.push(`<filter id="${hid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${SO.w(4)}"/></filter>`);
    const a1 = [fb[0], fb[1] + (fb[3] - fb[1]) * 0.18], a2 = [fb[2], fb[1] + (fb[3] - fb[1]) * 0.02], b1 = [fb[0], fb[1] + (fb[3] - fb[1]) * 0.3], b2 = [fb[2], fb[1] + (fb[3] - fb[1]) * 0.14];
    f.raw(`<g ${SO.clipTo(f, front)}><path d="${SO.pd([a1, a2, b2, b1])}" fill="#dce6f2" opacity="0.18" filter="url(#${hid})"/><path d="${SO.pd([[a1[0], a1[1] + (fb[3] - fb[1]) * 0.42], [a2[0], a2[1] + (fb[3] - fb[1]) * 0.42], [b2[0], b2[1] + (fb[3] - fb[1]) * 0.39], [b1[0], b1[1] + (fb[3] - fb[1]) * 0.39]])}" fill="#dce6f2" opacity="0.12" filter="url(#${hid})"/>`
      + `<path d="${SO.sm(spade.slice(0, 29).map(([x, y]) => hand.P(W([x * u, -y * u, 0.003 * u]))), false)}" stroke="#eef6fc" stroke-width="${SO.w(16)}" fill="none" opacity="0.45" filter="url(#${hid})"/><path d="${SO.sm(spade.map(([x, y]) => hand.P(W([x * 0.5 * u, -(y * 0.9 + 0.022) * u, 0.003 * u]))), false)}" stroke="#dfeaf4" stroke-width="${SO.w(14)}" fill="none" opacity="0.18" filter="url(#${hid})"/><path d="${SO.sm(spade.slice(0, 29).map(([x, y]) => hand.P(W([-x * u, -y * u, 0.003 * u]))), false)}" stroke="#eef6fc" stroke-width="${SO.w(12)}" fill="none" opacity="0.45" filter="url(#${hid})"/></g>`); }
  // the star rivet: a domed six-pointed head (its points rounded, swelling to a domed centre), lit as a round form
  const zs = 0.0045 * u, ro = 0.019 * u, ri = 0.0088 * u, a0 = 0.12, outline = [];
  for (let k = 0; k < 12; k++) { const a = a0 + k * Math.PI / 6, rr = k % 2 ? ri : ro; outline.push(hand.P(W([Math.cos(a) * rr, -Math.sin(a) * rr, zs]))); }
  const stD = SO.sm(outline), starM = SO.mat('#a4b4cc', 'matte', { lit: '#f4f8ff', shade: '#3a4660' });
  f.raw(`<path d="${stD}" fill="none" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>` + litFill(f, stD, starM, SO.w(2.4), { relief: 7, el: 40 }));
  { const c = hand.P(W([-0.003 * u, 0.003 * u, zs])); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(2.6)}" ry="${SO.w(1.8)}" fill="#ffffff" opacity="0.9"/>`); }
  // the hub disc's rim: a bright edge round its upper left, a dark one round its lower right (a pivot boss)
  { const hp = (a, rr) => hand.P(W([Math.cos(a) * rr * u, -Math.sin(a) * rr * u, 0.0046 * u])); f.raw(`<path d="${SO.sm(Array.from({ length: 16 }, (_, k) => hp(Math.PI * (0.45 + 0.75 * k / 15), 0.0335)), false)}" stroke="#f4f8ff" stroke-width="${SO.w(3.2)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(Array.from({ length: 16 }, (_, k) => hp(Math.PI * (1.35 + 0.6 * k / 15), 0.0335)), false)}" stroke="#060a14" stroke-width="${SO.w(3)}" fill="none" stroke-linecap="round" opacity="0.8"/>`); }
  f.raw(`</g>`);
  // the opening's inner wall (the plate's thickness seen through the hole), lit on its far side
  { const fd = SO.sm(holeF); f.raw(`<g ${SO.clipTo(f, fd)}><path d="${fd} ${SO.sm(holeB)}" fill="#7c90b4" fill-rule="evenodd"/></g><path d="${fd}" fill="none" stroke="${INK}" stroke-width="${SO.w(3.4)}" stroke-linejoin="round"/>`); }
  // frost: crusts on the edges that look up; a crust follows the edge's outer wall at mid thickness (projected), heaped
  // straight up (world up) with a lumpy crest, a pale blue foot, a white crest line
  const upS = (() => { const a = hand.P(W([0, 0, 0])), b = hand.P(W([0, -1, 0])); const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); return [d[0] / l, d[1] / l]; })();
  const onEdge = (x, y) => hand.P(W([x * u, -y * u, 0.0015 * u]));
  const crust = (pts, H, seed) => { const base = pts.map(([x, y]) => onEdge(x, y)), n = base.length, top = base.map((p, i) => { const t = i / (n - 1), env = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.1 - 0.05))), 0.55), h = H * u * env * (0.6 + 0.55 * noise2(i * 0.8, seed, 31)); return [p[0] + upS[0] * h, p[1] + upS[1] * h]; });
    const foot = base.map(p => [p[0] - upS[0] * SO.w(5), p[1] - upS[1] * SO.w(5)]), dd = SO.sm([...top, ...foot.slice().reverse()]);
    let gr = ''; for (let k = 0; k < n * 4; k++) { const j = Math.floor(Math.random() * 0 + (k * 7919 % 1000) / 1000 * (n - 1)), t = ((k * 104729) % 997) / 997, p = [top[j][0] * (1 - t) + foot[j][0] * t, top[j][1] * (1 - t) + foot[j][1] * t], z = SO.w(0.8 + 2 * (((k * 31) % 17) / 17) ** 2), a2 = k * 1.7;
      gr += `<path d="M${f1(p[0] + Math.cos(a2) * z)} ${f1(p[1] + Math.sin(a2) * z)} L${f1(p[0] - Math.sin(a2) * z * 0.7)} ${f1(p[1] + Math.cos(a2) * z * 0.7)} L${f1(p[0] - Math.cos(a2) * z)} ${f1(p[1] - Math.sin(a2) * z)} Z" fill="${k % 3 === 0 ? '#5a7c96' : k % 3 === 1 ? '#ffffff' : '#9cbad0'}" opacity="0.8"/>`; }
    f.raw(`<path d="${dd}" fill="#c8dcea" stroke="#3e6078" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><g ${SO.clipTo(f, dd)}><path d="${SO.sm(top.map(p => [p[0] - upS[0] * SO.w(5), p[1] - upS[1] * SO.w(5)]), false)}" stroke="#f2f8fc" stroke-width="${SO.w(9)}" fill="none" stroke-linecap="round"/>${gr}</g><path d="${SO.sm(top.slice(1, -1), false)}" stroke="#ffffff" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round"/>`); };
  const sideOf = (pts, sg) => pts.map(([x, y]) => [sg * x, y]);
  const spTop = spade.slice(0, 29);
  crust(spTop, 0.01, 1); crust(sideOf(spTop, -1).reverse(), 0.008, 2);
  crust([[-0.008, 0.124], [-0.018, 0.106]], 0.0045, 3); crust([[0.018, 0.106], [0.008, 0.124]], 0.004, 4);
  crust(Array.from({ length: 9 }, (_, k) => { const a = Math.PI * (0.95 - 0.5 * k / 8); return [Math.cos(a) * 0.038, Math.sin(a) * 0.038]; }), 0.0055, 5);
  // icicles: hanging straight down (world down) from the edges that look down
  const icicle = (pt, L, w0) => { const root = onEdge(...pt), Lp = L * u, w = SO.w(w0), tip = [root[0] - upS[0] * Lp, root[1] - upS[1] * Lp];
    const sh = [[root[0] - w, root[1] - SO.w(2)], [root[0] - w * 0.5 - upS[0] * Lp * 0.45, root[1] - upS[1] * Lp * 0.45], tip, [root[0] + w * 0.4 - upS[0] * Lp * 0.5, root[1] - upS[1] * Lp * 0.5], [root[0] + w, root[1] - SO.w(2)]];
    f.raw(`<path d="${SO.sm(sh)}" fill="#c4dcea" stroke="#3e6078" stroke-width="${SO.w(2)}" stroke-linejoin="round"/><path d="M${f1(root[0] - w * 0.3)} ${f1(root[1] + SO.w(1))} L${f1(tip[0] * 0.7 + root[0] * 0.3)} ${f1(tip[1] * 0.7 + root[1] * 0.3)}" stroke="#f6fbff" stroke-width="${SO.w(1.6)}" stroke-linecap="round"/>`); };
  icicle([-0.05, 0.183], 0.022, 7); icicle([-0.032, 0.179], 0.012, 5.5); icicle([0.046, 0.182], 0.017, 6.5); icicle([-0.014, 0.098], 0.011, 5); icicle([0.019, -0.022], 0.014, 5.5); icicle([-0.008, -0.028], 0.008, 4.5);
  return { noFx: true };
} });

// a small candle flame, inked and cel-banded: ember orange (178,86,26) outside, a yellow body, a pale core low in it; no
// reds. base: the wick tip (px); H, Wd: height and width (px); lean: the tip's sideways drift (px)
function flame(f, base, H, Wd, lean = 0) {
  const sh = (h, w, dy = 0) => { const b = [base[0], base[1] + dy]; return [[b[0], b[1] + w * 0.12], [b[0] - w * 0.5, b[1] - h * 0.16], [b[0] - w * 0.46, b[1] - h * 0.42], [b[0] - w * 0.2 + lean * 0.4, b[1] - h * 0.72], [b[0] + lean, b[1] - h], [b[0] + w * 0.2 + lean * 0.5, b[1] - h * 0.68], [b[0] + w * 0.44, b[1] - h * 0.38], [b[0] + w * 0.46, b[1] - h * 0.14]]; };
  f.raw(`<path d="${SO.sm(sh(H, Wd))}" fill="#b2561a" stroke="#4a2008" stroke-width="${SO.w(2.2)}" stroke-linejoin="round"/><path d="${SO.sm(sh(H * 0.8, Wd * 0.72, -H * 0.02))}" fill="#f0a840"/><path d="${SO.sm(sh(H * 0.52, Wd * 0.46, -H * 0.03))}" fill="#fce6a0"/><path d="${SO.sm(sh(H * 0.26, Wd * 0.26, -H * 0.02))}" fill="#fffbe8"/>`);
}

// ---- WRECKER'S LANTERN (Stormwrack Coast: Electrocute). Storm lantern, cracked green pane, salt-crusted, handle
// wrapped in tarred rope.
// 3D (rule 7): a square iron storm lantern (9 cm across, 27 cm to the top of its handle): a plinth base, four corner
// posts with a bottom and a top rail, four panes of green sea-glass, a hipped roof rising to a round cap and a
// finial, a wire bail hinged on the left and right faces of the roof, its top bound in tarred rope. Seen a little from
// above (tilt 12) and turned 36 degrees (yaw), so the front-left and front-right panes show, with the back panes and
// back posts seen through them. Inside, a tallow candle stub burns on the base: the light comes through the green glass
// (green-gold), and straight out through a missing shard at the front-left pane's lower corner, where the pane is cracked
// (three cracks run from the hole; each crack is a bright edge with a dark line beside it); through the hole the
// lantern's dark inside shows plain, warm-lit, the broken glass round it a bright jagged edge. Iron is shaded by
// reflection (envCol, a dark weathered-iron palette) mixed with the cel ramp, rust bleeding below the rails. Salt: a
// granular off-white crust heaped on the faces that look up (the plinth's ledge, the bottom rail, the roof's eaves, the
// cap's shoulder) and a dried salt film low on each pane (granular specks, below the candle's foot). The plinth and
// roof are pitted, with hard lit edges along the plinth's top and the eaves.
// Anchors: every part on the lantern's axis and its square (local metres, y up from the base); the candle on the base's
// centre; the flame on the wick; the bail's ends on the roof's side faces; the rope on the bail's top; salt on measured
// top edges. Layers: back posts and rails > back panes (inside) > candle, flame, glow > front panes (haze, crack, hole) >
// candle and flame again, dimmed (seen through the glass) > front posts and rails > plinth > roof (rust blooms) > cap >
// bail and rope > salt crusts > rust runs.
def('rl_wreckers_lantern', { size: 0.3, Yc: 0.14, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const r = K.rngOf(53), pose = { yaw: 36, tilt: 12 }, W = p => V.rot(p, pose), O = q(0, 0.0);
  const L = (x, y, z) => W([x * u, -y * u, z * u]), P = p => [O[0] + p[0], O[1] + p[1]], PL = (x, y, z) => P(L(x, y, z));
  const IRN = { smooth: true, specAt: 0.9, sky: '#4c5458', sky2: '#7a8286', mid: '#30353a', hor: '#121416', gnd: '#202426', gnd2: '#2a2e30', spec: '#e8ecec' };
  const im = SO.mat('#3e4244', 'metal', { lit: '#8a908e', shade: '#141618' });
  const ish = n => mix(envCol(n, IRN), mix('#16181a', '#7a8082', Math.pow(K.lumOf(n), 1.3)), 0.62);
  // a box (axis-aligned in the lantern's frame); returns its visible faces, each drawn with ink
  const box = (x0, x1, y0, y1, z0, z1, shade = ish, ink = 3.6) => { const fc = [
      [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]],
      [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]],
      [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]]];
    let g = ''; for (const F of fc) { const n = W([F[4][0], -F[4][1], F[4][2]]); if (n[2] <= 0.01) continue; const c = shade(n), pp = F.slice(0, 4).map(p => PL(...p)), d = SO.pd(pp);
      g += `<path d="${d}" fill="${rampFill(f, pp, c)}" stroke="${INK}" stroke-width="${SO.w(ink)}" stroke-linejoin="round"/>`; } f.raw(g); };
  const hw = 0.046, pw = 0.0045, yb = 0.022, yt = 0.152;   // half width at the posts, post half-size, bottom and top of the frame
  const corners = [[-hw, -hw], [hw, -hw], [hw, hw], [-hw, hw]], cz = c => L(c[0], 0, c[1])[2];
  const sorted = corners.slice().sort((a, b) => cz(a) - cz(b)), backC = sorted.slice(0, 2), frontC = sorted.slice(2);
  const post = ([x, z]) => box(x - pw, x + pw, yb, yt, z - pw, z + pw);
  const rail = (y0, y1, which) => { // the rails along each side, as thin boxes; which: 'back' | 'front'
    for (let k = 0; k < 4; k++) { const a = corners[k], b = corners[(k + 1) % 4], n = W([(a[0] + b[0]) / 2 > 0.001 ? 1 : (a[0] + b[0]) / 2 < -0.001 ? -1 : 0, 0, (a[1] + b[1]) / 2 > 0.001 ? 1 : (a[1] + b[1]) / 2 < -0.001 ? -1 : 0]);
      if ((n[2] > 0) !== (which === 'front')) continue; const x0 = Math.min(a[0], b[0]) - (a[0] === b[0] ? 0.003 : 0), x1 = Math.max(a[0], b[0]) + (a[0] === b[0] ? 0.003 : 0), z0 = Math.min(a[1], b[1]) - (a[1] === b[1] ? 0.003 : 0), z1 = Math.max(a[1], b[1]) + (a[1] === b[1] ? 0.003 : 0);
      box(x0, x1, y0, y1, z0, z1); } };
  // the faces of the lantern's square at the pane height, each with its outward normal
  const sides = [0, 1, 2, 3].map(k => { const a = corners[k], b = corners[(k + 1) % 4], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = W([Math.sign(Math.round(m[0] * 1000)), 0, Math.sign(Math.round(m[1] * 1000))]); return { a, b, n, front: n[2] > 0 }; });
  const paneQ = (s, y0, y1) => [PL(s.a[0], y0, s.a[1]), PL(s.b[0], y0, s.b[1]), PL(s.b[0], y1, s.b[1]), PL(s.a[0], y1, s.a[1])];
  // 1. back posts and rails, then the back panes seen from inside (dark sea-glass catching the candle)
  backC.forEach(post); rail(yb, yb + 0.01, 'back'); rail(yt - 0.01, yt, 'back');
  for (const s of sides.filter(s => !s.front)) { const d = SO.pd(paneQ(s, yb + 0.01, yt - 0.01)); f.raw(`<path d="${d}" fill="#1e3a2c"/><path d="${d}" fill="#4e8a5a" opacity="0.35"/>`); }
  // the base's floor inside (seen through the glass), the candle stub on it, the flame and its glow
  f.raw(`<path d="${SO.pd([PL(-hw, yb + 0.002, -hw), PL(hw, yb + 0.002, -hw), PL(hw, yb + 0.002, hw), PL(-hw, yb + 0.002, hw)])}" fill="#2a2a20"/>`);
  const cB = PL(0, yb, 0), ct = Math.sin(12 * Math.PI / 180), Fc = p => p.map(([x, y]) => [cB[0] + x, cB[1] + y]);
  const cand = SO.lathe(f, Fc, [[0.012 * u, -0.056 * u], [0.0135 * u, -0.05 * u], [0.014 * u, -0.006 * u], [0.017 * u, 0]], { mat: SO.mat('#d8c89a', 'wax', { lit: '#fff4d0', shade: '#8a7448' }), t: ct, top: 'open', lip: SO.w(3), inside: '#b09a62' });
  // wax run down the candle's lit front from its rim
  for (const [x, len] of [[-0.5, 0.018], [0.25, 0.03]]) { const top = [cB[0] + x * 0.013 * u, cB[1] - 0.054 * u], bot = [top[0] + SO.w(1), top[1] + len * u]; f.raw(`<path d="M${f1(top[0])} ${f1(top[1])} L${f1(bot[0])} ${f1(bot[1])}" stroke="#4a3a20" stroke-width="${SO.w(7.5)}" stroke-linecap="round"/><path d="M${f1(top[0])} ${f1(top[1])} L${f1(bot[0])} ${f1(bot[1])}" stroke="#f2e6c4" stroke-width="${SO.w(4.5)}" stroke-linecap="round"/>`); }
  const wick = [cB[0] + SO.w(1), cB[1] - 0.058 * u];
  f.raw(`<path d="M${f1(wick[0])} ${f1(wick[1] + SO.w(4))} l${SO.w(1)} ${SO.w(-6)}" stroke="#1a120a" stroke-width="${SO.w(3)}" stroke-linecap="round"/>`);
  const gid = `rlwg${f.o.seed}`; f.defs.push(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${f1(wick[0])}" cy="${f1(wick[1] - 0.02 * u)}" r="${f1(0.085 * u)}"><stop offset="0" stop-color="#fff4c0" stop-opacity="1"/><stop offset="0.35" stop-color="#f0d070" stop-opacity="0.7"/><stop offset="0.75" stop-color="#c88a30" stop-opacity="0.25"/><stop offset="1" stop-color="#b2561a" stop-opacity="0"/></radialGradient>`);
  const inside = SO.pd([PL(-hw, yb, -hw), PL(hw, yb, -hw), PL(hw, yt, -hw), PL(-hw, yt, -hw), PL(-hw, yt, hw), PL(-hw, yb, hw), PL(hw, yb, hw), PL(hw, yt, hw), PL(hw, yt, -hw)]);
  const winD = sides.filter(s => s.front).map(s => SO.pd(paneQ(s, yb, yt))).join(' ');
  f.raw(`<g ${SO.clipTo(f, winD)}><circle cx="${f1(wick[0])}" cy="${f1(wick[1] - 0.02 * u)}" r="${f1(0.085 * u)}" fill="url(#${gid})"/></g>`);
  flame(f, [wick[0] + SO.w(1), wick[1] - SO.w(3)], 0.042 * u, 0.02 * u, SO.w(2));
  // 3. the front panes: green sea-glass over the inside; a salt haze rising from each pane's foot to an uneven tide line;
  // light streaks; on the front-left pane a missing shard at its lower outer corner and three cracks running from it
  const fronts = sides.filter(s => s.front).sort((a, b) => PL(a.a[0], 0, a.a[1])[0] + PL(a.b[0], 0, a.b[1])[0] - PL(b.a[0], 0, b.a[1])[0] - PL(b.b[0], 0, b.b[1])[0]);
  fronts.forEach((s, idx) => {
    // pane-local point: along 0..1 (left to right on screen), height y (m)
    const lr = PL(s.a[0], 0, s.a[1])[0] < PL(s.b[0], 0, s.b[1])[0] ? [s.a, s.b] : [s.b, s.a], pp = (t, y) => PL(lr[0][0] + (lr[1][0] - lr[0][0]) * t, y, lr[0][1] + (lr[1][1] - lr[0][1]) * t);
    const quad = [pp(0, yb + 0.008), pp(1, yb + 0.008), pp(1, yt - 0.008), pp(0, yt - 0.008)], d = SO.pd(quad), lit = K.lumOf(s.n);
    let hole = null; if (idx === 0) hole = [pp(0.02, yb + 0.012), pp(0.36, yb + 0.012), pp(0.27, yb + 0.03), pp(0.16, yb + 0.05), pp(0.06, yb + 0.044), pp(0.02, yb + 0.06)];
    const glassD = hole ? d + ' ' + SO.pd(hole) : d;
    let g = `<path d="${glassD}" fill="${mix('#2e6a40', '#7cbc8a', lit * 0.5)}" opacity="0.5" fill-rule="evenodd"/>`;
    // the salt haze: dried spray low on the pane only (below the candle's foot): a thin pale film at the very bottom and
    // granular salt specks thinning upward, no line along its top
    const hid = `rlwh${f.o.seed}_${idx}`;
    f.defs.push(`<linearGradient id="${hid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(pp(0.5, yb + 0.008)[1])}" x2="0" y2="${f1(pp(0.5, yb + 0.02)[1])}"><stop offset="0" stop-color="#e8e6da" stop-opacity="0.6"/><stop offset="1" stop-color="#e8e6da" stop-opacity="0"/></linearGradient>`);
    g += `<path d="${SO.pd([pp(0, yb + 0.008), pp(1, yb + 0.008), pp(1, yb + 0.02), pp(0, yb + 0.02)])}" fill="url(#${hid})"/>`;
    for (let k = 0; k < 70; k++) { const t = r(), hh = yb + 0.009 + Math.pow(r(), 2.2) * 0.03, p = pp(t, hh), z = SO.w(0.7 + r() * r() * 2.2); g += `<rect x="${f1(p[0] - z / 2)}" y="${f1(p[1] - z / 2)}" width="${f1(z)}" height="${f1(z * (0.6 + r() * 0.6))}" fill="#f0eee6" opacity="${f1(0.4 + r() * 0.5)}" transform="rotate(${f1(r() * 90)} ${f1(p[0])} ${f1(p[1])})"/>`; }
    // reflections: a broad pale streak and a thin one, slanting, on each pane (the window catching the sky)
    g += `<path d="${SO.pd([pp(0.12, yt - 0.01), pp(0.3, yt - 0.01), pp(0.2, yb + 0.07), pp(0.06, yb + 0.07)])}" fill="#e8f4ea" opacity="${f1(0.12 + 0.2 * lit)}"/><path d="${SO.pd([pp(0.42, yt - 0.01), pp(0.47, yt - 0.01), pp(0.37, yb + 0.09), pp(0.33, yb + 0.09)])}" fill="#f4fbf6" opacity="${f1(0.1 + 0.2 * lit)}"/>`;
    if (hole) { // the cracks from the hole's corner: each a bright edge with a dark line beside it, branching once
      const c0 = pp(0.27, yb + 0.03), c1 = pp(0.16, yb + 0.05), cr = [[c0, pp(0.5, yb + 0.06), pp(0.72, yb + 0.058), pp(0.96, yb + 0.08)], [c1, pp(0.28, yb + 0.085), pp(0.33, yb + 0.115), pp(0.46, yb + 0.126)], [c1, pp(0.12, yb + 0.09), pp(0.18, yb + 0.112)], [pp(0.33, yb + 0.115), pp(0.25, yb + 0.124)]];
      for (const c of cr) g += `<path d="${SO.pd(c, false)}" stroke="#0e2014" stroke-width="${SO.w(2.6)}" fill="none" stroke-linejoin="round"/><path d="${SO.pd(c.map(p => [p[0] - SO.w(1.4), p[1] - SO.w(1)]), false)}" stroke="#eef8f0" stroke-width="${SO.w(1.4)}" fill="none" stroke-linejoin="round" opacity="0.9"/>`;
      // through the hole: no glass, so the lantern's dark inside shows plain (no green), lit warm by the candle; the broken
      // glass round it a bright jagged edge with a dark line behind
      // through the hole there is no glass: the lantern's inside plain (not green), dim warm grey lit by the candle from the
      // right, and the back-left corner post standing in it; the broken glass round it a bright jagged edge
      const hd = SO.pd(hole), hg = `rlwhg${f.o.seed}`, bp = backC.slice().sort((p1, p2) => PL(p1[0], 0, p1[1])[0] - PL(p2[0], 0, p2[1])[0])[0];
      f.defs.push(`<linearGradient id="${hg}" gradientUnits="userSpaceOnUse" x1="${f1(wick[0])}" y1="0" x2="${f1(hole[0][0])}" y2="0"><stop offset="0" stop-color="#8a7c66"/><stop offset="1" stop-color="#3a3630"/></linearGradient>`);
      const pb = PL(bp[0], yb, bp[1]), pt2 = PL(bp[0], yt, bp[1]), pwd = SO.w(9);
      g += `<g ${SO.clipTo(f, hd)}><path d="${hd}" fill="url(#${hg})"/><path d="${SO.pd([[pb[0] - pwd, pb[1]], [pb[0] + pwd, pb[1]], [pt2[0] + pwd, pt2[1]], [pt2[0] - pwd, pt2[1]]])}" fill="#2a2e30" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="M${f1(pb[0] + pwd * 0.5)} ${f1(pb[1])} L${f1(pt2[0] + pwd * 0.5)} ${f1(pt2[1])}" stroke="#8a9496" stroke-width="${SO.w(1.6)}"/></g><path d="${hd}" fill="none" stroke="#0a0806" stroke-width="${SO.w(3.4)}" stroke-linejoin="round"/><path d="${SO.pd(hole.slice(1, 6).map(p => [p[0] + SO.w(0.6), p[1] - SO.w(1)]), false)}" stroke="#ffffff" stroke-width="${SO.w(2)}" fill="none" stroke-linejoin="round"/>`; }
    // the candle's light through the glass: a warm green-gold bloom round the flame, brightest at its height
    g += `<g ${SO.clipTo(f, glassD)}><circle cx="${f1(wick[0])}" cy="${f1(wick[1] - 0.018 * u)}" r="${f1(0.07 * u)}" fill="url(#${gid})" opacity="0.55"/></g>`;
    f.raw(g); });
  // the flame seen again through the glass (the panes dim it only a little)
  f.raw(`<g opacity="0.5"><path d="${SO.pd(cand.out)}" fill="#f0e2b8"/></g>`);
  f.raw(`<g opacity="0.7">`); flame(f, [wick[0] + SO.w(1), wick[1] - SO.w(3)], 0.042 * u, 0.02 * u, SO.w(2)); f.raw(`</g>`);
  // 4. front posts and rails (rust bleeding down from the bottom rail onto the plinth)
  frontC.forEach(post); rail(yb, yb + 0.01, 'front'); rail(yt - 0.01, yt, 'front');
  // the front posts: a hard highlight down each one's lit edge, and a few pits
  for (const c of frontC) { const e0 = PL(c[0] - pw, yb + 0.011, c[1] + pw), e1 = PL(c[0] - pw, yt - 0.011, c[1] + pw); f.raw(`<path d="M${f1(e0[0] + SO.w(1.6))} ${f1(e0[1])} L${f1(e1[0] + SO.w(1.6))} ${f1(e1[1])}" stroke="#d8dee0" stroke-width="${SO.w(2)}" stroke-linecap="round"/>`);
    for (let k = 0; k < 4; k++) { const p = PL(c[0], yb + 0.02 + r() * 0.1, c[1] + pw * 1.01), z = SO.w(1.2 + r() * 1.2); f.raw(`<ellipse cx="${f1(p[0] + (r() - 0.5) * SO.w(4))}" cy="${f1(p[1])}" rx="${f1(z)}" ry="${f1(z * 0.7)}" fill="#08090a" opacity="0.75"/>`); } }
  // the plinth: a low box a little wider than the frame, its ledge round the frame's foot
  box(-0.053, 0.053, 0.0, yb, -0.053, 0.053, ish, 5);
  // pitting and a hard lit edge on the plinth: the faces that show, pitted with small dark irregular pits (each with a
  // lit lower lip), and a bright edge where its top meets its front faces
  const pits = (faceD, pts3, n) => { let gg = ''; for (let k = 0; k < n; k++) { const a2 = r(), b2 = r(), p0 = pts3[0], p1 = pts3[1], p3 = pts3[3], p = [p0[0] + (p1[0] - p0[0]) * a2 + (p3[0] - p0[0]) * b2, p0[1] + (p1[1] - p0[1]) * a2 + (p3[1] - p0[1]) * b2], z = SO.w(1.2 + r() * 2.2);
      gg += `<path d="${SO.pd(Array.from({ length: 6 }, (_, j2) => { const t2 = j2 / 6 * Math.PI * 2; return [p[0] + Math.cos(t2) * z * (0.6 + r() * 0.6), p[1] + Math.sin(t2) * z * (0.5 + r() * 0.5)]; }))}" fill="#08090a" opacity="0.8"/><path d="M${f1(p[0] - z)} ${f1(p[1] + z * 0.6)} Q${f1(p[0])} ${f1(p[1] + z * 1.2)} ${f1(p[0] + z)} ${f1(p[1] + z * 0.6)}" stroke="#a8aeb0" stroke-width="${SO.w(0.9)}" fill="none" opacity="0.7"/>`; }
    f.raw(`<g ${SO.clipTo(f, faceD)}>${gg}</g>`); };
  const pl = 0.053;
  for (const sd of sides.filter(s2 => s2.front)) { const a2 = [sd.a[0] / hw * pl, sd.a[1] / hw * pl], b2 = [sd.b[0] / hw * pl, sd.b[1] / hw * pl], q4 = [PL(a2[0], yb, a2[1]), PL(b2[0], yb, b2[1]), PL(b2[0], 0, b2[1]), PL(a2[0], 0, a2[1])];
    pits(SO.pd(q4), q4, 10); f.raw(`<path d="${SO.pd([q4[0], q4[1]], false)}" stroke="#d4dadc" stroke-width="${SO.w(2.2)}" stroke-linecap="round"/>`); }
  // 5. the roof: four sloping faces from the eaves (wider than the frame) to the cap's foot
  const e = 0.056, tq = 0.016, yr0 = yt, yr1 = 0.194;
  const roofF = [[[-e, yr0, e], [e, yr0, e], [tq, yr1, tq], [-tq, yr1, tq], [0, 0.8, 1]], [[e, yr0, e], [e, yr0, -e], [tq, yr1, -tq], [tq, yr1, tq], [1, 0.8, 0]], [[e, yr0, -e], [-e, yr0, -e], [-tq, yr1, -tq], [tq, yr1, -tq], [0, 0.8, -1]], [[-e, yr0, -e], [-e, yr0, e], [-tq, yr1, tq], [-tq, yr1, -tq], [-1, 0.8, 0]]];
  let g = ''; for (const F of roofF) { const n = W(V.norm([F[4][0], -F[4][1], F[4][2]])); if (n[2] <= 0) continue; const c = mix(ish(n), '#101214', 0.18), pp = F.slice(0, 4).map(p => PL(...p)), d = SO.pd(pp); g += `<path d="${d}" fill="${rampFill(f, pp, c, 1.3)}" stroke="${INK}" stroke-width="${SO.w(4.5)}" stroke-linejoin="round"/>`; }
  f.raw(g);
  // pitting on the roof's faces, and hard lit edges along its eaves and the hips that face the key
  for (const F of roofF) { const n = W(V.norm([F[4][0], -F[4][1], F[4][2]])); if (n[2] <= 0) continue; const pp4 = F.slice(0, 4).map(p => PL(...p)); pits(SO.pd(pp4), pp4, 9);
    f.raw(`<path d="${SO.pd([pp4[0], pp4[1]], false)}" stroke="#c8ced0" stroke-width="${SO.w(2)}" stroke-linecap="round" opacity="0.85"/>`); }
  // weathering on the roof: rust blooms and dried salt dust in soft patches, clipped to the faces that show
  { const rd = roofF.filter(F => W(V.norm([F[4][0], -F[4][1], F[4][2]]))[2] > 0).map(F => SO.pd(F.slice(0, 4).map(p => PL(...p)))).join(' ');
    K.grime(f, r, rd, [[...PL(-0.03, 0.16, 0.05), SO.w(14)], [...PL(0.04, 0.162, 0.03), SO.w(12)], [...PL(0.05, 0.158, -0.02), SO.w(10)], [...PL(0.0, 0.175, 0.03), SO.w(9)]], '#7a3e1c', 0.45);
  }
  // the eaves' lip: a thin box band at the roof's foot
  box(-e - 0.002, e + 0.002, yt - 0.002, yt + 0.004, -e - 0.002, e + 0.002, ish, 3.6);
  // 6. the cap: a short vented drum, a cone and a knob, turned on the axis
  const capB = PL(0, yr1, 0), Fk = p => p.map(([x, y]) => [capB[0] + x, capB[1] + y]);
  SO.lathe(f, Fk, [[0.017 * u, -0.022 * u], [0.018 * u, -0.016 * u], [0.018 * u, -0.004 * u], [0.02 * u, 0]], { mat: im, t: ct, top: null });
  SO.lathe(f, Fk, [[0.0035 * u, -0.044 * u], [0.012 * u, -0.026 * u], [0.02 * u, -0.022 * u]], { mat: im, t: ct, top: null });
  SO.lathe(f, Fk, [[0.002 * u, -0.054 * u], [0.006 * u, -0.05 * u], [0.006 * u, -0.045 * u], [0.003 * u, -0.042 * u]], { mat: im, t: ct, top: null });
  // 7. the bail: a wire hoop hinged on the roof's left and right faces (x = +-e), its top bound in tarred rope
  const bail = Array.from({ length: 41 }, (_, k) => { const a = Math.PI * k / 40; return PL(Math.cos(a) * 0.06, yt + 0.006 + Math.sin(a) * 0.112, 0); });
  SO.tube(f, p => p, bail, SO.w(9), im);
  for (const k of [0, 40]) SO.rivet(f, bail[k], SO.w(7), im);
  // the rope: turns of tarred rope wound round the bail's top (each turn a lump across the wire, lit on its upper left)
  const rope = bail.slice(13, 28), tar = SO.mat('#2e241a', 'matte', { lit: '#6e5a40', shade: '#0e0a06' });
  SO.tube(f, p => p, rope, SO.w(20), tar);
  for (let k = 0; k < rope.length - 1; k++) { const a = rope[k], b = rope[k + 1], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l], w = SO.w(10), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], sk = [d[0] / l * SO.w(3.5), d[1] / l * SO.w(3.5)];
    f.raw(`<path d="M${f1(m[0] - n[0] * w - sk[0])} ${f1(m[1] - n[1] * w - sk[1])} Q${f1(m[0] + sk[0] * 0.8)} ${f1(m[1] + sk[1] * 0.8)} ${f1(m[0] + n[0] * w + sk[0])} ${f1(m[1] + n[1] * w + sk[1])}" stroke="#0a0604" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round"/><path d="M${f1(m[0] - n[0] * w * 0.7 - sk[0] - SO.w(2))} ${f1(m[1] - n[1] * w * 0.7 - sk[1])} Q${f1(m[0] + sk[0] * 0.3 - SO.w(2))} ${f1(m[1] + sk[1] * 0.3)} ${f1(m[0] - SO.w(1))} ${f1(m[1] - SO.w(2))}" stroke="#8a7458" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="${0.5 + 0.3 * r()}"/>`); }
  // a frayed tail end hanging from the binding
  const te = rope[rope.length - 1]; SO.tube(f, p => p, [te, [te[0] + SO.w(10), te[1] + SO.w(14)], [te[0] + SO.w(13), te[1] + SO.w(30)]], SO.w(8), tar);
  // 8. salt: a granular off-white crust heaped on the faces that look up, measured along their front edges
  // salt: uneven clumps along an edge (not a continuous piping): the edge split into runs where salt has gathered,
  // each a lumpy heap of its own height, grey-white with granular specks, a lit crest; a few short drips of salt-crust
  // hang from the front of the bigger clumps
  const salt = (pts, H, seed) => { const n = pts.length; let run = [];
    const flush = () => { if (run.length < 2) { run = []; return; } const m = run.length, hk = 0.6 + 0.8 * hash2(run[0], seed, 3), base = run.map(i => pts[i]);
      const top = base.map((p, j) => { const env = Math.pow(Math.sin(Math.PI * (j + 0.5) / m), 0.6), h = 1.7 * H * u * hk * env * (0.6 + 0.6 * noise2(run[j] * 1.7, seed, 47)); return [p[0], p[1] - h]; });
      const foot = base.map(p => [p[0], p[1] + SO.w(3)]), dd = SO.sm([...top, ...foot.slice().reverse()]);
      let gg = `<path d="${dd}" fill="#bcb8aa" stroke="#3e3a30" stroke-width="${SO.w(2.2)}" stroke-linejoin="round"/><g ${SO.clipTo(f, dd)}><path d="${SO.sm(top.map(p => [p[0], p[1] + SO.w(3)]), false)}" stroke="#eeebe2" stroke-width="${SO.w(4)}" fill="none"/>`;
      for (let q2 = 0; q2 < m * 3; q2++) { const j = Math.floor(r() * m), p = [base[j][0] + (r() - 0.5) * SO.w(6), (top[j][1] + base[j][1]) / 2 + (r() - 0.5) * SO.w(4)], s2 = SO.w(1 + r() * 2); gg += `<path d="M${f1(p[0] - s2)} ${f1(p[1])} L${f1(p[0])} ${f1(p[1] - s2)} L${f1(p[0] + s2 * 0.8)} ${f1(p[1] + s2 * 0.2)} Z" fill="${r() < 0.5 ? '#7a7466' : '#ffffff'}" opacity="0.75"/>`; }
      f.raw(gg + '</g>');
      if (m > 4 && hk > 0.9) { const j = Math.floor(m / 2), p = base[j], Ld = SO.w(6 + 6 * hash2(seed, run[0], 9)), w2 = SO.w(3); f.raw(`<path d="M${f1(p[0] - w2)} ${f1(p[1] + SO.w(1))} Q${f1(p[0] - w2 * 0.8)} ${f1(p[1] + Ld)} ${f1(p[0])} ${f1(p[1] + Ld + w2 * 0.6)} Q${f1(p[0] + w2 * 0.8)} ${f1(p[1] + Ld)} ${f1(p[0] + w2)} ${f1(p[1] + SO.w(1))} Z" fill="#c8c4b6" stroke="#3e3a30" stroke-width="${SO.w(1.6)}"/>`); }
      run = []; };
    for (let i = 0; i < n; i++) { if (noise2(i * 0.45, seed, 53) > 0.28) run.push(i); else flush(); } flush(); };
  const edgePts = (a, b, y, n = 14) => Array.from({ length: n + 1 }, (_, k) => PL(a[0] + (b[0] - a[0]) * k / n, y, a[1] + (b[1] - a[1]) * k / n));
  // the plinth's ledge in front of the frame, the bottom rail's top, the eaves; the front edges are the ones facing us
  const fe = sides.filter(s => s.front);
  for (const [k, s] of fe.entries()) { salt(edgePts([s.a[0] * 1.13, s.a[1] * 1.13], [s.b[0] * 1.13, s.b[1] * 1.13], yb), 0.006, 3 + k); }
  for (const [k, s] of fe.entries()) { salt(edgePts([s.a[0] * 1.03, s.a[1] * 1.03], [s.b[0] * 1.03, s.b[1] * 1.03], yb + 0.01, 10), 0.004, 7 + k); }
  for (const [k, s] of fe.entries()) { salt(edgePts([s.a[0] * 1.17, s.a[1] * 1.17], [s.b[0] * 1.17, s.b[1] * 1.17], yt + 0.006, 14).map(p => [p[0], p[1] - SO.w(1)]), 0.0045, 11 + k); }
  // rust bleeding down from the bottom rail's front corners onto the plinth's face (soft streaks, following gravity)
  for (const c of frontC) { const a = PL(c[0] * 1.02, yb, c[1] * 1.02); f.raw(`<path d="M${f1(a[0] - SO.w(3))} ${f1(a[1] + SO.w(4))} q${SO.w(-2)} ${SO.w(10)} ${SO.w(1)} ${SO.w(18)} l${SO.w(6)} 0 q${SO.w(1)} ${SO.w(-9)} ${SO.w(0)} ${SO.w(-18)} Z" fill="#7a3e1c" opacity="0.55"/>`); }
  return { noFx: true };
} });

// ---- HIVE QUEEN'S STINGER (Venom Spires: Neurotoxin). A long amber stinger, venom bead at the point, in a wax-sealed
// glass vial.
// 3D (rule 7): a stoppered glass vial (21 cm long, 4.8 cm across, a rounded foot, a shoulder, a neck with a flared
// lip), lying on a slant with its foot low on the left and its mouth high on the right (its axis 30 degrees up from
// level) and tipped a little toward us (its round sections show as ellipses, minor/major 0.3). A cork is pushed into the
// neck and stands proud of the flared lip; dark beeswax seals the cork's end and has run down the cork's sides in two
// runs toward the lip, the lower ending in a short hanging bead.
// Inside, the stinger lies along the vial's lower wall (gravity): a long tapering spike of translucent amber (glowing
// thin edges, a darker core, faint segment rings), its torn root (a dull, lumpy, fleshy scrap of the venom sac with two
// short shreds) toward the neck, its point near the foot, a row of small backward barbs (uneven) along
// its upper edge near the point, and a bead of venom (pale toxic green, glossy) at the point, resting on the glass. Glass is drawn as
// glass: a faint green tint, darker walls at its edges (the thickness seen edge-on), a bright highlight down its lit
// (upper) side, a small one on the foot, the flared lip a glass ring round the cork (its near half a bright edge in front).
// Anchors: everything in the vial's axis frame (x along the axis from the foot, y across it, metres); the stinger lies
// on the lower wall (its lower edge a wall thickness above the wall); the bead sits at its point, flattened where it
// touches the wall; the cork in the neck's measured radius; the wax cap on the cork's end, its runs along the cork's
// measured surface. Layers: back glass > stinger (shaft, barbs, shine, root) > bead > front glass
// (tint, walls, highlights) > glass ink > lip ring > cork > lip's near edge > wax runs and bead > wax cap.
def('rl_hive_queens_stinger', { size: 0.27, Yc: 0.1, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const r = K.rngOf(67), ang = -30 * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang), k3 = 0.3;
  const O = q(-0.09, 0.05);
  // vial axis frame: x along the axis (m), y across it (m, + toward the vial's upper side) -> screen px
  const A = (x, y) => [O[0] + (x * ca + y * sa) * u, O[1] + (x * sa - y * ca) * u];
  const R = 0.024, Rn = 0.0155, Rl = 0.019, xs = 0.152, xn = 0.168, xl = 0.186, xe = 0.193;
  const prof = x => x < R ? Math.sqrt(Math.max(0, R * R - (R - x) ** 2)) : x < xs ? R : x < xn ? Rn + (R - Rn) * (1 + Math.cos(Math.PI * (x - xs) / (xn - xs))) / 2 : x < xl ? Rn : Rl;
  const N = 120, xsamp = Array.from({ length: N + 1 }, (_, i) => xe * i / N);
  const upper = xsamp.map(x => A(x, prof(x))), lower = xsamp.map(x => A(x, -prof(x)));
  const outline = [...upper, ...lower.slice().reverse()], vD = SO.sm(outline);
  // an ellipse across the axis at x with radius rr (its minor axis along the vial's axis)
  const ell = (x, rr, a0 = 0, a1 = Math.PI * 2, n = 36) => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n; return A(x + Math.cos(t) * rr * k3, Math.sin(t) * rr); });
  // 1. the back glass: the far wall seen through the vial, faint, its inner wall line darker
  f.raw(`<path d="${vD}" fill="#9cc4ac" opacity="0.16"/>`);
  // 2. the stinger on the lower wall: root toward the neck, point toward the foot
  const sx0 = 0.158, sx1 = 0.03, yAt = x => -R + 0.0045 + 0.0045 * Math.sin(Math.PI * (x - sx1) / (sx0 - sx1)) + (x > 0.13 ? (x - 0.13) * 0.18 : 0);
  const wAt = x => { const t = (x - sx1) / (sx0 - sx1); return 0.0013 + 0.0072 * Math.pow(Math.max(0, t), 0.7); };
  const sp = Array.from({ length: 41 }, (_, i) => sx1 + (sx0 - sx1) * i / 40);
  const amber = SO.mat('#a8561a', 'matte', { lit: '#f09a30', shade: '#401804' });
  const sUp = sp.map(x => A(x, yAt(x) + wAt(x))), sLo = sp.map(x => A(x, yAt(x) - wAt(x)));
  // amber chitin is translucent: light passes through its thin edges (a glowing amber rim), its thick core is darker
  // and richer; a crisp shine along its top edge, a warm glow along its lower edge (light through it), and faint
  // segment rings along the shaft, unevenly spaced, following its round section
  const stPts = [...sUp, A(sx0 + 0.004, yAt(sx0)), ...sLo.slice().reverse(), A(sx1 - 0.003, yAt(sx1) - 0.0006)], stD = SO.sm(stPts), gb = `rlsg${f.o.seed}`;
  f.defs.push(`<filter id="${gb}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${SO.w(1.6)}"/></filter>`);
  f.raw(`<path d="${stD}" fill="#d88a2c"/><g ${SO.clipTo(f, stD)}><path d="${SO.sm(sp.map(x => A(x, yAt(x) + wAt(x) * 0.05)), false)}" stroke="#7a3008" stroke-width="${SO.w(7)}" fill="none" filter="url(#${gb})"/><path d="${SO.sm(sp.slice(8).map(x => A(x, yAt(x) + wAt(x) * 0.1)), false)}" stroke="#4a1c04" stroke-width="${SO.w(3)}" fill="none" opacity="0.7" filter="url(#${gb})"/><path d="${SO.sm(sp.map(x => A(x, yAt(x) - wAt(x) * 0.85)), false)}" stroke="#ffc060" stroke-width="${SO.w(3)}" fill="none" opacity="0.9"/>`
    + sp.filter((_, i) => i > 3 && i < 39 && (i * 7) % 5 < 2).map(x => { const w = wAt(x), y = yAt(x); return `<path d="${SO.sm([A(x + 0.0012, y + w), A(x - 0.0008, y), A(x + 0.0012, y - w)], false)}" stroke="#5a2406" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.5"/>`; }).join('') + `</g><path d="${stD}" fill="none" stroke="#1e0c02" stroke-width="${SO.w(3.6)}" stroke-linejoin="round"/>`);
  f.raw(`<path d="${SO.sm(sp.slice(6, 37).map(x => A(x, yAt(x) + wAt(x) * 0.55)), false)}" stroke="#fff6e0" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.95"/>`);
  // the barbs: small backward hooks (pointing toward the root) along the upper edge near the point, uneven
  for (const [x, s] of [[0.045, 0.0026], [0.056, 0.0034], [0.068, 0.0038], [0.081, 0.0032], [0.093, 0.0024]]) { const b0 = A(x, yAt(x) + wAt(x) * 0.8), b1 = A(x + s * 1.3, yAt(x + s) + wAt(x + s) * 0.85), tip = A(x + s * 1.6, yAt(x) + wAt(x) + s * 0.9);
     f.raw(`<path d="${SO.pd([b0, tip, b1])}" fill="#8a3e0c" stroke="#1e0c02" stroke-width="${SO.w(2)}" stroke-linejoin="round"/>`); }
  // the torn root: a dull fleshy scrap of the venom sac still on it, soft and lumpy (no points), a torn fringe of two
  // short shreds trailing toward the neck, lit as a round lump
  const rootC = [sx0 + 0.003, yAt(sx0) + 0.0005], rp = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, rr = 0.0078 * (0.9 + 0.12 * Math.sin(i * 2.1) + 0.06 * Math.sin(i * 4.7)); return A(rootC[0] + Math.cos(a) * rr * 1.15, rootC[1] + Math.sin(a) * rr * 0.8); });
  const flesh = SO.mat('#7a6058', 'matte', { lit: '#bca094', shade: '#2e201c' });
  for (const [dy, L] of [[0.003, 0.009], [-0.002, 0.006]]) { const p0 = A(rootC[0] + 0.006, rootC[1] + dy), p1 = A(rootC[0] + 0.006 + L, rootC[1] + dy + 0.002); f.raw(`<path d="M${f1(p0[0])} ${f1(p0[1])} Q${f1((p0[0] + p1[0]) / 2)} ${f1((p0[1] + p1[1]) / 2 + SO.w(3))} ${f1(p1[0])} ${f1(p1[1])}" stroke="${INK}" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round"/><path d="M${f1(p0[0])} ${f1(p0[1])} Q${f1((p0[0] + p1[0]) / 2)} ${f1((p0[1] + p1[1]) / 2 + SO.w(3))} ${f1(p1[0])} ${f1(p1[1])}" stroke="#9a7c70" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/>`); }
  const rD = SO.sm(rp); f.raw(`<path d="${rD}" fill="none" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>` + litFill(f, rD, flesh, SO.w(3.5), { relief: 10 }));
  // 3. the venom bead at the point, resting against the glass wall below it (flattened where it touches), glossy
  const bc = A(sx1 - 0.0035, yAt(sx1) - 0.0008), br = 0.0046 * u, flat = A(sx1 - 0.0035, -R + 0.0012);
  const bead = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; let p = [bc[0] + Math.cos(a) * br * 1.08, bc[1] + Math.sin(a) * br]; if (p[1] > flat[1]) p = [p[0], flat[1] + (p[1] - flat[1]) * 0.25]; return p; });
  f.raw(`<path d="${SO.sm(bead)}" fill="#a4bc3c" stroke="#26300c" stroke-width="${SO.w(2.6)}"/><path d="${SO.sm(bead.slice(2, 11), false)}" stroke="#5a7018" stroke-width="${SO.w(3)}" fill="none" opacity="0.8"/><ellipse cx="${f1(bc[0] - br * 0.35)}" cy="${f1(bc[1] - br * 0.35)}" rx="${f1(br * 0.3)}" ry="${f1(br * 0.2)}" fill="#f4ffd8"/>`);
  // 4. the front glass: a faint tint, the walls darker along both edges (seen edge-on), highlights
  const wall = (side, w, op) => { const pts = xsamp.filter(x => x < xn).map(x => A(x, side * (prof(x) - w))); return `<path d="${SO.sm(pts, false)}" stroke="#4e7a62" stroke-width="${SO.w(5)}" fill="none" opacity="${op}"/>`; };
  let g = `<path d="${vD}" fill="#b8dcc6" opacity="0.14"/>` + wall(1, 0.0028, 0.55) + wall(-1, 0.0028, 0.7);
  // the foot's inner wall (the rounded end's thickness)
  g += `<path d="${SO.sm(Array.from({ length: 21 }, (_, i) => { const a = Math.PI / 2 + Math.PI * i / 20; return A(R + Math.cos(a) * (R - 0.003), Math.sin(a) * (R - 0.003)); }), false)}" stroke="#4e7a62" stroke-width="${SO.w(4)}" fill="none" opacity="0.6"/>`;
  // highlights: a long bright streak down the upper (lit) side, a soft broad one beside it, a small one on the foot
  g += `<path d="${SO.sm([0.03, 0.06, 0.1, 0.14].map(x => A(x, prof(x) * 0.62)), false)}" stroke="#ffffff" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
  g += `<path d="${SO.sm([0.04, 0.08, 0.12].map(x => A(x, prof(x) * 0.35)), false)}" stroke="#eaf6ee" stroke-width="${SO.w(10)}" fill="none" stroke-linecap="round" opacity="0.22"/>`;
  g += `<path d="${SO.sm([A(0.012, 0.012), A(0.006, 0.004), A(0.006, -0.004)], false)}" stroke="#ffffff" stroke-width="${SO.w(3.2)}" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  g += `<path d="${SO.sm([0.06, 0.1, 0.135].map(x => A(x, -prof(x) * 0.8)), false)}" stroke="#d8ece0" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  f.raw(`<g ${SO.clipTo(f, vD)}>${g}</g>`);
  f.raw(`<path d="${vD}" fill="none" stroke="${INK}" stroke-width="${SO.w(5.5)}" stroke-linejoin="round"/>`);
  // 5. the neck's flared lip (a glass ring: its far half behind the cork), the cork pushed into it standing proud, the
  // lip's near half in front of the cork as a thin bright glass edge
  f.raw(`<path d="${SO.sm(ell(xl, Rl))}" fill="#b8dcc6" fill-opacity="0.3" stroke="${INK}" stroke-width="${SO.w(3.4)}"/>`);
  const cork = SO.mat('#a07a4a', 'matte', { lit: '#d4b080', shade: '#4a3218' }), xc0 = xl - 0.003, xc1 = 0.206, Rc = 0.0142;
  const ckD = SO.sm([...ell(xc1, Rc, -Math.PI / 2, Math.PI / 2, 18), ...ell(xc0, Rc, Math.PI / 2, Math.PI * 1.5, 18)]);
  f.raw(`<path d="${ckD}" fill="none" stroke="${INK}" stroke-width="${SO.w(9)}" stroke-linejoin="round"/>` + litFill(f, ckD, cork, SO.w(4), { relief: 8 }));
  K.grime(f, r, ckD, Array.from({ length: 12 }, () => [...A(xc0 + r() * (xc1 - xc0), (r() - 0.5) * Rc * 1.6), SO.w(1 + r() * 2)]), '#2a1a0a', 0.6);
  f.raw(`<path d="${SO.sm(ell(xl, Rl, -Math.PI / 2, Math.PI / 2, 18), false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(5)}"/><path d="${SO.sm(ell(xl, Rl, -Math.PI * 0.42, Math.PI * 0.3, 14), false)}" fill="none" stroke="#e8f6ee" stroke-width="${SO.w(2.2)}" stroke-linecap="round"/>`);
  // 6. the wax: dark beeswax sealed over the cork's end (a lumpy dome), run down the cork's sides in two runs that follow
  // its surface toward the lip; the lower one ends in a short bead hanging under the cork (F25)
  const wax = SO.mat('#2c1e10', 'wax', { lit: '#7a5a38', shade: '#0c0804' });
  for (const [yk, x1] of [[-0.95, xc1 - 0.016], [0.1, xc1 - 0.011]]) { const path = Array.from({ length: 7 }, (_, i) => A(xc1 - 0.002 - (xc1 - 0.002 - x1) * i / 6, Rc * yk * (yk < 0 ? 1 : 1)));
    const Wd = t => SO.w(5.5 * (1 - 0.35 * t)), L2 = sideLine(path, Wd, () => -1), R2 = sideLine(path, Wd, () => 1), e2 = path[path.length - 1], dirE = [e2[0] - path[4][0], e2[1] - path[4][1]], dl = Math.hypot(...dirE);
    const tipP = [e2[0] + dirE[0] / dl * SO.w(4), e2[1] + dirE[1] / dl * SO.w(4)];
    f.raw(`<path d="${SO.sm([...L2, tipP, ...R2.slice().reverse()])}" fill="${wax.mid}" stroke="${INK}" stroke-width="${SO.w(2.8)}" stroke-linejoin="round"/><path d="${SO.sm(path.slice(1, -1).map(p => [p[0] - SO.w(1), p[1] - SO.w(1.5)]), false)}" stroke="#a88660" stroke-width="${SO.w(1.4)}" fill="none" stroke-linecap="round" opacity="0.85"/>`);
    if (yk < 0) { const z = SO.w(4.5), hb = [tipP[0] - SO.w(1), tipP[1]]; f.raw(`<path d="M${f1(hb[0] - z)} ${f1(hb[1] - SO.w(3))} Q${f1(hb[0] - z * 1.05)} ${f1(hb[1] + z * 1.5)} ${f1(hb[0])} ${f1(hb[1] + z * 1.6)} Q${f1(hb[0] + z * 1.05)} ${f1(hb[1] + z * 1.5)} ${f1(hb[0] + z)} ${f1(hb[1] - SO.w(3))} Z" fill="${wax.mid}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="M${f1(hb[0] - z * 0.4)} ${f1(hb[1] + z * 0.2)} Q${f1(hb[0] - z * 0.45)} ${f1(hb[1] + z * 1)} ${f1(hb[0])} ${f1(hb[1] + z * 1.2)}" stroke="#a88660" stroke-width="${SO.w(1.3)}" fill="none"/>`); } }
  const capPts = ell(xc1 + 0.0035, Rc * 1.12, 0, Math.PI * 2, 30).slice(0, -1).map((p, i) => { const c0 = A(xc1 + 0.0005, 0), k = 1 + 0.05 * Math.sin(i * 2.3) + 0.03 * Math.sin(i * 5.1); return [c0[0] + (p[0] - c0[0]) * k, c0[1] + (p[1] - c0[1]) * k]; });
  const capD = SO.sm(capPts); f.raw(`<path d="${capD}" fill="none" stroke="${INK}" stroke-width="${SO.w(9)}" stroke-linejoin="round"/>` + litFill(f, capD, wax, SO.w(4), { relief: 9 }));
  f.raw(`<path d="${SO.sm(ell(xc1 + 0.0045, Rc * 0.8, -Math.PI * 0.6, -Math.PI * 0.05, 10), false)}" stroke="#f0dcb4" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.9"/>`);
  return { noFx: true };
} });

// offset a centre line (px points) sideways by k(t) * half-width w(t): + to the left of the direction of travel
function sideLine(pts, w, k) { const n = pts.length; return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, t = i / (n - 1), off = w(t) * k(t);
  return [p[0] - d[1] / l * off, p[1] + d[0] / l * off]; }); }
// where two polylines cross (first crossing): [i, j, point]
function crossAt(A, B) { for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < B.length - 1; j++) { const p = A[i], r2 = [A[i + 1][0] - p[0], A[i + 1][1] - p[1]], q2 = B[j], s2 = [B[j + 1][0] - q2[0], B[j + 1][1] - q2[1]], den = r2[0] * s2[1] - r2[1] * s2[0]; if (Math.abs(den) < 1e-9) continue;
  const t = ((q2[0] - p[0]) * s2[1] - (q2[1] - p[1]) * s2[0]) / den, uu = ((q2[0] - p[0]) * r2[1] - (q2[1] - p[1]) * r2[0]) / den; if (t >= 0 && t <= 1 && uu >= 0 && uu <= 1) return [i, j, [p[0] + r2[0] * t, p[1] + r2[1] * t]]; } return null; }

// ---- ANTLER OF THE TORN SKY (Torn Sky: Discharge). A broken antler tine, pale bone veined with faint violet light,
// the break jagged.
// 3D (rule 7): the forked end of a great stag's antler snapped off the beam: a thick length of beam (4.4 cm at the
// break) rising to the upper right and tapering to a polished point, a clearly shorter tine branching off its left side
// at 42% and curving up (both points paler and smoother, the beam browner toward the break).
// The whole fork is shaded as one fused round form (its silhouette lit as a height field and cut into cel bands:
// litFill), so the crotch has no seam; a glint near each point. The fork is seen from its side (both prongs in the picture plane, the beam leaning 30 degrees right). The break
// was snapped across: a ragged end, the cortex broken off at uneven lengths all across (no point); above that edge the
// broken end face shows, tipped toward us: a pale cortex rim round a grey-brown spongy core, darker under the upper edge,
// riddled with pores (each a dark upper wall and a lit lower lip). Irregular longitudinal ridges and pitting run the
// whole beam, a darker shadow band along its underside. The shading
// is chalky bone, the shadow side a cool grey-beige; the whole antler lies leaning (picture turned 32 degrees), the tine
// standing up off the beam; violet is in the veins only. Low irregular bumps on the lower beam (each a shadowed underside and a faint lit edge, no fill); the tine's base
// flares wide into the beam. Faint violet light runs in veins through it like lightning frozen in it: a main
// up the beam, a branch forking off it below the crotch and running diagonally up into the tine, a third short one;
// each a jagged ribbon of varying width with a soft bloom and a pale core (F16).
// Anchors: the beam's centre line; the tine leaves it at 42% of its length; the outline is the union of the two tapered
// prongs (the crotch where the beam's left edge meets the tine's right edge is measured); ridges, nodules and veins
// follow the centre lines; the broken face on the beam's foot. Layers: body (litFill, splinters in its outline) > tone
// toward the base, paler points > glints > ridges and grain > nodules > veins > broken face, blade splinter > ink.
def('rl_antler_of_the_torn_sky', { size: 0.29, Yc: 0.12, look: 0.1, set: { rot: 32 }, draw({ f, u, q }) {
  const r = K.rngOf(113);
  const beam = crPath([[-0.05, 0.0], [-0.03, 0.05], [-0.004, 0.1], [0.026, 0.15], [0.052, 0.2], [0.066, 0.25], [0.06, 0.29], [0.044, 0.322]].map(p => q(...p)), 8);
  const bw = t => (0.03 * Math.pow(1 - t, 0.6) + 0.002) * u * (t < 0.42 ? 1 + 0.09 * (noise2(t * 38, 1, 5) - 0.5) * 2 * (1 - t / 0.42) : 1);
  const tb = 0.42, jb = beam[Math.round(tb * (beam.length - 1))];
  const tine = crPath([[0, 0], [-0.028, 0.01], [-0.046, 0.03], [-0.054, 0.058], [-0.05, 0.084]].map(([x, y]) => [jb[0] + x * u, jb[1] - y * u]), 8);
  const tw = t => (0.0125 * Math.pow(1 - t, 0.65) + 0.0014) * u * (1 + 1.3 * Math.exp(-t / 0.09));   // flaring into the beam at its base
  const bL = sideLine(beam, t => bw(t), () => -1), bR = sideLine(beam, t => bw(t), () => 1), tL = sideLine(tine, t => tw(t), () => -1), tR = sideLine(tine, t => tw(t), () => 1);   // L, R: the screen-left and screen-right edges
  // the crotch: where the beam's left edge meets the tine's right edge; the tine's left edge rejoins the beam's left edge below
  const cA = crossAt(bL, tR), cB = crossAt(bL, tL) || [Math.max(0, cA[0] - 10), 0, bL[Math.max(0, cA[0] - 10)]];
  const tip = (L, R, k) => { const e = L.length - 1, a = L[e], b = R[e], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [c[0] - L[e - 1][0] / 2 - R[e - 1][0] / 2, c[1] - L[e - 1][1] / 2 - R[e - 1][1] / 2], l = Math.hypot(...d) || 1; return [c[0] + d[0] / l * k, c[1] + d[1] / l * k]; };
  // the break: the beam was snapped across at a slant, so its end is an oblique cut face tipped toward us (a narrow,
  // ragged ellipse round the beam's foot), with one long splinter of the hard outer bone left standing down from its
  // right side. The outline's lower edge is the near half of that face, the splinter inserted in it.
  const b0L = bL[0], b0R = bR[0], c0 = beam[0], dU = (() => { const d = [beam[4][0] - beam[0][0], beam[4][1] - beam[0][1]], l = Math.hypot(...d); return [d[0] / l, d[1] / l]; })();
  // the end plane lies inside the beam's silhouette: a narrow slanted oval (its left end higher: the snap ran at a
  // slant) no wider than the beam, its near (lower) rim the silhouette's lower edge; one splinter of cortex continues
  // the beam's right edge down past the plane, its inner edge tearing back up to the rim
  // the break profile across the beam's foot, left to right (t 0..1): explicit stepped shards (h: how far each piece of
  // cortex stands down past the face, px), and one long torn sliver at t 0.64..0.86 with a broken tip
  const bp = t => [b0L[0] + (b0R[0] - b0L[0]) * t, b0L[1] + (b0R[1] - b0L[1]) * t], dn = [-dU[0], -dU[1]], at3 = (t, h, side = 0) => { const p0 = bp(t), pr = [b0R[0] - b0L[0], b0R[1] - b0L[1]], pl = Math.hypot(...pr); return [p0[0] + dn[0] * SO.w(h) + pr[0] / pl * SO.w(side), p0[1] + dn[1] * SO.w(h) + pr[1] / pl * SO.w(side)]; };
  // the break: three pointed splinters of cortex of different lengths standing down from the beam's foot (a short one
  // at the left, a long flat blade-like one left of centre whose tip is snapped off blunt, a middling one at the right),
  // and between them the broken face set back up inside the beam (its lower edge recessed)
  // the break: a ragged end (no point): the cortex broken off at uneven lengths all across, the longest shard a third
  // of the way across; the broken end face shows above it (drawn below)
  const brkP = [[0, 0], [0.1, 5], [0.24, 14], [0.3, 11], [0.4, 30], [0.47, 25], [0.58, 12], [0.7, 17], [0.76, 10], [0.9, 4], [1, 0]];
  const brk = brkP.map(([t, h]) => at3(t, h));
  const faceDep = t => 48 + 6 * Math.sin(t * 11) + 6 * hash2(Math.floor(t * 6), 2, 7);
  const outline = [...bR.slice(1), tip(bL, bR, SO.w(4)), ...bL.slice(cA[0] + 1).reverse(), cA[2], ...tR.slice(cA[1] + 1), tip(tL, tR, SO.w(4)), ...tL.slice(cB[1] + 1).reverse(), cB[2], ...bL.slice(1, cB[0] + 1).reverse(), ...brk];
  // chalky bone: each prong shaded as a round rod in hard cel strips across it (lit on the left, a core shadow and a
  // reflected light on the right); the tine's strips are drawn only outside the beam, so the crotch is one fused form
  // with no seam
  const bone = SO.mat('#c6c0b4', 'matte', { lit: '#f4f0e8', shade: '#8a857c', hatch: 0.3 });
  const bodyD = SO.sm(outline);
  let g = litFill(f, bodyD, bone, SO.w(11), { relief: 22, el: 30, cols: [mix(bone.sh, '#000000', 0.25), bone.sh, mix(bone.sh, bone.mid, 0.5), bone.mid, mix(bone.mid, bone.lit, 0.5), bone.lit] });
  // toward the break the antler is browner and rougher; the points are paler and polished
  const gid = `rlag${f.o.seed}`, a0 = beam[0], a1 = beam[beam.length - 1];
  f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(a0[0])}" y1="${f1(a0[1])}" x2="${f1(a1[0])}" y2="${f1(a1[1])}"><stop offset="0" stop-color="#5a4430" stop-opacity="0.5"/><stop offset="0.35" stop-color="#6a5038" stop-opacity="0.12"/><stop offset="0.7" stop-color="#fffaf0" stop-opacity="0"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0.3"/></linearGradient>`);
  g += `<path d="${bodyD}" fill="url(#${gid})"/>`;
  const tid = `rlat${f.o.seed}`, t0p = tine[Math.floor(tine.length * 0.4)], t1p = tine[tine.length - 1];
  f.defs.push(`<linearGradient id="${tid}" gradientUnits="userSpaceOnUse" x1="${f1(t0p[0])}" y1="${f1(t0p[1])}" x2="${f1(t1p[0])}" y2="${f1(t1p[1])}"><stop offset="0" stop-color="#fffaf0" stop-opacity="0"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0.35"/></linearGradient>`);
  g += `<path d="${SO.sm([...tL.slice(Math.floor(tL.length * 0.4)), ...tR.slice(Math.floor(tR.length * 0.4)).reverse()])}" fill="url(#${tid})"/>`;
  // clear upper-left light: a chalky lit band down each prong's left edge, a darker cel band with hatching down its right
  // (the tine's bands masked off the beam, so the crotch stays one form)
  { const bandS = (Cc, w, k0, k1) => SO.pd([...sideLine(Cc, w, () => k0), ...sideLine(Cc, w, () => k1).reverse()]), mB = `rlamb${f.o.seed}`, D = SO.defs(f);
    f.defs.push(`<mask id="${mB}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="#fff"/><path d="${SO.sm([...bL, ...bR.slice().reverse()])}" fill="#000"/></mask>`);
    const bands = (Cc, w) => `<path d="${bandS(Cc, w, -0.98, -0.5)}" fill="#fbf6ec" opacity="0.5"/><path d="${bandS(Cc, w, 0.42, 1.0)}" fill="#6e6a64" opacity="0.4"/><path d="${bandS(Cc, w, 0.68, 1.0)}" fill="#5a5650" opacity="0.45"/>`;
    g += bands(beam, bw) + `<g mask="url(#${mB})">${bands(tine, tw)}</g>`; }
  // the polished points: a hard glint down the lit side near each tip
  g += `<path d="${SO.sm(sideLine(beam, bw, () => -0.55).slice(Math.floor(beam.length * 0.72), beam.length - 3), false)}" stroke="#ffffff" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round" opacity="0.9"/><path d="${SO.sm(sideLine(tine, tw, () => -0.55).slice(Math.floor(tine.length * 0.6), tine.length - 3), false)}" stroke="#ffffff" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round" opacity="0.9"/>`;
  // lengthwise ridges: long gently wandering furrows along each prong (a dark cut and a lit lip beside it), several,
  // of different lengths, fading out before the polished points; chalky grain: fine pale and dark specks over the bone
  for (const [Cc, w, k, t0, t1] of [[beam, bw, 0.3, 0.06, 0.4], [beam, bw, 0.14, 0.2, 0.72], [beam, bw, -0.06, 0.04, 0.3], [beam, bw, -0.22, 0.12, 0.82], [beam, bw, -0.42, 0.34, 0.6], [beam, bw, -0.6, 0.04, 0.45], [beam, bw, 0.52, 0.1, 0.55], [tine, tw, 0.3, 0.3, 0.65], [tine, tw, -0.25, 0.32, 0.75]]) { const n = Cc.length, Lg = sideLine(Cc, w, t => k + 0.07 * Math.sin(t * 17 + k * 9) + 0.04 * Math.sin(t * 43 + k * 5)).slice(Math.floor(t0 * n), Math.floor(t1 * n));
    g += `<path d="${SO.sm(Lg.map(p => [p[0] + SO.w(1.2), p[1] + SO.w(1.6)]), false)}" stroke="#f8f2e6" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.55"/><path d="${SO.sm(Lg, false)}" stroke="#3a3024" stroke-width="${SO.w(3)}" fill="none" opacity="0.7" stroke-linecap="round"/>`; }
  for (let k = 0; k < 70; k++) { const t = 0.03 + r() * 0.75, i = Math.floor(t * (beam.length - 1)), p = sideLine(beam, bw, () => (r() - 0.5) * 1.7)[i], z = SO.w(0.9 + r() * r() * 2.4);
    g += `<path d="${SO.pd(Array.from({ length: 5 }, (_, m) => { const t2 = m / 5 * Math.PI * 2; return [p[0] + Math.cos(t2) * z * (0.6 + r() * 0.6) * 1.6, p[1] + Math.sin(t2) * z * (0.5 + r() * 0.5)]; }))}" fill="#4e463c" opacity="0.55"/>`; }
  for (let k = 0; k < 260; k++) { const onB = r() < 0.75, Cc = onB ? beam : tine, w = onB ? bw : tw, t = r() * (onB ? 0.85 : 0.75), i = Math.floor(t * (Cc.length - 1)), p = sideLine(Cc, w, () => (r() - 0.5) * 1.9)[i], z = SO.w(0.6 + r() * r() * 1.8);
    g += `<rect x="${f1(p[0])}" y="${f1(p[1])}" width="${f1(z)}" height="${f1(z * 0.7)}" fill="${r() < 0.55 ? '#fbf6ec' : '#5a4c3a'}" opacity="${f1(0.35 + r() * 0.4)}"/>`; }
  f.raw(`<g ${SO.clipTo(f, bodyD)}>${g}</g>`);
  // pearling: raised bony nodules on the lower beam, clustered toward the break, uneven in size and spacing; together one
  // shape lit as round bumps (lit top, shadow below), with a fine ink
  { let gb = ''; for (let k = 0; k < 16; k++) { const t = 0.07 + Math.pow(r(), 1.4) * 0.3, i = Math.floor(t * (beam.length - 1)), p = sideLine(beam, bw, () => (r() - 0.5) * 1.4)[i], rr = SO.w(3 + r() * 4 * (1 - t * 2)), e = 0.6 + 0.5 * r();
      // a low bump: no fill of its own, only a soft dark crescent under its lower right and a faint lit arc on its upper left
      const arc = (a0, a1, k2) => Array.from({ length: 7 }, (_, j) => { const a2 = a0 + (a1 - a0) * j / 6; return [p[0] + Math.cos(a2) * rr * e * k2, p[1] + Math.sin(a2) * rr * k2 * 0.8]; });
      gb += `<path d="${SO.sm([...arc(-0.3, Math.PI * 0.85, 1.1), ...arc(Math.PI * 0.85, -0.3, 0.75)])}" fill="#5a5248" opacity="0.5"/><path d="${SO.sm(arc(Math.PI * 1.05, Math.PI * 1.6, 0.9), false)}" stroke="#faf6ee" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.6"/>`; }
    f.raw(`<g ${SO.clipTo(f, bodyD)}>${gb}</g>`); }
  // the veins of violet light: lightning frozen in the bone, from the break up each prong, branching; each a continuous
  // seam with a soft bloom, a violet body and a pale core
  const vid = `rlav${f.o.seed}`; f.defs.push(`<filter id="${vid}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${SO.w(5)}"/></filter>`);
  // a vein is lightning frozen in the bone (a Lichtenberg figure): a main channel wandering along its prong, with short
  // side branches forking off it at a slant and tapering, every one continuous
  const chan = (C, w, k0, t0, t1, amp, seed) => { const n = C.length, i0 = Math.floor(t0 * (n - 1)), i1 = Math.floor(t1 * (n - 1)); return sideLine(C, w, t => k0 + amp * (noise2(t * 16, seed, 61) - 0.5) * 2 + 0.12 * (noise2(t * 60, seed, 67) - 0.5)).slice(i0, i1 + 1).filter((_, i) => i % 2 === 0); };
  const tc = cA[0] / (beam.length - 1);
  const m0 = chan(beam, bw, -0.05, 0.0, 0.92, 0.35, 1), jI = Math.round(m0.length * (tb - 0.08)), tv = chan(tine, tw, 0.0, 0.22, 0.9, 0.3, 3);
  // the tine's vein forks off the beam's main vein below the crotch and runs up into the tine diagonally (no bar across)
  const mains = [m0, [m0[jI], ...tv], chan(beam, bw, 0.35, 0.02, tc - 0.04, 0.2, 2)];
  const vj = [...mains];
  mains.forEach((m, mi) => { for (let k = 0; k < (mi === 0 ? 4 : 2); k++) { const i = 2 + Math.floor(r() * (m.length - 6)), p = m[i], d = [m[i + 1][0] - m[i - 1][0], m[i + 1][1] - m[i - 1][1]], l = Math.hypot(...d) || 1, sg = r() < 0.5 ? 1 : -1, len = SO.w(14 + r() * 22);
      const dir = [d[0] / l * 0.8 + sg * -d[1] / l * 0.6, d[1] / l * 0.8 + sg * d[0] / l * 0.6]; vj.push([p, [p[0] + dir[0] * len * 0.5 + (r() - 0.5) * SO.w(4), p[1] + dir[1] * len * 0.5 + (r() - 0.5) * SO.w(4)], [p[0] + dir[0] * len, p[1] + dir[1] * len]]); } });
  // each vein is a tapering ribbon: widest where it leaves the break or its parent, thinning toward its end, and
  // narrower where it runs near a prong's edge (it wraps round the form there)
  const edgeK = (p) => { let best = 9; for (const [Cc, w] of [[beam, bw], [tine, tw]]) { for (let i = 0; i < Cc.length; i += 2) { const t = i / (Cc.length - 1), d = Math.hypot(p[0] - Cc[i][0], p[1] - Cc[i][1]) / w(t); if (d < best) best = d; } } return Math.max(0.25, Math.sqrt(Math.max(0, 1 - Math.min(1, best) ** 2))); };
  const ribbon = (v, w0, w1) => { const pts = v.flatMap((p, i) => i === 0 ? [p] : [[(v[i - 1][0] + p[0]) / 2 + (hash2(i, v.length, 71) - 0.5) * SO.w(7), (v[i - 1][1] + p[1]) / 2 + (hash2(i, v.length, 73) - 0.5) * SO.w(7)], p]), n = pts.length, Lr = [], Rr = []; pts.forEach((p, i) => { const a2 = pts[Math.max(0, i - 1)], b2 = pts[Math.min(n - 1, i + 1)], d = [b2[0] - a2[0], b2[1] - a2[1]], l = Math.hypot(...d) || 1, w = (w0 + (w1 - w0) * i / (n - 1)) * edgeK(p) * (0.55 + 0.9 * hash2(Math.floor(i / 2), n, 79));
      Lr.push([p[0] - d[1] / l * w, p[1] + d[0] / l * w]); Rr.push([p[0] + d[1] / l * w, p[1] - d[0] / l * w]); }); return SO.pd([...Lr, ...Rr.reverse()]); };
  let gv = ''; vj.forEach((v, i) => { gv += `<path d="${SO.sm(v, false)}" stroke="#a47cf0" stroke-width="${SO.w(i < 3 ? 9 : 5)}" fill="none" opacity="0.22" filter="url(#${vid})" stroke-linejoin="round"/>`; });
  vj.forEach((v, i) => { const w0 = SO.w(i < 3 ? 6.2 : 3.4), w1 = SO.w(i < 3 ? 1.6 : 0.8); gv += `<path d="${ribbon(v, w0, w1)}" fill="#7448c0"/><path d="${ribbon(v, w0 * 0.45, w1 * 0.4)}" fill="#f6f0ff"/>`; });
  f.raw(`<g ${SO.clipTo(f, bodyD)}>${gv}</g>`);
  // the cut face: a thin rim of hard outer bone (cortex) round a spongy core of chalky grey-brown honeycombed with
  // irregular pores; the core is not darker than the rim's value range (no eye: the face is a narrow, ragged oval, its
  // rim broken where the splinter tore away); its far edge a lit lip
  // the broken end face: the ragged end seen tipped toward us, a band between the break's lower edge and a ragged upper
  // edge. A pale rim of hard cortex runs round it; inside, the spongy core: grey-brown, darker toward the upper edge (under
  // the overhang), riddled with irregular pores, each pore a hollow with a dark upper wall and a lit lower lip.
  { const lo = brkP.map(([t, h]) => at3(t, h - 2)), hi = brkP.map(([t, h]) => at3(t, h - faceDep(t) - 4 * hash2(Math.round(t * 40), 5, 9))), fd = SO.pd([...lo, ...hi.slice().reverse()]);
    const cLo = brkP.slice(1, -1).map(([t, h]) => at3(t, h - 9)), cHi = brkP.slice(1, -1).map(([t, h]) => at3(t, h - faceDep(t) + 9)), cd = SO.pd([...cLo, ...cHi.slice().reverse()]);
    const mH = hi[Math.floor(hi.length / 2)], mL = lo[Math.floor(lo.length / 2)], hg = `rlahg${f.o.seed}`;
    f.defs.push(`<linearGradient id="${hg}" gradientUnits="userSpaceOnUse" x1="${f1(mH[0])}" y1="${f1(mH[1])}" x2="${f1(mL[0])}" y2="${f1(mL[1])}"><stop offset="0" stop-color="#4a4034"/><stop offset="0.55" stop-color="#8a7e6a"/><stop offset="1" stop-color="#a89c86"/></linearGradient>`);
    let sp = `<path d="${fd}" fill="#e4dccc"/><path d="${cd}" fill="url(#${hg})"/>`;
    for (let k = 0; k < 70; k++) { const t = 0.05 + r() * 0.9, i2 = brkP.findIndex(([tt]) => tt >= t), [, h0] = brkP[Math.max(1, i2)], p = at3(t, h0 - 11 - (faceDep(t) - 22) * r()), z = SO.w(1 + r() * r() * 2.6);
      const pts = Array.from({ length: 6 }, (_, m) => { const t2 = m / 6 * Math.PI * 2; return [p[0] + Math.cos(t2) * z * (0.6 + r() * 0.6), p[1] + Math.sin(t2) * z * (0.5 + r() * 0.5)]; });
      sp += `<path d="${SO.pd(pts)}" fill="#241e18"/><path d="M${f1(p[0] - z)} ${f1(p[1] + z * 0.6)} Q${f1(p[0])} ${f1(p[1] + z * 1.2)} ${f1(p[0] + z)} ${f1(p[1] + z * 0.6)}" stroke="#d8ceba" stroke-width="${SO.w(0.9)}" fill="none"/>`; }
    f.raw(`<g ${SO.clipTo(f, bodyD)}>${sp}</g><path d="${SO.pd(hi, false)}" stroke="#2a2218" stroke-width="${SO.w(2)}" fill="none" stroke-linejoin="miter"/><path d="${SO.pd(lo, false)}" stroke="#fbf6ec" stroke-width="${SO.w(1.4)}" fill="none" stroke-linejoin="miter" opacity="0.9"/>`); }
  f.raw(`<path d="${bodyD}" fill="none" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>`);
  return { noFx: true };
} });

// a round rod seen side-on along a screen centre line (a handle, a shaft, a spindle): the outline from the half-width
// w(t), shaded in strips across it as a cylinder lit by the key (each strip's normal turns from the left edge, through
// facing us, to the right edge), so the shading follows the form; o.col(n, t, a) overrides the colour (a: -1 left .. 1
// right); o.over(clipD) draws texture clipped to it; inked. Returns { L, R, d } (edges and outline path).
function rod2(f, C, w, m, o = {}) {
  const n = C.length, L = sideLine(C, w, () => -1), R = sideLine(C, w, () => 1), d = SO.sm([...L, ...R.slice().reverse()]), ST = o.strips || 14;
  let g = ''; for (let k = 0; k < ST; k++) { const a0 = -1 + 2 * k / ST, a1 = -1 + 2 * (k + 1) / ST, am = (a0 + a1) / 2;
    const s0 = sideLine(C, w, () => a0), s1 = sideLine(C, w, () => a1);
    // the strip's normal: sideways by am (screen side) and toward us by the rest; the side direction from the line's mid
    const mid = Math.floor(n / 2), dd = [C[Math.min(n - 1, mid + 1)][0] - C[mid - 1][0], C[Math.min(n - 1, mid + 1)][1] - C[mid - 1][1]], l = Math.hypot(...dd) || 1, sd = [-dd[1] / l, dd[0] / l];
    const nn = [sd[0] * -am, sd[1] * -am, Math.sqrt(Math.max(0, 1 - am * am))];   // -1 is the screen-left edge
    const c = o.col ? o.col(nn, 0.5, am) : K.celOf(m, K.lumOf(nn)); g += `<path d="${SO.pd([...s0, ...s1.slice().reverse()])}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1)}"/>`; }
  if (o.over) g += o.over(d);
  f.raw(`<g ${SO.clipTo(f, d)}>${g}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${SO.w(o.ink || 5)}" stroke-linejoin="round"/>`);
  return { L, R, d };
}

// ---- MIRE LADLE (Rotmire: Toxic Pools). Long wooden ladle, bowl stained green-black, peat on the handle.
// 3D (rule 7): a ladle carved from one piece of alder (35 cm long): a deep round bowl (8.6 cm across) and a long handle
// rising from the bowl's back rim to a carved knob. The ladle stands with its bowl level, seen from a little above (the
// bowl's mouth a narrow ellipse, minor/major 0.3, so it never reads as a dark disc in a ring: eye rule), the handle
// rising to the upper right and away. The bowl holds mire: black-green sludge with a dull sheen, brimming at the front
// and spilling over the lip in one thick drip that runs down the bowl's front and hangs. The wood is stained green-black
// from the rim down, opaque and darkest at the rim, fading down the belly (no hard tide line), two darker runs; the
// bowl is shaded smoothly as one turned form (litFill, no faceted bands) and its grain sweeps across its belly; the
// stain is soaked into the wood (no runs); the rim's thickness is carried right round the mouth; the spilt drip is lit as a thick glossy form with a shadow under its bead. Peat is
// stuck to the handle in two clods (each a heap of small dark lumps with long fibres lying across it, a few crumbs stuck
// beside it) where a muddy hand held it.
// Anchors: the bowl on its axis (FA.turned); the handle from the bowl's measured back-right rim point, along a screen
// line; the knob on the handle's end; the sludge at the bowl's measured fill level; the drip from the rim's measured
// front point down the bowl's measured front (b.at); the stain clipped to the bowl; the peat on the handle's measured
// centre line. Layers: handle (rod, grain, peat) > bowl (outside, grain, stain) > mouth (rim, inside, sludge) > spill
// and drip > one gas bubble (off to one side: no pair of marks that could read as a face).
def('rl_mire_ladle', { size: 0.31, Yc: 0.1, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const r = K.rngOf(151), t = 0.3, bx = -0.085, rim = 0.082, Rb = 0.043;
  const wood = SO.mat('#9c784a', 'matte', { lit: '#dcba84', shade: '#3a2614' });
  // the handle: from the bowl's back-right rim up and right to the knob
  const cx = q(bx, rim), rx = Rb * u, ry = Rb * u * t, a = -0.55, root = [cx[0] + Math.cos(a) * rx * 0.92, cx[1] + Math.sin(a) * ry * 0.92];
  const dir = [Math.cos(-0.66), Math.sin(-0.66)], Lh = 0.25 * u;
  const H = Array.from({ length: 80 }, (_, i) => { const s = i / 79; return [root[0] + dir[0] * Lh * s + Math.sin(s * Math.PI) * SO.w(-10), root[1] + dir[1] * Lh * s - Math.sin(s * Math.PI) * SO.w(6)]; });
  const hw = s => (s < 0.12 ? 0.0105 - 0.028 * s : s > 0.86 ? 0.0074 + 0.0036 * Math.sin(Math.PI * Math.min(1, (s - 0.86) / 0.12) * 0.6) : 0.0072 + 0.0008 * Math.sin(s * 9)) * u * (s > 0.955 ? Math.sqrt(Math.max(0.02, 1 - Math.pow((s - 0.955) / 0.045, 2))) : 1);
  const grainOver = cd => { let gg = ''; for (const k of [-0.6, -0.25, 0.1, 0.42, 0.7]) { const ln = sideLine(H, hw, s => k + 0.05 * Math.sin(s * 13 + k * 5)); gg += `<path d="${SO.sm(ln.slice(1, -2), false)}" stroke="#3a2614" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.45"/>`; } return gg; };
  const hd = rod2(f, H, hw, wood, { over: grainOver, ink: 5.5 });
  // peat: two clods smeared on the handle where a muddy hand held it: dark, crumbly, fibrous inside (short fibres drawn
  // within the clod, never standing out like legs), lighter crumbs at the edge, lying along the handle
  const peat = SO.mat('#2a1e12', 'matte', { lit: '#5e4a32', shade: '#0c0603' });
  for (const [s, sz] of [[0.36, 1.3], [0.6, 0.9]]) {
    // a clod: several small lumps heaped on the handle's top and squeezed round it, darkest where they meet; each lump
    // rounded by the light; fibres (pale dead root, dark moss) drawn into it; a few crumbs fallen on the handle below
    const lumps = []; for (let k = 0; k < 6; k++) { const t = s + (r() - 0.5) * 0.12 * sz, i = Math.round(t * (H.length - 1)), kk = -1.05 - r() * 0.9 * sz + (k > 3 ? 1.2 : 0), c = sideLine(H, hw, () => kk)[i], rr = hw(t) * (0.7 + 0.6 * r()) * sz;
      lumps.push(Array.from({ length: 10 }, (_, j) => { const a2 = j / 10 * Math.PI * 2, m = 0.75 + 0.45 * r(); return [c[0] + Math.cos(a2) * rr * m * 1.2, c[1] + Math.sin(a2) * rr * m]; })); }
    const ld = lumps.map(l => SO.sm(l)).join(' ');
    // a contact shadow cast on the handle under the clod (down and right, clipped to the handle)
    { const ci2 = Math.round(s * (H.length - 1)), c = H[ci2], csd = `rlpc${f.o.seed}_${Math.round(s * 100)}`; f.defs.push(`<filter id="${csd}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${SO.w(2.5)}"/></filter>`);
      f.raw(`<g ${SO.clipTo(f, hd.d)}><ellipse cx="${f1(c[0] + SO.w(6))}" cy="${f1(c[1] + SO.w(5))}" rx="${f1(SO.w(26) * sz)}" ry="${f1(SO.w(10))}" transform="rotate(${f1(Math.atan2(H[ci2 + 2][1] - c[1], H[ci2 + 2][0] - c[0]) * 180 / Math.PI)} ${f1(c[0] + SO.w(6))} ${f1(c[1] + SO.w(5))})" fill="#120a04" opacity="0.65" filter="url(#${csd})"/></g>`); }
    // crumbly edges: small chips breaking off round the clod's rim
    const chips = []; for (const l of lumps) for (let j = 0; j < 3; j++) { const p0 = l[Math.floor(r() * l.length)], z = SO.w(1.8 + r() * 2.2); chips.push(SO.pd(Array.from({ length: 5 }, (_, m) => { const a2 = m / 5 * Math.PI * 2 + r(); return [p0[0] + Math.cos(a2) * z * (0.6 + r() * 0.6), p0[1] + Math.sin(a2) * z * (0.5 + r() * 0.5)]; }))); }
    const ld2 = ld + ' ' + chips.join(' ');
    f.raw(`<path d="${ld2}" fill="none" stroke="${INK}" stroke-width="${SO.w(5.4)}" stroke-linejoin="round"/>` + litFill(f, ld2, SO.mat('#3e2c1a', 'matte', { lit: '#8a7050', shade: '#0a0602' }), SO.w(3), { relief: 14, el: 30 }));
    // fibres: long thin dead-root and moss strands lying across each clod and trailing a little past its edge, following
    // the handle's length (dull tan and near-black, many, uneven), never short marks
    const ci = Math.round(s * (H.length - 1)), dH = [H[Math.min(H.length - 1, ci + 2)][0] - H[ci - 2][0], H[Math.min(H.length - 1, ci + 2)][1] - H[ci - 2][1]], dl = Math.hypot(...dH), ux = [dH[0] / dl, dH[1] / dl], nx = [-ux[1], ux[0]];
    let gg = ''; for (let k = 0; k < 16; k++) { const c = H[ci], off = (r() - 0.3) * hw(s) * 3 * sz, L2 = SO.w(14 + r() * 20) * sz, st = [c[0] - ux[0] * L2 * (0.3 + r() * 0.4) - nx[0] * off, c[1] - ux[1] * L2 * (0.3 + r() * 0.4) - nx[1] * off], bend = (r() - 0.5) * SO.w(6);
      gg += `<path d="M${f1(st[0])} ${f1(st[1])} q${f1(ux[0] * L2 * 0.5 + nx[0] * bend)} ${f1(ux[1] * L2 * 0.5 + nx[1] * bend)} ${f1(ux[0] * L2)} ${f1(ux[1] * L2)}" stroke="${r() < 0.5 ? '#8a7656' : '#0a0604'}" stroke-width="${SO.w(0.8 + r() * 0.8)}" fill="none" stroke-linecap="round" opacity="${f1(0.55 + r() * 0.35)}"/>`; }
    f.raw(`<g ${SO.clipTo(f, ld)}>${gg}</g>`);
    // crumbs: two or three bits of peat of uneven size and shape stuck to the handle beside the clod (not in a row)
    for (const [dt, k2, z0] of [[-0.085, 0.35, 3.4], [0.09, 0.6, 2.4], [0.13, 0.15, 2.8]].slice(0, sz > 1 ? 3 : 2)) { const t = s + dt * sz, c = sideLine(H, hw, () => k2)[Math.round(t * (H.length - 1))], z = SO.w(z0);
      f.raw(`<path d="${SO.pd(Array.from({ length: 5 }, (_, j) => { const a2 = j / 5 * Math.PI * 2 + k2; return [c[0] + Math.cos(a2) * z * (0.6 + r() * 0.7), c[1] + Math.sin(a2) * z * (0.5 + r() * 0.5)]; }))}" fill="#3a2a1a" stroke="${INK}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`); }
  }
  // the bowl: a deep round bowl turned on its axis, open, holding the sludge
  const prof = [[Rb, rim], [Rb + 0.001, rim - 0.007], [Rb - 0.001, rim - 0.022], [Rb - 0.007, rim - 0.036], [Rb - 0.017, rim - 0.049], [Rb - 0.03, rim - 0.057], [0.004, rim - 0.06]];
  const b0 = turned(f, q, u, prof.map(([rr, y]) => [rr, y]), wood, { t, dx: bx, top: 'open', lip: SO.w(7), inside: '#1a1e10', fill: { d: SO.w(5), k: 0.94, col: '#1e2614', hi: '#7c8c5a' } });
  // (turned's at() and ring() do not carry its dx shift: add it)
  const b = { out: b0.out, at: (x, y, dr) => { const p = b0.at(x, y, dr); return [p[0] + bx * u, p[1]]; }, ring: (y, dr, n) => b0.ring(y, dr, n).map(p => [p[0] + bx * u, p[1]]) };
  // the bowl's outside shaded smoothly as one turned form (no faceted bands: F24): the body's silhouette lit as a round
  // form, the mouth (the rim's ellipse) left as turned drew it; then the outline inked again
  const rimE = Array.from({ length: 48 }, (_, k) => { const a2 = k / 48 * Math.PI * 2; return [cx[0] + Math.cos(a2) * (rx + SO.w(1)), cx[1] + Math.sin(a2) * (ry + SO.w(1))]; }), mk = `rlbm${f.o.seed}`;
  f.defs.push(`<mask id="${mk}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="#fff"/><path d="${SO.sm(rimE)}" fill="#000"/></mask>`);
  f.raw(`<g mask="url(#${mk})">${litFill(f, SO.pd(b.out), wood, SO.w(22), { relief: 26, el: 34, cols: [wood.deep, wood.sh, mix(wood.sh, wood.mid, 0.5), wood.mid, mix(wood.mid, wood.lit, 0.55), wood.lit] })}</g>`);
  // the bowl's grain: the wood's growth lines sweep across its belly as long shallow curves (uneven spacing, never closed)
  { let gg = ''; for (const [y0, y1, x0, x1] of [[rim - 0.03, rim - 0.042, -0.95, 0.2], [rim - 0.038, rim - 0.05, -0.7, 0.55], [rim - 0.026, rim - 0.034, 0.05, 0.95], [rim - 0.046, rim - 0.055, -0.45, 0.4], [rim - 0.018, rim - 0.03, -0.9, -0.1], [rim - 0.034, rim - 0.044, 0.3, 0.98], [rim - 0.05, rim - 0.057, -0.2, 0.6]]) {
      const pts = Array.from({ length: 9 }, (_, i) => { const xx = x0 + (x1 - x0) * i / 8; return b.at(xx, y0 + (y1 - y0) * Math.sin(Math.PI * i / 8)); }); gg += `<path d="${SO.sm(pts, false)}" stroke="#3a2614" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.62"/>`; }
    f.raw(`<g ${SO.clipTo(f, SO.pd(b.out))}>${gg}</g>`); }
  // the stain: green-black soaked into the wood from the rim down, opaque and darkest at the rim, fading out down the
  // belly (no hard tide line), with darker runs where mire ran down from the lip
  const bd = SO.pd(b.out), top = b.ring(rim + 0.004), low = Array.from({ length: 21 }, (_, i) => b.at(-1 + 2 * i / 20, rim - 0.036)), sid = `rlms${f.o.seed}`;
  f.defs.push(`<linearGradient id="${sid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(q(0, rim)[1])}" x2="0" y2="${f1(q(0, rim - 0.038)[1])}"><stop offset="0" stop-color="#121a0a" stop-opacity="0.97"/><stop offset="0.35" stop-color="#1c2610" stop-opacity="0.85"/><stop offset="0.75" stop-color="#2a3418" stop-opacity="0.35"/><stop offset="1" stop-color="#2a3418" stop-opacity="0"/></linearGradient>`);
  let st = `<path d="${SO.sm([...top, ...low.slice().reverse()])}" fill="url(#${sid})" mask="url(#${mk})"/>`;
  for (const [xx, L2, w2] of []) { const a2 = b.at(xx, rim + 0.003), b2 = b.at(xx + 0.03, rim - L2), m2 = [(a2[0] + b2[0]) / 2 - SO.w(2), (a2[1] + b2[1]) / 2];
    st += `<path d="${SO.sm([[a2[0] - SO.w(w2), a2[1]], [m2[0] - SO.w(w2 * 0.5), m2[1]], b2, [m2[0] + SO.w(w2 * 0.5), m2[1]], [a2[0] + SO.w(w2), a2[1]]])}" fill="#141c0a" opacity="0.5"/>`; }
  f.raw(`<g ${SO.clipTo(f, bd)}>${st}</g>`);
  f.raw(`<path d="${bd}" fill="none" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round" mask="url(#${mk})"/>`);
  // the rim's thickness carried right round the mouth: a band of wood between the outer and inner rim ellipses, its
  // top lit toward the key, darker on the far side, inked both edges
  { const ell2 = (rr, k) => Array.from({ length: 72 }, (_, j) => { const a2 = j / 72 * Math.PI * 2; return [cx[0] + Math.cos(a2) * rr, cx[1] + Math.sin(a2) * rr * t * k]; });
    const out = ell2(rx, 1), inn = ell2(rx - SO.w(9), 0.86), rid2 = `rlrr${f.o.seed}`, bb = K.E.bbox(out);
    f.defs.push(`<linearGradient id="${rid2}" gradientUnits="userSpaceOnUse" x1="${f1(bb[0])}" y1="${f1(bb[1])}" x2="${f1(bb[2])}" y2="${f1(bb[3])}"><stop offset="0" stop-color="#f4dcaa"/><stop offset="0.55" stop-color="#cca472"/><stop offset="1" stop-color="#8a6238"/></linearGradient>`);
    f.raw(`<path d="${SO.pd(out)} ${SO.pd(inn)}" fill="url(#${rid2})" fill-rule="evenodd" stroke="${INK}" stroke-width="${SO.w(2.6)}"/><path d="${SO.sm(inn.slice(40, 64), false)}" stroke="#2a3014" stroke-width="${SO.w(2)}" fill="none" opacity="0.6"/>`); }
  // the spill: the sludge brims at the front and runs over the lip in one thick drip down the bowl's front, hanging
  const lipF = b.at(0.46, rim), bot = b.at(0.5, rim - 0.04), sl = SO.mat('#2e3a1e', 'wax', { lit: '#8a9c5a', shade: '#0c1006' }), w0 = SO.w(13);
  const drip = [[lipF[0] - w0 * 1.3, lipF[1] - SO.w(6)], [lipF[0] - w0 * 0.55, lipF[1] + (bot[1] - lipF[1]) * 0.45], [bot[0] - w0 * 0.6, bot[1] - SO.w(4)], [bot[0] + SO.w(1), bot[1] + w0 * 0.85], [bot[0] + w0 * 0.62, bot[1] - SO.w(4)], [lipF[0] + w0 * 0.6, lipF[1] + (bot[1] - lipF[1]) * 0.4], [lipF[0] + w0 * 1.4, lipF[1] - SO.w(6)]];
  { const dd = SO.sm(drip); f.raw(`<path d="${dd}" fill="none" stroke="${INK}" stroke-width="${SO.w(7)}" stroke-linejoin="round"/>` + litFill(f, dd, sl, SO.w(4.5), { relief: 12, el: 34 }));
    // the drip's thickness: a dark underside along its right and the bead's shadow on the wood
    f.raw(`<g ${SO.clipTo(f, dd)}><path d="${SO.sm([drip[4], drip[5], drip[6]], false)}" stroke="#060a02" stroke-width="${SO.w(4)}" fill="none" opacity="0.6"/></g><ellipse cx="${f1(bot[0] + SO.w(4))}" cy="${f1(bot[1] + w0 * 0.9)}" rx="${f1(w0 * 0.7)}" ry="${f1(w0 * 0.25)}" fill="#141c0a" opacity="0.45"/>`); }
  f.raw(`<path d="M${f1(lipF[0] - w0 * 0.25)} ${f1(lipF[1])} Q${f1(lipF[0] - w0 * 0.3)} ${f1((lipF[1] + bot[1]) / 2)} ${f1(bot[0] - w0 * 0.15)} ${f1(bot[1])}" stroke="#e4f0c4" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round" opacity="0.95"/><ellipse cx="${f1(bot[0] - w0 * 0.2)}" cy="${f1(bot[1] + w0 * 0.1)}" rx="${f1(w0 * 0.22)}" ry="${f1(w0 * 0.16)}" fill="#f4fbe4"/>`);
  // a bubble of mire gas at the surface, off to one side, low domes with a lit top (never round holes)
  for (const [xx, s] of [[-0.5, 1]]) { const p = b.at(xx, rim - 0.001, -Rb * 0.45); const w1 = SO.w(9 * s), h1 = SO.w(5 * s);
    f.raw(`<path d="M${f1(p[0] - w1)} ${f1(p[1])} Q${f1(p[0])} ${f1(p[1] - h1 * 2)} ${f1(p[0] + w1)} ${f1(p[1])} Z" fill="#34401e" stroke="#0e1206" stroke-width="${SO.w(1.6)}"/><path d="M${f1(p[0] - w1 * 0.5)} ${f1(p[1] - h1 * 0.6)} Q${f1(p[0] - w1 * 0.1)} ${f1(p[1] - h1 * 1.05)} ${f1(p[0] + w1 * 0.3)} ${f1(p[1] - h1 * 0.85)}" stroke="#b4c48c" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round"/>`); }
  return { noFx: true };
} });

// ---- SEED OF THE GARDEN (Blighted Garden: Blight). Look change: the pod split lengthwise, seeds as a ragged row (the
// seed must not read as an eye in its pod).
// 3D (rule 7): a fat seed pod (20 cm long, 6.5 cm thick) lying on its side, falling from its stalk at the upper left to
// its blunt lower end at the right (the opposite slant to the stinger's vial), bowed, its skin grey-violet and ribbed
// along its length. It has split along its upper seam, unevenly: the far valve shows its pale inner lining; the near
// valve's torn edge curls outward toward us and in two places lolls back over the seeds, hiding parts of them. In the
// dark of the pod lies a ragged row of seven seeds of uneven size, tone and turn, each a little rounded form (a row,
// never one seed in a ring: eye rule; the slit is broken by the lolling lip so it cannot read as a mouth of teeth).
// The pod is cel-banded (a light upper ridge, mid tone, a dark hatched belly) and ends below in a sharp curved beak; a
// small calyx of three dry sepals clasps it under the stalk, whose end is broken and frayed. The split gapes widest at
// mid-pod so the pale seeds show as a band. Ash lies in irregular grey dust patches on the near valve. The root grows out of
// the last seed's split coat and tapers to a fine tip, with a few root hairs of uneven length. The ribs are raised ridges (lit crest, shadowed furrow) following the swell. Each seed casts a
// shadow into the cavity; the valves' cut edges show pale pith. No seed sits in the split's narrow upper end (a pale oval there read as an eye). From the pod's
// lower end the last seed has sprouted: a pale root pushes out of the split, arches out right clear of the beak and wanders down in a loose
// S, round and tapering, two thin side roots and a few root hairs on it. Ash lies on the near valve's upper face as a
// grey dust (granular, its edge breaking up) and as fine grit over the skin; a dry broken stalk at the upper end.
// Anchors: the pod's centre line (from the stalk end) and half-width w(t); the split between two measured lines along
// its top; the seeds on the split's centre line; the root from the split's lower end; the stalk from the pod's upper
// tip; ash clipped to the pod. Layers: stalk > pod (organic) > ribs > split (cavity, lining) > seeds > near lip (with its
// two lolling flaps) > far lip ink > ash > root (lit as a round form).
def('rl_seed_of_the_garden', { size: 0.28, Yc: 0.1, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const r = K.rngOf(173);
  const C = crPath([[-0.092, 0.15], [-0.044, 0.138], [0.004, 0.108], [0.046, 0.066], [0.078, 0.012]].map(p => q(...p)), 12);
  const N = C.length, w = t => (0.034 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), 0.62) + 0.001) * u;
  const L = sideLine(C, w, () => -1), R = sideLine(C, w, () => 1), dir0 = [C[1][0] - C[0][0], C[1][1] - C[0][1]], dl0 = Math.hypot(...dir0), dirN = [C[N - 1][0] - C[N - 2][0], C[N - 1][1] - C[N - 2][1]], dlN = Math.hypot(...dirN);
  const tipA = [C[0][0] - dir0[0] / dl0 * SO.w(10), C[0][1] - dir0[1] / dl0 * SO.w(10)], tipB = [C[N - 1][0] + dirN[0] / dlN * SO.w(30) - dirN[1] / dlN * SO.w(6), C[N - 1][1] + dirN[1] / dlN * SO.w(30) + dirN[0] / dlN * SO.w(6)];
  // the beak: the pod's lower end draws out into a short sharp curved point (a legume's beak)
  const bk1 = [C[N - 1][0] + dirN[0] / dlN * SO.w(14) - dirN[1] / dlN * SO.w(2.5), C[N - 1][1] + dirN[1] / dlN * SO.w(14) + dirN[0] / dlN * SO.w(2.5)], bk2 = [C[N - 1][0] + dirN[0] / dlN * SO.w(12) + dirN[1] / dlN * SO.w(5), C[N - 1][1] + dirN[1] / dlN * SO.w(12) - dirN[0] / dlN * SO.w(5)];
  const outline = [tipA, ...L, bk2, tipB, bk1, ...R.slice().reverse()];
  // the stalk: a short dry stalk from the upper tip, broken
  const stalk = SO.mat('#5a4a3a', 'matte', { lit: '#9a8a70', shade: '#1e160e' });
  const stC = crPath([[tipA[0] + SO.w(6), tipA[1] + SO.w(2)], [tipA[0] - SO.w(14), tipA[1] - SO.w(6)], [tipA[0] - SO.w(26), tipA[1] - SO.w(22)]], 6);
  rod2(f, stC, t => SO.w(6.5 - 2 * t), stalk, { ink: 4, strips: 6 });
  // the stalk's dry broken end: frayed into a few split fibres (not a round pipe)
  { const e = stC[stC.length - 1], d = [e[0] - stC[stC.length - 3][0], e[1] - stC[stC.length - 3][1]], dl = Math.hypot(...d), n = [d[0] / dl, d[1] / dl], pp = [-n[1], n[0]];
    for (const [o, L2] of [[-3.5, 6], [-1, 9], [1.5, 5], [3.5, 7]]) { const a2 = [e[0] + pp[0] * SO.w(o) - n[0] * SO.w(2), e[1] + pp[1] * SO.w(o) - n[1] * SO.w(2)], b2 = [a2[0] + n[0] * SO.w(L2) + pp[0] * SO.w(o * 0.4), a2[1] + n[1] * SO.w(L2) + pp[1] * SO.w(o * 0.4)];
      f.raw(`<path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="${INK}" stroke-width="${SO.w(3.6)}" stroke-linecap="round"/><path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="#8a7a60" stroke-width="${SO.w(1.6)}" stroke-linecap="round"/>`); } }
  const skin = SO.mat('#76687e', 'matte', { lit: '#b4a6bc', shade: '#2a2030' });
  const podD = K.organic(f, outline, skin, { depth: SO.w(16), hatch: 0.35, ink: 6 });
  // the beak's lit side: a pale band down its upper edge toward the point
  f.raw(`<g ${SO.clipTo(f, podD)}><path d="${SO.sm([C[N - 3], bk2, tipB], false)}" stroke="#b0a2b8" stroke-width="${SO.w(6)}" fill="none" stroke-linecap="round"/><path d="${SO.sm([bk2, tipB], false)}" stroke="#ddd2e4" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round"/></g>`);
  // the calyx: three small dry pointed sepals clasping the pod where the stalk joins it
  { const d0 = [dir0[0] / dl0, dir0[1] / dl0], pp = [-d0[1], d0[0]], b0 = [tipA[0] + d0[0] * SO.w(6), tipA[1] + d0[1] * SO.w(6)];
    for (const [o, L2] of [[-12, 24], [12, 22], [0, 30]]) { const root = [b0[0] + pp[0] * SO.w(o * 0.4), b0[1] + pp[1] * SO.w(o * 0.4)], tip2 = [root[0] + d0[0] * SO.w(L2) + pp[0] * SO.w(o), root[1] + d0[1] * SO.w(L2) + pp[1] * SO.w(o)];
      const sep = [[root[0] - pp[0] * SO.w(7), root[1] - pp[1] * SO.w(7)], [(root[0] + tip2[0]) / 2 - pp[0] * SO.w(4.5), (root[1] + tip2[1]) / 2 - pp[1] * SO.w(3)], tip2, [(root[0] + tip2[0]) / 2 + pp[0] * SO.w(4.5), (root[1] + tip2[1]) / 2 + pp[1] * SO.w(4.5)], [root[0] + pp[0] * SO.w(7), root[1] + pp[1] * SO.w(7)]];
      K.organic(f, sep, SO.mat('#5e5040', 'matte', { lit: '#a08c70', shade: '#1e160e' }), { depth: SO.w(3), ink: 2.6, hatch: 0.25 }); } }
  // ribs: furrows along the pod's length on its lower (near) half, parallel, fading out toward the tips (F10)
  // the ribs as raised ridges following the pod's swell: each a lit crest with a shadowed furrow on its lower side,
  // wandering a little, of uneven length, converging toward the tips with the form
  // cel bands across the pod (lit from the upper left): a light band along its upper ridge, the mid tone, a darker band
  // toward the belly and the darkest along the lower-left edge with hatching
  const pBand = (k0, k1) => SO.pd([...sideLine(C, w, () => k0), ...sideLine(C, w, () => k1).reverse()]);
  let g = `<path d="${pBand(-1.05, -0.55)}" fill="#cec2d6" opacity="0.6"/><path d="${pBand(0.05, 0.45)}" fill="#5a4c62" opacity="0.35"/><path d="${pBand(0.45, 0.78)}" fill="#3e3248" opacity="0.6"/><path d="${pBand(0.78, 1.05)}" fill="#261c2e" opacity="0.75"/><path d="${pBand(0.55, 1.05)}" fill="${SO.defs(f).hatch}" opacity="0.4"/>`; for (const [k, t0, t1, sd] of [[0.18, 0.1, 0.86, 1], [0.42, 0.06, 0.92, 2], [0.66, 0.12, 0.84, 3], [0.86, 0.2, 0.78, 4]]) { const ln = sideLine(C, w, t => k + 0.05 * Math.sin(t * 11 + sd) + 0.03 * Math.sin(t * 29 + sd * 2)).slice(Math.floor(N * t0), Math.ceil(N * t1)), ln2 = sideLine(C, w, t => k + 0.09 + 0.05 * Math.sin(t * 11 + sd) + 0.03 * Math.sin(t * 29 + sd * 2)).slice(Math.floor(N * t0), Math.ceil(N * t1));
    g += `<path d="${SO.sm(ln2, false)}" stroke="#2a2030" stroke-width="${SO.w(4.5)}" fill="none" opacity="0.4" stroke-linecap="round"/><path d="${SO.sm(ln, false)}" stroke="#d0c4d8" stroke-width="${SO.w(2.6)}" fill="none" opacity="0.55" stroke-linecap="round"/>`; }
  f.raw(`<g ${SO.clipTo(f, podD)}>${g}</g>`);
  // the split: uneven along its length (wider low, pinched in two places), tapering shut at both ends
  const t0 = 0.13, t1 = 0.88, i0 = Math.floor(t0 * (N - 1)), i1 = Math.ceil(t1 * (N - 1));
  const open = t => Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))), 0.7) * (0.7 + 0.45 * noise2(t * 9, 3, 83));
  const far = sideLine(C, w, t => -0.44 - 0.54 * open(t) + 0.05 * (noise2(t * 70, 1, 83) - 0.5)).slice(i0, i1 + 1);
  const near = sideLine(C, w, t => -0.44 + 0.38 * open(t) + 0.07 * (noise2(t * 60, 2, 83) - 0.5)).slice(i0, i1 + 1);
  const cav = SO.sm([...far, ...near.slice().reverse()]);
  f.raw(`<path d="${cav}" fill="#2c2030"/>`);
  const lin = sideLine(C, w, t => -0.44 - 0.34 * open(t)).slice(i0, i1 + 1);
  f.raw(`<g ${SO.clipTo(f, cav)}><path d="${SO.sm([...far, ...lin.slice().reverse()])}" fill="#cfc2bc"/><path d="${SO.sm(lin, false)}" stroke="#6a5a66" stroke-width="${SO.w(3)}" fill="none" opacity="0.7"/></g>`);
  // the seeds: a ragged row, uneven size, tone and turn, each a rounded form lit on its upper left
  const mid = sideLine(C, w, t => -0.44 - 0.12 * open(t)).slice(i0, i1 + 1), nS = 7, tones = [['#b8a690', '#ece0c8', '#4a3e34'], ['#a89680', '#e0d2b8', '#3e3430'], ['#c0ae96', '#f2e6ce', '#4e4238'], ['#7a6a5e', '#b0a090', '#2a2020']];
  for (let k = 1; k < nS; k++) { const tt = 0.08 + 0.84 * k / (nS - 1) + (r() - 0.5) * 0.05, i = Math.round(tt * (mid.length - 1)), c = mid[i], tg = [mid[Math.min(mid.length - 1, i + 1)][0] - mid[Math.max(0, i - 1)][0], mid[Math.min(mid.length - 1, i + 1)][1] - mid[Math.max(0, i - 1)][1]];
    const sz = (0.0072 + 0.0075 * r()) * u * (0.55 + 0.45 * Math.sin(Math.PI * (0.1 + 0.8 * tt))), ang = Math.atan2(tg[1], tg[0]) + (r() - 0.5) * 1.8, ca = Math.cos(ang), sa = Math.sin(ang), dy = (r() - 0.6) * SO.w(6);
    const pts = Array.from({ length: 12 }, (_, j) => { const a = j / 12 * Math.PI * 2, rx = sz * (1 + 0.14 * Math.sin(3 * a + k)), ry = sz * (0.6 + 0.12 * r()); const x = Math.cos(a) * rx * (Math.cos(a) > 0 ? 0.85 : 1.1), y = Math.sin(a) * ry; return [c[0] + x * ca - y * sa, c[1] + dy + x * sa + y * ca]; });
    f.raw(`<path d="${SO.sm(pts.map(p => [p[0] + SO.w(4), p[1] + SO.w(4)]))}" fill="#0a060c" opacity="0.7"/>`);
    const tn = tones[(k * 3) % 4]; K.organic(f, pts, SO.mat(tn[0], 'matte', { lit: tn[1], shade: tn[2] }), { depth: SO.w(4.5), ink: 2.8, hatch: 0.3 });
    f.raw(`<path d="${SO.sm(pts.slice(7, 11), false)}" stroke="#f4ecdc" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.75"/>`); }
  // the near lip: the near valve's torn edge curling outward, and in two places lolling back over the seeds (flaps)
  const flap = t => 0.32 * Math.exp(-Math.pow((t - 0.36) / 0.05, 2)) + 0.38 * Math.exp(-Math.pow((t - 0.66) / 0.06, 2));
  const nearIn = sideLine(C, w, t => -0.44 + 0.38 * open(t) - open(t) * flap(t) * 0.75 + 0.07 * (noise2(t * 60, 2, 83) - 0.5)).slice(i0, i1 + 1);
  const lip2 = sideLine(C, w, t => -0.44 + 0.38 * open(t) + 0.2 * open(t)).slice(i0, i1 + 1);
  K.organic(f, [...nearIn, ...lip2.slice().reverse()], SO.mat('#9c8ca4', 'matte', { lit: '#ddd2e2', shade: '#3a2e40' }), { depth: SO.w(3.5), ink: 3.2, hatch: 0.15 });
  f.raw(`<path d="${SO.sm(nearIn.slice(2, -2), false)}" stroke="#f0e8f2" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.75"/>`);
  // pith: the valves' cut edges show their thickness as a pale spongy strip (the near lip's along its torn edge, the
  // far lip's just inside it)
  { const pithN = sideLine(C, w, t => -0.44 + 0.38 * open(t) - open(t) * 0.0 + 0.07 * (noise2(t * 60, 2, 83) - 0.5) + 0.07 * open(t)).slice(i0, i1 + 1);
    f.raw(`<path d="${SO.sm([...nearIn, ...pithN.slice().reverse()])}" fill="#ece2d6" stroke="#4a3e48" stroke-width="${SO.w(1.2)}"/>`);
    const pithF = sideLine(C, w, t => -0.44 - 0.54 * open(t) + 0.05 * (noise2(t * 70, 1, 83) - 0.5) + 0.08 * open(t)).slice(i0, i1 + 1);
    f.raw(`<path d="${SO.sm([...far, ...pithF.slice().reverse()])}" fill="#e6dcd0" opacity="0.9"/>`); }
  f.raw(`<path d="${SO.sm(far, false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(3.4)}"/>`);
  // ash: a grey dust lying on the near valve's upper face (granular: a soft band of grey, then dense grit, its lower edge
  // breaking up), and fine grit over the rest of the skin (tiny flecks of uneven size and shape, never a row)
  const ashTop = sideLine(C, w, t => 0.0 + 0.2 * open(t)), ashBot = sideLine(C, w, t => 0.22 + 0.2 * noise2(t * 22, 5, 89) + 0.1 * noise2(t * 70, 7, 89));
  const ashD = SO.sm([...ashTop.slice(3, -3), ...ashBot.slice(3, -3).reverse()]), aid = `rlsa${f.o.seed}`;
  f.defs.push(`<filter id="${aid}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${SO.w(1.6)}"/></filter>`);
  // grey dust patches lying on the near valve: several soft irregular patches (denser in the middle, breaking up at their
  // edges), then grit over them
  // ash: irregular patches of grey dust lying on the near valve, each a few overlapping ragged blots of different
  // sizes (soft-edged, uneven density), heavier in the furrows; no dots
  const pid = `rlsp${f.o.seed}`; f.defs.push(`<filter id="${pid}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${SO.w(1.4)}"/></filter>`);
  let gr = '';
  for (const [t, kk, sz] of [[0.24, 0.28, 1], [0.37, 0.5, 0.7], [0.5, 0.2, 1.3], [0.6, 0.62, 0.8], [0.72, 0.32, 1.1], [0.44, 0.78, 0.6], [0.82, 0.55, 0.7]]) { const c = sideLine(C, w, () => kk)[Math.round(t * (N - 1))];
    for (let j = 0; j < 4; j++) { const cc = [c[0] + (r() - 0.5) * SO.w(22 * sz), c[1] + (r() - 0.5) * SO.w(10 * sz)], rr = SO.w((5 + r() * 9) * sz);
      gr += `<path d="${SO.pd(Array.from({ length: 9 }, (_, m) => { const a2 = m / 9 * Math.PI * 2; return [cc[0] + Math.cos(a2) * rr * 1.6 * (0.5 + 0.7 * r()), cc[1] + Math.sin(a2) * rr * 0.7 * (0.5 + 0.7 * r())]; }))}" fill="${r() < 0.6 ? '#c6c4be' : '#a8a6a2'}" opacity="${f1(0.35 + r() * 0.3)}" filter="url(#${pid})"/>`; } }
  f.raw(`<g ${SO.clipTo(f, podD + ' ' + cav)} clip-rule="evenodd"><g ${SO.clipTo(f, podD)}>${gr}</g></g>`);
  // the root: from the split's lower end, out over the pod's blunt end, wandering down in a loose S; lit as a round form
  const s0 = mid[mid.length - 5], rootC = crPath([s0, [s0[0] + SO.w(20), s0[1] - SO.w(12)], [s0[0] + SO.w(44), s0[1] - SO.w(18)], [s0[0] + SO.w(64), s0[1] - SO.w(8)], [s0[0] + SO.w(74), s0[1] + SO.w(14)], [s0[0] + SO.w(70), s0[1] + SO.w(38)], [s0[0] + SO.w(80), s0[1] + SO.w(58)], [s0[0] + SO.w(76), s0[1] + SO.w(80)]], 10);
  const rw = t => SO.w(10 * Math.pow(1 - t, 1.3) + 0.7);
  const rootM = SO.mat('#d4ccbc', 'matte', { lit: '#faf6ec', shade: '#6e6658' });
  const rootShape = (Cc, ww) => { const Ls = sideLine(Cc, ww, () => -1), Rs = sideLine(Cc, ww, () => 1), d = SO.sm([...Ls, ...Rs.slice().reverse()]); f.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${SO.w(6.4)}" stroke-linejoin="round"/>` + litFill(f, d, rootM, SO.w(3.2), { relief: 12, el: 34 })); };
  for (const [t, dx, dy] of [[0.45, -18, 14], [0.7, 16, 16]]) { const p = rootC[Math.round(t * (rootC.length - 1))]; rootShape(crPath([p, [p[0] + SO.w(dx * 0.5), p[1] + SO.w(dy * 0.4)], [p[0] + SO.w(dx), p[1] + SO.w(dy)]], 6), tt => SO.w(3 * (1 - tt) + 0.7)); }
  rootShape(rootC, rw);
  // root hairs: a few, of uneven length and spacing, rooted in the root's edge on its lower half
  { let hh = ''; for (const [t, sd, L2] of [[0.48, 1, 5], [0.57, -1, 9], [0.63, 1, 12], [0.71, -1, 6], [0.78, 1, 8], [0.86, -1, 4], [0.9, 1, 7]]) { const i = Math.round(t * (rootC.length - 1)), p = sideLine(rootC, rw, () => sd * 0.7)[i], q2 = rootC[Math.min(rootC.length - 1, i + 1)], c2 = rootC[i], d = [q2[0] - c2[0], q2[1] - c2[1]], dl = Math.hypot(...d) || 1, nn = [-d[1] / dl * sd, d[0] / dl * sd], Lh2 = SO.w(L2);
      hh += `<path d="M${f1(p[0])} ${f1(p[1])} q${f1(nn[0] * Lh2 * 0.6 + d[0] / dl * Lh2 * 0.2)} ${f1(nn[1] * Lh2 * 0.6 + d[1] / dl * Lh2 * 0.2)} ${f1(nn[0] * Lh2 + d[0] / dl * Lh2 * 0.6)} ${f1(nn[1] * Lh2 + d[1] / dl * Lh2 * 0.6)}" stroke="#d8d0be" stroke-width="${SO.w(1)}" fill="none" stroke-linecap="round" opacity="0.9"/>`; } f.raw(hh); }
  // the sprouting seed: the last seed in the row, its coat split open, the root growing out between the two halves (the
  // halves drawn over the root's base, so the root starts inside the seed and tapers from there)
  { const d = [rootC[3][0] - rootC[0][0], rootC[3][1] - rootC[0][1]], dl = Math.hypot(...d), ux = [d[0] / dl, d[1] / dl], nx = [-ux[1], ux[0]], c = [s0[0] - ux[0] * SO.w(8), s0[1] - ux[1] * SO.w(8)], A1 = SO.w(22), B1 = SO.w(15);
    const half = sg => Array.from({ length: 11 }, (_, k) => { const a2 = Math.PI * (0.22 + 0.78 * k / 10); return [c[0] - ux[0] * Math.cos(a2) * A1 + nx[0] * sg * Math.sin(a2) * B1 + ux[0] * SO.w(3) + nx[0] * sg * SO.w(2.5), c[1] - ux[1] * Math.cos(a2) * A1 + nx[1] * sg * Math.sin(a2) * B1 + ux[1] * SO.w(3) + nx[1] * sg * SO.w(2.5)]; });
    for (const sg of [1, -1]) { const h2 = half(sg); K.organic(f, h2, SO.mat('#b8a690', 'matte', { lit: '#ece0c8', shade: '#4a3e34' }), { depth: SO.w(3), ink: 2.8, hatch: 0.25 }); f.raw(`<path d="${SO.pd(h2.slice(0, 3), false)}" stroke="#f6eee0" stroke-width="${SO.w(1.4)}" fill="none"/>`); } }
  return { noFx: true };
} });

// ---- WEATHERVANE (Common). Small iron weathervane cockerel on a bent rod, rust, one tail feather missing.
// 3D (rule 7): a cockerel cut from one sheet of iron 8 mm thick (20 cm long), in profile facing left: a comb of five rounded
// lobes, a pointed beak jutting well forward, a rounded wattle under it, a full breast, one leg (the far leg hidden behind it) whose two toes (drawn as tapering iron
// rods in front) curl down over the front of a round iron ball and grip it; four broad sickle feathers fanned up and back in its tail with clear gaps, one
// snapped off (the top sickle feather broken 40% along: a torn, uneven stub with a bright raw-metal line along the tear, its loss shows in the
// tail's silhouette). Chased lines mark the wing and each feather's quill. No eye is cut (eye
// rule). The ball sits on the vane's short spindle rod (7 cm shown), which runs down and is bent half way (it was torn from a roof), its end
// sheared off. The sheet is turned 50 degrees from face-on (yaw; its forged edge shows
// as a lit wall along the comb, back and tail) and tipped a little toward us (tilt 10), leaned (roll -4); the rod stays
// upright on screen. Old hand-beaten iron (gently bowed) reflecting the room (K.envCol, a smooth iron palette):
// one compressed tonal ramp (head, body and tail all near the same mid value, well above the panel), lighter upper left, a soft broken darker band across the body, ground tone below; hammered dents of varied size, shape and turn (each dark on its upper-left inner wall, lit on its lower-right wall,
// a hard pale highlight on its upper-left rim), the wing a raised plate (lit upper ridge, a cast
// shadow under it), three irregular sliver glints, a few pits; hatching on
// the tail's and belly's shadow side; steel-grey bevels, hard-lit only where they face the key, and a steel highlight
// along the light-facing top edges; the lit upper-left half clearly lighter than the lower right; five rust blooms at the joints and edges (wing, leg, tail root,
// belly, throat), each one crusted patch with a brighter core and a few grains, short runs leaking down from it; dark pits; rust stain wrapped round the ball's underside and in the claw crevice above it. The rod is the same rusted iron, a solid bar
// with a hard highlight, its end sheared and kinked aside (a small slanted face with a raw bright edge, no hollow).
// Anchors: every part in the sheet's own outline (local metres, x right, y up from the ball's top); the ball under the
// foot (the toes overlap its front); the rod from the ball's bottom; rust and pits on measured points inside the outline,
// clipped to the front face. Layers: rod and ball > ink underlay > walls > bevels > front > envCol strips, dents, glints, pits,
// hatching (clipped to the front) > lit top edges > rust blooms and streaks > chased lines > toes over the ball > the stub's raw edge.
def('rl_weathervane', { size: 0.29, Yc: 0.08, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const r = K.rngOf(239), pose = { yaw: 50, tilt: 10, roll: -4 }, W = p => V.rot(p, pose), O = q(0.0, 0.08);
  // the tail: four broad sickle feathers fanned from the rump with clear gaps, lowest first; the top one is broken off
  const root = [0.034, 0.096], feathers = [[-0.36, 0.1, 0.9], [0.18, 0.114, 1.05], [0.72, 0.108, 1.15], [1.22, 0.094, 1.2]];
  const fea = ([a, Lf, bend]) => { const c = [], n = 24; let p = [root[0] + Math.cos(a) * 0.012, root[1] + Math.sin(a) * 0.012], th = a; for (let i = 0; i <= n; i++) { const s = i / n; c.push([p[0], p[1], th, s]); th = a - bend * Math.pow(s, 1.6) * 1.2; p = [p[0] + Math.cos(th) * Lf / n, p[1] + Math.sin(th) * Lf / n]; } return c; };
  const wF = s => 0.0158 * Math.pow(1 - s, 0.5) + 0.0008;
  const lowE = c => c.map(([x, y, th, s]) => [x + Math.sin(th) * wF(s), y - Math.cos(th) * wF(s)]), upE = c => c.map(([x, y, th, s]) => [x - Math.sin(th) * wF(s), y + Math.cos(th) * wF(s)]);
  const tail = [], quills = [], featherLow = []; let stubEnd = null;
  feathers.forEach((F, k) => { const c = fea(F), lo = lowE(c), up = upE(c), s0 = k === 0 ? 0 : 6;
    if (k === 3) { // the broken one (the top sickle): a stub to a jagged break at 40% of its length
      const e = 10, a = lo[e], b = up[e], J = t => [a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t], d = [Math.cos(c[e][2]), Math.sin(c[e][2])];
      const tear = [[0.12, 0.0025], [0.24, -0.0012], [0.33, 0.0034], [0.45, 0.0006], [0.55, 0.0042], [0.66, -0.0008], [0.78, 0.0021], [0.89, 0.0004]].map(([t, o]) => { const p = J(t); return [p[0] + d[0] * o, p[1] + d[1] * o]; });
      tail.push(...lo.slice(s0, e + 1), ...tear, ...up.slice(0, e + 1).reverse()); quills.push(c.slice(3, e).map(([x, y]) => [x, y])); stubEnd = [lo[e], ...tear, up[e]]; return; }
    featherLow.push([...lo.slice(6), ...c.slice(6).map(([x, y]) => [x, y]).reverse()]);
    const tip = c[c.length - 1], tp = [tip[0] + Math.cos(tip[2]) * 0.004, tip[1] + Math.sin(tip[2]) * 0.004];
    tail.push(...lo.slice(s0), tp, ...up.slice(6).reverse()); quills.push(c.slice(3, 20).map(([x, y]) => [x, y])); });
  // the body outline, counter-clockwise from the beak: down the front, under the belly, the leg and the two toes curled
  // over the ball, under the tail, the tail, the back, the head and comb
  const front = [[-0.092, 0.187], [-0.097, 0.181], [-0.124, 0.172], [-0.098, 0.165], ...crPath([[-0.097, 0.159], [-0.102, 0.148], [-0.097, 0.136], [-0.088, 0.137], [-0.083, 0.148]], 3), [-0.078, 0.146], [-0.073, 0.136], [-0.069, 0.125], [-0.072, 0.108], [-0.071, 0.09], [-0.063, 0.072], [-0.048, 0.058], [-0.028, 0.05], [-0.01, 0.048]];
  const foot = [[-0.006, 0.045], [-0.007, 0.022], [-0.012, 0.013], [-0.019, 0.006], [-0.0195, 0.0], [-0.016, -0.004], [-0.0145, 0.002], [-0.011, 0.0055], [-0.004, 0.0068], [0.003, 0.0066], [0.009, 0.004], [0.0125, -0.002], [0.0155, 0.002], [0.012, 0.011], [0.005, 0.02], [0.004, 0.046]];
  const under = [[0.016, 0.052], [0.026, 0.062], [0.032, 0.074]];
  const back = [[0.028, 0.11], [0.012, 0.114], [-0.012, 0.118], [-0.03, 0.128], [-0.04, 0.146], [-0.046, 0.166], [-0.05, 0.18]];
  const comb = crPath([[-0.05, 0.184], [-0.052, 0.197], [-0.058, 0.205], [-0.064, 0.2], [-0.069, 0.211], [-0.076, 0.209], [-0.079, 0.201], [-0.084, 0.206], [-0.09, 0.2], [-0.09, 0.191]], 4);
  const loc = [...front, ...foot, ...under, ...tail, ...back, ...comb];
  let poly = loc.map(([x, y]) => [x * u, y * u]);
  const area = poly.reduce((s2, p, i) => { const n2 = poly[(i + 1) % poly.length]; return s2 + p[0] * n2[1] - n2[0] * p[1]; }, 0); if (area < 0) poly = poly.reverse();
  const inside = (x, y) => { let c = false; for (let i = 0, j = loc.length - 1; i < loc.length; j = i++) { const [xi, yi] = loc[i], [xj, yj] = loc[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  // the rod and the ball (behind the sheet's foot): the ball under the foot, the rod down from it, bent, its end broken
  const P0 = p => [O[0] + p[0], O[1] + p[1]], at = (x, y) => P0(W([x * u, -y * u, -0.001 * u]));
  const bR = 0.016 * u, ballC = at(-0.004, -0.013);
  const rodM = SO.mat('#423a34', 'matte', { lit: '#867a70', shade: '#141010' });
  const rod = crPath([[ballC[0], ballC[1] + bR * 0.6], [ballC[0] + SO.w(1), ballC[1] + 0.027 * u], [ballC[0] + SO.w(3), ballC[1] + 0.036 * u], [ballC[0] + 0.016 * u, ballC[1] + 0.057 * u], [ballC[0] + 0.024 * u, ballC[1] + 0.07 * u]], 8);
  // a rust flake: an irregular patch (many uneven lobes), a dark rim, a brighter middle offset toward the light
  const flakeAt = (c, rr, seed) => Array.from({ length: 16 }, (_, k) => { const a = k / 16 * Math.PI * 2, m = 0.45 + 0.75 * hash2(k, seed, 5) * (0.6 + 0.4 * Math.sin(a * 2 + seed)); return [c[0] + Math.cos(a) * rr * m, c[1] + Math.sin(a) * rr * m * 0.85]; });
  const flake = (pts) => { const c = pts.reduce((s2, q2) => [s2[0] + q2[0] / pts.length, s2[1] + q2[1] / pts.length], [0, 0]);
    return `<path d="${SO.pd(pts)}" fill="#6e3e20" stroke="#2a1408" stroke-width="${SO.w(1.4)}" stroke-linejoin="round"/><path d="${SO.pd(pts.map(p => [c[0] + (p[0] - c[0]) * 0.6 - SO.w(1.5), c[1] + (p[1] - c[1]) * 0.55 - SO.w(1.5)]))}" fill="#9a5c30"/>`; };
  // the rod: the same rusted iron as the vane (dark iron, rust bloom and streaks), a hard highlight down its lit side;
  // its end sheared and bent: the last 2 cm kinked aside, the sheared face a small slanted flat with a raw bright edge
  const rodD = rod2(f, rod, () => SO.w(12), rodM, { ink: 4.6, strips: 10, over: () => { let gg = ''; for (const [t, L2] of [[0.28, 22], [0.62, 30]]) { const p = rod[Math.round(t * (rod.length - 1))]; gg += `<path d="M${f1(p[0] - SO.w(4))} ${f1(p[1] - SO.w(4))} q${SO.w(1)} ${SO.w(L2 * 0.5)} ${SO.w(2)} ${SO.w(L2)} l${SO.w(4)} ${SO.w(-2)} q${SO.w(-1)} ${SO.w(-L2 * 0.5)} ${SO.w(-1)} ${SO.w(-L2 + 2)} Z" fill="#7a4424" opacity="0.7"/>`; } return gg; } });
  f.raw(`<path d="${SO.sm(sideLine(rod, () => SO.w(12), () => -0.45).slice(2, -3), false)}" stroke="#cfc6bc" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round" opacity="0.9"/>`);
  { const re = rod[rod.length - 1], dd = [re[0] - rod[rod.length - 4][0], re[1] - rod[rod.length - 4][1]], dl = Math.hypot(...dd), rn = [dd[0] / dl, dd[1] / dl], kink = [rn[0] * 0.5 + 0.86 * rn[1], rn[1] * 0.5 - 0.86 * rn[0]];
    const kk = crPath([re, [re[0] + rn[0] * SO.w(5) + kink[0] * SO.w(4), re[1] + rn[1] * SO.w(5) + kink[1] * SO.w(4)], [re[0] + rn[0] * SO.w(8) + kink[0] * SO.w(14), re[1] + rn[1] * SO.w(8) + kink[1] * SO.w(14)]], 5);
    rod2(f, kk, t => SO.w(12 - 3 * t), rodM, { ink: 4.6, strips: 8 });
    const e = kk[kk.length - 1], ed = [e[0] - kk[kk.length - 3][0], e[1] - kk[kk.length - 3][1]], el = Math.hypot(...ed), en = [ed[0] / el, ed[1] / el], ep = [-en[1], en[0]], wq = SO.w(9);
    const face = [[e[0] + ep[0] * wq, e[1] + ep[1] * wq], [e[0] + en[0] * SO.w(5) + ep[0] * wq * 0.3, e[1] + en[1] * SO.w(5) + ep[1] * wq * 0.3], [e[0] + en[0] * SO.w(3) - ep[0] * wq * 0.4, e[1] + en[1] * SO.w(3) - ep[1] * wq * 0.4], [e[0] - ep[0] * wq, e[1] - ep[1] * wq]];
    f.raw(`<path d="${SO.pd(face)}" fill="#8a8078" stroke="${INK}" stroke-width="${SO.w(3)}" stroke-linejoin="round"/><path d="${SO.pd(face.slice(0, 3), false)}" stroke="#ece6de" stroke-width="${SO.w(1.6)}" fill="none" stroke-linejoin="round"/>`); }
  // the ball: a sphere of dark iron with a lit cap and a rust flake (no ring round a darker centre)
  const ballPts = Array.from({ length: 28 }, (_, k) => { const a = k / 28 * Math.PI * 2; return [ballC[0] + Math.cos(a) * bR, ballC[1] + Math.sin(a) * bR]; });
  const ballD = K.organic(f, ballPts, SO.mat('#3a3432', 'matte', { lit: '#a29890', shade: '#100c0a' }), { depth: SO.w(9), ink: 4.6, hatch: 0.3 });
  f.raw(`<g ${SO.clipTo(f, ballD)}><path d="${SO.sm([[ballC[0] - bR * 0.9, ballC[1] + bR * 0.15], [ballC[0] - bR * 0.45, ballC[1] + bR * 0.42], [ballC[0] + bR * 0.15, ballC[1] + bR * 0.35], [ballC[0] + bR * 0.7, ballC[1] + bR * 0.05], [ballC[0] + bR * 1.1, ballC[1] + bR * 0.5], [ballC[0] + bR * 0.4, ballC[1] + bR * 1.1], [ballC[0] - bR * 0.6, ballC[1] + bR * 1.05], [ballC[0] - bR * 1.1, ballC[1] + bR * 0.6]].map(([x, y]) => [ballC[0] + (x - ballC[0]) * 0.9, ballC[1] + bR * 0.25 + (y - ballC[1] - bR * 0.25) * 0.8]))}" fill="#7e4422" opacity="0.55"/><path d="${SO.sm([[ballC[0] - bR * 0.35, ballC[1] - bR * 0.55], [ballC[0] - bR * 0.1, ballC[1] - bR * 0.35], [ballC[0] + bR * 0.3, ballC[1] - bR * 0.5], [ballC[0] + bR * 0.15, ballC[1] - bR * 0.95]])}" fill="#6a3a1e" opacity="0.7"/></g><path d="${SO.sm(ballPts.slice(15, 21), false)}" stroke="#f0e8e0" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.9"/>`);
  // the sheet: dark iron with bevelled, light-catching edges
  const IRV = { specAt: 0.9, smooth: true, sky: '#8e8a84', sky2: '#96928c', mid: '#94908a', hor: '#7e7a74', gnd: '#8e8a84', gnd2: '#8a8680', spec: '#eef0f2' };
  const ivm = SO.mat('#5a524c', 'metal', { lit: '#a49a92', shade: '#1a1614' });
  const shade = (n, k) => { const l = K.lumOf(n), c = envCol(n, IRV); return k === 'bevel' ? (l > 0.68 ? '#dde2e6' : l > 0.5 ? '#8c9094' : '#3c3c3e') : k === 'wall' ? mix(c, '#121214', 0.35) : c; };
  const vane = plate3d(f, O, poly, 0.008 * u, 0.0022 * u, W, shade, { ink: 5 });
  const frontD = vane.faces.filter(x => x.k === 'front').map(x => SO.pd(x.p.map(vane.P))).join(' ');
  const F = (x, y) => vane.P(W([x * u, -y * u, 0.0025 * u]));
  // the front: the sheet is not quite flat (hand-beaten, bowed a little across its length), so it reflects the room in
  // hard bands (K.envCol, an iron palette): sky-grey on the upper left, a dark reflection band across the body, the
  // ground's tone below; the band edges wander with the hammering. Hatching over the shadow side of the tail and belly
  { const b = K.E.bbox(vane.faces.filter(x => x.k === 'front').flatMap(x => x.p.map(vane.P))), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, D2 = Math.hypot(b[2] - b[0], b[3] - b[1]), dx = 0.6, dy = 0.8, NB = 40;
    const strip = (t0, t1) => { const pts = []; const o = [-dy, dx], wob = (t, v) => SO.w(6) * Math.sin(v * 9 + t * 23) * 0.6 + SO.w(4) * Math.sin(v * 21 - t * 11);
      for (let k = 0; k <= 12; k++) { const v = -1 + 2 * k / 12; pts.push([cx + dx * D2 * (t0 - 0.5) + o[0] * D2 * v + dx * wob(t0, v), cy + dy * D2 * (t0 - 0.5) + o[1] * D2 * v + dy * wob(t0, v)]); }
      for (let k = 12; k >= 0; k--) { const v = -1 + 2 * k / 12; pts.push([cx + dx * D2 * (t1 - 0.5) + o[0] * D2 * v + dx * wob(t1, v), cy + dy * D2 * (t1 - 0.5) + o[1] * D2 * v + dy * wob(t1, v)]); } return SO.pd(pts); };
    // the beaten sheet ripples in long shallow bows, so the room reflects in it as repeated hard bands across every
    // panel (about three across the bird): a light sky band, a thin hard spec, iron mid grey, a dark reflection pool,
    // the ground's tone; cool dark iron, darker toward the lower right
    let gg = ''; const NB2 = 120, ramp = [[-0.3, '#8a8e92'], [0.12, '#7e8286'], [0.2, '#d8dcdf'], [0.235, '#74787c'], [0.45, '#52565a'], [0.7, '#33363a'], [0.88, '#222528'], [1.3, '#2e3134']];
    const rampCol = tm => { let i = 0; while (i < ramp.length - 2 && tm > ramp[i + 1][0]) i++; const [t0, c0] = ramp[i], [t1, c1] = ramp[i + 1]; return mix(c0, c1, Math.max(0, Math.min(1, (tm - t0) / (t1 - t0)))); };
    for (let k = 0; k < NB2; k++) { const t0 = -0.3 + 1.6 * k / NB2, t1 = -0.3 + 1.6 * (k + 1) / NB2, tm = (t0 + t1) / 2;
      gg += `<path d="${strip(t0, t1 + 0.003)}" fill="${rampCol(tm)}"/>`; }
    // hammer dents: hollows of varied size, shape and turn; inside each the upper-left wall is in shadow (a dark
    // crescent) and the lower-right wall is lit, and the outer rim on the upper left catches a hard pale highlight
    for (let k = 0, tries = 0; k < 30 && tries < 1500; tries++) { const x = -0.1 + r() * 0.22, y = r() * 0.215; if (!inside(x, y)) continue; const c = F(x, y), z = SO.w(3 + Math.pow(r(), 1.8) * 12), el = 0.45 + 0.45 * r(), rot = (r() - 0.5) * 1.4;
      const P2 = (a3, k2) => { const xx = Math.cos(a3) * z * k2, yy = Math.sin(a3) * z * el * k2; return [c[0] + xx * Math.cos(rot) - yy * Math.sin(rot), c[1] + xx * Math.sin(rot) + yy * Math.cos(rot)]; };
      const arc = (a0, a1, k2, n = 8) => Array.from({ length: n }, (_, j) => P2(a0 + (a1 - a0) * j / (n - 1), k2));
      gg += `<path d="${SO.pd(arc(0, Math.PI * 2, 1, 12))}" fill="#4a4f54" opacity="0.35"/>`
        + `<path d="${SO.sm([...arc(Math.PI * 0.9, Math.PI * 1.85, 0.95), ...arc(Math.PI * 1.85, Math.PI * 0.9, 0.35)])}" fill="#141618" opacity="0.8"/>`
        + `<path d="${SO.sm([...arc(-0.1, Math.PI * 0.75, 0.9), ...arc(Math.PI * 0.75, -0.1, 0.45)])}" fill="#b8bec4" opacity="0.7"/>`
        + `<path d="${SO.sm(arc(Math.PI * 1.0, Math.PI * 1.6, 1.12, 5), false)}" stroke="#f2f4f6" stroke-width="${SO.w(1.2 + 0.08 * z / SO.w(1))}" fill="none" stroke-linecap="round" opacity="0.9"/>`; k++; }
    for (let k = 0, tries = 0; k < 6 && tries < 300; tries++) { const x = -0.1 + r() * 0.22, y = r() * 0.215; if (!inside(x, y) || (x < -0.05 && y > 0.11)) continue; const p = F(x, y), z = SO.w(1.6 + r() * 1.6);
      gg += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(z)}" ry="${f1(z * 0.7)}" fill="#0a0908" opacity="0.8"/>`; k++; }
    // hatching: the tail feathers' lower halves and the belly's lower part (the side away from the key)
    const hatchD = [...featherLow.map(fl => SO.pd(fl.map(([x, y]) => F(x, y)))), SO.pd([[-0.075, 0.075], [-0.04, 0.05], [0.0, 0.046], [0.03, 0.07], [0.03, 0.05], [-0.01, 0.04], [-0.07, 0.05]].map(([x, y]) => F(x, y)))].join(' ');
    f.raw(`<g ${SO.clipTo(f, frontD)}>${gg}<g ${SO.clipTo(f, hatchD)}><rect x="${f1(b[0])}" y="${f1(b[1])}" width="${f1(b[2] - b[0])}" height="${f1(b[3] - b[1])}" fill="${SO.defs(f).hatch}" opacity="0.12"/></g></g>`); }
  // a hard rim highlight along the top edges of the comb, the back and the tail (the outline's upward-facing edges)
  { let hl = '', run = []; const out = () => { if (run.length > 1) hl += `<path d="${SO.pd(run, false)}" stroke="#f2f4f6" stroke-width="${SO.w(5.8)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; run = []; };
    const n = loc.length, ar = loc.reduce((s2, p, i) => { const q2 = loc[(i + 1) % n]; return s2 + p[0] * q2[1] - q2[0] * p[1]; }, 0), sg = ar > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) { const a2 = loc[i], b2 = loc[(i + 1) % n], e = [b2[0] - a2[0], b2[1] - a2[1]], nn = [sg * e[1], -sg * e[0]], l = Math.hypot(...nn) || 1;
      if ((nn[1] / l) * 0.8 - (nn[0] / l) * 0.6 > 0.45 && a2[1] > 0.06) { const P2 = [a2, b2].map(([x, y]) => F(x * 0.995 + (x > 0 ? -0.0008 : 0.0008), y - 0.0012)); if (!run.length) run.push(P2[0]); run.push(P2[1]); } else out(); } out();
    f.raw(`<g ${SO.clipTo(f, frontD)}>${hl}</g>`); }
  // rust: hard-edged flakes, larger and denser toward the edges (water sat there), some running together; dark pits
  let rg = ''; const near = (x, y) => { let d = 1; for (const [a2, b2] of loc) d = Math.min(d, Math.hypot(a2 - x, b2 - y)); return d; };
  // clusters: each a few overlapping flakes of uneven size, so the rust runs together into broad uneven patches
  // rust gathers where water sat: along the lower edges, the belly and the leg, round the chased lines; the comb and
  // the upper back stay mostly dark iron (about a third of the sheet rusted)
  // a few irregular rust blooms where water gathers (the wing joint, the leg joint, the tail root, the belly's edge and
  // the throat), each with streaks running straight down from it
  const rid = `rlwr2${f.o.seed}`; f.defs.push(`<filter id="${rid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${SO.w(1.2)}"/></filter>`);
  for (const [x, y, rr, L2] of [[0.028, 0.086, 28, 0.034], [-0.006, 0.054, 22, 0.024], [-0.058, 0.074, 20, 0.026], [0.07, 0.128, 15, 0.028], [0.062, 0.07, 14, 0.02]]) { const c = F(x, y), pts = flakeAt(c, SO.w(rr), Math.round(x * 1000 + y * 100));
    // a bloom: one irregular crusted patch (dark rust rim, a brighter orange core offset up-left), a few grains of
    // brighter rust inside it, short runs leaking down from its lower edge
    const bl = flakeAt(c, SO.w(rr * 0.75), Math.round(x * 997 + y * 31)), core = flakeAt([c[0] - SO.w(rr * 0.15), c[1] - SO.w(rr * 0.12)], SO.w(rr * 0.45), Math.round(y * 977));
    rg += `<path d="${SO.sm(bl)}" fill="#6a3a1e" opacity="0.9"/><path d="${SO.sm(core)}" fill="#9a5426" opacity="0.9"/>`;
    for (let j = 0; j < 5; j++) { const cj = [c[0] + (r() - 0.5) * SO.w(rr * 0.6), c[1] + (r() - 0.5) * SO.w(rr * 0.4)], z = SO.w(1 + r() * 1.6); rg += `<path d="${SO.pd(flakeAt(cj, z, j + 7))}" fill="#c07838" opacity="0.8"/>`; }
    for (let j = 0; j < 3; j++) { const sx = c[0] + (j - 1) * SO.w(rr * 0.55) + (r() - 0.5) * SO.w(3), Ls = L2 * u * (0.5 + 0.6 * r()), w2 = SO.w(2.5 + r() * 3);
      rg += `<path d="M${f1(sx - w2)} ${f1(c[1])} Q${f1(sx - w2 * 0.6)} ${f1(c[1] + Ls * 0.6)} ${f1(sx)} ${f1(c[1] + Ls)} Q${f1(sx + w2 * 0.6)} ${f1(c[1] + Ls * 0.6)} ${f1(sx + w2)} ${f1(c[1])} Z" fill="#8a4a24" opacity="0.75"/>`; } }
  f.raw(`<g ${SO.clipTo(f, frontD)}>${rg}</g>`);
  // chased lines: the wing (an arc from the shoulder sweeping back, three feather ends along its lower edge) and each
  // tail feather's quill; a dark cut with a lit lower lip
  const chase = pts => { const P2 = pts.map(([x, y]) => F(x, y)); f.raw(`<path d="${SO.sm(P2.map(p => [p[0] + SO.w(1), p[1] + SO.w(1.6)]), false)}" stroke="#d8b890" stroke-width="${SO.w(1.5)}" fill="none" opacity="0.7"/><path d="${SO.sm(P2, false)}" stroke="#0e0a08" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/>`); };
  // the wing: a raised plate riveted on (its own shallow relief): a shadow cast along its lower edge onto the body, a lit
  // ridge along its upper edge, its face a shade lighter
  { const up2 = [[-0.052, 0.108], [-0.03, 0.1], [-0.005, 0.098], [0.022, 0.092], [0.03, 0.084]], lo2 = [[-0.05, 0.106], [-0.046, 0.085], [-0.034, 0.072], [-0.016, 0.066], [0.004, 0.068], [0.02, 0.074], [0.03, 0.084]];
    const wd = SO.sm([...up2, ...lo2.slice().reverse()].map(([x, y]) => F(x, y)));
    f.raw(`<path d="${SO.sm(lo2.map(([x, y]) => F(x, y)).map(p => [p[0] + SO.w(3), p[1] + SO.w(4)]), false)}" stroke="#1a1816" stroke-width="${SO.w(6)}" fill="none" opacity="0.55" stroke-linecap="round"/><path d="${wd}" fill="#c4c0ba" opacity="0.22"/><path d="${SO.sm(up2.map(([x, y]) => F(x, y)).map(p => [p[0] - SO.w(1), p[1] - SO.w(2)]), false)}" stroke="#f0eeea" stroke-width="${SO.w(3)}" fill="none" stroke-linecap="round" opacity="0.85"/>`); }
  chase([[-0.052, 0.108], [-0.03, 0.1], [-0.005, 0.098], [0.022, 0.092], [0.03, 0.084]]);
  chase([[-0.05, 0.106], [-0.046, 0.085], [-0.034, 0.072], [-0.016, 0.066], [0.004, 0.068], [0.02, 0.074], [0.03, 0.084]]);
  chase([[-0.032, 0.073], [-0.024, 0.08], [-0.022, 0.088]]); chase([[-0.012, 0.067], [-0.005, 0.075], [-0.004, 0.084]]); chase([[0.006, 0.069], [0.012, 0.077], [0.013, 0.086]]);
  chase([[-0.07, 0.124], [-0.06, 0.118], [-0.054, 0.108]]);
  for (const ql of quills) chase(ql.filter((_, i) => i % 2 === 0));
  // the two toes curling down over the front of the ball (iron, tapering, a lit upper edge), the far toe first
  for (const pts of [[[-0.009, 0.01], [-0.017, 0.004], [-0.019, -0.004], [-0.016, -0.009]], [[0.002, 0.01], [0.007, 0.004], [0.008, -0.004], [0.005, -0.009]]]) { const C2 = crPath(pts.map(([x, y]) => vane.P(W([x * u, -y * u, 0.006 * u]))), 6);
    rod2(f, C2, t => SO.w(5 - 2.6 * t), SO.mat('#6a6560', 'matte', { lit: '#c4beb6', shade: '#1e1c1a' }), { ink: 3.4, strips: 6 }); }
  // the snapped feather's break: bright fresh iron along its jagged end
  if (stubEnd) f.raw(`<path d="${SO.pd(stubEnd.map(([x, y]) => F(x, y)).map(p => [p[0] - SO.w(1.4), p[1] + SO.w(1.6)]), false)}" stroke="#e8eef2" stroke-width="${SO.w(2)}" fill="none" stroke-linejoin="round"/>`);
  return { noFx: true };
} });
