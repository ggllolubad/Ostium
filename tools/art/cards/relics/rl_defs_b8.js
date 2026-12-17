// Batch 8 relics: Cutpurse's Thimble, Tally Stick, Notched Hour-Candle, Rope Pin, Rearguard Horn, Spurred Boot,
// Pilgrim's Ash Cross and Flagellant's Scourge (general relics: the road's small gear and the penitent's kit: a thief's
// thimble, a split tally, a candle clock, a ship's pin, a herdsman's horn, a rider's boot, a pilgrim's cross, a
// flagellant's cords). Built as the batch-1 to batch-7 examples are: each object made real in 3D (camera space px:
// x right, y down, z toward the camera), lit by the key light (upper left, toward us) and projected; polished metal
// coloured by what it reflects (K.envCol); wood, horn, wax, leather and rope shaded by their real normals with their own
// grain; rust and grime drawn as ink-grain flakes (F34). Every relic is turned off straight-on.
'use strict';
const K = require('./rl_kit');
const { FA, SO, mix, INK, f1, V, envCol, convexHull } = K;
const { def } = FA;

// ---- local helpers (this file only)
// smooth seeded value noise on a line, a plane and in space (0..1), and a few octaves of it
const hash3 = (i, j, k, s) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1440662683) + Math.imul(s, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const sstep = t => t * t * (3 - 2 * t);
const noise3 = (x, y, z, s = 1) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), fx = sstep(x - i), fy = sstep(y - j), fz = sstep(z - k);
  const L = (a, b, t) => a + (b - a) * t, h = (a, b, c) => hash3(i + a, j + b, k + c, s);
  return L(L(L(h(0, 0, 0), h(1, 0, 0), fx), L(h(0, 1, 0), h(1, 1, 0), fx), fy), L(L(h(0, 0, 1), h(1, 0, 1), fx), L(h(0, 1, 1), h(1, 1, 1), fx), fy), fz); };
const noise2 = (x, y, s = 1) => noise3(x, y, 0.37, s);
const fbm3 = (x, y, z, s = 1) => noise3(x, y, z, s) * 0.55 + noise3(x * 2.3, y * 2.3, z * 2.3, s + 7) * 0.3 + noise3(x * 5.1, y * 5.1, z * 5.1, s + 13) * 0.15;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
// a colour from smooth stops [[t, col] ...] (t ascending)
const ramp = (st, t) => { if (t <= st[0][0]) return st[0][1]; for (let k = 0; k < st.length - 1; k++) if (t <= st[k + 1][0]) return mix(st[k][1], st[k + 1][1], (t - st[k][0]) / (st[k + 1][0] - st[k][0])); return st[st.length - 1][1]; };
// a Catmull-Rom polyline through 2D or 3D points (k steps per span)
function crPath(pts, k = 6) { const out = [], D = pts[0].length; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
  for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t;
    out.push(Array.from({ length: D }, (_, c) => { const m1 = (p2[c] - p0[c]) / 2, m2 = (p3[c] - p1[c]) / 2; return (2 * t3 - 3 * t2 + 1) * p1[c] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[c] + (t3 - t2) * m2; })); } }
  out.push(pts[pts.length - 1]); return out; }
// a polyline sampled by arc length: at(s) for s in 0..1 (2D or 3D)
function arcOf(pts) { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(...pts[i].map((v, c) => v - pts[i - 1][c])));
  const L = cum[cum.length - 1]; return { L, at: s => { const x = clamp(s) * L; let i = 1; while (i < cum.length - 1 && cum[i] < x) i++; const t = (x - cum[i - 1]) / Math.max(1e-9, cum[i] - cum[i - 1]); return pts[i].map((v, c) => pts[i - 1][c] + (v - pts[i - 1][c]) * t); } }; }
// a depth-sorted list of draw items
const scene = () => { const it = []; return { add: (z, draw) => it.push({ z, draw }), flush: () => { it.sort((a, b) => a.z - b.z).forEach(x => x.draw()); it.length = 0; } }; };
const blurF = (f, sd, tag = 'b') => { const id = `rl8${tag}${f.o.seed}_${(f._rl8b = (f._rl8b || 0) + 1)}`; f.defs.push(`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`); return id; };

// a tube in camera space about the screen point O (from the batch-2 file): centre line C(s) (px, s 0..1), radius
// rad(s, ph) round it, the section's frame from the tangent and a reference direction ref(s); each facet lit by
// col(n, s, ph, p3). Each slice is a depth item with an ink underlay item a little behind it (F1).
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
    if (!o.noInk) S.add(zc - rr * back * 0.1 - 0.01 + (o.dz || 0), () => { let g = ''; for (const qd of qs) { const d = SO.pd(qd.p3.map(P)); g += `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(inkW * 2)}" stroke-linejoin="round"/>`; } f.raw(g); });
    S.add(zc + (o.dz || 0), () => { let g = ''; for (const qd of qs.filter(x => x.gz > -0.02).sort((a, b) => a.z - b.z)) { const c = col(qd.n, qd.s, qd.ph, V.mul(V.add(qd.p3[0], qd.p3[2]), 0.5)), d = SO.pd(qd.p3.map(P)); g += `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.3)}" stroke-linejoin="round"/>`; } f.raw(g); });
  }
  return { FR, pt, nrm, P, NS, NP };
}
// a quad list drawn as one solid (from the batch-3 file): an ink underlay (every visible facet filled in ink and
// stroked wide), then the facets far to near. quads: { p: [[x, y, z] px about O] x4, n, col, z }.
function mesh(f, O, quads, o = {}) {
  const P = p => [O[0] + p[0], O[1] + p[1]], vis = quads.filter(qd => qd.n[2] > (o.cull ?? -0.01)), inkW = SO.w(o.ink || 5.5);
  let g = '', k = '';
  if (!o.noInk) for (const qd of vis) k += `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${f1(inkW * 2)}" stroke-linejoin="round"/>`;
  for (const qd of vis.sort((a, b) => a.z - b.z)) { const d = SO.pd(qd.p.map(P)); g += `<path d="${d}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.3)}" stroke-linejoin="round"/>`; }
  // o.blur: soften the facets (px) inside the silhouette (clipped to the facets' union), never the ink
  if (o.blur) { const id = `rl8mc${f.o.seed}_${(f._rl8mc = (f._rl8mc || 0) + 1)}`, fid = blurF(f, o.blur, 'mb'); f.defs.push(`<clipPath id="${id}">${vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`); g = `<g clip-path="url(#${id})"><g filter="url(#${fid})">${g}</g></g>`; }
  f.raw(k + g);
}
// a parametric surface (from the batch-3 file) in px about O already posed: F(a, b) -> camera px [x, y, z]. Returns
// quads with normals cross(dF/da, dF/db) (o.flip turns them), pt(a, b) and nrm(a, b).
function psurf(F, a0, a1, b0, b1, NA, NB, col, o = {}) {
  const ea = (a1 - a0) * 1e-3, eb = (b1 - b0) * 1e-3;
  const nrm = (a, b) => { const da = V.sub(F(Math.min(a1, a + ea), b), F(Math.max(a0, a - ea), b)), db = V.sub(F(a, Math.min(b1, b + eb)), F(a, Math.max(b0, b - eb)));
    let n = V.norm(V.cross(da, db)); if (o.flip) n = V.mul(n, -1); return n; };
  const quads = [];
  for (let i = 0; i < NA; i++) for (let j = 0; j < NB; j++) { const aa = a0 + (a1 - a0) * i / NA, ab = a0 + (a1 - a0) * (i + 1) / NA, ba = b0 + (b1 - b0) * j / NB, bb = b0 + (b1 - b0) * (j + 1) / NB, am = (aa + ab) / 2, bm = (ba + bb) / 2;
    const p = [F(aa, ba), F(ab, ba), F(ab, bb), F(aa, bb)], n = nrm(am, bm);
    quads.push({ p, n, z: p.reduce((s, q) => s + q[2], 0) / 4 + (o.dz || 0), col: col(n, am, bm, F(am, bm)), a: am, b: bm }); }
  return { quads, pt: F, nrm };
}
// a forged plate with thickness and bevelled front edges, posed in 3D (from the batch-2 file). poly: the outline (px,
// local x right, y UP), counter-clockwise; th: thickness, bev: bevel width (px); W: the pose; shade(n, kind, face) ->
// colour (kind 'wall' | 'bevel' | 'front'). Ink is an underlay, then walls, bevels and the front, far to near.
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
  faces.push({ k: 'front', p: inn.map(([x, y]) => L(x, y, zf)), n: W([0, 0, 1]) });
  let g = ''; if (!o.noInk) for (const fc of faces) g += `<path d="${SO.pd(fc.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w((o.ink || 5.5) * 2)}" stroke-linejoin="round"/>`;
  const ord = { wall: 0, bevel: 1, front: 2 };
  for (const fc of faces.sort((a, b) => ord[a.k] - ord[b.k] || a.p.reduce((s, p) => s + p[2], 0) - b.p.reduce((s, p) => s + p[2], 0))) { const c = shade(fc.n, fc.k, fc); g += `<path d="${SO.pd(fc.p.map(P))}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1)}" stroke-linejoin="round"/>`; }
  f.raw(g);
  return { P, L, inn, faces, zf };
}


// ---- old wrought iron (F30): a soft, broken tone (the reflected room much softened, mixed with a matte ramp and broken
// by the hammering), hard light only on arrises and edges that face the key, rust in hard-edged crusty patches that
// follow the surface (noise in 3D on the facet's real position), bare iron showing between the flakes, dark pits.
// p: the facet's camera px position; k: noise scale (1/px); rust: 0..1 amount; seed.
const IRONP = { smooth: true, specAt: 0.92, sky: '#747a80', sky2: '#9a9fa4', mid: '#3c4044', hor: '#141618', gnd: '#24272a', gnd2: '#2e3134', spec: '#f4f6f8' };
const IRONM = SO.mat('#36383c', 'metal', { lit: '#8a8e94', shade: '#0e0f10' });
// rust amount at a point (> 0 inside a patch): o.rust 0..1 the share of the surface, o.rustBias(p, n) adds locally
const rustAt = (p, n, o = {}) => { const k = o.k || 0.02, rk = o.rust ?? 0.3, rg = o.ragged ? o.ragged * ((noise3(p[0] * k * 7, p[1] * k * 7, p[2] * k * 7, (o.seed || 1) + 51) - 0.5) + 0.5 * (noise3(p[0] * k * 16, p[1] * k * 16, p[2] * k * 16, (o.seed || 1) + 52) - 0.5)) : 0;
  return fbm3(p[0] * k, p[1] * k, p[2] * k, o.seed || 1) + rg + (o.rustBias ? o.rustBias(p, n) : 0) - (1 - rk * 0.8 - 0.2); };
function ironCol(n, p, o = {}) {
  const l = K.lumOf(n), k = o.k || 0.02, sd = o.seed || 1;
  let soft = mix(envCol(n, IRONP), l > 0.5 ? mix(IRONM.mid, IRONM.lit, (l - 0.5) * 2) : mix(IRONM.deep, IRONM.mid, l * 2), 0.55);
  if (o.dark) soft = mix(soft, '#141618', o.dark);
  if (o.lift && l > 0.55) soft = mix(soft, '#c0c6cc', o.lift * (l - 0.55) / 0.45);
  // o.bare: bare worn iron raised to a blue-grey mid value (well off the panel), a hard pale edge toward the key, a darker
  // shaded side
  if (o.bare) soft = l > 0.7 ? mix('#6e7a86', '#a4aeb8', clamp((l - 0.7) / 0.2)) : l > 0.4 ? mix('#46505a', '#6e7a86', (l - 0.4) / 0.3) : mix('#22282e', '#46505a', l / 0.4);
  // hammering: the tone broken in soft irregular patches (lighter and darker), not bands
  const hm = noise3(p[0] * k * 2.2, p[1] * k * 2.2, p[2] * k * 2.2, sd + 3) - 0.5;
  let c = hm > 0 ? mix(soft, '#c8ccd0', hm * 0.3 * l) : mix(soft, '#101214', -hm * 0.45);
  // rust (F34): the crust's TONE is smooth (patch-sized noise only, so no pixel cells); its grain is drawn on top as
  // ink flakes (rustFlakes). Patches have a hard edge, a dark rim and a lighter, warmer middle; a brown stain round them
  const d = rustAt(p, n, o);
  if (d > -(o.stain ?? 0.06)) c = mix(c, l > 0.5 ? '#4a3426' : '#1e140e', clamp((d + (o.stain ?? 0.06)) / (o.stain ?? 0.06)) * 0.5);
  if (d > 0) { const e = clamp(d / 0.1), big = noise3(p[0] * k * 0.8, p[1] * k * 0.8, p[2] * k * 0.8, sd + 21), lift = clamp((o.rustLift || 0) * (0.55 + 0.9 * big) * (0.4 + 0.6 * e));
    const base = mix(mix('#2a180e', '#4e2e1c', e), o.rustHi || '#a26640', lift * 0.85), lc = o.cel ? (l > 0.72 ? 0.9 : l > 0.52 ? 0.62 : l > 0.34 ? 0.42 : 0.2) : l;
    c = lc > 0.5 ? mix(base, mix(base, '#c08656', 0.35 + lift * 0.25), (lc - 0.5) * 2) : mix(mix(base, '#120a06', 0.62 - lift * 0.2), base, lc * 2); }
  return c;
}

// a bevel on worn old iron: where it faces the key the rust is rubbed off and bare iron shines (a hard pale line),
// broken here and there by rust; elsewhere the plate's own colour
const wornEdge = (n, p, col, k) => { const l = K.lumOf(n), br = noise3(p[0] * k * 1.1, p[1] * k * 1.1, p[2] * k * 1.1, 77) * 0.75 + noise3(p[0] * k * 4, p[1] * k * 4, p[2] * k * 4, 78) * 0.25;
  return l > 0.7 && br > 0.4 ? (l > 0.8 && br > 0.5 ? '#dde0e2' : '#8e949a') : l > 0.55 && br > 0.6 ? '#50565a' : col(n, p); };

// rust grain as ink flakes (F34): given a facet (screen pts), its normal and 3D point, and the rust options, maybe draw a
// few small irregular marks inside rust: dark pits with a lit lower-right lip, raised scale (a lighter flake with a
// dark lower-right edge), and now and then a fleck of bare iron; along a patch's edge, pits that break its outline.
// o.flakes: marks per svg unit^2; o.rng: the relic's seeded random. Returns svg.
function rustFlakes(pts2, n, p, o) {
  if (!o.flakes || n[2] < 0.12) return '';
  const d = rustAt(p, n, o); if (d < -0.015) return '';
  let A = 0; for (let i = 0; i < pts2.length; i++) { const a = pts2[i], b = pts2[(i + 1) % pts2.length]; A += a[0] * b[1] - b[0] * a[1]; } A = Math.abs(A) / 2;
  // o.cluster: flakes gather in clumps (density by patch-sized noise) instead of an even stipple; o.edgePits: pits crowd
  // a patch's edge so it reads ragged and pitted; o.lifting: some scales lift (a lit upper-left lip, a shadow beneath)
  const kc = (o.k || 0.02) * 1.6, clu = o.cluster ? Math.pow(noise3(p[0] * kc, p[1] * kc, p[2] * kc, (o.seed || 1) + 41), o.cluster === true ? 2 : o.cluster) * 3.2 : 1, edge = o.edgePits && Math.abs(d) < 0.03 ? 2.6 : 1;
  const r = o.rng, ne = A * o.flakes * (d < 0 ? 0.6 : 1) * clu * edge, cnt = Math.floor(ne) + (r() < ne - Math.floor(ne) ? 1 : 0); if (!cnt) return '';
  const l = K.lumOf(n), sc = o.flakeSize || 1; let g = '';
  for (let m = 0; m < cnt; m++) { const u1 = r(), v1 = r(), q0 = pts2[0], q1 = pts2[1], q2 = pts2[2], q3 = pts2[3] || pts2[2];
    const c = [q0[0] * (1 - u1) * (1 - v1) + q1[0] * u1 * (1 - v1) + q2[0] * u1 * v1 + q3[0] * (1 - u1) * v1, q0[1] * (1 - u1) * (1 - v1) + q1[1] * u1 * (1 - v1) + q2[1] * u1 * v1 + q3[1] * (1 - u1) * v1];
    const z = SO.w((0.9 + r() * r() * 3.2) * sc), rot = r() * Math.PI, el = 0.45 + r() * 0.5, kind = d < 0.012 ? 'pit' : r() < 0.5 ? 'pit' : r() < 0.86 ? (o.lifting && r() < 0.35 ? 'lift' : 'scale') : 'bare';
    const shp = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * Math.PI * 2, rr = z * (0.55 + 0.6 * r()); const x = Math.cos(a) * rr, y = Math.sin(a) * rr * el; return [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot)]; });
    const sh = (dx, dy) => SO.pd(shp.map(([x, y]) => [x + dx, y + dy]));
    if (kind === 'pit') g += `<path d="${sh(SO.w(0.7), SO.w(0.9))}" fill="${l > 0.5 ? '#b47c4c' : '#6a4226'}" opacity="0.6"/><path d="${sh(0, 0)}" fill="#120806" opacity="${f1((0.6 + 0.3 * r()) * 100) / 100}"/>`;
    else if (kind === 'scale') g += `<path d="${sh(SO.w(0.6), SO.w(0.8))}" fill="#1a0c06" opacity="0.7"/><path d="${sh(0, 0)}" fill="${l > 0.55 ? (r() < 0.5 ? '#b07040' : '#c48a58') : l > 0.35 ? '#7a4826' : '#4a2a16'}"/>`;
    else if (kind === 'lift') g += `<path d="${sh(SO.w(1.6), SO.w(2))}" fill="#0c0604" opacity="0.75"/><path d="${sh(0, 0)}" fill="${l > 0.45 ? '#9a6238' : '#5a341c'}"/><path d="${SO.pd(shp.slice(3, 7), false)}" stroke="${l > 0.45 ? '#d49a66' : '#8a5a36'}" stroke-width="${SO.w(0.9)}" fill="none"/>`;
    else g += `<path d="${sh(0, 0)}" fill="${l > 0.5 ? '#7a8086' : '#3a3e42'}"/><path d="${sh(-SO.w(0.4), -SO.w(0.5))}" fill="${l > 0.5 ? '#aab0b4' : '#4e5256'}" opacity="0.7"/>`; }
  return g;
}

// a fine grain laid over a surface (leather's pebble, stone's tooth): fractal noise turned into dark and pale specks,
// clipped to the visible quads qs (camera px about O via P). freq: specks per px; amt: opacity.
function grainOn(f, qs, P, o = {}) {
  const cid = `rl8gc${f.o.seed}_${(f._rl8g = (f._rl8g || 0) + 1)}`, fid = cid + 'f', fid2 = cid + 'g', bb = K.E.bbox(qs.flatMap(qd => qd.p.map(P)));
  f.defs.push(`<clipPath id="${cid}">${qs.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`);
  f.defs.push(`<filter id="${fid}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${o.freq || 0.22}" numOctaves="2" seed="${o.seed || 5}"/><feColorMatrix values="0 0 0 0 ${o.dk || 0.06}  0 0 0 0 ${o.dk2 || 0.04}  0 0 0 0 ${o.dk3 || 0.03}  0 0 0 -2.6 1.45"/></filter>`);
  f.defs.push(`<filter id="${fid2}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${o.freq || 0.22}" numOctaves="2" seed="${(o.seed || 5) + 31}"/><feColorMatrix values="0 0 0 0 ${o.lt || 0.92}  0 0 0 0 ${o.lt2 || 0.86}  0 0 0 0 ${o.lt3 || 0.76}  0 0 0 -2.8 1.38"/></filter>`);
  f.raw(`<g clip-path="url(#${cid})"><rect x="${f1(bb[0])}" y="${f1(bb[1])}" width="${f1(bb[2] - bb[0])}" height="${f1(bb[3] - bb[1])}" filter="url(#${fid})" opacity="${o.amt ?? 0.55}"/><rect x="${f1(bb[0])}" y="${f1(bb[1])}" width="${f1(bb[2] - bb[0])}" height="${f1(bb[3] - bb[1])}" filter="url(#${fid2})" opacity="${o.amtL ?? 0.25}"/></g>`);
  return cid;
}

// ---- helpers for this batch
// piecewise-smooth interpolation through control points [[x, v]...] (x ascending; a Catmull-Rom spline, so profiles
// lofted from it shade without rings; from the batch-2 file)
const curve = (cp) => x => { const n = cp.length; if (x <= cp[0][0]) return cp[0][1]; if (x >= cp[n - 1][0]) return cp[n - 1][1];
  let i = 0; while (i < n - 2 && x > cp[i + 1][0]) i++; const [x0, v0] = cp[i], [x1, v1] = cp[i + 1], t = (x - x0) / (x1 - x0);
  const m = k => { const a = cp[Math.max(0, k - 1)], b = cp[Math.min(n - 1, k + 1)]; return (b[1] - a[1]) / Math.max(1e-6, b[0] - a[0]) * (x1 - x0); };
  const m0 = m(i), m1 = m(i + 1), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * v0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * v1 + (t3 - t2) * m1; };
// a 3D centre line in metres (local: x right, y UP, z toward the camera before the pose) smoothed through control
// points and posed: returns { at(s) -> camera px about O, len } by arc length
function line3(pts, W, u, k = 10) { const c = crPath(pts, k).map(([x, y, z]) => W([x * u, -y * u, z * u])); return arcOf(c); }
// a taper for a tube's radius: full in the middle, easing to k0 of it over the first e0 and last e1 of its length
const taper = (s, e0, e1, k0 = 0.1, k1 = 0.1) => s < e0 ? k0 + (1 - k0) * sstep(s / e0) : s > 1 - e1 ? k1 + (1 - k1) * sstep((1 - s) / e1) : 1;
// a smooth matte ramp (no cel steps) for soft stuff seen large: cloth, skin
const smoothM = (m, l) => l > 0.5 ? mix(m.mid, m.lit, clamp((l - 0.5) / 0.42)) : mix(m.sh, m.mid, clamp(l / 0.5));
// cool steel by reflection (pre-compensated for the warm grade: a little bluer than it should end)
const STEEL = { smooth: true, specAt: 0.9, sky: '#94a2ae', sky2: '#d4dee8', mid: '#55606a', hor: '#13171b', gnd: '#2e353c', gnd2: '#3e464e', spec: '#ffffff' };
function ropeOf(len, rr, u, m, o = {}) {
  const lay = (o.lay ?? 1) * len / u * 2 * Math.PI / 0.026, ph0 = o.ph0 || 0;   // one full lay every 2.6 cm of rope (o.lay scales it to the rope)
  const st = (s, ph) => Math.cos(3 * (ph + ph0) - lay * s);
  const rad = (s, ph) => rr * (o.r ? o.r(s) : 1) * (1 + 0.13 * Math.pow(Math.max(0, st(s, ph)), 0.6) - 0.1 * Math.pow(Math.max(0, -st(s, ph)), 2));
  const col = (n, s, ph, p) => { const l = K.lumOf(n), g = st(s, ph), v = (3 * (ph + ph0) - lay * s) / (2 * Math.PI), vi = ((Math.floor(v) % 3) + 3) % 3, vf = v - Math.floor(v);
    let c = l > 0.82 ? mix(m.mid, m.hi, clamp((l - 0.6) * 2.2)) : l > 0.55 ? mix(m.lo, m.mid, (l - 0.55) / 0.27) : mix(m.deep, m.lo, l / 0.55);
    c = mix(c, vi === 0 ? m.hi : m.deep, [0.06, 0.1, 0.0][vi]);   // each strand its own tone
    if (g < -0.6) c = mix(c, m.deep, clamp((-g - 0.6) * 2.4) * 0.6);   // the groove between strands
    // fibre streaks running along each strand (noise stretched along it), and a coarser mottling
    const fs = noise2(vf * 9 + vi * 5, s * len / u * 60, o.seed || 3), mo = noise3(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05, (o.seed || 3) + 4);
    c = mix(c, fs > 0.5 ? m.hi : m.deep, Math.abs(fs - 0.5) * 0.5); c = mix(c, mo > 0.5 ? m.hi : m.deep, Math.abs(mo - 0.5) * 0.3);
    return o.tint ? o.tint(c, s, p) : c; };
  return { rad, col };
}
// fibres: short fine strands standing off a rope's silhouette or splaying from a frayed end, each its own length,
// angle and tone (never a comb: F32). base: [[x, y, dirx, diry]...] px
function fibres(rn, base, len, cols, w = 1.1) { let g = ''; for (const [x, y, dx, dy] of base) { const L = len * (0.4 + rn() * 0.8), a = Math.atan2(dy, dx) + (rn() - 0.5) * 0.9, bend = (rn() - 0.5) * 0.8;
  const b = [x + Math.cos(a) * L, y + Math.sin(a) * L], m = [x + Math.cos(a + bend) * L * 0.55, y + Math.sin(a + bend) * L * 0.55];
  g += `<path d="M${f1(x)} ${f1(y)} Q${f1(m[0])} ${f1(m[1])} ${f1(b[0])} ${f1(b[1])}" stroke="${cols[Math.floor(rn() * cols.length)]}" stroke-width="${SO.w(w * (0.7 + rn() * 0.7))}" fill="none" stroke-linecap="round" opacity="${f1(0.6 + rn() * 0.35)}"/>`; } return g; }
const HEMP = { deep: '#2c2010', lo: '#6a5432', mid: '#a68c58', hi: '#e2cc94' };
// a turned surface in metres about the posed axis (L: local metres -> camera px): radius rf(y, a) at height y, a round
// the axis (a = PI/2 faces the camera before the pose). Returns quads whose normals point OUT (o.inner: IN, for the
// inside of a wall), coloured by col(n, a, y).
function lathe3(L, rf, y0, y1, NA, NB, col, o = {}) {
  const F = (a, y) => L(rf(y, a) * Math.cos(a), y, rf(y, a) * Math.sin(a)), Lr = (a, y) => L(Math.cos(a), y, Math.sin(a)), C0 = L(0, 0, 0);
  const s = psurf(F, o.a0 ?? 0, o.a1 ?? Math.PI * 2, y0, y1, NA, NB, () => '#000');
  for (const qd of s.quads) { const rad = V.sub(Lr(qd.a, qd.b), L(0, qd.b, 0)); if ((V.dot(qd.n, rad) < 0) !== !!o.inner) qd.n = V.mul(qd.n, -1); qd.col = col(qd.n, qd.a, qd.b); }
  return s;
}


// ---- local helpers for this batch
// Rodrigues rotation of v about the unit axis k by angle a (radians)
const rotAx = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), kv = V.dot(k, v), kx = V.cross(k, v); return [v[0] * c + kx[0] * s + k[0] * kv * (1 - c), v[1] * c + kx[1] * s + k[1] * kv * (1 - c), v[2] * c + kx[2] * s + k[2] * kv * (1 - c)]; };
// draw quads (camera px about O) with no ink, far to near; o.blur softens them inside their own union
function fills(f, O, quads, o = {}) { mesh(f, O, quads, Object.assign({ noInk: true, cull: o.cull ?? -0.01 }, o)); }
// the silhouette ink of a set of quads: every visible quad filled in ink and stroked wide (drawn under the fills)
function inkUnder(f, O, quads, w = 5.5, cull = -0.01) { const P = p => [O[0] + p[0], O[1] + p[1]]; let k = ''; for (const qd of quads) if (qd.n[2] > cull) k += `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${f1(SO.w(w) * 2)}" stroke-linejoin="round"/>`; f.raw(k); }
// ash (cool grey in the source: the warm grade turns it to a neutral grey), speckled with darker and paler grains and
// a few black char flecks; l: how lit, p: camera px position (for the grain), k: grain scale
const ashCol = (l, p, k = 0.35, sd = 1) => { let c = l > 0.72 ? mix('#a8acb0', '#d6d9dc', clamp((l - 0.72) / 0.25)) : l > 0.45 ? mix('#787c80', '#a8acb0', (l - 0.45) / 0.27) : mix('#3a3c40', '#787c80', l / 0.45);
  const g = noise3(p[0] * k, p[1] * k, p[2] * k, sd); return mix(c, g > 0.5 ? '#e4e6e8' : '#3a3c3e', Math.abs(g - 0.5) * 0.4); };
// ash grain as ink flakes (never value-noise cells, F34): small irregular grains scattered over the visible quads of a
// heap, dark char bits and pale grains, each a ragged 5-point fleck; density per px^2 of quad
function ashGrain(f, O, quads, rn, dens, o = {}) { const P = p => [O[0] + p[0], O[1] + p[1]]; let g = '';
  for (const qd of quads) { if (qd.n[2] < 0.1) continue; const pts = qd.p.map(P); let A = 0; for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4]; A += a[0] * b[1] - b[0] * a[1]; } A = Math.abs(A) / 2;
    const ne = A * dens, cnt = Math.floor(ne) + (rn() < ne - Math.floor(ne) ? 1 : 0), l = K.lumOf(qd.n);
    for (let m = 0; m < cnt; m++) { const u1 = rn(), v1 = rn(), c = [0, 1].map(j => pts[0][j] * (1 - u1) * (1 - v1) + pts[1][j] * u1 * (1 - v1) + pts[2][j] * u1 * v1 + pts[3][j] * (1 - u1) * v1);
      const kind = rn(), s = SO.w((o.size || 1) * (0.7 + rn() * rn() * 2.6)), rot = rn() * 6.3, el = 0.45 + rn() * 0.5;
      const shp = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * Math.PI * 2, rr = s * (0.5 + 0.7 * rn()), x = Math.cos(a) * rr, y = Math.sin(a) * rr * el; return [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot)]; });
      const col = kind < (o.dark ?? 0.32) ? (rn() < 0.5 ? '#16120e' : '#2c2620') : kind < 0.7 ? (l > 0.5 ? '#eef0f2' : '#a4a8ac') : (l > 0.5 ? '#5e6266' : '#2e3034');
      g += `<path d="${SO.pd(shp)}" fill="${col}" opacity="${f1((0.55 + 0.4 * rn()) * 100) / 100}"/>`; } }
  f.raw(g); }


// ---- helpers for this batch
// brass by reflection (the alms dish's palette, cleared: pre-compensated so the warm grade leaves it brass, never gold)
const BRASS = { smooth: true, specAt: 0.88, sky: '#9a8c66', sky2: '#cfc29a', mid: '#64563a', hor: '#18130a', gnd: '#382e1e', gnd2: '#463a28', spec: '#f6f0de' };
// a light-direction unit vector on screen (the key, upper left)
const LS = (() => { const l = Math.hypot(SO.LIGHT[0], SO.LIGHT[1]) || 1; return [SO.LIGHT[0] / l, SO.LIGHT[1] / l]; })();
// a small round pit punched in a surface (a thimble's dimple, a nail hole): its rim projected from the surface frame at
// c3 (camera px) with normal n and tangents e1, e2 (radius rd px); a pit is concave, so its wall on the key's side is in
// shadow (dark crescent upper left) and the far wall lit (lower right), its floor between; depth 0..1 (worn pits are
// shallow and pale). Returns svg.
function pit(f, P, c3, e1, e2, rd, depth, cols) {
  const ring = Array.from({ length: 14 }, (_, k) => { const a = k / 14 * Math.PI * 2; return P(V.add(c3, V.add(V.mul(e1, Math.cos(a) * rd), V.mul(e2, Math.sin(a) * rd)))); });
  const d = SO.pd(ring), b = K.E.bbox(ring), sz = Math.max(b[2] - b[0], b[3] - b[1]), off = (k) => `transform="translate(${f1(-LS[0] * sz * k)},${f1(-LS[1] * sz * k)})"`;
  const cl = SO.clipTo(f, d);
  return `<g ${cl}><path d="${d}" fill="${mix(cols.mid, cols.dark, depth)}"/><path d="${d}" ${off(0.28)} fill="${mix(cols.mid, cols.floor, depth)}"/><path d="${d}" ${off(0.62)} fill="${mix(cols.mid, cols.lit, depth)}"/></g>`;
}

// ---- CUTPURSE'S THIMBLE (Common: Rank I draws 1 more card each round). A brass thimble with a tiny blade on the rim.
// 3D (rule 7): a cast brass thimble 2.6 cm tall: a rolled bead at its mouth (proud 0.8 mm, a small undercut above it), a
// plain band, a wall tapering from r 9.5 to 8.0 mm and a rounded shoulder into a domed top, the wall and dome punched by
// hand with dimples in staggered rows that wander (each its own size, depth and small offset, each row drifting up and
// down round the thimble; shallow where the finger and the key have worn them, a few missing). Each dimple is a dent
// shaded from the brass's own colour at that point (dark wall toward the key, lit far wall no brighter than the brass
// round it), never a bright hole. A cutpurse's knife is riveted to the wall: a steel tab 4.5 mm wide lying on the wall
// over the rim (one peened rivet), running on past the mouth into a drop-point blade 2.5 cm long, canted a little
// outward, its belly ground to a bright edge. Pose {pitch -15, roll -40, yaw 10}: the thimble nearly in profile, the dome
// tipped a little toward us and up to the left, so the tapered cup, band and rim bead read and the mouth faces away
// (never a ring round a dark centre); the blade on the wall where it faces us most,
// turned 0.12 rad toward the right, so it leaves the mouth's near edge at the lower right. Brass by reflection
// (K.envCol, the cleared alms-dish palette) mixed with a worn matte ramp, tarnish in soft patches.
// Anchors: the body from its axis (local y, the mouth at y 0); each dimple on its measured surface point (angle, height)
// with the surface's own frame; the tab and blade in the wall's tangent plane at the blade's angle, from the rim; the
// rivet on the tab. Layers: body (ink underlay, facets) > dimples > engraved line and the bead's lit crown > the knife's
// contact shadow (clipped to the body) > blade plate
// (ink, walls, bevels, face) > the flat's reflection and scratches > grind and edge > a few rust flecks > rivet.
def('rl_cutpurses_thimble', { size: 0.05, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(801), pose = { pitch: -15, roll: -40, yaw: 10 }, W = p => V.rot(p, pose), O = q(0.0, 0.02), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -(y - 0.013) * u, z * u]), k = 1 / (0.004 * u);
  const Hw = 0.0185, Hd = 0.0078;
  // the profile: a rolled bead at the mouth (proud 0.8 mm, a small undercut above it), the wall tapering 9.5 -> 8.0 mm,
  // a rounded shoulder into the dome
  const wallR = y => 0.0095 - 0.0015 * Math.pow(clamp((y - 0.0028) / (Hw - 0.0028)), 1.3);
  const rf = y => y < 0.0028 ? 0.0095 + 0.0008 * Math.sin(Math.PI * clamp(y / 0.0028)) : y < 0.0034 ? 0.0095 - 0.00025 * Math.sin(Math.PI * (y - 0.0028) / 0.0006) : y < Hw ? wallR(y) : 0.008 * Math.pow(Math.max(0, 1 - Math.pow((y - Hw) / Hd, 2.1)), 1 / 2.1);
  const tarn = p => noise3(p[0] * k * 0.5, p[1] * k * 0.5, p[2] * k * 0.5, 803);
  // brass: the reflection mixed with a matte ramp (worn, not mirror), so its turned-away side keeps a reflected warmth
  // above the panel; tarnish in soft patches
  const brass = (n, a, y, p) => { const l = K.lumOf(n); let c = mix(envCol(n, BRASS), l > 0.5 ? mix('#7c6c44', '#b8a676', (l - 0.5) * 2) : mix('#3e3220', '#7c6c44', l * 2), 0.35); const t = tarn(p); if (t > 0.62) c = mix(c, '#2a2212', (t - 0.62) * 1.0); return c; };
  const body = lathe3(L, (y) => rf(y), 0, Hw + Hd, 220, 90, (n, a, y) => brass(n, a, y, L(Math.cos(a) * rf(y), y, Math.sin(a) * rf(y))));
  mesh(f, O, body.quads, { ink: 5 });
  // the surface frame at (a, y): point, normal, tangent round, tangent along the profile
  const at = (a, y, out = 0) => { const r = rf(y) + out; return L(Math.cos(a) * r, y, Math.sin(a) * r); };
  const frame = (a, y) => { const e = 1e-4, p = at(a, y), ta = V.norm(V.sub(at(a + e, y), at(a - e, y))), ty = V.norm(V.sub(at(a, Math.min(Hw + Hd, y + e)), at(a, y - e))); let n = V.norm(V.cross(ta, ty)); if (V.dot(n, V.sub(p, L(0, y, 0))) < 0) n = V.mul(n, -1); return { p, n, ta, ty }; };
  // the blade's angle round the wall (its tab covers the dimples there)
  // (measured: the angle whose wall faces us most, turned 0.12 rad toward the right side, so the blade lies on the
  // visible wall and leaves the mouth's near edge at the lower right)
  let aB = 0, bz = -9; for (let i = 0; i < 360; i++) { const a = i / 360 * Math.PI * 2, F = frame(a, 0.008); if (F.n[2] > bz) { bz = F.n[2]; aB = a; } }
  { const pl = P(frame(aB + 0.45, 0.008).p), pr = P(frame(aB - 0.45, 0.008).p); aB += pl[0] > pr[0] ? 0.12 : -0.12; }
  // the dimples: staggered rows round the wall, then rings over the dome, each jittered; skipped where they face away
  let g = '';
  const dimple = (a, y, rd0) => { const F = frame(a, y); if (F.n[2] < 0.12) return; if (Math.abs(Math.atan2(Math.sin(a - aB), Math.cos(a - aB))) < 0.42 && y < 0.011) return;
    const l = K.lumOf(F.n), wear = clamp((l - 0.62) * 2.2) * 0.5 + (y > Hw + Hd * 0.55 ? 0.3 : 0), dep = clamp((0.85 - wear) * (0.6 + 0.4 * rn()));
    const c3 = frame(a, y).p, rd = rd0 * (0.82 + 0.36 * rn());
    // the pit's tones from the surface's own colour there (a dimple is a dent, not a hole: its lit wall is no brighter
    // than the brass round it would be where it faces the key)
    const base = brass(F.n, a, y, c3), lw = clamp(0.35 + 0.65 * (1 - l)), cols = { mid: base, dark: mix(base, '#140e06', 0.78), floor: mix(base, '#2a2010', 0.42), lit: mix(base, '#f8eecc', 0.45 * lw) };
    g += pit(f, P, V.add(c3, V.mul(F.n, 0.2)), F.ta, F.ty, rd * u, dep, cols); };
  const rowH = 0.0022, rd0 = 0.00075;
  for (let row = 0, y = 0.0056; y < Hw - 0.0004; row++, y += rowH * (0.94 + 0.12 * rn())) {
    const r = rf(y), n = Math.round(2 * Math.PI * r / (rowH * 1.08)), off = (row % 2) * 0.5 + 0.12 * (rn() - 0.5);
    // hand-punched rows wander: the row drifts up and down round the thimble and its spacing breathes
    const ph = rn() * 6, rk = 0.88 + 0.24 * rn();
    for (let i = 0; i < n; i++) { if (rn() < 0.035) continue; const a = (i + off + 0.22 * (rn() - 0.5) + 0.35 * Math.sin(i / n * Math.PI * 4 + ph)) / n * Math.PI * 2; dimple(a, y + 0.00022 * (rn() - 0.5) + 0.00035 * Math.sin(a * 2 + ph), rd0 * rk); } }
  // over the dome: rings of dimples at equal steps of arc length, fewer toward the top; a small worn flat at the crown
  for (let ring = 0; ring < 6; ring++) { const t = (ring + 0.6) / 6.2, y = Hw + Hd * (1 - Math.pow(1 - t, 1.15)) * 0.93, r = rf(y); if (r < 0.0012) continue;
    const n = Math.max(5, Math.round(2 * Math.PI * r / (rowH * 1.1))), off = ring * 0.37;
    for (let i = 0; i < n; i++) { if (rn() < 0.05) continue; const a = (i + off + 0.25 * (rn() - 0.5)) / n * Math.PI * 2; dimple(a, y, rd0 * (1 - 0.2 * t)); } }
  f.raw(g);
  // a fine engraved line where the plain band meets the dimples, and the rim band's lit crown (where it faces the key)
  { const run = (y, out, filt) => { const pts = []; const runs = []; for (let i = 0; i <= 180; i++) { const a = i / 180 * Math.PI * 2, F = frame(a, y); if (filt(F) && Math.abs(Math.atan2(Math.sin(a - aB), Math.cos(a - aB))) > 0.36) pts.push(P(at(a, y, out))); else if (pts.length) { runs.push(pts.splice(0)); } } if (pts.length) runs.push(pts); return runs; };
    let gg = ''; for (const r2 of run(0.0042, 0.00005, F => F.n[2] > 0.05)) gg += `<path d="${SO.pd(r2, false)}" stroke="#2a2010" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.75"/>`;
    for (const r2 of run(0.0014, 0.0001, F => F.n[2] > 0.2 && K.lumOf(F.n) > 0.5)) gg += `<path d="${SO.pd(r2, false)}" stroke="#e8dcb4" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.7"/>`;
    f.raw(gg); }
  // the blade: a steel plate in the wall's tangent plane at aB: a tab lying on the wall over the rim band, and past the
  // mouth a hooked blade, its convex side ground to an edge
  { const F0 = frame(aB, 0.0), tg = F0.ta, ax = V.mul(F0.ty, 1), nn = F0.n, c0 = V.add(F0.p, V.mul(nn, 0.0009 * u));
    const Wb = ([x, yn, z]) => V.add(c0, V.add(V.add(V.mul(tg, x), V.mul(ax, -yn)), V.mul(nn, z)));
    const mm = v => v * 0.001 * u;
    // outline (tangent mm, along-axis mm; y up = toward the dome), counter-clockwise
    // a small knife: the tab (on the wall) and, past the mouth, a drop-point blade canted outward by cant (rad) about
    // the rim point: a straight spine, a curved belly ground to the edge, the point on the spine's line
    const cant = -0.1, cv = ([x, y]) => y >= 0 ? [x, y] : [x * Math.cos(cant) - y * Math.sin(cant), x * Math.sin(cant) + y * Math.cos(cant)];
    const raw = [[-2.2, 8.4], [-2.3, 0.6], [-2.1, -5.0], [-2.0, -15.0], [-1.9, -19.5], [-1.0, -25.0], [0.4, -22.4], [1.6, -18.0], [2.5, -12.0], [2.8, -6.0], [2.6, -1.5], [2.3, 0.4], [2.2, 8.4], [1.6, 9.4], [-1.6, 9.4]];
    const poly = raw.map(cv).map(([x, y]) => [mm(x), mm(y)]).reverse();
    const ST = { smooth: true, specAt: 0.9, sky: '#94a2ae', sky2: '#d8e2ea', mid: '#56626c', hor: '#12161a', gnd: '#2c333a', gnd2: '#3c444c', spec: '#ffffff' };
    // the knife's contact shadow on the brass (down and right, away from the key), soft, clipped to the body
    { const sh = poly.map(([x2, y2]) => P(Wb([x2, -y2, -mm(0.9)]))).map(([a2, b2]) => [a2 + SO.w(6), b2 + SO.w(7)]), hull = SO.pd(convexHull(body.quads.filter(qd => qd.n[2] > 0).flatMap(qd => qd.p.map(P))));
      f.raw(`<g ${SO.clipTo(f, hull)}><path d="${SO.pd(sh)}" fill="#0e0a04" opacity="0.6" filter="url(#${blurF(f, SO.w(3), 'ts')})"/></g>`); }
    const pl = plate3d(f, O, poly, mm(0.9), mm(0.45), Wb, (n, kd, fc) => kd === 'front' ? mix(envCol(n, ST), '#9aa4ac', 0.4) : kd === 'bevel' ? (K.lumOf(n) > 0.5 ? '#e4eaee' : envCol(n, ST)) : mix(envCol(n, ST), '#101418', 0.4), { ink: 4.2 });
    // the ground edge: a bright band along the belly from the mouth to the point (no dark line: it read as a pen nib's
    // slit), softly shaded toward the flat
    const edge = [[2.6, -1.5], [2.8, -6.0], [2.5, -12.0], [1.6, -18.0], [0.4, -22.4], [-0.9, -24.6]].map(cv), grind = [[1.8, -1.8], [2.0, -6.0], [1.7, -11.8], [0.8, -17.4], [-0.3, -21.6], [-0.9, -24.0]].map(cv);
    const E2 = pts => pts.map(([x, y]) => P(pl.L(mm(x), mm(y), pl.zf)));
    // the flat's reflection: a soft run from the lit spine (the back, nearest the key) to a darker belly by the grind,
    // and a few fine scratches along the blade
    { const a0 = E2([cv([-2.1, -9])])[0], a1 = E2([cv([2.7, -9])])[0], id = `rl8bg${f.o.seed}`, fr = pl.inn.map(([x, y]) => P(pl.L(x, y, pl.zf)));
      f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(a0[0])}" y1="${f1(a0[1])}" x2="${f1(a1[0])}" y2="${f1(a1[1])}"><stop offset="0" stop-color="#d4dce2"/><stop offset="0.35" stop-color="#8e9aa4"/><stop offset="0.7" stop-color="#4a545e"/><stop offset="1" stop-color="#2a3138"/></linearGradient>`);
      let sc = ''; for (let i = 0; i < 6; i++) { const x = -1.8 + rn() * 3.0, y0 = -1 - rn() * 10, ln = 2 + rn() * 6, a = E2([cv([x, y0])])[0], b = E2([cv([x + (rn() - 0.5) * 0.8, y0 - ln])])[0]; sc += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${rn() < 0.5 ? '#e8eef2' : '#1e2428'}" stroke-width="${SO.w(0.7 + rn() * 0.6)}" opacity="0.55"/>`; }
      f.raw(`<path d="${SO.pd(fr)}" fill="url(#${id})"/><g ${SO.clipTo(f, SO.pd(fr))}>${sc}</g>`); }
    f.raw(`<path d="${SO.sm([...E2(edge), ...E2(grind).reverse()])}" fill="#c4ccd2"/><path d="${SO.sm(E2(grind), false)}" stroke="#7a868e" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.6"/><path d="${SO.sm(E2(edge), false)}" stroke="#ffffff" stroke-width="${SO.w(1.5)}" fill="none" stroke-linecap="round"/>`);
    // a little rust where the tab meets the brass (sweat), as flecks
    { let rr = ''; for (let i = 0; i < 5; i++) { const x = -2 + rn() * 4, y = -0.4 + rn() * 1.2, c = P(pl.L(mm(x), mm(y), pl.zf)), s = SO.w(0.8 + rn() * 1.5); rr += `<path d="${SO.pd(Array.from({ length: 5 }, (_, j) => { const a = j / 5 * 6.28 + rn(); return [c[0] + Math.cos(a) * s * (0.5 + rn() * 0.7), c[1] + Math.sin(a) * s * (0.4 + rn() * 0.5)]; }))}" fill="${rn() < 0.7 ? '#26201a' : '#4a3e32'}" opacity="0.7"/>`; } f.raw(rr); }
    // the rivet on the tab: one low peened dome (lit upper left)
    for (const [x, y, r] of [[-0.1, 5.4, 1.0]]) { const c = P(pl.L(mm(x), mm(y), pl.zf + mm(0.3))), rp = mm(r), id = `rl8rv${f.o.seed}_${(f._rl8rv = (f._rl8rv || 0) + 1)}`;
      f.defs.push(`<radialGradient id="${id}" cx="0.34" cy="0.3" r="0.85"><stop offset="0" stop-color="#eef2f4"/><stop offset="0.4" stop-color="#8e989e"/><stop offset="1" stop-color="#363c42"/></radialGradient>`);
      f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rp)}" ry="${f1(rp * 0.85)}" fill="url(#${id})" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); } }
  return { noFx: true };
} });

// ---- TALLY STICK (Uncommon: up to 1 unspent vigour carries over). A wooden tally stick, notches down one side, split in
// halves.
// 3D (rule 7): a squared hazel stick 17 cm long, 4.2 cm deep and 2.4 cm thick, the bark left on its sides (rounded off
// at the top corners where the knife squared it), notched across its top edge by hand and then split down its length
// through the notches, as an exchequer tally: the stock keeps the uncut handle (3.6 cm of full thickness) and one half,
// the foil is the other half (13.4 cm). The notches are the count, so their sizes repeat (two palm-wide cuts, two
// thumb-wide, two small): six sharp V notches cut into an otherwise flat top, long uncut flats between them of uneven
// length, each V with one steep wall and one long sloping wall, its own width, depth and slant; the lit wall pale, the
// shaded wall the darkest wood value, so the notches hold at 22 px. The squared top's rounded bark corner is a warm brown chamfer; the top carries grain lines along the stick
// (broken by the notches) and a lighter chamfer band on its near edge. The bark side is kept well above the panel's value.
// The halves lie together as they came apart: the foil slid 3 mm along (the notches still matching across the split) and swung 3.5
// degrees open about the handle's shoulder, so a narrow wedge of gap runs down the stick between them, widening to the far end, where the stock's
// split face shows (pale, fibrous, torn along the grain); the foil's bark side faces us. (Swung wide, the notched
// halves read as an open jaw with teeth.) Pose {yaw -22, tilt 42, roll -52}: the stick on a rising diagonal, seen from above so the notches show on the top
// faces as well as in the silhouette. Wood by its real normals: hazel bark grey-brown with faint streaks along it and pale
// lenticels of different length, the squared top older and darker than the split face, end grain dark with a few checks (no rings: eye rule).
// Anchors: each half in the stick's own frame (x along it, y up from its foot, z across: the split plane at z 0); the
// notches from the one list in that frame (so they match across the split); the foil placed from the stock's shoulder.
// Layers: stock (ink underlay; faces depth-sorted) > its top's grain and chamfer (clipped to the top) > its split-face
// grain and bark marks (clipped to each face) > its notch-bottom lines > foil (the same).
def('rl_tally_stick', { size: 0.22, Yc: 0.06, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(811), pose = { yaw: -22, tilt: 42, roll: -52 }, W = p => V.rot(p, pose), O = q(0.0, 0.06), P = p => [O[0] + p[0], O[1] + p[1]];
  const Ls = 0.17, xh = 0.036, H = 0.042, T = 0.012, k = 1 / (0.006 * u);
  // the notches: [x, width, depth, slant (x shift per m of z), asym (share of the width on the left wall)]
  const kinds = { palm: [0.014, 0.014], thumb: [0.009, 0.0105], small: [0.0055, 0.0075] };
  // six V notches cut into an otherwise flat squared top, long uncut flats between them (unevenly long), each V with
  // one steep wall and one long sloping wall (a knife's two strokes)
  const order = ['palm', 'palm', 'thumb', 'thumb', 'small', 'small'], gaps = [0.013, 0.017, 0.01, 0.015, 0.009];
  const notches = []; { let x = xh + 0.013; for (let i = 0; i < order.length; i++) { const [w0, d0] = kinds[order[i]], w = w0 * (0.88 + 0.24 * rn()), d = d0 * (0.88 + 0.24 * rn());
      x += w / 2; notches.push([x, w, d, (rn() - 0.5) * 0.2, i % 2 ? 0.76 + 0.08 * rn() : 0.18 + 0.08 * rn()]); x += w / 2 + (gaps[i] || 0); } }
  const notch = (x, z) => { let d = 0; for (const [xc, w, dp, sl, as] of notches) { const c = xc + sl * z, l = w * as, r = w - l; const t = x < c ? 1 - (c - x) / l : 1 - (x - c) / r; if (t > 0) d = Math.max(d, dp * t); } return d; };
  // the top: the squared face, rounded down at the bark side (the wane), notched
  const wane = (zb) => { const e = 0.0028, dd = clamp(1 - zb / e); return 0.0024 * dd * dd; };
  const BARK = { deep: '#4a3c2e', sh: '#6e5e4a', mid: '#8a7860', lit: '#a49278', top: '#bcaa90' };   // hazel bark: a warm grey-brown, kept well above the panel (measured at 22 px)
  const WOOD = { deep: '#3a2c1a', sh: '#6c583a', mid: '#a28a62', lit: '#c8b08a', top: '#dcc8a2' };   // fresh split hazel (the grade warms it)
  const OLD = { deep: '#2a2016', sh: '#54442e', mid: '#80684a', lit: '#a68c66', top: '#b8a07a' };   // the squared top, handled and dirty
  const ramp5 = (m, l) => ramp([[0.12, m.deep], [0.32, m.sh], [0.52, m.mid], [0.74, m.lit], [0.92, m.top]], l);
  // one half: x from x0 to x1, z from z0 (bark) to z1 (split, or bark for the handle's far side); Wp places it
  const half = (x0, x1, z0, z1, bark, Wp, sd) => {
    const L = (x, y, z) => Wp([x, y, z]), quads = [], NX = Math.round((x1 - x0) / 0.0004), zs = [z0, z1];
    const top = (x, z) => H - notch(x, z) - wane(Math.min(...bark.map(b => Math.abs(z - zs[b])))) - (x < xh + 0.001 && x1 > xh ? 0 : 0);
    // top surface: NX x 8 across
    for (let i = 0; i < NX; i++) for (let j = 0; j < 8; j++) { const xa = x0 + (x1 - x0) * i / NX, xb = x0 + (x1 - x0) * (i + 1) / NX, za = z0 + (z1 - z0) * j / 8, zb = z0 + (z1 - z0) * (j + 1) / 8;
      const p = [[xa, za], [xb, za], [xb, zb], [xa, zb]].map(([x, z]) => L(x, top(x, z), z)); let n = V.norm(V.cross(V.sub(p[2], p[0]), V.sub(p[3], p[1]))); const up = V.sub(L(0, 1, 0), L(0, 0, 0)); if (V.dot(n, up) < 0) n = V.mul(n, -1);
      const xm = (xa + xb) / 2, zm = (za + zb) / 2, cut = notch(xm, zm) > 0.0002, l = K.lumOf(n), pm = p[0];
      // a notch wall is fresh pale wood; the squared top old and handled, a little grain along it
      const lTop = K.lumOf(up); let c = cut ? (l > lTop + 0.02 ? ramp5(WOOD, l * 1.08) : mix(ramp5(WOOD, l), '#0e0804', 0.86)) : ramp5(OLD, l); const gr = noise2(xm * 90, zm * 2600 + sd * 7, 813 + sd); if (!cut) c = mix(c, gr > 0.5 ? '#c8b08a' : '#2a2016', Math.abs(gr - 0.5) * 0.12);
      if (!cut && Math.min(...bark.map(b => Math.abs(zm - zs[b]))) < 0.0016) c = ramp5({ deep: '#24180c', sh: '#46321c', mid: '#6a4e30', lit: '#8c6c46', top: '#a2825a' }, l);
      quads.push({ p, n, z: p.reduce((s2, q2) => s2 + q2[2], 0) / 4, col: c, kind: 'top' }); }
    // the long faces: strips from the foot to the top
    const faces = [];
    for (const [zf, isBark] of [[z0, bark.includes(0)], [z1, bark.includes(1)]]) { const pts = [];
      for (let i = 0; i < NX; i++) { const xa = x0 + (x1 - x0) * i / NX, xb = x0 + (x1 - x0) * (i + 1) / NX, ta = top(xa, zf), tb = top(xb, zf);
        const p = [L(xa, 0, zf), L(xb, 0, zf), L(xb, tb, zf), L(xa, ta, zf)]; let n = V.norm(V.cross(V.sub(p[1], p[0]), V.sub(p[3], p[0]))); const out = V.sub(L(0, 0, zf), L(0, 0, (z0 + z1) / 2)); if (V.dot(n, out) < 0) n = V.mul(n, -1);
        const xm = (xa + xb) / 2, l = K.lumOf(n); let c;
        if (isBark) { const m = noise2(xm * 60, sd, 815 + sd), m2 = noise2(xm * 300, sd + 3, 816); c = ramp5(BARK, l + 0.12 * (m - 0.5)); c = mix(c, m2 > 0.5 ? '#a89478' : '#1c140e', Math.abs(m2 - 0.5) * 0.25); }
        else { const m = noise2(xm * 40, sd, 817); c = ramp5(WOOD, l + 0.06 * (m - 0.5)); }
        quads.push({ p, n, z: p.reduce((s2, q2) => s2 + q2[2], 0) / 4, col: c, kind: isBark ? 'bark' : 'split' }); pts.push([xa, ta]); if (i === NX - 1) pts.push([xb, tb]); }
      faces.push({ zf, isBark, outline: [...pts.map(([x, y]) => P(L(x, y, zf))), P(L(x1, 0, zf)), P(L(x0, 0, zf))], top: pts, n: quads[quads.length - 1].n }); }
    // the ends: end grain, dark, a few checks (straight splits, no rings)
    for (const xe of [x0, x1]) { const p = []; for (let j = 0; j <= 10; j++) { const z = z0 + (z1 - z0) * j / 10; p.push(L(xe, top(xe, z), z)); } p.push(L(xe, 0, z1), L(xe, 0, z0));
      let n = V.norm(V.sub(L(xe, 0, 0), L((x0 + x1) / 2, 0, 0))); const l = K.lumOf(n);
      quads.push({ p, n, z: p.reduce((s2, q2) => s2 + q2[2], 0) / p.length, col: ramp5({ deep: '#1e160e', sh: '#3a2c1c', mid: '#5a4630', lit: '#7a6244', top: '#8a7050' }, l), kind: 'end', xe }); }
    return { quads, faces, L, top };
  };
  // the stock: the handle (full thickness, bark both sides) and the half behind the split plane
  const Ws = ([x, y, z]) => W([(x - Ls / 2) * u, -(y - 0.01) * u, z * u]);
  const handle = half(0, xh, -T, T, [0, 1], Ws, 1), stock = half(xh, Ls, -T, 0, [0], Ws, 2);
  // the foil: the other half, slid 3 mm along (its notches still matching the stock's across the split) and swung 3.5
  // degrees open, so the split shows as a dark wedge-shaped gap about the shoulder's split edge (x = xh, z = 0)
  const sw = 3.5 * Math.PI / 180, slide = 0.003;
  const Wf = ([x, y, z]) => { const dx = x - xh + slide, X = xh + dx * Math.cos(sw) - z * Math.sin(sw) * -1, Z = dx * Math.sin(sw) + z * Math.cos(sw) + 0.0006; return Ws([X - 0.0 + (z * Math.sin(sw)) * 0 , y, Z]); };
  const foil = half(xh, Ls, 0, T, [1], Wf, 3);
  const draw = (parts) => { const all = parts.flatMap(h => h.quads), vis = all.filter(qd => qd.n[2] > -0.02); let g = '';
    for (const qd of vis) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(10)}" stroke-linejoin="round"/>`;
    for (const qd of vis.sort((a, b) => a.z - b.z)) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`;
    f.raw(g);
    // marks on each visible long face: split faces get long fibrous grain (torn ridges with a lit lip), bark faces get
    // lenticels (short pale flecks of different length, each with a dark underside) and a few dark cracks
    // the squared top's grain: long lines along the stick on the uncut flats (broken where a notch cuts them), of
    // different weight and darkness, and a lighter chamfer band along the edge nearest us
    for (const h of parts) { if (h === handle) { } const tq = h.quads.filter(qd => qd.kind === 'top' && qd.n[2] > 0.05); if (!tq.length) continue;
      const cid = `rl8tt${f.o.seed}_${(f._rl8tt = (f._rl8tt || 0) + 1)}`; f.defs.push(`<clipPath id="${cid}">${tq.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`);
      const zz = h.faces.map(fc => fc.zf), xs = Math.min(...tq.map(qd => 0)), x0 = h.top ? h.faces[0].top[0][0] : 0, x1 = h.faces[0].top[h.faces[0].top.length - 1][0]; let gg = '';
      for (let m = 0; m < 9; m++) { const z = zz[0] + (zz[1] - zz[0]) * (0.08 + 0.84 * rn()), run = []; const flush = () => { if (run.length > 1) gg += `<path d="${SO.sm(run, false)}" stroke="${rn() < 0.7 ? '#3a2a18' : '#e8d4ac'}" stroke-width="${SO.w(0.8 + rn() * 1.2)}" fill="none" opacity="${f1((0.35 + rn() * 0.35) * 100) / 100}" stroke-linecap="round"/>`; run.length = 0; };
        for (let x = x0 + 0.002; x < x1 - 0.002; x += 0.0025) { const zw = z + 0.0003 * Math.sin(x * 140 + m); if (notch(x, zw) > 0.0002) { flush(); continue; } run.push(P(h.L(x, h.top(x, zw), zw))); } flush(); }
      // the chamfer: a lighter band along the near long edge of the top
      const zc = zz[0] + (zz[1] - zz[0]) * (V.sub(h.L(0, 0, zz[1]), h.L(0, 0, zz[0]))[2] > 0 ? 0.93 : 0.07), cr = []; const fl2 = () => { if (cr.length > 1) gg += `<path d="${SO.sm(cr, false)}" stroke="#d6bc8c" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.6" stroke-linecap="round"/>`; cr.length = 0; };
      for (let x = x0 + 0.001; x < x1 - 0.001; x += 0.002) { if (notch(x, zc) > 0.0002) { fl2(); continue; } cr.push(P(h.L(x, h.top(x, zc), zc))); } fl2();
      f.raw(`<g clip-path="url(#${cid})">${gg}</g>`); }
    for (const h of parts) for (const fc of h.faces) { if (fc.n[2] < 0.05) continue; const cl = SO.clipTo(f, SO.pd(fc.outline)); let gg = '';
      const xs = fc.top[0][0], xe = fc.top[fc.top.length - 1][0];
      if (!fc.isBark) { for (let m = 0; m < 26; m++) { const y = 0.0015 + rn() * (H - 0.004), xa = xs + rn() * (xe - xs) * 0.6, xb = Math.min(xe, xa + 0.02 + rn() * 0.12), pts = []; for (let x = xa; x <= xb; x += 0.004) pts.push(P(h.L(x, y + 0.0004 * Math.sin(x * 160 + m) + 0.0006 * (noise2(x * 50, m, 819) - 0.5), fc.zf)));
          if (pts.length > 1) gg += `<path d="${SO.sm(pts, false)}" stroke="${rn() < 0.7 ? '#4a3820' : '#f0dcb4'}" stroke-width="${SO.w(0.7 + rn() * 1.3)}" fill="none" opacity="${f1((0.35 + rn() * 0.4) * 100) / 100}" stroke-linecap="round"/>`; } }
      else { for (let m = 0; m < 14; m++) { const y = 0.002 + rn() * (H - 0.005), xa = xs + rn() * (xe - xs) * 0.7, xb = Math.min(xe, xa + 0.015 + rn() * 0.06), pts = []; for (let x = xa; x <= xb; x += 0.004) pts.push(P(h.L(x, y + 0.0005 * Math.sin(x * 120 + m), fc.zf)));
          if (pts.length > 1) gg += `<path d="${SO.sm(pts, false)}" stroke="${rn() < 0.6 ? '#1e1a16' : '#b2aa98'}" stroke-width="${SO.w(0.8 + rn() * 1.6)}" fill="none" opacity="${f1((0.2 + rn() * 0.3) * 100) / 100}" stroke-linecap="round"/>`; }
        for (let m = 0; m < 18; m++) { const x = xs + rn() * (xe - xs), y = 0.002 + rn() * (H - 0.006), ln = 0.0012 + rn() * rn() * 0.0045, a = P(h.L(x - ln / 2, y, fc.zf)), b = P(h.L(x + ln / 2, y + (rn() - 0.5) * 0.0004, fc.zf)), wv = SO.w(1.1 + rn() * 1.4);
          gg += `<path d="M${f1(a[0])} ${f1(a[1] + wv * 0.6)} L${f1(b[0])} ${f1(b[1] + wv * 0.6)}" stroke="#1a120a" stroke-width="${f1(wv)}" stroke-linecap="round" opacity="0.6"/><path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${rn() < 0.6 ? '#a08e72' : '#86785e'}" stroke-width="${f1(wv)}" stroke-linecap="round" opacity="0.7"/>`; }
        for (let m = 0; m < 3; m++) { const x0 = xs + rn() * (xe - xs - 0.03), pts = []; for (let x = x0; x < x0 + 0.01 + rn() * 0.025; x += 0.003) pts.push(P(h.L(x, 0.004 + m * 0.006 + 0.0008 * Math.sin(x * 200), fc.zf))); if (pts.length > 1) gg += `<path d="${SO.sm(pts, false)}" stroke="#120c08" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.6"/>`; } }
      f.raw(`<g ${cl}>${gg}</g>`); }
    // each notch's bottom: a fine dark line across the stick where its two cut walls meet, so the cut reads crisp
    { let gg = ''; for (const h of parts) { const zz = h === handle ? null : h.faces.map(fc => fc.zf); if (!zz) continue;
        for (const [xc, w, dp, sl, as] of notches) { const zm = (zz[0] + zz[1]) / 2, c = xc + sl * zm, lE = c - w * as, rE = c + w * (1 - as);
          const ln = x => [P(h.L(x, h.top(x, zz[0]), zz[0])), P(h.L(x, h.top(x, zz[1]), zz[1]))];
          const [a1, a2] = ln(lE), [b1, b2] = ln(rE), [c1, c2] = ln(c);
          gg += `<path d="M${f1(c1[0])} ${f1(c1[1])} L${f1(c2[0])} ${f1(c2[1])}" stroke="#1a120a" stroke-width="${SO.w(1.5)}" opacity="0.75"/>`; } }
      f.raw(gg); }
  };
  draw([handle, stock]);
  draw([foil]);
  return { noFx: true };
} });

// a candle flame on a wick tip b (px), height h, width w, leaning by lean (px at the tip): cel bands from ember orange at
// its edge to a pale core low down (no reds), a dark outline (from the batch-3 file)
function flame(f, b, h, w, lean) {
  const tg = (k, kh) => { const W = w * k, H = h * kh; return [[b[0] - W * 0.32, b[1]], [b[0] - W * 0.5, b[1] - H * 0.22], [b[0] - W * 0.44 + lean * 0.15, b[1] - H * 0.48], [b[0] - W * 0.2 + lean * 0.45, b[1] - H * 0.74], [b[0] + lean, b[1] - H], [b[0] + W * 0.3 + lean * 0.4, b[1] - H * 0.56], [b[0] + W * 0.5, b[1] - H * 0.24], [b[0] + W * 0.34, b[1] + H * 0.02], [b[0], b[1] + H * 0.07]]; };
  f.raw(`<path d="${SO.sm(tg(1, 1))}" fill="#b2561a" stroke="#3a1a08" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><path d="${SO.sm(tg(0.76, 0.82))}" fill="#e8902e"/><path d="${SO.sm(tg(0.52, 0.58))}" fill="#f6cc64"/><path d="${SO.sm(tg(0.3, 0.34))}" fill="#fff2c4"/>`);
}
// offset a 2D centre line sideways by w(t) * k: + to the left of travel
function sideLine(pts, w, k) { const n = pts.length; return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, off = w(i / (n - 1)) * k;
  return [p[0] - d[1] / l * off, p[1] + d[0] / l * off]; }); }

// ---- NOTCHED HOUR-CANDLE (Rare: round 3 and every 3rd round, +2 vigour). Look change: a candle clock, tall and thin in a
// dish, iron pins pushed in at the hour marks (as period candle alarms), so it reads apart from the other candles.
// 3D (rule 7): a tall beeswax candle (3 cm across), burned down to its fourth hour so 13.5 cm stand above its
// socket, scored by hand every 2.6 cm (each score a short shallow cut across the candle's face, centred on its own angle and
// of its own length, wandering a little in height); iron pins (nails 3 mm square, a broad flat head lit pale) pushed in at the next three marks, each at its own angle round
// the candle and its own tilt, standing out 2.4-2.8 cm, each from the wax's surface (nothing of its buried shank drawn) (when the wax melts to a pin it drops into the dish and rings: the
// alarm); two pins already fallen lie in the dish among the spilled wax. The candle stands in the socket of an iron drip
// pan (11 cm across, 1.2 cm deep, a rolled lip lit pale); its burning top is a shallow cup of molten wax under a ragged rim, a
// curled black wick and an ember flame, a soft warm glow only round the flame (F36). Two drips run down from the rim,
// broadest at the rim and tapering down to a bead (F35), each its own length. Pose {tilt 18, roll -15}: seen a
// little from above, so the pan is a narrow ellipse (its floor lit and waxed, never a dark ring), the whole tipped 15
// degrees to the right to fill the diagonal. Beeswax honey-brown in cel bands (light left), the flame glowing warm through its top 3 cm;
// iron in a soft, broken tone (F30) with lit edges and a few rust flakes (F34).
// Anchors: everything on the candle's axis (local y up from the pan's foot); the marks at measured heights on the
// candle's own surface; each pin from its mark at its angle (radial out from the surface point); the drips from the rim
// down the measured surface; the fallen pins on the pan's floor; the wick on the top's cup and the flame on the wick's
// tip. Layers: pan (outer wall, inner wall, floor: depth-sorted) > the lip's lit crown > spilled wax and fallen pins >
// socket > pins behind the candle > candle > score lines > drips > pins in front > top cup > wick > glow > flame.
def('rl_notched_hour_candle', { size: 0.2, Yc: 0.085, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(821), pose = { tilt: 18, roll: -15 }, W = p => V.rot(p, pose), O = q(0.0, 0.085), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -(y - 0.075) * u, z * u]), k = 1 / (0.01 * u);
  const Rc = 0.0152, y0c = 0.014, yTop = 0.149, step = 0.026, marks = [0, 1, 2, 3, 4].map(i => yTop - 0.012 - i * step);
  const mph = marks.map(() => rn() * 6.28);
  // each hour scored by hand across the candle's face (not round it): a short cut centred on its own angle, of its own
  // length, each pin pushed in at one end of its cut
  const pinA = [2.75, 0.42, 2.4], mA = marks.map((m, i) => pinA[i] !== undefined ? (pinA[i] + 1.65) / 2 : 1.72 + (rn() - 0.5) * 0.3), mW = marks.map((m, i) => pinA[i] !== undefined ? Math.abs(pinA[i] - 1.65) / 2 + 0.25 : 0.5 + rn() * 0.3);
  const dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), win = (a, i) => clamp(1.4 - Math.abs(dA(a, mA[i])) / mW[i] * 1.4);
  // ---- the pan
  const kp = 1.25, rfo = y => kp * (y < 0.0012 ? 0.034 + y * 2 : y < 0.011 ? 0.0364 + (y - 0.0012) / 0.0098 * 0.0076 : 0.044 + 0.0011 * Math.sin(Math.PI * clamp((y - 0.011) / 0.0024)));
  const ironC = (n, p, r2 = 0.12) => ironCol(n, p, { k, rust: r2, seed: 823, rustLift: 0.3, dark: 0.1, lift: 0.3 });
  const outer = lathe3(L, (y) => rfo(y), 0, 0.0134, 160, 14, (n, a, y) => ironC(n, L(Math.cos(a) * rfo(y), y, Math.sin(a) * rfo(y))));
  const inner = lathe3(L, (y) => rfo(y) - 0.002, 0.0016, 0.0134, 160, 10, (n, a, y) => mix(ironC(n, L(Math.cos(a) * rfo(y), y, Math.sin(a) * rfo(y))), '#1a1612', 0.15), { inner: true });
  const floor = lathe3(L, (y) => 0.0352, 0.0016, 0.00161, 120, 1, () => '#000');
  // the floor: a disc (radius 0..edge) facing up, iron lit by the flame a little
  const fl = psurf((a, s) => L(Math.cos(a) * s * 0.0352 * kp, 0.0016, Math.sin(a) * s * 0.0352 * kp), 0, Math.PI * 2, 0, 1, 90, 8, () => '#000');
  const up = V.norm(V.sub(L(0, 1, 0), L(0, 0, 0)));
  fl.quads.forEach(qd => { qd.n = up; qd.col = mix(ironC(up, qd.p[0], 0.2), '#5a4a34', 0.25); qd.z -= 2; });
  mesh(f, O, [...outer.quads, ...inner.quads.map(qd => (qd.z -= 1, qd)), ...fl.quads], { ink: 5 });
  // the rolled lip's lit crown on the near side
  { const pts = Array.from({ length: 70 }, (_, i) => { const a = 0.15 + (Math.PI - 0.3) * i / 69; return P(L(Math.cos(a) * 0.0448 * kp, 0.0126, Math.sin(a) * 0.0448 * kp)); }); f.raw(`<path d="${SO.sm(pts, false)}" stroke="#dfe4e6" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round" opacity="0.9"/>`); }
  // spilled wax on the floor: flat puddles (lumpy outlines, a lit rim toward the key), one under the candle's foot
  const BW = { deep: '#3a2a14', sh: '#5e4a26', mid: '#8a7044', lit: '#b09868', top: '#c8b48a' };
  const puddle = (cx, cz, rr, seed) => { const pts = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, r = rr * (0.7 + 0.5 * noise2(Math.cos(a) * 1.4 + seed, Math.sin(a) * 1.4, 825)); return P(L(cx + Math.cos(a) * r, 0.0019, cz + Math.sin(a) * r * 1.0)); });
    return K.organic(f, pts, SO.mat(BW.mid, 'wax', { lit: BW.top, shade: BW.sh }), { depth: SO.w(3), hatch: 0.1, ink: 2.2 }); };
  puddle(-0.017, 0.022, 0.011, 1); puddle(0.024, 0.016, 0.009, 4); puddle(0.0, -0.004, 0.026, 7);
  // a pin (nail) in 3D from base point b3 along direction d (unit, camera), length len (px): a square-ish tapering
  // shank and a flat round head at the outer end; iron, lit edges
  const S = scene();
  const nail = (S2, b3, d, len, zAdd = 0) => { const C = s => V.add(b3, V.mul(d, s * len)), ref = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, -1, 0];
    tube3d(f, S2, O, C, (s, ph) => { const sq = Math.pow(Math.pow(Math.abs(Math.cos(ph + 0.6)), 6) + Math.pow(Math.abs(Math.sin(ph + 0.6)), 6), -1 / 6); return 0.0016 * u * sq * (0.8 + 0.2 * s); }, (n, s, ph, p) => { const l = K.lumOf(n); return l > 0.62 ? mix('#9aa0a6', '#e8ecee', (l - 0.62) / 0.38) : ironC(n, p, 0.25); }, { ns: 16, np: 16, ref: () => ref, ink: 3.2, back: 8, dz: zAdd });
    const hc = C(1), hp = psurf((a, s2) => { const r = 0.0042 * u * s2, e1 = V.norm(V.cross(d, ref)), e2 = V.cross(d, e1); return V.add(hc, V.add(V.add(V.mul(e1, Math.cos(a) * r), V.mul(e2, Math.sin(a) * r)), V.mul(d, 0.0007 * u * (1 - s2 * s2)))); }, 0, Math.PI * 2, 0, 1, 24, 4, () => '#000');
    hp.quads.forEach(qd => { if (V.dot(qd.n, d) < 0) qd.n = V.mul(qd.n, -1); const l = K.lumOf(qd.n); qd.col = l > 0.45 ? mix('#8a9096', '#f0f2f4', (l - 0.45) / 0.55) : mix(ironC(qd.n, qd.p[0], 0.3), '#6a7076', 0.4); });
    S2.add(hc[2] + 0.5 + zAdd, () => mesh(f, O, hp.quads, { ink: 3 })); };
  // the two fallen pins lying in the pan, among the wax
  { const S2 = scene(); nail(S2, L(-0.036, 0.0032, 0.008), V.norm(V.sub(L(-0.02, 0.003, 0.024), L(-0.036, 0.0032, 0.008))), 0.022 * u); nail(S2, L(0.03, 0.0032, -0.004), V.norm(V.sub(L(0.041, 0.0033, 0.014), L(0.03, 0.0032, -0.004))), 0.02 * u); S2.flush(); }
  // the socket: a short iron cup round the candle's foot
  const rs = y => Rc + 0.0032 + 0.0012 * Math.sin(Math.PI * clamp((y - 0.017) / 0.004));
  const sock = lathe3(L, y => rs(y), 0.0016, 0.021, 120, 10, (n, a, y) => ironC(n, L(Math.cos(a) * rs(y), y, Math.sin(a) * rs(y)), 0.18));
  mesh(f, O, sock.quads, { ink: 4.5 });
  // ---- the candle: a turned beeswax body with the scored grooves in its profile (each groove wandering round)
  const groove = (y, a) => { let d = 0; marks.forEach((m, i) => { const c = m + 0.0005 * Math.sin(a + mph[i]) + 0.0003 * Math.sin(2 * a + mph[i] * 2), t = (y - c) / 0.0007; d = Math.max(d, 0.0007 * Math.exp(-t * t) * win(a, i)); }); return d; };
  const rTop = (a) => yTop - 0.0016 * (0.5 + 0.5 * Math.sin(3 * a + 1)) - 0.0011 * noise2(a * 2, 1, 827);
  const rfc = (y, a) => Rc * (1 + 0.012 * Math.sin(a * 2 + 0.5)) - groove(y, a);
  const WAX = [[0.0, '#3e2c14'], [0.3, '#62482a'], [0.5, '#8a6c40'], [0.7, '#ae9060'], [0.9, '#cab082']];
  const waxCol = (n, a, y) => { const l0 = K.lumOf(n), kq = l0 * 4.5, l = (Math.floor(kq) + sstep(sstep(sstep(sstep(kq - Math.floor(kq)))))) / 4.5; let c = ramp(WAX, l + 0.03 * (noise2(a * 8, y * 200, 829) - 0.5));
    // the flame's light through the top of the wax: warmer and lighter in the last 2 cm
    c = mix(c, '#f2c470', 0.6 * Math.pow(clamp((y - (yTop - 0.03)) / 0.03), 1.6)); return c; };
  const candle = psurf((a, s) => { const y = y0c + (rTop(a) - y0c) * s, r = rfc(y, a); return L(Math.cos(a) * r, y, Math.sin(a) * r); }, 0, Math.PI * 2, 0, 1, 140, 260, () => '#000');
  candle.quads.forEach(qd => { const y = y0c + (rTop(qd.a) - y0c) * qd.b; if (V.dot(qd.n, V.sub(qd.p[0], L(0, y, 0))) < 0) qd.n = V.mul(qd.n, -1); qd.col = waxCol(qd.n, qd.a, y); });
  // the pins: at the next three marks, each at its own angle (local a) and tilt, the length standing out
  const pins = [[marks[0], pinA[0], 0.026, 0.12], [marks[1], pinA[1], 0.028, -0.1], [marks[2], pinA[2], 0.024, 0.05]].map(([y, a, len, tl]) => {
    const c = mph[marks.indexOf(y)], yy = y + 0.0005 * Math.sin(a + c), b3 = L(Math.cos(a) * (Rc - 0.0006), yy, Math.sin(a) * (Rc - 0.0006)), tip = L(Math.cos(a) * (Rc + len), yy + tl * len, Math.sin(a) * (Rc + len));
    return { b3, d: V.norm(V.sub(tip, b3)), len: V.dist ? 0 : Math.hypot(...V.sub(tip, b3)), z: tip[2], a, y: yy }; });
  const zAx = L(0, 0.08, 0)[2];
  { const S2 = scene(); for (const p of pins) if (p.z < zAx) nail(S2, p.b3, p.d, p.len); S2.flush(); }
  mesh(f, O, candle.quads, { ink: 5 });
  // the score lines: a fine dark line in each groove's front half with a pale lip below it (the light catches it)
  { let g = ''; marks.forEach((m, i) => { const run = []; for (let j = 0; j <= 90; j++) { const a = mA[i] - mW[i] + 2 * mW[i] * j / 90, y = m + 0.0005 * Math.sin(a + mph[i]) + 0.0003 * Math.sin(2 * a + mph[i] * 2); run.push([P(L(Math.cos(a) * (Rc - 0.0005), y, Math.sin(a) * (Rc - 0.0005))), P(L(Math.cos(a) * (Rc - 0.0002), y - 0.0009, Math.sin(a) * (Rc - 0.0002)))]); }
      const sl = (arr, a0, a1) => arr.slice(Math.round(a0 * 90), Math.round(a1 * 90) + 1), cut = [0.02, 0.98];
      g += `<path d="${SO.sm(sl(run.map(r => r[1]), ...cut), false)}" stroke="#ecd6a0" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.6"/><path d="${SO.sm(sl(run.map(r => r[0]), ...cut), false)}" stroke="#2a1a08" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.85"/>`; });
    f.raw(g); }
  // the drips: from the rim down the measured surface, broadest at the rim, narrowing to a bead (F35)
  const pOut = (y, a, o2) => { const r = rfc(y, a) + o2 * 0.001; return P(L(Math.cos(a) * r, y, Math.sin(a) * r)); };
  const dripM = SO.mat('#9a7c4a', 'wax', { lit: '#c6aa74', shade: '#5a4224' });
  for (const [a, len, w0] of [[1.15, 0.028, 0.0042], [2.05, 0.017, 0.0034]]) {
    const NS2 = 16, cl = []; for (let i = 0; i <= NS2; i++) { const t = i / NS2; cl.push(pOut(rTop(a) - 0.0004 - len * t, a + 0.06 * Math.sin(t * 4 + a), 0.25)); }
    const wd = t => w0 * u * (1.6 - 1.1 * Math.pow(t, 0.7)) * (0.88 + 0.24 * noise2(t * 5 + a, a, 831));
    const Lf = sideLine(cl, wd, 0.5), Rr = sideLine(cl, wd, -0.5), e = cl[NS2], br = w0 * u * 0.42, bc = [e[0], e[1] + br * 0.35];
    const bead = Array.from({ length: 13 }, (_, kk) => { const t = Math.PI * kk / 12; return [bc[0] - Math.cos(t) * br, bc[1] + Math.sin(t) * br * 1.05]; });
    const dd = (p1, p2) => Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
    const pts = [...Lf.slice(0, -1), ...(dd(bead[0], Lf[Lf.length - 1]) < dd(bead[12], Lf[Lf.length - 1]) ? bead : bead.slice().reverse()), ...Rr.slice(0, -1).reverse()];
    f.raw(`<path d="${SO.sm(pts)}" fill="#2a1c0c" opacity="0.3" transform="translate(${SO.w(3)},${SO.w(2)})"/>`);
    K.organic(f, pts, dripM, { depth: SO.w(4), hatch: 0.1, ink: 2.4 });
    f.raw(`<path d="${SO.sm(Lf.slice(1, -2), false)}" stroke="#dcc492" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" transform="translate(${SO.w(1.4)},0)" opacity="0.8"/>`); }
  { const S2 = scene(); for (const p of pins) if (p.z >= zAx) nail(S2, p.b3, p.d, p.len); S2.flush(); }
  // the top: a shallow cup of molten wax inside a ragged rim (the rim's own heights), lit pale and warm
  { const rimP = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2; return P(L(Math.cos(a) * (Rc - 0.0006), rTop(a), Math.sin(a) * (Rc - 0.0006))); });
    const pool = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2; return P(L(Math.cos(a) * (Rc - 0.0022), yTop - 0.0026, Math.sin(a) * (Rc - 0.0022))); });
    const id = `rl8cp${f.o.seed}`, b = K.E.bbox(rimP); f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(b[1])}" x2="0" y2="${f1(b[3])}"><stop offset="0" stop-color="#a88450"/><stop offset="1" stop-color="#d8b878"/></linearGradient>`);
    f.raw(`<path d="${SO.sm(rimP)}" fill="url(#${id})" stroke="${INK}" stroke-width="${SO.w(3)}"/><path d="${SO.sm(pool)}" fill="#f0d08a"/><path d="${SO.sm(pool.slice(40, 70), false)}" stroke="#8a6436" stroke-width="${SO.w(2)}" fill="none" opacity="0.7"/>`); }
  // the wick: a short black curl from the cup's middle, its tip glowing ember
  const wb = P(L(0.0004, yTop - 0.0026, 0)), wt = P(L(0.0016, yTop + 0.0068, 0.0004)), wtip = [wt[0] + SO.w(5), wt[1] + SO.w(3)];
  f.raw(`<path d="M${f1(wb[0])} ${f1(wb[1])} Q${f1(wb[0] - SO.w(2))} ${f1((wb[1] + wt[1]) / 2)} ${f1(wt[0])} ${f1(wt[1])} L${f1(wtip[0])} ${f1(wtip[1])}" stroke="${INK}" stroke-width="${SO.w(7)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f1(wb[0])} ${f1(wb[1])} Q${f1(wb[0] - SO.w(2))} ${f1((wb[1] + wt[1]) / 2)} ${f1(wt[0])} ${f1(wt[1])}" stroke="#2a2018" stroke-width="${SO.w(3.6)}" fill="none" stroke-linecap="round"/><circle cx="${f1(wtip[0])}" cy="${f1(wtip[1])}" r="${SO.w(2.2)}" fill="#b2561a"/>`);
  // the glow (only round the flame) and the flame on the wick
  const fb = [wb[0] + SO.w(1), wb[1] - 0.004 * u], gl = blurF(f, SO.w(18), 'gl');
  f.raw(`<ellipse cx="${f1(fb[0])}" cy="${f1(fb[1] - 0.022 * u)}" rx="${f1(0.03 * u)}" ry="${f1(0.04 * u)}" fill="#f0a048" opacity="0.28" filter="url(#${gl})"/>`);
  flame(f, fb, 0.052 * u, 0.017 * u, 0.004 * u);
  f.raw(`<path d="M${f1(fb[0] - SO.w(2))} ${f1(fb[1] + SO.w(2))} Q${f1(fb[0] - SO.w(4))} ${f1(fb[1] - 0.006 * u)} ${f1(fb[0] + SO.w(1))} ${f1(fb[1] - 0.011 * u)}" stroke="#2a1c18" stroke-width="${f1(0.0024 * u)}" fill="none" stroke-linecap="round" opacity="0.9"/>`);
  return { noFx: true };
} });

// ---- ROPE PIN (Common: two heroes Swapping both gain 3 Block). A wooden belaying pin with a coil of rope looped round it.
// 3D (rule 7): a turned ash belaying pin 30 cm long: a swelling handle (3.4 cm across) ending in a rounded knob, a neck,
// a proud collar (4 cm across) and a long shank (2.6 cm tapering to 2.2 cm) ending in a rounded tip. It lies on a
// diagonal, its handle at the upper left and toward us, its tip lower right and away. A coil of line (manila 1.1 cm
// thick, weathered grey-tan, cooler and paler than the hangman's hemp) is hung over the shank as a coil is hung on a peg:
// one tight hank of five loops crossing the shank within 2.2 cm of each other and overlapping, each loop's top
// wrapping over the shank and its sides falling under gravity into a teardrop (pinched at the shank, widest below its
// middle) square to the shank, skewed a few degrees each way, each its own length (11-13.6 cm) and width (6-7.4 cm),
// so together they make one fat teardrop silhouette (spread apart, the loops read as a whisk's ribs); the line's two ends hang free: one over the shank beyond the coil,
// falling straight down beside it, its tip whipped with dark twine, the other over the shank by the collar, short and frayed. No turns round the pin and no wrapped neck (either one read as a
// noose or the hangman's knot).
// Ash in soft-edged cel bands (lit left), grain drifting in streaks round and along it, the handle darkened by hands; rope by its
// real strands (ropeOf). Pose: the world upright (gravity down the picture), the camera a little above (tilt 12).
// Anchors: the pin on its own axis frame; each loop's top over the shank's measured top at its point along the axis;
// its sides from there under gravity. Layers: the whole rope (depth-sorted) > the pin (ink underlay, facets) > grain and grime (clipped) > the collar's lit crown > the rope's slices
// in front of the shank again (depth-sorted) > the whipping and fibres at the ends.
def('rl_rope_pin', { size: 0.32, Yc: 0.15, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(831), cam = { tilt: 12 }, Wc = p => V.rot(p, cam), O = q(0.0, 0.15), P = p => [O[0] + p[0], O[1] + p[1]];
  const Wp = ([x, y, z]) => Wc([x * u, -(y - 0.15) * u, z * u]);   // world metres (y up) -> camera px
  // the pin's frame: axis A from the tip (lower right, away) to the handle (upper left, toward us)
  const A = V.norm([-0.66, 0.46, 0.6]), e1 = V.norm(V.cross(A, [0, 0, 1])), e3 = V.cross(e1, A), base = [0.12, 0.08, -0.04];
  const PL = (x, y, z) => Wp(V.add(base, V.add(V.add(V.mul(e1, x), V.mul(A, y)), V.mul(e3, z))));
  // the profile r(y), y from the tip (0) to the knob (0.30)
  const rp = y => y < 0.011 ? 0.0112 * Math.sqrt(Math.max(0, 1 - Math.pow((0.011 - y) / 0.011, 2))) : y < 0.168 ? 0.0112 + 0.0018 * (y - 0.011) / 0.157 :
    y < 0.19 ? 0.013 + 0.007 * Math.pow(Math.sin(Math.PI * (y - 0.168) / 0.022), 0.7) : y < 0.196 ? 0.013 + 0.0012 * Math.sin(Math.PI * (y - 0.19) / 0.006) - 0.0012 :
    y < 0.284 ? 0.0128 + 0.0042 * Math.sin(Math.PI * clamp((y - 0.196) / 0.1)) : 0.0158 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 0.284) / 0.016, 2)));
  const ASH = [[0, '#2a1c10'], [0.3, '#5a3e24'], [0.5, '#8a6640'], [0.7, '#b48e60'], [0.88, '#d2b082'], [1, '#e2c49a']];
  // turned ash in cel bands (soft-edged steps, as the passed turned props), a ring-porous grain: the colour drifting in
  // long streaks round the turned surface
  const pinQ = lathe3(PL, y => rp(y), 0, 0.2999, 120, 300, (n, a, y) => { const l0 = K.lumOf(n) * 0.95, kq = l0 * 5, lq = (Math.floor(kq) + sstep(sstep(sstep(kq - Math.floor(kq))))) / 5, gr = noise2(a * 14, y * 9, 833), gr2 = noise2(a * 40, y * 3, 838);
    let c = ramp(ASH, lq * 0.8 + l0 * 0.2); c = mix(c, gr > 0.5 ? '#f0d6a8' : '#3a2412', Math.abs(gr - 0.5) * 0.45); if (gr2 > 0.7) c = mix(c, '#3a2412', (gr2 - 0.7) * 1.6);
    if (y > 0.2) c = mix(c, '#3a2614', 0.28 * clamp((y - 0.2) / 0.03) * (0.6 + 0.4 * noise2(a * 2, y * 60, 834)));   // the handle darkened by hands
    return c; });
  // the rope is drawn whole first (so no run is cut where it passes behind the pin), then the pin, then again only its
  // slices in front of the shank's axis at that loop (their seams fall on the shank's own outline)
  const Sb = scene(), Sf = scene();
  const SxOf = zc => ({ add: (z, d) => { Sb.add(z, d); if (z >= zc) Sf.add(z, d); } });
  const ROPE = { deep: '#262420', lo: '#5e584c', mid: '#948c78', hi: '#d2cab2' };
  const rr = 0.0055, tube = (pts3, o = {}) => { const C = crPath(pts3, 10).map(Wp), Ar = arcOf(C), ro = ropeOf(Ar.L, rr * u, u, ROPE, Object.assign({ seed: 835 + (o.ph0 || 0) * 10 }, o));
    return tube3d(f, SxOf(o.zc ?? -1e9), O, s => Ar.at(s), ro.rad, ro.col, { ns: o.ns || Math.ceil(Ar.L / (rr * u * 0.16)), np: 36, ref: o.ref || (() => Wc([0, 0, 1])), ink: 4.6, back: 30 }); };
  // the coil's loops hung straight over the shank, side by side along it (each 1.2 cm further toward the tip): each
  // loop's top wraps over the shank's measured top at its point and its two sides fall under gravity into a long oval,
  // in a plane square to the shank (skewed a little each way), each its own length, width and sway
  const upW = [0, 1, 0], hX = V.norm(V.cross(A, upW)), loops = [], ends = [];
  const hank = [[0.07, 0.124, 0.07, -4], [0.0755, 0.112, 0.064, 3], [0.081, 0.136, 0.074, -1], [0.0865, 0.118, 0.062, 5], [0.092, 0.13, 0.068, -6]];
  hank.forEach(([yb, Lh, wdt, sk], i) => { const ax = V.add(base, V.mul(A, yb)), Rb = rp(yb) + rr * 1.05, k = sk * Math.PI / 180, h = V.norm(V.add(V.mul(hX, Math.cos(k)), V.mul(A, Math.sin(k))));
    // the top: half a turn over the shank; then the oval below it
    const top = []; for (let j = 0; j <= 12; j++) { const ph = Math.PI * j / 12; top.push(V.add(ax, V.mul(V.add(V.mul(h, Math.cos(ph)), V.mul(upW, Math.sin(ph))), Rb))); }
    // below the shank the loop is a teardrop: pinched where it leaves the shank, widest a little below its middle
    const low = []; for (let j = 1; j < 30; j++) { const th = Math.PI * 2 * j / 30, wv = (wdt / 2) * Math.sin(th) * Math.pow(Math.sin(th / 2), 1.2) * (1 + 0.05 * Math.sin(th * 3 + i)), y = -Rb * 0.3 - Lh * (1 - Math.cos(th)) / 2;
      low.push(V.add(ax, V.add(V.mul(h, -wv), [0.003 * Math.sin(th + i), y, 0.003 * Math.cos(th * 2 + i)]))); }
    const loop = [...top, ...low]; tube([...loop, loop[0], loop[1]], { ph0: i * 0.7 + 0.2, zc: PL(0, yb, 0)[2] });
    loops.push({ ax, h, Rb, low, Lh }); });
  // the line's two free ends: one over the shank beyond the coil, hanging straight down beside it, its end whipped; the other
  // comes over the shank by the collar and hangs a short way, frayed
  { const yE = 0.101, axE = V.add(base, V.mul(A, yE)), RbE = rp(yE) + rr * 1.05, topE = []; for (let j = 0; j <= 10; j++) { const ph = Math.PI * 0.1 + Math.PI * 0.8 * j / 10; topE.push(V.add(axE, V.mul(V.add(V.mul(hX, Math.cos(ph)), V.mul(upW, Math.sin(ph))), RbE))); }
    const t0 = topE[topE.length - 1], e1p = [...topE, V.add(t0, [0.003, -0.03, 0.0]), V.add(t0, [-0.002, -0.07, 0.002]), V.add(t0, [0.004, -0.11, 0.003]), V.add(t0, [0.002, -0.135, 0.004])];
    tube(e1p, { ph0: 3.1, zc: PL(0, yE, 0)[2] }); ends.push(e1p);
    const yb = 0.152, ax = V.add(base, V.mul(A, yb)), Rb = rp(yb) + rr * 1.05, top = []; for (let j = 0; j <= 10; j++) { const ph = Math.PI * 0.15 + Math.PI * 0.85 * j / 10; top.push(V.add(ax, V.mul(V.add(V.mul(hX, Math.cos(ph)), V.mul(upW, Math.sin(ph))), Rb))); }
    const e2p = [...top, V.add(top[top.length - 1], [-0.002, -0.02, 0]), V.add(top[top.length - 1], [0.003, -0.038, 0.002])];
    tube(e2p, { ph0: 4.2, zc: PL(0, yb, 0)[2] }); ends.push(e2p); }
  Sb.flush();
  mesh(f, O, pinQ.quads, { ink: 5.5 });
  // grain on the pin: long streaks along the length on the visible side, of different weight and darkness
  { const cl = SO.clipTo(f, SO.pd(convexHull(pinQ.quads.filter(qd => qd.n[2] > 0).flatMap(qd => qd.p.map(P))))); let g = '';
    for (let m = 0; m < 22; m++) { const a = Math.PI * (0.15 + 0.7 * rn()), y0 = 0.015 + rn() * 0.22, y1 = Math.min(0.29, y0 + 0.03 + rn() * 0.09), pts = []; for (let y = y0; y <= y1; y += 0.004) { const r = rp(y) + 0.0002; pts.push(P(PL(Math.cos(a + 0.03 * Math.sin(y * 80 + m)) * r, y, Math.sin(a + 0.03 * Math.sin(y * 80 + m)) * r))); }
      g += `<path d="${SO.sm(pts, false)}" stroke="${rn() < 0.75 ? '#4a301a' : '#ead2a8'}" stroke-width="${SO.w(0.8 + rn() * 1.4)}" fill="none" opacity="${f1((0.25 + rn() * 0.35) * 100) / 100}" stroke-linecap="round"/>`; }
    f.raw(`<g ${cl}>${g}</g>`); }
  // the collar's lit crown and a dark line under it (where the shank meets it)
  { const crown = Array.from({ length: 60 }, (_, i) => { const a = 0.6 + 2.2 * i / 59; return P(PL(Math.cos(a) * (rp(0.18) + 0.0002), 0.18, Math.sin(a) * (rp(0.18) + 0.0002))); }); f.raw(`<path d="${SO.sm(crown, false)}" stroke="#f0d6aa" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.6"/>`); }
  Sf.flush();
  // the ends: a whipping of dark twine round the long end's tip; fibres splaying from the short end's
  { const e = ends[0], c1 = Wp(e[e.length - 1]), c0 = Wp(e[e.length - 2]), d = V.norm(V.sub(c1, c0)), n2 = [-d[1], d[0]], w = rr * u * 1.05; let g = '';
    for (let k2 = 0; k2 < 4; k2++) { const t = 0.35 + k2 * 0.3, c = [O[0] + c1[0] - d[0] * w * t, O[1] + c1[1] - d[1] * w * t]; g += `<path d="M${f1(c[0] - n2[0] * w * 0.95)} ${f1(c[1] - n2[1] * w * 0.95)} L${f1(c[0] + n2[0] * w * 0.95)} ${f1(c[1] + n2[1] * w * 0.95)}" stroke="#2a2218" stroke-width="${SO.w(1.8)}" stroke-linecap="round"/>`; }
    const e2 = ends[1], a1 = Wp(e2[e2.length - 1]), a0 = Wp(e2[e2.length - 2]);
    g += fibres(rn, Array.from({ length: 12 }, () => [O[0] + a1[0] + (rn() - 0.5) * w, O[1] + a1[1] + (rn() - 0.5) * w, a1[0] - a0[0], a1[1] - a0[1]]), w * 1.8, ['#e0d8c0', '#a8a088', '#7a7464'], 1.2);
    f.raw(g); }
  return { noFx: true };
} });

// a strap (a flat band with thickness) along a centre line (from the batch-4 file):
// a forged iron strap (a flat band with thickness) along a centre line C(s) (camera px about O), its face normal Nf(s)
// (unit, camera), half width hw(s) (px) and half thickness th (px); each slice is a depth item with its own ink underlay
// item just behind it (so nearer slices ink over farther fills), coloured by col(n, p, kind) with kind 'face' | 'edge'.
// o.dim(z): darken far parts (F20).
function strap3d(f, S, O, C, Nf, hw, th, col, o = {}) {
  const NS = o.ns || 120, P = p => [O[0] + p[0], O[1] + p[1]], inkW = SO.w(o.ink || 5);
  const fr = i => { const s = i / NS, a = C(Math.max(0, s - 0.5 / NS)), b = C(Math.min(1, s + 0.5 / NS)), T = V.norm(V.sub(b, a)), n = V.norm(Nf(s)), w = V.norm(V.cross(T, n)); return { s, c: C(s), T, n, w, h: hw(s) }; };
  const F = Array.from({ length: NS + 1 }, (_, i) => fr(i)), pt = (F2, a, b) => V.add(F2.c, V.add(V.mul(F2.w, a * F2.h), V.mul(F2.n, b * th)));
  for (let i = 0; i < NS; i++) { const A = F[i], B = F[i + 1]; if (A.h < 0.3 && B.h < 0.3) continue;
    const faces = [];
    for (const sd of [1, -1]) { const NW = o.nw || 10; for (let j = 0; j < NW; j++) { const a0 = -1 + 2 * j / NW, a1 = -1 + 2 * (j + 1) / NW, pp = [pt(A, a0, sd), pt(B, a0, sd), pt(B, a1, sd), pt(A, a1, sd)];
        const crown = (a0 + a1) / 2 * (o.crown ?? 0.25), n = V.norm(V.add(V.mul(A.n, sd), V.mul(A.w, crown * sd))); faces.push({ pp, n, kind: 'face' }); } }
    for (const sd of [1, -1]) { const pp = [pt(A, sd, 1), pt(B, sd, 1), pt(B, sd, -1), pt(A, sd, -1)]; faces.push({ pp, n: V.mul(A.w, sd), kind: 'edge' }); }
    const vis = faces.filter(x => x.n[2] > -0.02), z = (A.c[2] + B.c[2]) / 2, dm = o.dim ? o.dim(z) : 0;
    S.add(z - (A.h + th) * 1.3 + (o.dz || 0), () => { let g = ''; for (const x of faces) g += `<path d="${SO.pd(x.pp.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${f1(inkW * 2 * (1 - dm * 0.4))}" stroke-linejoin="round"/>`; f.raw(g); });
    S.add(z + (o.dz || 0), () => { let g = '', fl = ''; for (const x of vis) { let c = col(x.n, x.pp[0], x.kind, A.s); if (dm) c = mix(c, '#141210', dm); g += `<path d="${SO.pd(x.pp.map(P))}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`; if (o.flake && x.kind === 'face') fl += o.flake(x.pp.map(P), x.n, x.pp[0]); } f.raw(g + (dm > 0.15 ? `<g opacity="${f1((1 - dm) * 100) / 100}">${fl}</g>` : fl)); });
  }
  return { F, pt, P };
}

// ---- REARGUARD HORN (Uncommon: the last rank gains 1 Dodge each round). A battered cow horn, a brass mouthpiece, a
// leather strap.
// 3D (rule 7): a cow's horn 33 cm along its curve, hollowed to a signal horn: 7.4 cm across at the bell, narrowing to
// 1.7 cm at the tip, a little oval in section, curving in a gentle arc that also turns out of its plane. Pose: the
// mouthpiece at the lower left, the horn sagging through its low middle and rising to the bell at the upper right,
// where its opening faces up and to the right, turned nearly edge-on to us: a narrow ellipse whose far inner wall shows
// horn-pale (lit through the horn), its near side in a warm soft shadow and darkening warmly toward the throat, grain
// running into it, inside a pale cut rim: never a dark ring. The
// horn: pale honey-cream at the bell with darker brown streaks along the length, darkening to brown-black toward the
// tip; growth ridges round it toward the bell (uneven spacing, each crest a pale line over a dark furrow); scratches and a chip out of the bell rim (battered).
// A brass sleeve over the tip carries the mouthpiece (a small cup on a stem, its cup turned away to the left, never
// facing us); a brass band round the horn near the bell. Sleeve and band are proud rings of the turned surface itself
// (rounded edges, a dark line at each step; the bell band a hard white highlight on its crown over a dark reflection
// band); brass by reflection (K.envCol, a darker brass palette mixed with a matte
// ramp: brass, never gold). A leather strap (2 cm wide) is wrapped once round the horn a hand's width inside the bell
// band and once round the tip sleeve's foot, and between them hangs in a soft catenary below the horn, turning as it
// hangs so its edge shows at the bottom. Leather shaded by its normal with a waxed sheen, mottled and grained, its cut
// edges paler. Anchors: the horn on its curved centre line (s 0 at the tip, 1 at the bell); the sleeve, band and strap
// wraps at measured s on its surface; the strap's hanging run from the two wraps' lowest points; the mouth from the
// bell's last ring; the mouthpiece on the tip's axis. Layers: strap behind the horn > horn and wraps (depth-sorted
// slices) > scratches > the band's and sleeve's step lines > the bell's mouth > strap in front > mouthpiece.
def('rl_rearguard_horn', { size: 0.32, Yc: 0.1, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(841), cam = { tilt: 10, yaw: 0 }, Wc = p => V.rot(p, cam), O = q(0.0, 0.1), P = p => [O[0] + p[0], O[1] + p[1]];
  const Wp = ([x, y, z]) => Wc([x * u, -(y - 0.1) * u, z * u]);
  const cpts = [[-0.15, 0.085, 0.03], [-0.1, 0.05, 0.03], [-0.04, 0.03, 0.02], [0.03, 0.04, 0.005], [0.09, 0.08, -0.005], [0.128, 0.13, 0.006]];
  const CL = arcOf(crPath(cpts, 14)), CLp = arcOf(crPath(cpts, 14).map(Wp));
  const rad0 = s => (0.0085 + 0.0285 * Math.pow(s, 1.55)) * (1 + 0.06 * sstep(clamp((s - 0.96) / 0.04)));
  const ridge = s => s < 0.5 || s > 0.86 ? 0 : 0.0022 * Math.pow(Math.max(0, Math.sin(s * 70 + 2.1 * Math.sin(s * 23))), 6) * (s - 0.55) / 0.4;
  // the brass band near the bell and the sleeve over the tip are part of the turned surface: proud rings (each with a
  // rounded edge) coloured brass
  const bands = [[0.875, 0.91, 0.0016], [0.0, 0.085, 0.0014]], inBand = s => bands.find(([a, b]) => s >= a && s <= b);
  const bandOut = s => { const bd = inBand(s); if (!bd) return 0; const [a, b, o] = bd, t = (s - a) / (b - a); return o * (1 - 0.4 * Math.pow(Math.abs(2 * t - 1), 6)); };
  const rad = (s, ph) => ((rad0(s) + ridge(s)) * (1 + 0.07 * Math.cos(2 * ph)) + bandOut(s)) * u;
  const HD = [[0, '#0a0806'], [0.3, '#16100c'], [0.55, '#2a2018'], [0.78, '#44362a'], [0.95, '#6a5a48']];   // the dark tip
  const HP = [[0, '#3e3020'], [0.3, '#76603e'], [0.55, '#a8905e'], [0.78, '#d0b886'], [0.95, '#eee0b8']];   // the pale bell
  const BRD = { smooth: true, specAt: 0.9, sky: '#8a7646', sky2: '#b49a5e', mid: '#5a4a28', hor: '#140e06', gnd: '#2e2414', gnd2: '#3c301c', spec: '#f6eccc' };
  const brassC = (n, p) => { const l = K.lumOf(n); let c = mix(envCol(n, BRD), l > 0.5 ? mix('#76602e', '#a88c50', (l - 0.5) * 2) : mix('#2e2210', '#76602e', l * 2), 0.45); const t = noise3(p[0] * 0.06, p[1] * 0.06, p[2] * 0.06, 847); if (t > 0.6) c = mix(c, '#2a2414', (t - 0.6) * 1.4); return c; };
  const hornCol = (n, s, ph, p) => { if (inBand(s)) return brassC(n, p); const l = K.lumOf(n), st = noise2(s * 9, ph * 5.5, 843), st2 = noise2(s * 30, ph * 11, 844), t = sstep(clamp((s - 0.12) / 0.42)) + 0.35 * (st - 0.5);
    let c = mix(ramp(HD, l), ramp(HP, l), clamp(t)); c = mix(c, st2 > 0.5 ? '#f0e2c0' : '#2a1a0c', Math.abs(st2 - 0.5) * 0.55);
    // a soft waxy sheen where the horn faces the key's reflection
    const sp = V.dot(V.norm([2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1]), K.L3); if (sp > 0.8) c = mix(c, '#fff4de', (sp - 0.8) * 2.2);
    return c; };
  const Sb = scene(), S = scene(), Sf = scene();
  const horn = tube3d(f, S, O, s => CLp.at(s), rad, hornCol, { ns: 260, np: 64, ref: () => Wc([0, 0, 1]), ink: 5.5, back: 6 });
  // the horn's surface point at (s, side): side is a unit direction round the section in camera space
  const H = horn, at = (s, ph, k = 0) => H.pt(Math.round(clamp(s) * H.NS), ph, k * u);
  const zAx = s => CLp.at(s)[2];
  // ---- the strap: wraps round the horn at sW1 (near the bell) and sW2 (near the tip), its free run hanging between
  const STR = { deep: '#0e0804', sh: '#1e140c', mid: '#36261a', lit: '#56402c', top: '#7a6048' };
  const leather = (n, p) => { const l = K.lumOf(n), g = noise3(p[0] * 0.08, p[1] * 0.08, p[2] * 0.08, 845), g2 = noise3(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5, 846); let c = ramp([[0.15, STR.deep], [0.33, STR.sh], [0.5, STR.mid], [0.7, STR.lit], [0.9, STR.top]], l); c = mix(c, g > 0.5 ? '#a08060' : '#140c06', Math.abs(g - 0.5) * 0.35); c = mix(c, g2 > 0.5 ? '#b89a78' : '#0e0804', Math.abs(g2 - 0.5) * 0.3);
    const sp = V.dot(V.norm([2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1]), K.L3); if (sp > 0.78) c = mix(c, '#e2c8a4', (sp - 0.78) * 1.5); return c; };
  const sW1 = 0.76, sW2 = 0.14, sw = 0.02, sth = 0.0018;
  // the lowest point (most 'down' on screen, world -y) round the section at s
  const lowPh = s => { let best = 0, by = -1e9; for (let k = 0; k < 72; k++) { const ph = k / 72 * Math.PI * 2, p = at(s, ph); if (p[1] > by) { by = p[1]; best = ph; } } return best; };
  const wrap = (s0, turns, S2) => { const i0 = Math.round(s0 * H.NS), F = H.FR[i0], pts = [], nrm = [];
    for (let k = 0; k <= 90 * turns; k++) { const t = k / (90 * turns), ph = lowPh(s0) + t * turns * Math.PI * 2, ds = (t - 0.5) * turns * sw * 0.9 / CL.L; const i = Math.round(clamp(s0 + ds) * H.NS), Fi = H.FR[i];
      const dir = V.add(V.mul(Fi.N, Math.cos(ph)), V.mul(Fi.B, Math.sin(ph))); pts.push(V.add(Fi.c, V.mul(dir, rad(Fi.s, ph) + sth * u * (1.2 + 1.6 * t)))); nrm.push(dir); }
    const Ar = arcOf(pts); strap3d(f, S2, O, s => Ar.at(s), s => nrm[Math.round(s * (nrm.length - 1))], s => sw * u / 2, sth * u, (n, p, kd) => kd === 'edge' ? (K.lumOf(n) > 0.45 ? '#9a7a56' : '#4a3422') : leather(n, p), { ns: 90 * turns, ink: 4, crown: 0.2, dz: 1.5 });
    return { a: pts[0], b: pts[pts.length - 1] }; };
  const w1 = wrap(sW1, 1, S), w2 = wrap(sW2, 1, S);
  // the hanging run: from under the bell wrap down in a sag to under the tip wrap, twisting a quarter as it hangs
  { const A0 = w1.a, B0 = w2.b, dn = Wc([0, 0.075 * u, 0.018 * u]), sag = Array.from({ length: 41 }, (_, i) => { const t = i / 40, c = Math.cosh((t - 0.5) * 2.2) - Math.cosh(1.1); return V.add(V.add(V.mul(A0, 1 - t), V.mul(B0, t)), V.mul(dn, -c / (Math.cosh(1.1) - 1))); });
    const Ar = arcOf(sag), fwd = Wc([0, 0, 1]);
    strap3d(f, { add: (z, d) => (z < zAx(0.5) ? Sb : Sf).add(z, d) }, O, s => Ar.at(s), s => { const a = (s - 0.5) * 1.2; return V.norm(V.add(V.mul(fwd, Math.cos(a)), V.mul(Wc([0, -1, 0]), Math.sin(a) * 0.6))); }, s => sw * u / 2 * (1 - 0.1 * Math.sin(Math.PI * s)), sth * u, (n, p, kd) => kd === 'edge' ? (K.lumOf(n) > 0.45 ? '#9a7a56' : '#4a3422') : leather(n, p), { ns: 160, ink: 4.2, crown: 0.25 }); }
  Sb.flush(); S.flush();
  // scratches on the horn's lit side: short pale nicks of different direction and length, a few dark ones
  { let g = ''; for (let m = 0; m < 26; m++) { const s = 0.3 + rn() * 0.62, ph = (rn() - 0.5) * 2.2, i = Math.round(s * H.NS), n = H.nrm(i, ph); if (n[2] < 0.25) continue;
      const a = P(at(s, ph, 0.0002)), ang = (rn() - 0.5) * 3, ln = SO.w(4 + rn() * rn() * 16), b = [a[0] + Math.cos(ang) * ln, a[1] + Math.sin(ang) * ln];
      g += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${rn() < 0.7 ? '#f2e4c2' : '#2a1c10'}" stroke-width="${SO.w(0.8 + rn() * 1.2)}" stroke-linecap="round" opacity="${f1((0.35 + rn() * 0.35) * 100) / 100}"/>`; }
    f.raw(g); }
  // ---- brass: the band near the bell and the sleeve over the tip (each a short turned ring hugging the horn)
  const brassRing = (s0, s1, out) => { const S2 = scene(); const i0 = Math.round(s0 * H.NS), i1 = Math.round(s1 * H.NS);
    tube3d(f, S2, O, s => CLp.at(s0 + (s1 - s0) * s), (s, ph) => rad(s0 + (s1 - s0) * s, ph) + out * u * (1 - 0.35 * Math.pow(Math.abs(2 * s - 1), 6)), (n, s, ph, p) => { const l = K.lumOf(n); let c = mix(envCol(n, BRASS), l > 0.5 ? mix('#86703e', '#bca064', (l - 0.5) * 2) : mix('#3a2c16', '#86703e', l * 2), 0.5); const t = noise3(p[0] * 0.06, p[1] * 0.06, p[2] * 0.06, 847); if (t > 0.6) c = mix(c, '#2a2414', (t - 0.6) * 1.4); return c; }, { ns: Math.max(12, Math.round((i1 - i0) * 1.5)), np: 64, ref: () => Wc([0, 0, 1]), ink: 4.5, back: 4 });
    S2.flush(); };
  // the growth ridges: each crest a pale line with a dark furrow under it, on the visible side, each its own length
  { let g = ''; for (let sv = 0.52; sv < 0.85; sv += 0.001) { const v = Math.sin(sv * 70 + 2.1 * Math.sin(sv * 23)); if (v < 0.995) continue; const i = Math.round(sv * H.NS), run = [], run2 = [];
      // (measured: the stretch of the ring that faces us, from its most-facing angle out each way, each crest its own span)
      let pb = 0, bz = -9; for (let k2 = 0; k2 < 72; k2++) { const ph = k2 / 72 * Math.PI * 2, z = H.nrm(i, ph)[2]; if (z > bz) { bz = z; pb = ph; } }
      const span = 0.7 + (sv * 37 % 0.6); for (let k2 = 0; k2 <= 30; k2++) { const ph = pb - span + 2 * span * k2 / 30 + 0.2; if (H.nrm(i, ph)[2] > 0.15) { run.push(P(H.pt(i, ph, 0.0003 * u))); run2.push(P(H.pt(Math.min(H.NS, i + 2), ph, 0.0002 * u))); } }
      if (run.length > 3) g += `<path d="${SO.sm(run2, false)}" stroke="#4a3620" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.6"/><path d="${SO.sm(run, false)}" stroke="#f4e6c4" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.7"/>`; sv += 0.02; }
    f.raw(g); }
  // the bell band's polish: a hard white highlight along its crown where it faces the key, a dark reflection band under it
  { const i = Math.round(0.892 * H.NS), hi = [], lo = []; for (let k2 = 0; k2 <= 48; k2++) { const ph = k2 / 48 * Math.PI * 2, n = H.nrm(i, ph); if (n[2] > 0.25 && K.lumOf(n) > 0.6) hi.push(P(H.pt(i - 1, ph, 0.0002 * u))); if (n[2] > 0.2 && K.lumOf(n) > 0.35 && K.lumOf(n) < 0.6) lo.push(P(H.pt(i + 2, ph, 0.0002 * u))); }
    let g = ''; if (lo.length > 2) g += `<path d="${SO.sm(lo, false)}" stroke="#1a1206" stroke-width="${SO.w(3)}" fill="none" opacity="0.75"/>`; if (hi.length > 2) g += `<path d="${SO.sm(hi, false)}" stroke="#fffaea" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round"/>`; f.raw(g); }
  // the band's and the sleeve's edges: a dark line where each meets the horn (its step), a lit line on its near rim
  { let g = ''; for (const [a, b] of bands) for (const sv of [a, b]) { if (sv <= 0) continue; const i = Math.round(sv * H.NS), run = []; for (let k = 0; k <= 64; k++) { const ph = k / 64 * Math.PI * 2; if (H.nrm(i, ph)[2] > 0.05) run.push(P(H.pt(i, ph))); }
      if (run.length > 2) g += `<path d="${SO.sm(run, false)}" stroke="${INK}" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.85"/>`; } f.raw(g); }
  // the bell's mouth, seen nearly edge-on (a narrow ellipse): inside it the far inner wall, horn-pale and lit through,
  // darkening only toward the throat at its near side (never a dark ring), then the cut rim (3 mm of wall) all round,
  // pale on the near lip, chipped once
  { const i = H.NS, ring = k => Array.from({ length: 97 }, (_, j) => P(H.pt(i, j / 96 * Math.PI * 2, k * u))), outer = ring(0), inner = ring(-0.003);
    const b = K.E.bbox(inner), c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], thr = P(H.pt(Math.round(H.NS * 0.9), 0, -0.02 * u)), id = `rl8hm${f.o.seed}`;
    f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(c[0] + (c[0] - thr[0]) * 0.5)}" y1="${f1(c[1] + (c[1] - thr[1]) * 0.5)}" x2="${f1(thr[0])}" y2="${f1(thr[1])}"><stop offset="0" stop-color="#e6d2a2"/><stop offset="0.4" stop-color="#c4a470"/><stop offset="0.75" stop-color="#8a6a3e"/><stop offset="1" stop-color="#5a3e22"/></linearGradient>`);
    f.raw(`<path d="${SO.pd(outer)}" fill="#c8b282" stroke="${INK}" stroke-width="${SO.w(4.5)}"/><path d="${SO.pd(inner)}" fill="url(#${id})"/><path d="${SO.pd(inner)}" fill="none" stroke="#5a4428" stroke-width="${SO.w(1.6)}" opacity="0.8"/>`);
    // the chip: a bite out of the far rim at its upper right (measured: the rim point furthest that way), its broken face darker with a pale broken edge
    // the inner wall's own form: the side nearest us falls in shadow (a soft warm crescent along the near rim), streaks of
    // the horn's grain running down into the throat
    { const nearArc = inner.slice(48, 97), cl = SO.clipTo(f, SO.pd(inner)), bl2 = blurF(f, SO.w(4), 'hi');
      let gi = `<path d="${SO.sm(nearArc, false)}" stroke="#4a3218" stroke-width="${SO.w(12)}" fill="none" opacity="0.55" filter="url(#${bl2})"/>`;
      for (let m = 0; m < 9; m++) { const k = Math.floor(rn() * 40), p0 = inner[k], t = 0.3 + rn() * 0.4; gi += `<path d="M${f1(p0[0])} ${f1(p0[1])} L${f1(p0[0] + (thr[0] - p0[0]) * t)} ${f1(p0[1] + (thr[1] - p0[1]) * t)}" stroke="${rn() < 0.6 ? '#7a5a34' : '#f2e2b8'}" stroke-width="${SO.w(1 + rn() * 1.5)}" opacity="0.5"/>`; }
      f.raw(`<g ${cl}>${gi}</g><path d="${SO.sm(outer.slice(50, 92), false)}" stroke="#fff4d6" stroke-width="${SO.w(2)}" fill="none" opacity="0.85"/>`); }
    const k0 = Math.max(10, Math.min(86, outer.reduce((bi, p2, i2) => (p2[0] * 0.6 - p2[1] * 0.8) > (outer[bi][0] * 0.6 - outer[bi][1] * 0.8) ? i2 : bi, 0))), dn2 = [(c[0] - outer[k0][0]) * 0.22, (c[1] - outer[k0][1]) * 0.22], chip = [outer[k0 - 8], [outer[k0 - 2][0] + dn2[0] * 1.1, outer[k0 - 2][1] + dn2[1] * 1.1], [outer[k0 + 3][0] + dn2[0] * 0.8, outer[k0 + 3][1] + dn2[1] * 0.8], outer[k0 + 9]];
    f.raw(`<path d="${SO.pd(chip)}" fill="#5a4228" stroke="${INK}" stroke-width="${SO.w(2.2)}"/><path d="${SO.pd([chip[1], chip[2]], false)}" stroke="#f0dcb0" stroke-width="${SO.w(1.4)}"/>`); }
  Sf.flush();
  // the strap's wraps drawn again where they cross the brass? (no: the wraps sit on the horn, inside the band and above
  // the sleeve's foot, so the brass and the leather do not overlap)
  // ---- the mouthpiece: a small brass cup on a stem out of the sleeve, along the tip's axis, turned away to the left
  { const p0 = CL.at(0), p1 = CL.at(0.02), d = V.norm(V.sub(p0, p1)), ax = d, prof = y => y < 0.016 ? 0.0056 - y * 0.1 : y < 0.028 ? 0.004 + (y - 0.016) / 0.012 * 0.0075 : 0.0115 - (y - 0.028) / 0.003 * 0.002;
    const e1 = V.norm(V.cross(ax, [0, 0, 1])), e3 = V.cross(e1, ax), base = p0;
    const ML = (x, y, z) => Wp(V.add(base, V.add(V.add(V.mul(e1, x), V.mul(ax, y)), V.mul(e3, z))));
    const mq = lathe3(ML, y => prof(y), 0, 0.031, 64, 24, (n, a, y) => { const l = K.lumOf(n); return mix(envCol(n, BRASS), l > 0.5 ? mix('#86703e', '#bca064', (l - 0.5) * 2) : mix('#3a2c16', '#86703e', l * 2), 0.5); });
    mesh(f, O, mq.quads, { ink: 4.5 });
    // the cup's rim (it faces away to the left: a thin lit arc on its near edge, no inside shown)
    const rim = Array.from({ length: 40 }, (_, i) => { const a = Math.PI * 0.1 + Math.PI * 0.9 * i / 39; return P(ML(Math.cos(a) * 0.0112, 0.0302, Math.sin(a) * 0.0112)); });
    f.raw(`<path d="${SO.sm(rim, false)}" stroke="#f4e8c4" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.8"/>`); }
  return { noFx: true };
} });

// ---- SPURRED BOOT (Uncommon: the first self-Advance each round gives 1 Might, max 3 a fight). A single worn riding
// boot, a spur strapped on the heel.
// 3D (rule 7): a mid-calf riding boot 36 cm tall and 29 cm long, standing on its sole: a shaft rising from the heel
// (an oval 9-12 cm across, leaning a little forward, its top 6 cm turned down into a cuff that shows the paler flesh side
// of the leather and flares a little), a foot running forward to a rounded toe (the instep falling to the toe, the
// ball 9 cm wide), a sole 1.2 cm thick whose waist rises under the arch to a stacked leather heel 3.5 cm high. Worn:
// soft horizontal folds round the ankle (each its own height and depth, wandering round the shaft), creases across the
// vamp where the foot flexes, the toe scuffed pale, scratches on the shaft, the heel's lifts showing. A small iron spur
// is strapped on: its heel band (a flat bar) round the back of the heel above the heel block, its arms forward along
// both sides to the ankle, joined over the instep by a spur leather with a small buckle on the outer side; from the back
// of the band a short neck carries a small rowel (3 cm across, seven blunt points), turned with the boot (never
// face-on). The boot is the read: the spur is small, dark iron with lit edges. Pose {yaw 50, tilt 8}: the boot turned well
// off profile, its toe coming toward us at the left, so we see its outer side, the toe's top and a narrow ellipse of the
// opening (its lining lit on the far wall, never a dark hole), the spur standing off the heel to the right.
// Leather as the cleared cuff (shaded by the true normal, smooth on these large curves with a soft hint of the cel
// steps, pebble grain, a waxed sheen), dark brown with lit faces well above the panel. Anchors: the foot lofted along x (heel to toe) from section curves (width, bottom, top), the
// shaft lofted up from the heel block; the sole and heel from the foot's outline; the spur band on the shaft's measured
// section at its height; the spur leather on the foot's measured section over the instep; the buckle on it; the neck
// from the band's back point and the rowel on the neck's end. Layers: heel block and sole walls > boot (shaft and foot
// as one mesh: ink underlay, faces depth-sorted) > grain (clipped) > folds' lit ridges > scuffs > the opening > spur
// band and leather (depth-sorted with the neck and rowel) > buckle.
def('rl_spurred_boot', { size: 0.38, Yc: 0.17, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(851), pose = { yaw: 50, tilt: 8 }, W = p => V.rot(p, pose), O = q(0.0, 0.17), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -(y - 0.17) * u, z * u]), k = 1 / (0.01 * u);
  const LTH = { deep: '#1a0e06', sh: '#36200f', mid: '#56381f', lit: '#7a5634', top: '#9a7450' };
  const SUE = { deep: '#2e2216', sh: '#5a4632', mid: '#86704e', lit: '#a68e68', top: '#bca482' };
  const leather = (n, p, m = LTH) => { const l = K.lumOf(n), g = noise3(p[0] * k * 0.5, p[1] * k * 0.5, p[2] * k * 0.5, 853);
    // a large curved surface: a smooth ramp with only a soft hint of the cel steps (hard steps read as facets here, F24)
    const kq = l * 5, ls = (Math.floor(kq) + sstep(sstep(sstep(kq - Math.floor(kq))))) / 5, lm = ls * 0.35 + l * 0.65;
    let c = ramp([[0.15, m.deep], [0.33, m.sh], [0.5, m.mid], [0.7, m.lit], [0.9, m.top]], lm); c = mix(c, g > 0.5 ? '#a08060' : '#1e120a', Math.abs(g - 0.5) * 0.3);
    const sp = V.dot(V.norm([2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1]), K.L3); if (m === LTH && sp > 0.5) c = mix(c, '#f0dcc0', Math.pow((sp - 0.5) / 0.5, 1.6) * 0.75); return c; };
  // ---- the foot: lofted from the heel (x 0.02, inside the shaft) to the toe (x -0.215)
  const xH = 0.02, xT = -0.215, sgp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  const wF = curve([[0, 0.036], [0.3, 0.04], [0.62, 0.044], [0.78, 0.046], [0.9, 0.04], [1, 0.0]]);
  const ybF = curve([[0, 0.035], [0.22, 0.034], [0.42, 0.02], [0.55, 0.0125], [1, 0.0125]]);
  const ytF = curve([[0, 0.13], [0.18, 0.122], [0.3, 0.106], [0.45, 0.085], [0.6, 0.067], [0.75, 0.057], [0.88, 0.05], [1, 0.04]]);
  const vamp = (t, s) => s > 0.2 && t > 0.5 && t < 0.72 ? 0.0012 * Math.pow(Math.max(0, Math.sin((t - 0.5) * 95 + 1.3 * Math.sin(s * 3))), 4) : 0;
  const footAt = (t, th) => { const x = xH + (xT - xH) * t, c = Math.cos(th), s = Math.sin(th), w = wF(t), yb = ybF(t), yt = ytF(t), ym = yb + (yt - yb) * 0.32;
    const g = t > 0.82 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.82) / 0.18, 2))) : 1, yc = yb + 0.012;
    let z = w * sgp(c, 0.75), y = s >= 0 ? ym + (yt - ym + vamp(t, s)) * Math.pow(s, 0.85) : ym - (ym - yb) * Math.pow(-s, 0.35);
    z *= Math.max(g, 0.02); y = yc + (y - yc) * Math.max(g, 0.02); const xx = t > 0.82 ? x - 0.012 * (1 - g) : x; return [xx, y, z]; };
  const foot = psurf((t, th) => L(...footAt(t, th)), 0, 1, 0, Math.PI * 2, 120, 96, () => '#000');
  // ---- the shaft: lofted up from the heel block (y 0.035) to its top (y 0.36)
  const yS0 = 0.035, yS1 = 0.36, yCuff = 0.302;
  const xcS = y => 0.026 - 0.012 * (y - yS0) / (yS1 - yS0), rxS = curve([[0.035, 0.046], [0.09, 0.049], [0.16, 0.055], [0.23, 0.061], [0.29, 0.057], [0.36, 0.062]]);
  const folds = [[0.088, 0.0016, 0.3], [0.104, 0.0022, 1.7], [0.121, 0.0015, 2.9], [0.139, 0.0019, 4.1], [0.162, 0.0011, 5.2]];
  const fold = (y, a) => { let d = 0; for (const [y0, dp, ph] of folds) { const c = y0 + 0.004 * Math.sin(a * 1.3 + ph) + 0.002 * Math.sin(a * 3 + ph * 2), t = (y - c) / 0.0045; d += dp * Math.exp(-t * t) * (0.6 + 0.4 * Math.sin(a * 2 + ph)); } return d; };
  const cuffOut = y => y > yCuff ? 0.0055 * sstep(clamp((y - yCuff) / 0.004)) + 0.004 * (y - yCuff) / (yS1 - yCuff) : 0;
  const shaftAt = (v, a) => { const y = yS0 + (yS1 - yS0) * v, rx = rxS(y) + fold(y, a) + cuffOut(y), rz = rx * 0.8; return [xcS(y) + Math.cos(a) * rx, y, Math.sin(a) * rz]; };
  const shaft = psurf((v, a) => L(...shaftAt(v, a)), 0, 1, 0, Math.PI * 2, 160, 120, () => '#000');
  const ctrF = t => L(xH + (xT - xH) * t, (ybF(t) + ytF(t)) / 2, 0), ctrS = v => { const y = yS0 + (yS1 - yS0) * v; return L(xcS(y), y, 0); };
  foot.quads.forEach(qd => { if (V.dot(qd.n, V.sub(qd.p[0], ctrF(qd.a))) < 0) qd.n = V.mul(qd.n, -1); const t = qd.a, th = qd.b;
    let c = leather(qd.n, qd.p[0]); if (t > 0.78 && Math.sin(th) > -0.2) c = mix(c, '#b49a7a', 0.25 * clamp((t - 0.78) / 0.1) * (0.5 + 0.5 * noise2(t * 40, th * 6, 855)));   // the toe scuffed pale
    qd.col = c; });
  shaft.quads.forEach(qd => { if (V.dot(qd.n, V.sub(qd.p[0], ctrS(qd.a))) < 0) qd.n = V.mul(qd.n, -1); const y = yS0 + (yS1 - yS0) * qd.a;
    qd.col = y > yCuff + 0.0035 ? leather(qd.n, qd.p[0], SUE) : leather(qd.n, qd.p[0]); });
  // ---- the sole and the heel: walls only (the camera is above), built from the foot's outline
  const soleQ = [];
  { const NT = 90; const out = t => { const p = footAt(t, 0), m = footAt(t, Math.PI); return [p, m]; };
    for (const side of [0, Math.PI]) for (let i = 0; i < NT; i++) { const t0 = 0.3 + 0.7 * i / NT, t1 = 0.3 + 0.7 * (i + 1) / NT, A = footAt(t0, side), B = footAt(t1, side), sgn = side ? -1 : 1, o = 0.003;
      const yb0 = Math.max(0, ybF(t0) - 0.0125), yb1 = Math.max(0, ybF(t1) - 0.0125), p = [L(A[0], ybF(t0) - 0.001, A[2] + sgn * o), L(B[0], ybF(t1) - 0.001, B[2] + sgn * o), L(B[0], yb1, B[2] + sgn * o), L(A[0], yb0, A[2] + sgn * o)];
      let n = V.norm(V.cross(V.sub(p[1], p[0]), V.sub(p[3], p[0]))); if (V.dot(n, W([0, 0, sgn])) < 0) n = V.mul(n, -1); soleQ.push({ p, n, z: p.reduce((s2, q2) => s2 + q2[2], 0) / 4, col: ramp([[0.2, '#140e0a'], [0.5, '#3a2a1c'], [0.8, '#6a543c']], K.lumOf(n)) }); }
    // the toe's front of the sole: round the tip
    for (let i = 0; i < 24; i++) { const a0 = -Math.PI / 2 + Math.PI * i / 24, a1 = -Math.PI / 2 + Math.PI * (i + 1) / 24, tip = footAt(0.985, 0), cx = xT + 0.012, wz = 0.024;
      const pp = (a, y) => L(cx - Math.cos(a) * 0.016, y, Math.sin(a) * wz); const p = [pp(a0, 0.0115), pp(a1, 0.0115), pp(a1, 0), pp(a0, 0)];
      let n = V.norm(V.cross(V.sub(p[1], p[0]), V.sub(p[3], p[0]))); const mid = V.mul(V.add(p[0], p[2]), 0.5); if (V.dot(n, V.sub(mid, L(cx, 0.006, 0))) < 0) n = V.mul(n, -1); soleQ.push({ p, n, z: mid[2], col: ramp([[0.2, '#140e0a'], [0.5, '#3a2a1c'], [0.8, '#6a543c']], K.lumOf(n)) }); }
    // the heel block: a rounded box from the ground to the shaft's foot, a little narrower at the ground
    const hb = psurf((a, y) => { const r = 1 - 0.08 * (1 - y / 0.035), c = Math.cos(a), s = Math.sin(a), sq = Math.pow(Math.pow(Math.abs(c), 4) + Math.pow(Math.abs(s), 4), -0.25); return L(0.034 + c * sq * 0.033 * r, y, s * sq * 0.031 * r); }, 0, Math.PI * 2, 0, 0.035, 96, 8, () => '#000');
    hb.quads.forEach(qd => { if (V.dot(qd.n, V.sub(qd.p[0], L(0.034, qd.b, 0))) < 0) qd.n = V.mul(qd.n, -1); const lift = Math.floor(qd.b / 0.0088), l = K.lumOf(qd.n); qd.col = mix(ramp([[0.2, '#120c08'], [0.5, '#34261a'], [0.8, '#5e4a36']], l), lift % 2 ? '#4a3626' : '#2a1c12', 0.25); soleQ.push(qd); }); }
  mesh(f, O, soleQ, { ink: 5 });
  // the heel's lifts: thin lines between the stacked leather layers
  { let g = ''; for (const y of [0.0088, 0.0176, 0.0264]) { const run = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), sq = Math.pow(Math.pow(Math.abs(c), 4) + Math.pow(Math.abs(s), 4), -0.25), r = 1 - 0.08 * (1 - y / 0.035), p = L(0.034 + c * sq * 0.0332 * r, y, s * sq * 0.0312 * r); const n = W([c, 0, s]); if (n[2] > 0.05) run.push(P(p)); }
      if (run.length > 2) g += `<path d="${SO.sm(run, false)}" stroke="#0e0806" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.7"/>`; } f.raw(g); }
  // ---- the boot as one mesh
  const bootQ = [...foot.quads, ...shaft.quads], vis = bootQ.filter(qd => qd.n[2] > -0.02);
  mesh(f, O, bootQ, { ink: 5.5 });
  grainOn(f, vis, P, { freq: 0.45, amt: 0.28, amtL: 0.1, seed: 9 });
  // the folds' lit ridges on the near side (a soft pale crest above each fold's dark trough)
  { let g = ''; for (const [y0, dp, ph] of folds) { const run = []; for (let i = 0; i <= 80; i++) { const a = 0.15 + (Math.PI - 0.3) * i / 80, y = y0 + 0.004 * Math.sin(a * 1.3 + ph) + 0.002 * Math.sin(a * 3 + ph * 2) + 0.0035, p3 = L(...shaftAt((y - yS0) / (yS1 - yS0), a)); run.push({ p: P(p3), w: (0.6 + 0.4 * Math.sin(a * 2 + ph)) }); }
      const seg = run.filter((r2, i) => i > 8 && i < 72 && r2.w > 0.45).map(r2 => r2.p); if (seg.length > 2) g += `<path d="${SO.sm(seg, false)}" stroke="#b8946a" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.4" stroke-linecap="round"/>`; } f.raw(g); }
  // scuffs and scratches on the shaft and toe, short and each its own direction
  { let g = ''; for (let m = 0; m < 30; m++) { const onToe = m < 10, t = onToe ? 0.7 + rn() * 0.25 : 0, a = onToe ? 0.3 + rn() * 1.6 : 0.4 + rn() * 1.6, v = 0.05 + rn() * 0.75;
      const p3 = onToe ? L(...footAt(t, a)) : L(...shaftAt(v, a)), n = onToe ? foot.nrm(t, a) : shaft.nrm(v, a); if (Math.abs(n[2]) < 0.2) continue;
      const pa = P(p3), ang = (rn() - 0.5) * 2.4 + (onToe ? 0 : 0.3), ln = SO.w(4 + rn() * rn() * 20), pb = [pa[0] + Math.cos(ang) * ln, pa[1] + Math.sin(ang) * ln];
      g += `<path d="M${f1(pa[0])} ${f1(pa[1])} L${f1(pb[0])} ${f1(pb[1])}" stroke="#c8aa84" stroke-width="${SO.w(1 + rn() * 1.5)}" stroke-linecap="round" opacity="${f1((0.25 + rn() * 0.3) * 100) / 100}"/>`; }
    const cid = `rl8bs${f.o.seed}`; f.defs.push(`<clipPath id="${cid}">${vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`);
    f.raw(`<g clip-path="url(#${cid})">${g}</g>`); }
  // ---- the opening: the cuff's top rim (its cut edge, pale) round a narrow ellipse; inside, the far wall's lining lit
  { const rim = Array.from({ length: 97 }, (_, i) => P(L(...shaftAt(1, i / 96 * Math.PI * 2)))), inner = Array.from({ length: 97 }, (_, i) => { const a = i / 96 * Math.PI * 2, p = shaftAt(1, a), c = [xcS(yS1), yS1, 0]; return P(L(c[0] + (p[0] - c[0]) * 0.9, yS1, c[2] + (p[2] - c[2]) * 0.9)); });
    const b = K.E.bbox(inner), id = `rl8bo${f.o.seed}`; f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(b[1])}" x2="0" y2="${f1(b[3])}"><stop offset="0" stop-color="#9a8462"/><stop offset="0.6" stop-color="#5e4a34"/><stop offset="1" stop-color="#2e2216"/></linearGradient>`);
    f.raw(`<path d="${SO.pd(rim)}" fill="#c4ac86" stroke="${INK}" stroke-width="${SO.w(4)}"/><path d="${SO.pd(inner)}" fill="url(#${id})"/><path d="${SO.sm(inner.slice(0, 49), false)}" stroke="${INK}" stroke-width="${SO.w(2)}" fill="none" opacity="0.7"/>`); }
  // ---- the spur: heel band round the shaft at yB, arms to the ankle; the spur leather over the instep; neck and rowel
  const S = scene(), yB = 0.05, IRS = (n, p) => { const l = K.lumOf(n); return l > 0.84 ? mix('#6a7278', '#c8d0d4', (l - 0.84) / 0.16) : ironCol(n, p, { k, rust: 0.22, seed: 857, dark: 0.3, lift: 0.1 }); };
  const bandPt = (al, out) => { const rx = rxS(yB) + fold(yB, al) + 0.004 + out, y = yB - 0.006 * Math.cos(al) * Math.cos(al) * 0 - 0.005 * (1 - Math.abs(al) / 2); return L(xcS(yB) + Math.cos(al) * rx, y, Math.sin(al) * rx * 0.8 + Math.sin(al) * 0.004); };
  const band = arcOf(Array.from({ length: 81 }, (_, i) => bandPt(-2.0 + 4.0 * i / 80, 0)));
  const upB = W([0, -1, 0]);
  tube3d(f, S, O, s => band.at(s), (s, ph) => { const c = Math.abs(Math.cos(ph)), sn = Math.abs(Math.sin(ph)); return Math.pow(Math.pow(c / (0.0042 * u), 3) + Math.pow(sn / (0.0022 * u), 3), -1 / 3); }, IRS, { ns: 160, np: 24, ref: () => upB, ink: 4, back: 30 });
  // the neck from the band's back point, out and a little up, and the rowel at its end in the boot's side plane
  const nb = bandPt(0, 0), ne = L(xcS(yB) + rxS(yB) + 0.046, yB + 0.01, 0), nk = arcOf([nb, V.add(V.mul(nb, 0.5), V.mul(ne, 0.5)), ne]);
  tube3d(f, S, O, s => nk.at(s), s => 0.0032 * u * (1 - 0.25 * s), IRS, { ns: 20, np: 18, ref: () => W([0, 0, 1]), ink: 4, back: 20 });
  { const rcW = [xcS(yB) + rxS(yB) + 0.046, yB + 0.01, 0], R0 = 0.02, NPt = 7, ra = -28 * Math.PI / 180, R3 = (x, y, z) => L(rcW[0] + x * Math.cos(ra) + z * Math.sin(ra), rcW[1] + y, rcW[2] - x * Math.sin(ra) + z * Math.cos(ra));
    const zR = R3(0, 0, 0)[2];
    // the rowel: a thin steel disc (9 mm across its body, 1.6 mm thick) with seven tapered points to 2 cm, each its own
    // length; its edge (thickness) shows behind, a lit edge on its upper-left contour, a domed hub pin
    S.add(zR, () => { const outl = []; for (let i = 0; i < NPt; i++) { const a = 0.4 + i / NPt * Math.PI * 2, da = Math.PI / NPt, lng = R0 * (0.9 + 0.12 * ((i * 3) % 4) / 3);
        outl.push([a - da, 0.0088], [a - da * 0.5, 0.0098], [a - 0.05, lng * 0.86], [a, lng], [a + 0.05, lng * 0.86], [a + da * 0.5, 0.0098]); }
      const pp = outl.map(([a, r]) => P(R3(Math.cos(a) * r, Math.sin(a) * r, 0))), back = outl.map(([a, r]) => P(R3(Math.cos(a) * r, Math.sin(a) * r, -0.0016))), id = `rl8rw${f.o.seed}`, b = K.E.bbox(pp);
      f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="#b8c0c6"/><stop offset="0.45" stop-color="#6a737a"/><stop offset="0.7" stop-color="#3a4046"/><stop offset="1" stop-color="#22262a"/></linearGradient>`);
      const hub = P(R3(0, 0, 0.0016)), lit = pp.filter(p2 => (p2[0] - (b[0] + b[2]) / 2) * -0.6 + (p2[1] - (b[1] + b[3]) / 2) * -0.8 > 0);
      f.raw(`<path d="${SO.pd(back)}" fill="#14181c" stroke="${INK}" stroke-width="${SO.w(3.4)}" stroke-linejoin="round"/><path d="${SO.pd(pp)}" fill="url(#${id})" stroke="${INK}" stroke-width="${SO.w(3)}" stroke-linejoin="round"/>`);
      let g = ''; for (let i = 0; i < pp.length; i++) { const p1 = pp[i], p2 = pp[(i + 1) % pp.length], m = [(p1[0] + p2[0]) / 2 - (b[0] + b[2]) / 2, (p1[1] + p2[1]) / 2 - (b[1] + b[3]) / 2]; if (m[0] * -0.6 + m[1] * -0.8 > 0) g += `M${f1(p1[0])} ${f1(p1[1])} L${f1(p2[0])} ${f1(p2[1])} `; }
      f.raw(`<path d="${g}" stroke="#eef2f4" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.85"/>`);
      const rp = 0.0034 * u, hid = id + 'h'; f.defs.push(`<radialGradient id="${hid}" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stop-color="#eef2f4"/><stop offset="0.45" stop-color="#8a9298"/><stop offset="1" stop-color="#2e3438"/></radialGradient>`);
      f.raw(`<ellipse cx="${f1(hub[0])}" cy="${f1(hub[1])}" rx="${f1(rp)}" ry="${f1(rp * 0.85)}" fill="url(#${hid})" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }); }
  // the spur leather: from the band's outer arm end up over the instep (on the foot's measured section at tS)
  const tS = 0.25, STR = { deep: '#140a04', sh: '#2a1a0e', mid: '#48301c', lit: '#6c4c30', top: '#8a6a4a' };
  { const pts = [], nrm = []; for (let i = 0; i <= 50; i++) { const th = -0.35 + (Math.PI / 2 + 0.35) * i / 50, p = footAt(tS, th), c = [p[0], (ybF(tS) + ytF(tS)) / 2, 0], d = V.norm([0, p[1] - c[1], p[2]]); pts.push(L(p[0] - 0.002, p[1] + d[1] * 0.0025, p[2] + d[2] * 0.0025)); nrm.push(V.norm(W([0, -d[1], d[2]]))); }
    const A0 = bandPt(2.0, 0), ArS = arcOf([A0, ...pts.slice(4)]);
    strap3d(f, S, O, s => ArS.at(s), s => nrm[Math.min(nrm.length - 1, Math.round(s * (nrm.length - 1)))], () => 0.0075 * u, 0.0016 * u, (n, p, kd) => kd === 'edge' ? (K.lumOf(n) > 0.45 ? '#9a7a56' : '#3a2416') : leather(n, p, STR), { ns: 80, ink: 3.6, crown: 0.2, dz: 2 });
    // the buckle on the outer side: a small square iron frame on the strap, its prong along it
    const bi = Math.round(0.22 * (pts.length - 1)), bc = pts[bi], bt = V.norm(V.sub(pts[bi + 2], pts[bi - 2])), bn = nrm[bi], bw = V.norm(V.cross(bn, bt));
    const fr = Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), sq = 1 / Math.pow(Math.pow(Math.abs(x), 5) + Math.pow(Math.abs(y), 5), 1 / 5); return V.add(bc, V.add(V.add(V.mul(bt, x * sq * 0.0075 * u), V.mul(bw, y * sq * 0.0095 * u)), V.mul(bn, 0.002 * u))); });
    const FA2 = arcOf(fr); tube3d(f, S, O, s => FA2.at(s), () => 0.0016 * u, IRS, { ns: 64, np: 12, ink: 3, ref: () => bn, dz: 6 }); }
  S.flush();
  return { noFx: true };
} });

// a whittled stick: a prism along the unit axis D from point A (camera px), length len (px), its section an irregular
// polygon sec [[w, t]...] (px; w along Wd, t along Td), tapering by tap(s); each end cut on a slant (end0, end1: px of
// axial shift per px of w and t). Returns quads (long faces cut into ns lengths, and the two end caps), coloured by
// col(n, p, kind) with kind 'side' | 'end'.
function stick(A, D, Wd, Td, len, sec, o = {}) {
  const ns = o.ns || 14, tap = o.tap || (() => 1), e0 = o.end0 || [0, 0], e1 = o.end1 || [0, 0], quads = [];
  const pt = (s, [w, t]) => { const k = tap(s), sh = s <= 0 ? e0[0] * w + e0[1] * t : s >= 1 ? e1[0] * w + e1[1] * t : 0; return V.add(A, V.add(V.mul(D, s * len + sh), V.add(V.mul(Wd, w * k), V.mul(Td, t * k)))); };
  const ctr = s => V.add(A, V.mul(D, s * len));
  for (let i = 0; i < sec.length; i++) { const a = sec[i], b = sec[(i + 1) % sec.length];
    for (let j = 0; j < ns; j++) { const s0 = j / ns, s1 = (j + 1) / ns, p = [pt(s0, a), pt(s1, a), pt(s1, b), pt(s0, b)];
      let n = V.norm(V.cross(V.sub(p[1], p[0]), V.sub(p[3], p[0]))); if (V.dot(n, V.sub(p[0], ctr((s0 + s1) / 2))) < 0) n = V.mul(n, -1);
      quads.push({ p, n, z: p.reduce((s2, q2) => s2 + q2[2], 0) / 4, kind: 'side', face: i, s: (s0 + s1) / 2 }); } }
  for (const s of [0, 1]) { const p = sec.map(c => pt(s, c)); let n = V.norm(V.cross(V.sub(p[1], p[0]), V.sub(p[2], p[0]))); if (V.dot(n, V.mul(D, s ? 1 : -1)) < 0) n = V.mul(n, -1);
    quads.push({ p, n, z: p.reduce((s2, q2) => s2 + q2[2], 0) / p.length, kind: 'end', s }); }
  return { quads, pt, ctr };
}

// ---- PILGRIM'S ASH CROSS (Common: whenever a foe dies every hero sheds 2 stress). A small wooden cross smudged with
// ash, on a cord.
// 3D (rule 7): a pilgrim's cross whittled from two sticks of oak: the upright 7.6 cm long, the crossbar 5 cm, each about
// 1.1 x 0.8 cm in an irregular eight-sided section (the corners knifed off unevenly, so each long face is its own width
// and catches its own light), tapering a little, their ends cut off on a slant; the crossbar half-lapped into the
// upright 2.3 cm below its top (its front a hair proud). A dark waxed cord 1.1 mm thick (its lay showing) lashes the joint
// with diagonal turns (three each way, laid side by side, each one continuous band over the crossbar's top and bottom
// edges and round the back, its rear half hidden by the wood, each turn hugging the beams' edges, never rising past them, so the front shows a
// crossed lashing) and leaves it as a loose end that hangs straight down the picture under gravity, swaying a little and
// curling at its frayed tip; the lashing is tied off in one small knot on the joint's front lower right, the
// hanging end coming out of it (no loose cut ends). The ash is a thumb's smear with no outline: soft warm-grey blurred blots along the
// stroke, feathered and broken where it caught on the grain, a few broken parallel fingerprint ridges off its centre, a
// sparse scatter of dark cinders; matte, nothing lighter than the wood (never frost or an inlay). No loop above the cross (it must never read as an ankh) and no hanging thread (not the tithe penny).
// Ash: a grey thumb-smudge rubbed from the left arm over the top of the joint and up the top arm, soft at its edge, grainy (pale ash
// grains and black char flecks, F34), thinning where the thumb lifted. Pose {yaw 28, pitch -12, roll -16}: turned a
// quarter and leaning, so the near faces of both sticks show their width and their side faces show their thickness.
// Oak (never gold): warm mid-brown facets shaded by their own normals, grain lines along each stick. Anchors: the
// crossbar from the upright's frame at the lap's height; the lashing's turns round the joint's four corners; the cord's
// long end from the lashing's last turn; the frayed tip on the cord's end; the ash on the front faces at the joint (clipped to
// them). Layers: the lashing's rear slices > upright and crossbar (one mesh: ink underlay, faces depth-sorted) > grain
// (clipped to the front faces) >
// ash smear, grain catches, ridges and cinders > the lashing's front slices and hanging end (depth-sorted) >
// the tie-off knot > frayed fibres.
def('rl_pilgrims_ash_cross', { size: 0.12, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(861), pose = { yaw: 28, pitch: -12, roll: -16 }, W = p => V.rot(p, pose), O = q(0.0, 0.05), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -(y - 0.045) * u, z * u]), mm = v => v * 0.001 * u;
  const X = V.norm(V.sub(L(1, 0, 0), L(0, 0, 0))), Y = V.norm(V.sub(L(0, 1, 0), L(0, 0, 0))), Z = V.norm(V.sub(L(0, 0, 1), L(0, 0, 0)));
  const sec = (hw, ht, seed) => { const r = K.rngOf(seed), c = () => 0.25 + r() * 0.35; const a = [c(), c(), c(), c()];
    return [[hw, -ht * (1 - a[0])], [hw, ht * (1 - a[1])], [hw * (1 - a[1]), ht], [-hw * (1 - a[2]), ht], [-hw, ht * (1 - a[2])], [-hw, -ht * (1 - a[3])], [-hw * (1 - a[3]), -ht], [hw * (1 - a[0]), -ht]].map(([w, t]) => [mm(w), mm(t)]); };
  const yLap = 0.076 - 0.023;
  const up = stick(L(0, 0, 0), Y, X, Z, 0.076 * u, sec(5.6, 4.0, 863), { tap: s => 1 - 0.07 * s, end0: [0.18, 0.1], end1: [-0.22, 0.12] });
  const bar = stick(L(-0.025, yLap, 0.0004), X, Y, Z, 0.05 * u, sec(5.0, 3.8, 864), { tap: s => 1 - 0.05 * Math.abs(2 * s - 1), end0: [0.2, -0.1], end1: [0.25, 0.14] });
  const OAKC = [[0.1, '#1e140c'], [0.3, '#3e2a18'], [0.5, '#664a2e'], [0.7, '#8e6c46'], [0.9, '#b08c62']];
  const wood = (qd, sd) => { const l = K.lumOf(qd.n), g = noise2(qd.face * 3.1 + sd, qd.s * 6, 865); let c = ramp(OAKC, l * 0.92 + 0.06 * (g - 0.5)); if (qd.kind === 'end') c = mix(ramp(OAKC, l * 0.8), '#2a1a0e', 0.25); return c; };
  up.quads.forEach(qd => qd.col = wood(qd, 1)); bar.quads.forEach(qd => { qd.col = wood(qd, 2); qd.z += 0.3; });
  // ---- the lashing (built first, so its turns can pass behind the wood): a dark waxed cord 1.1 mm thick with a short
  // lay (strand marks every 1.4 mm). Two crossing diagonals of three parallel turns each; every turn is one continuous
  // band: across the front on its diagonal from the crossbar's top edge left of the upright to its bottom edge right of
  // it, over that edge, back across the rear on the same diagonal and over the other edge to the front again. Slices
  // behind the joint's middle are drawn before the wood, the rest after it.
  const zMid = L(0, yLap, 0)[2] - 0.0012 * u, Sb = scene(), Sf = scene(), Sx = { add: (z, d) => (z < zMid ? Sb : Sf).add(z, d) };
  const rc = 0.00055, CORD = { deep: '#140c06', lo: '#3e2a18', mid: '#6e4e30', hi: '#c49a6c' };
  const cordT = (pts3, o = {}) => { const C = crPath(pts3.map(([x, y, z]) => o.cam ? [x, y, z] : L(x, y, z)), o.cam ? 10 : 6), Ar = arcOf(C), ro = ropeOf(Ar.L, rc * u, u, CORD, Object.assign({ lay: 6, seed: 868 }, o));
    return tube3d(f, Sx, O, s => Ar.at(s), ro.rad, ro.col, { ns: Math.ceil(Ar.L / (rc * u * 0.3)), np: 16, ref: () => Z, ink: 1.4, back: 8 }); };
  const ax = 0.0072, hbB = 0.0049, zf = 0.0043, zb = 0.0041;
  const turn = (sx, k) => { const o2 = (k - 1) * 0.002, xL = -sx * ax + o2, xR = sx * ax + o2, yT = yLap + hbB, yB = yLap - hbB;
    return [[xL, yT - 0.0003, zf + rc], [o2, yLap, zf + rc * 1.3], [xR, yB + 0.0003, zf + rc], [xR, yB - rc * 0.7, zf * 0.65], [xR, yB - rc, 0], [xR, yB - rc * 0.7, -zb * 0.65],
      [xR, yB + 0.0003, -zb - rc], [xL, yT - 0.0003, -zb - rc], [xL, yT + rc * 0.7, -zb * 0.65], [xL, yT + rc, 0], [xL, yT + rc * 0.7, zf * 0.65]]; };
  let lash = []; for (let k = 0; k < 3; k++) lash = lash.concat(turn(1, k)); for (let k = 0; k < 3; k++) lash = lash.concat(turn(-1, k));
  // the last turn comes back to the front's lower right, where it is tied off; the end hangs from the knot
  const kn3 = [ax + 0.0016, yLap - hbB + 0.0006, zf + rc * 1.6];
  cordT([...lash, [ax + 0.0012, yLap - hbB - rc, zf * 0.6], kn3]);
  const c0 = L(...kn3), mmc = v => v * 0.001 * u, tail = [c0, V.add(c0, [mmc(2), mmc(4), mmc(1)]), V.add(c0, [mmc(3.5), mmc(12), mmc(2)]), V.add(c0, [mmc(2.5), mmc(21), mmc(3)]), V.add(c0, [mmc(4), mmc(29), mmc(3)]), V.add(c0, [mmc(7.5), mmc(33), mmc(3)])];
  cordT(tail, { cam: true, seed: 870 });
  Sb.flush();
  mesh(f, O, [...up.quads, ...bar.quads], { ink: 4.5 });
  // grain: fine lines along each stick on its visible long faces (each face its own clip), of different weight; a
  // knife-facet edge here and there (a pale line where two facets meet in the light)
  const grain = (st, D, len, seed) => { const r = K.rngOf(seed); const byFace = {}; st.quads.filter(qd => qd.kind === 'side' && qd.n[2] > 0.08).forEach(qd => (byFace[qd.face] = byFace[qd.face] || []).push(qd));
    for (const fq of Object.values(byFace)) { const cid = `rl8gr${f.o.seed}_${(f._rl8gr = (f._rl8gr || 0) + 1)}`; f.defs.push(`<clipPath id="${cid}">${fq.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`);
      const a = fq[0].p[0], b = fq[0].p[3], d2 = fq[fq.length - 1].p[1]; let g = '';
      for (let m = 0; m < 5; m++) { const t = 0.1 + r() * 0.8, s0 = r() * 0.4, s1 = 0.5 + r() * 0.5, st0 = V.add(a, V.mul(V.sub(b, a), t)), pts = [];
        for (let s = s0; s <= s1; s += 0.08) pts.push(P(V.add(st0, V.add(V.mul(D, s * len), V.mul(V.sub(b, a), 0.06 * Math.sin(s * 9 + m))))));
        g += `<path d="${SO.sm(pts, false)}" stroke="${r() < 0.7 ? '#24160a' : '#d0aa7a'}" stroke-width="${SO.w(0.7 + r() * 1.1)}" fill="none" opacity="${f1((0.3 + r() * 0.35) * 100) / 100}"/>`; }
      f.raw(`<g clip-path="url(#${cid})">${g}</g>`); } };
  grain(up, Y, 0.076 * u, 866); grain(bar, X, 0.05 * u, 867);
  // ---- the ash: a thumb-smudge across the front of the joint and up the top arm, clipped to the front faces
  { const front = [...up.quads, ...bar.quads].filter(qd => qd.kind === 'side' && V.dot(qd.n, Z) > 0.6), cid = `rl8ash${f.o.seed}`;
    f.defs.push(`<clipPath id="${cid}">${front.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`);
    const fz = mm(4.2), at = (x, y) => P(V.add(L(x, y, 0), V.mul(Z, fz)));
    // the smear: no outline anywhere. Soft grey blots along the thumb's stroke (each its own size, blurred, so the edge
    // feathers out), broken where the ash caught on the grain (the grain lines' own paths, pale grey, along the beam);
    // inside it a few fine curved fingerprint ridges, darker; a scatter of pale grains, very few dark ones
    const stroke = [[-0.021, yLap - 0.001], [-0.012, yLap + 0.001], [-0.004, yLap + 0.007], [-0.001, yLap + 0.014], [0.001, yLap + 0.021]];
    const sm = stroke.map(([x, y]) => at(x, y)), wv = t => mm(5.6) * (0.4 + 0.6 * Math.sin(Math.PI * clamp(t))), along = t => { const k2 = clamp(t) * (sm.length - 1), i = Math.min(sm.length - 2, Math.floor(k2)), ft = k2 - i; return { c: [sm[i][0] + (sm[i + 1][0] - sm[i][0]) * ft, sm[i][1] + (sm[i + 1][1] - sm[i][1]) * ft], d: (() => { const d = [sm[i + 1][0] - sm[i][0], sm[i + 1][1] - sm[i][1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; })() }; };
    let g = ''; const bl = blurF(f, SO.w(2.6), 'as'), bl2 = blurF(f, SO.w(1.2), 'as3');
    for (let m = 0; m < 24; m++) { const t = m / 23 + (rn() - 0.5) * 0.04, { c, d } = along(t), off = (rn() - 0.5) * 0.5 * wv(t), r1 = wv(t) * (0.35 + 0.3 * rn()), r2 = r1 * (0.5 + 0.3 * rn());
      g += `<ellipse cx="${f1(c[0] - d[1] * off)}" cy="${f1(c[1] + d[0] * off)}" rx="${f1(r1)}" ry="${f1(r2)}" transform="rotate(${f1(Math.atan2(d[1], d[0]) * 180 / Math.PI)} ${f1(c[0] - d[1] * off)} ${f1(c[1] + d[0] * off)})" fill="${rn() < 0.5 ? '#948a80' : '#82786e'}" opacity="${f1((0.6 + rn() * 0.3) * 100) / 100}" filter="url(#${bl})"/>`; }
    // the ash caught along the grain: short broken pale-grey runs following the beams' length where the smear thins
    for (let m = 0; m < 10; m++) { const t = rn(), { c, d } = along(t), side = (rn() < 0.5 ? -1 : 1) * wv(t) * (0.45 + rn() * 0.35), gd = t < 0.35 ? [X, 'x'] : [Y, 'y'], v = gd[0], a2 = [c[0] - d[1] * side, c[1] + d[0] * side], ln = mm(1.5 + rn() * 3.5);
      g += `<path d="M${f1(a2[0])} ${f1(a2[1])} l${f1(v[0] * ln)} ${f1(v[1] * ln)}" stroke="#8c8278" stroke-width="${f1(mm(0.35 + rn() * 0.4))}" opacity="${f1((0.35 + rn() * 0.3) * 100) / 100}" stroke-linecap="round" filter="url(#${bl2})"/>`; }
    // fingerprint ridges: a few broken, nearly parallel shallow curves across the smear, off its centre (no rings, no
    // central dot: concentric arcs read as an eye)
    { const { c, d } = along(0.7), nrm2 = [-d[1], d[0]]; for (let k3 = 0; k3 < 4; k3++) { const off = mm(-1.6 + k3 * 0.9 + rn() * 0.3), t0 = -mm(2.2 + rn()), t1 = mm(1.4 + rn() * 1.4), pts = [];
        for (let t = t0; t <= t1; t += mm(0.4)) { const bow = mm(0.5) * Math.pow(t / mm(2.5), 2); pts.push([c[0] + d[0] * t + nrm2[0] * (off + bow), c[1] + d[1] * t + nrm2[1] * (off + bow)]); }
        const cut = Math.floor(pts.length * (0.3 + rn() * 0.4)); for (const seg of [pts.slice(0, cut), pts.slice(cut + 1)]) if (seg.length > 1) g += `<path d="${SO.sm(seg, false)}" stroke="#5a5048" stroke-width="${f1(mm(0.22))}" fill="none" opacity="0.45"/>`; } }
    // cinders: a sparse scatter of dark grey grains in the smear (matte; nothing lighter than the wood)
    for (let m = 0; m < 22; m++) { const t = rn(), { c, d } = along(t), off = (rn() - 0.5) * wv(t) * 0.8, q2 = [c[0] - d[1] * off, c[1] + d[0] * off], s2 = SO.w(0.5 + rn() * rn() * 1.3);
      g += `<circle cx="${f1(q2[0])}" cy="${f1(q2[1])}" r="${f1(s2)}" fill="${rn() < 0.5 ? '#3a342e' : '#5a524a'}" opacity="${f1((0.5 + rn() * 0.35) * 100) / 100}"/>`; }
    f.raw(`<g clip-path="url(#${cid})">${g}</g>`); }
  Sf.flush();
  // the knot that ties the lashing off, on the joint's front lower right, the hanging end coming out of it
  { const c = P(c0), r = rc * u * 3.6, pts = Array.from({ length: 14 }, (_, i) => { const a2 = i / 14 * 6.28; return [c[0] + Math.cos(a2) * r * (1 + 0.2 * Math.sin(a2 * 3 + 1)), c[1] + Math.sin(a2) * r * 0.8 * (1 + 0.15 * Math.cos(a2 * 2))]; });
    K.organic(f, pts, SO.mat('#4a3220', 'matte', { lit: '#8a6a48', shade: '#1a1008' }), { depth: SO.w(2), ink: 2 });
    f.raw(`<path d="M${f1(c[0] - r * 0.7)} ${f1(c[1] + r * 0.2)} Q${f1(c[0])} ${f1(c[1] - r * 0.5)} ${f1(c[0] + r * 0.6)} ${f1(c[1] + r * 0.4)}" stroke="#140a04" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.85"/>`); }
  // the long end's frayed tip: its strands unlaid into a few fibres of different length
  { const e = tail[tail.length - 1], e2 = tail[tail.length - 2], c = P(e), c2 = P(e2), d = [c[0] - c2[0], c[1] - c2[1]];
    f.raw(fibres(rn, Array.from({ length: 9 }, () => [c[0] + (rn() - 0.5) * rc * u, c[1] + (rn() - 0.5) * rc * u, d[0], d[1]]), rc * u * 3.2, ['#a88058', '#664628', '#3a2614'], 1.1)); }
  return { noFx: true };
} });

// ---- FLAGELLANT'S SCOURGE (Uncommon: at 50+ stress a hero's hits deal 2 more). A short whip of knotted cords on a wooden
// handle, the knots darkened.
// 3D (rule 7): a turned oak handle 17 cm long and 3.2 cm thick (a knob at its butt, a grip swelling a little, polished
// dark by the hand), its head whipped with a band of tight cord turns. Out of the head come four separate cords of
// matte unbleached linen 11.6 mm thick, laid as rope (diagonal strand marks every few mm), 17-19.6 cm long. They leave
// the head together as the handle's continuation, then hang straight down side by side, spreading to about 3.5 cm
// apart by a third of the way down and 7.6 cm at the tails, each with a slight sway of its own but never crossing, so the
// panel shows between them (fused, they read as a mop). Six overhand knots in all (one or two to a cord, at uneven
// heights, none level with another): each a compact bead on its own cord, 1.55-1.66 times the cord's thickness, round
// to slightly oval, the cord's own crossing turn (a thin laid strand) running round it, a soft lit patch on its upper
// left. The knots are stained with dried blood by multiplying the cord's own colour toward a mid-dark brown (so the
// lay ridges carry over; never near-black, red or chestnut), the stain fading over about a cord's width either side.
// Each tail ends cleanly with two or three short frayed fibres. Pose: the world upright (gravity down the picture), the
// handle at about 48 degrees with its butt at the upper right and its head at the lower left; the cords bend from it
// to hang straight down. The rope pin's single pale hank hangs under a handle at the upper left, so the two read apart.
// The camera a little above (tilt 10, yaw 8). Anchors: the handle on its own axis; the whipping round its head's
// measured radius; every cord from the head's end face (spread round its centre), its centre line falling from there;
// each knot at an arc length on its cord (the bead, its crossing turn and its highlight from the cord's frame there);
// the stain from the knot's arc length; the frayed tips from each cord's end. Layers: cords and knots (depth-sorted
// slices) behind the head > the handle (ink underlay, facets) > grain > whipping > cords in front > fibres.
def('rl_flagellants_scourge', { size: 0.28, Yc: 0.1, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(871), cam = { tilt: 10, yaw: 8 }, Wc = p => V.rot(p, cam), O = q(0.0, 0.1), P = p => [O[0] + p[0], O[1] + p[1]];
  const Wp = ([x, y, z]) => Wc([x * u, -(y - 0.06) * u, z * u]);
  // the handle's frame: from the butt (upper right) down to the head (lower left), about 48 degrees
  const B = [0.085, 0.2315, -0.0006], Hd = [-0.03, 0.105, 0.004], A = V.norm(V.sub(Hd, B)), e1 = V.norm(V.cross(A, [0, 0, 1])), e3 = V.cross(e1, A), len = Math.hypot(...V.sub(Hd, B));
  const HL = (x, y, z) => Wp(V.add(B, V.add(V.add(V.mul(e1, x), V.mul(A, y)), V.mul(e3, z))));
  const rh = y => 1.36 * rh0(y), rh0 = y => { const t = y / len; return t < 0.09 ? 0.015 * Math.sqrt(Math.max(0, 1 - Math.pow((0.09 - t) / 0.09, 2))) * (t < 0.02 ? 0.6 + 20 * t : 1) : t < 0.13 ? 0.015 - (t - 0.09) / 0.04 * 0.004 : t < 0.78 ? 0.011 + 0.0012 * Math.sin(Math.PI * (t - 0.13) / 0.65) : t < 0.985 ? 0.0118 : 0.0118 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.985) / 0.015, 2))); };
  const OAKD = [[0.1, '#140c06'], [0.3, '#2c1c10'], [0.5, '#4a3220'], [0.72, '#6e5036'], [0.9, '#9a7a58']];
  const handle = lathe3(HL, y => rh(y), 0, len - 0.0001, 90, 160, (n, a, y) => { let c = ramp(OAKD, K.lumOf(n) + 0.04 * (noise2(a * 3, y * 60, 873) - 0.5));
    const sp = V.dot(V.norm([2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1]), K.L3); if (sp > 0.62 && y / len < 0.8) c = mix(c, '#e8d0b0', (sp - 0.62) * 1.3); return c; });
  // ---- the cords: four from the head's end face, each its own path (metres, world)
  const head = V.add(B, V.mul(A, len)), rc = 0.0058;
  const LIN = { deep: '#2a261e', lo: '#7a7260', mid: '#b0a88e', hi: '#d2c8aa' };   // matte linen, never glossy white
  // four separate cords: they leave the head together as the handle's continuation, then hang straight down side by
  // side, spreading to about 3.5 cm apart by a third of the way down and 7.6 cm at the tails, each with a slight sway of
  // its own but never crossing (the panel shows between them); [spread at the head, sway phase, sway size, x at the
  // tail, length, knots [arc length, bead size (share of the cord's radius added), bead length]]
  const cdef = [[[0.004, 0.003], 0.3, 0.003, -0.038, 0.18, [[0.55, 0.62, 1.15]]], [[-0.004, 0.002], 2.4, 0.0035, -0.0125, 0.196, [[0.3, 0.55, 1.0], [0.8, 0.66, 1.1]]],
    [[0.0, -0.004], 4.0, 0.003, 0.0125, 0.168, [[0.66, 0.6, 1.2]]], [[0.004, -0.003], 5.4, 0.0035, 0.038, 0.187, [[0.42, 0.58, 1.05], [0.9, 0.64, 0.95]]]];
  const cords = cdef.map(([o, ph, sw, xt, Lc, knots], i) => { const a1 = V.mul(A, 0.022), a2 = V.add(V.mul(A, 0.04), [0, -0.01, 0]), x0 = a2[0] - 0.006;
    const pts = [a1, a2]; for (let k = 1; k <= 6; k++) { const t = k / 6, y = a2[1] - Lc * t, sp = Math.min(1, t * 2.6) * 0.6 + 0.4 * t;
      pts.push([x0 + xt * sp + sw * Math.sin(t * Math.PI * 1.4 + ph) * Math.min(1, t * 2), y, 0.0015 * (i - 1.5)]); }
    return { o, knots, pts }; });
  const S = scene(), zCut = HL(0, len * 0.9, 0)[2];
  const Sb = scene(), Sx = { add: (z, d) => (z < zCut ? Sb : S).add(z, d) };
  const built = cords.map((cd, ci) => {
    const st = V.add(head, V.add(V.mul(e1, cd.o[0]), V.mul(e3, cd.o[1]))), w = [V.sub(st, V.mul(A, 0.01)), st, ...cd.pts.map(p => V.add(head, p))];
    const C = crPath(w, 10).map(Wp), Ar = arcOf(C), kn = cd.knots.map(([s0, sz, el]) => [s0 + (rn() - 0.5) * 0.02, sz * (0.92 + 0.16 * rn()), el]);
    // a knot: a compact bead on its own cord, round to slightly oval (its half-length 1.5 cord radii times el)
    const sK = s => { let d = 0; for (const [s0, sz, el] of kn) { const t0 = (s - s0) * Ar.L / (rc * u * 1.5 * el); d = Math.max(d, sz * Math.pow(Math.max(0, 1 - t0 * t0), 0.5)); } return d; };
    const stain = s => { let d = 0; for (const [s0, sz] of kn) { const t = Math.max(0, Math.abs(s - s0) * Ar.L / (rc * u) - 1.5) / 2.2; d = Math.max(d, Math.exp(-t * t)); } return d; };
    const ro = ropeOf(Ar.L, rc * u, u, LIN, { seed: 875 + ci, lay: 1.7, ph0: ci * 0.9, r: s => (1 + sK(s)) * (s > 0.985 ? 1 - (s - 0.985) * 12 : 1),
      tint: (c, s, p) => { const k = stain(s); // the stain darkens the cord's own colour (its lay ridges and shading survive): a multiply toward dried brown-black
        const mul = (h, m) => { const a3 = parseInt(h.slice(1), 16), b3 = parseInt(m.slice(1), 16), ch = (v, sh) => (v >> sh) & 255; return '#' + [16, 8, 0].map(sh => Math.round(ch(a3, sh) * ch(b3, sh) / 255).toString(16).padStart(2, '0')).join(''); };
        let cc = mix(c, mul(c, mix('#5a3622', '#4a2c1a', noise3(p[0] * 0.2, p[1] * 0.2, p[2] * 0.2, 877))), clamp(k * 1.15)); return cc; } });
    const T = tube3d(f, Sx, O, s => Ar.at(s), ro.rad, ro.col, { ns: Math.ceil(Ar.L / (rc * u * 0.25)), np: 36, ref: () => Wc([0, 0, 1]), ink: 6.2, back: 20 });
    // each knot's crossing turn: the cord itself coming round the lump diagonally (an overhand knot), a laid strand
    // sunk a little into the bulge, stained like the knot, drawn at its depth
    kn.forEach(([s0, sz, el], kk) => { const i0 = Math.round(s0 * T.NS), Rk = rc * u * (1 + sz) * 0.95, sd = (ci + kk) % 2 ? 1 : -1, span = rc * u * 1.1 * el;
      const wp = Array.from({ length: 25 }, (_, j) => { const t = j / 24, ds = (t - 0.5) * span * 2, ii = Math.max(0, Math.min(T.NS, i0 + Math.round(ds / (Ar.L / T.NS)))), F = T.FR[ii], ph = sd * (-Math.PI * 0.75 + t * Math.PI * 1.6), rr2 = Rk * (0.85 + 0.15 * Math.sin(Math.PI * t));
        return V.add(F.c, V.add(V.mul(F.N, Math.cos(ph) * rr2), V.mul(F.B, Math.sin(ph) * rr2))); });
      const Aw = arcOf(wp), rw = ropeOf(Aw.L, rc * u * 0.45, u, LIN, { seed: 890 + ci * 3 + kk, lay: 1.7, r: s2 => 0.5 + 0.5 * Math.sin(Math.PI * clamp(s2)), tint: (c, s2, p) => { const a3 = parseInt(c.slice(1), 16); return '#' + [16, 8, 0].map(sh => Math.round(((a3 >> sh) & 255) * [0x50, 0x30, 0x1e][[16, 8, 0].indexOf(sh)] / 255).toString(16).padStart(2, '0')).join(''); } });
      tube3d(f, Sx, O, s2 => Aw.at(s2), rw.rad, rw.col, { ns: 40, np: 18, ref: () => Wc([0, 0, 1]), ink: 2.2, back: 6, dz: 0.5 });
      // the bead's highlight: a soft lit patch on its upper-left (toward the key), over the stain
      const F = T.FR[i0], cpt = V.add(F.c, V.mul(V.norm([-0.55, -0.7, 0.45]), rc * u * (1 + sz) * 0.62)), zz = cpt[2] + rc * u * 2, hb = blurF(f, SO.w(1.6), 'kh');
      Sx.add(zz, () => { const c2 = P(cpt); f.raw(`<ellipse cx="${f1(c2[0])}" cy="${f1(c2[1])}" rx="${f1(rc * u * 0.55)}" ry="${f1(rc * u * 0.38)}" fill="#a87a56" opacity="0.7" filter="url(#${hb})"/>`); }); });
    return { T, Ar }; });
  Sb.flush();
  mesh(f, O, handle.quads, { ink: 5 });
  // grain along the handle (fine streaks), and the whipping: tight cord turns round the head, 3 cm long
  { const cl = SO.clipTo(f, SO.pd(convexHull(handle.quads.filter(qd => qd.n[2] > 0).flatMap(qd => qd.p.map(P))))); let g = '';
    for (let m = 0; m < 14; m++) { const a = Math.PI * (0.2 + 0.65 * rn()), y0 = len * (0.12 + rn() * 0.5), y1 = Math.min(len * 0.8, y0 + len * (0.1 + rn() * 0.3)), pts = []; for (let y = y0; y <= y1; y += 0.004) { const r = rh(y) + 0.0002; pts.push(P(HL(Math.cos(a) * r, y, Math.sin(a) * r))); }
      g += `<path d="${SO.sm(pts, false)}" stroke="${rn() < 0.7 ? '#140a04' : '#b08a64'}" stroke-width="${SO.w(0.8 + rn() * 1.2)}" fill="none" opacity="${f1((0.3 + rn() * 0.3) * 100) / 100}"/>`; }
    f.raw(`<g ${cl}>${g}</g>`); }
  { const S2 = scene(), y0 = len * 0.8, y1 = len * 0.985, nT = 9, pts = []; for (let i = 0; i <= nT * 30; i++) { const t = i / (nT * 30), ph = t * nT * Math.PI * 2, y = y0 + (y1 - y0) * t, R = rh(y) + 0.0012 * 1.0; pts.push(V.add(B, V.add(V.add(V.mul(e1, Math.cos(ph) * R), V.mul(A, y)), V.mul(e3, Math.sin(ph) * R)))); }
    const C = pts.map(Wp), Ar = arcOf(C), ro = ropeOf(Ar.L, 0.0012 * u, u, LIN, { seed: 879, lay: 0.6, tint: (c, s, p) => mix(c, '#3a2a1c', 0.3 + 0.25 * noise3(p[0] * 0.1, p[1] * 0.1, p[2] * 0.1, 880)) });
    tube3d(f, S2, O, s => Ar.at(s), ro.rad, ro.col, { ns: Math.ceil(Ar.L / (0.0012 * u * 0.4)), np: 14, ref: () => Wc(A.map(v => v)), ink: 2.6, back: 4 });
    S2.flush(); }
  S.flush();
  // the frayed ends: each cord's strands unlaid into fibres of their own length
  { let g = ''; for (const { T, Ar } of built) { const e = Ar.at(1), e2 = Ar.at(0.97), c = P(e), d = [e[0] - e2[0], e[1] - e2[1]];
      g += fibres(rn, Array.from({ length: 3 }, () => [c[0] + (rn() - 0.5) * rc * u * 1.0, c[1] + (rn() - 0.5) * rc * u * 0.6, d[0], d[1]]), rc * u * 1.4, ['#cec4a6', '#a09880', '#6e6654'], 1.6); }
    f.raw(g); }
  return { noFx: true };
} });
