// Batch 6 relics: Witch Bottle, Black Mirror Shard, Sundial Gnomon, Almanac Page, Scrying Bowl, Water-Clock, Ash Urn and
// Kindling Coal (general relics: the cunning-man's shelf and the hearth: charms against witches, the stars and the hours,
// the fire and its ash). Built as the batch-1 to batch-5 examples are: each object made real in 3D (camera space px:
// x right, y down, z toward the camera), lit by the key light (upper left, toward us) and projected; polished metal
// coloured by what it reflects (K.envCol); fired clay, stone, cloth and paper shaded by their real normals with their own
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
const blurF = (f, sd, tag = 'b') => { const id = `rl6${tag}${f.o.seed}_${(f._rl6b = (f._rl6b || 0) + 1)}`; f.defs.push(`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`); return id; };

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
  if (o.blur) { const id = `rl6mc${f.o.seed}_${(f._rl6mc = (f._rl6mc || 0) + 1)}`, fid = blurF(f, o.blur, 'mb'); f.defs.push(`<clipPath id="${id}">${vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`); g = `<g clip-path="url(#${id})"><g filter="url(#${fid})">${g}</g></g>`; }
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
  const cid = `rl6gc${f.o.seed}_${(f._rl6g = (f._rl6g || 0) + 1)}`, fid = cid + 'f', fid2 = cid + 'g', bb = K.E.bbox(qs.flatMap(qd => qd.p.map(P)));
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
const ashCol = (l, p, k = 0.35, sd = 1) => { let c = l > 0.72 ? mix('#969a9e', '#c4c8cc', clamp((l - 0.72) / 0.25)) : l > 0.45 ? mix('#6c7074', '#969a9e', (l - 0.45) / 0.27) : mix('#34363a', '#6c7074', l / 0.45);
  const g = noise3(p[0] * k, p[1] * k, p[2] * k, sd); return mix(c, g > 0.5 ? '#d8dadc' : '#2e3032', Math.abs(g - 0.5) * 0.55); };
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

// ---- ASH URN (Common: exhausting a card gives 2 Block). A small clay urn, its lid knocked askew, grey ash spilling.
// Set apart from the Salamander Ash (a wide orange terracotta bowl with a grey dome): this is a tall, narrow-footed
// urn of smoke-fired grey-buff clay with a neck and an everted lip, its lid on crooked, the ash pouring out of it.
// 3D (rule 7): a wheel-thrown urn 8.7 cm tall (foot ring 2.3 cm across the radius, belly 4.1 cm at 4.4 cm up, shoulder
// in to a neck 2.5 cm, an everted lip 3.0 cm), faint throwing rings as low relief round it, a soft smoky darkening low
// on the belly from the kiln, gritty clay grain. It is full: the ash is heaped 8 mm above the lip in a low mound. The
// domed lid (2.9 cm radius, a knob on top) has been knocked toward the back left: it lies tipped 14 degrees, resting
// on the back-left lip and on the ash mound, its front-right edge raised, so a crescent of the mound shows at the front
// right. There the ash has been pushed over the lip: heaped on the lip and the gentle top of the shoulder, its edge
// soft powder breaking into grains (no ink line), and below that only scattered grains falling down the belly, thinning
// out, to a low heap on the ground against the foot. Pose {yaw 22, tilt 16, roll -4}.
// Anchors: everything from the urn's axis and profile rOut(y): the mound on the lip's inner radius at the lip's height;
// the lid's resting points (the back-left lip top and the mound) give its centre and tilt; the fan's path runs over
// the measured lip and down the measured outer wall, its width round the axis; the ground heap at the foot under it.
// Layers: body (ink underlay, fills, clay grain) > mound (clipped to the opening) > lip's near edge re-inked > spill
// (shadow, fill, grain, powdery fringe) > falling grains > ground heap > lid.
def('rl_ash_urn', { size: 0.13, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 22, tilt: 16, roll: -4 }, W = p => V.rot(p, pose), O = q(0, 0.004), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -y * u, z * u]), rn = K.rngOf(611);
  const prof = curve([[0, 0.0215], [0.0035, 0.0232], [0.0062, 0.0214], [0.012, 0.0262], [0.022, 0.0335], [0.033, 0.0392], [0.044, 0.041], [0.053, 0.0395], [0.06, 0.0358], [0.067, 0.0298], [0.0725, 0.0256], [0.0775, 0.0254], [0.0815, 0.0272], [0.0848, 0.0298], [0.0868, 0.0302]]);
  const yLip = 0.0868, rLipIn = 0.0262;
  // throwing rings: an uneven low ripple up the wall (its spacing and depth wander)
  const rOut = (y, a = 0) => prof(y) + (y > 0.008 && y < 0.08 ? 0.00016 * Math.sin(y * 1150 + 2.4 * noise2(y * 60, 0.3, 4)) * Math.max(0, noise2(y * 70, a * 0.5, 6) - 0.2) : 0);
  const k = 1 / (0.011 * u);
  const clay = (n, a, y) => { const l = K.lumOf(n), p = L(rOut(y, a) * Math.cos(a), y, rOut(y, a) * Math.sin(a));
    let c = l > 0.74 ? mix('#a89a84', '#d4c8b0', clamp((l - 0.74) / 0.22)) : l > 0.48 ? mix('#7a6e5e', '#a89a84', (l - 0.48) / 0.26) : l > 0.26 ? mix('#4a4238', '#7a6e5e', (l - 0.26) / 0.22) : mix('#221e1a', '#4a4238', l / 0.26);
    // fire-clouds: soft smoky patches where the pot sat in the flame
    const fc = fbm3(p[0] * k * 0.3, p[1] * k * 0.3, p[2] * k * 0.3, 31) + 0.25 * clamp((0.03 - y) / 0.03); if (fc > 0.6) c = mix(c, '#3a332a', clamp((fc - 0.6) * 2) * 0.35);
    const mo = noise3(p[0] * k * 2, p[1] * k * 2, p[2] * k * 2, 33); c = mix(c, mo > 0.5 ? '#d8ccb4' : '#2c2620', Math.abs(mo - 0.5) * 0.1);
    return c; };
  const body = lathe3(L, rOut, 0, yLip, 160, 64, clay);
  // the lip's top (from its outer edge in to the opening), seen from above
  const lipTop = psurf((a, t) => { const r = prof(yLip) + (rLipIn - prof(yLip)) * t; return L(r * Math.cos(a), yLip + 0.0004 * Math.sin(Math.PI * t), r * Math.sin(a)); }, 0, Math.PI * 2, 0, 1, 160, 3, () => '#000');
  for (const qd of lipTop.quads) { if (qd.n[2] < 0) qd.n = V.mul(qd.n, -1); qd.col = clay(qd.n, qd.a, yLip); }
  const vis = [...body.quads, ...lipTop.quads].filter(qd => qd.n[2] > -0.01);
  inkUnder(f, O, vis, 5.5); fills(f, O, vis);
  grainOn(f, vis, P, { freq: 0.6, amt: 0.22, amtL: 0.1, seed: 61 });
  // the ash mound in the mouth (a low dome, lumpy), drawn inside the opening, plus the far inner wall of the neck
  const e = V.norm([-Math.cos(1.2), 0, -Math.sin(1.2)]), aS = Math.atan2(-e[2], -e[0]);   // e: toward the back left (the lid's way); aS: the spill's side (front right)
  const moundH = (r, a) => yLip + 0.0085 * (1 - Math.pow(r / rLipIn, 1.6)) + 0.0012 * (noise2(Math.cos(a) * r * 300, Math.sin(a) * r * 300, 12) - 0.5) + 0.0016 * Math.exp(-Math.pow(Math.atan2(Math.sin(a - aS), Math.cos(a - aS)) / 0.5, 2)) * (r / rLipIn);
  const mound = psurf((a, t) => { const r = rLipIn * t; return L(r * Math.cos(a), moundH(r, a), r * Math.sin(a)); }, 0, Math.PI * 2, 0, 1, 140, 14, () => '#000');
  for (const qd of mound.quads) { if (qd.n[2] < 0) qd.n = V.mul(qd.n, -1); qd.col = ashCol(K.lumOf(qd.n), qd.p[0], 0.3, 3); }
  fills(f, O, mound.quads); ashGrain(f, O, mound.quads, rn, 0.012, { dark: 0.45 });
  // the near half of the opening's edge re-inked (the lip stands in front of the mound's foot)
  { const pts = []; for (let i = 0; i <= 60; i++) { const a = -0.1 + (Math.PI + 0.2) * i / 60; pts.push(P(L(rLipIn * Math.cos(a), yLip, rLipIn * Math.sin(a)))); }
    f.raw(`<path d="${SO.sm(pts, false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.2)}" opacity="0.75"/>`); }
  // the spill: a thin powdery fan of ash pushed over the lip where the lid lifted, spreading wide on the lip and thinning
  // fast down the shoulder until it breaks into loose grains (a trickle on the wall read as a crack, so none is drawn). The fan's outline is one ragged path (no stepped quad edges).
  const path = crPath([[0.016, moundH(0.016, aS)], [0.0245, yLip + 0.0026], [0.0298, yLip + 0.0002], [0.0312, 0.0815], [0.0306, 0.0755], [0.0322, 0.0705]], 30);
  const pa = arcOf(path), thick = t => 0.0034 * Math.pow(1 - t, 1.3) + 0.0003;
  const wid = t => (t < 0.22 ? 0.66 : 0.66 - (t - 0.22) * 0.62) * (1 + 0.35 * (noise2(t * 8, 0.5, 21) - 0.5));
  const sideW = (t, sd) => Math.max(0.02, wid(t) * (1 + 0.3 * (noise2(t * 13, sd * 3, 22) - 0.5) + 0.2 * (noise2(t * 37, sd * 5, 26) - 0.5)) * (sd > 0 ? 1 : 0.92));
  const spillF = (a, t) => { const [r, y] = pa.at(t), w = a < 0 ? sideW(t, -1) : sideW(t, 1), dx = w > 1e-4 ? a / w : 2, bx = r * Math.cos(aS + a), bz = r * Math.sin(aS + a), h = thick(t) * Math.pow(Math.max(0, 1 - dx * dx), 0.45) * (0.6 + 0.4 * noise3(bx * 260, y * 260, bz * 260, 24) + 0.18 * noise3(bx * 700, y * 700, bz * 700, 25)) + 0.0003;
    const rr = r + h, aa = aS + a; return L(rr * Math.cos(aa), y + h * 0.6 * (1 - sstep(clamp(t / 0.3))), rr * Math.sin(aa)); };
  const spill = psurf(spillF, -0.8, 0.8, 0, 1, 110, 70, () => '#000');
  const inside = L(0, 0.066, 0); for (const qd of spill.quads) { if (V.dot(qd.n, V.sub(qd.p[0], inside)) < 0) qd.n = V.mul(qd.n, -1); qd.col = ashCol(K.lumOf(qd.n), qd.p[0], 0.3, 3); }
  // the fan's lower front is ragged: its outline dips in and out in small lobes and ends in a few thin fingers
  const tEnd = (a) => 0.72 + 0.22 * noise2(a * 9, 3, 28) + 0.07 * Math.sin(a * 23);
  const outl = []; for (let i = 0; i <= 60; i++) { const t = i / 60; outl.push(P(spillF(-sideW(t, -1) * 0.985, t))); }
  for (let i = 0; i <= 40; i++) { const fr = i / 40, aw = (-1 + 2 * fr), a = aw * sideW(0.85, aw) * 0.95; outl.push(P(spillF(a, Math.min(1, tEnd(aw))))); }
  for (let i = 60; i >= 0; i--) { const t = i / 60; outl.push(P(spillF(sideW(t, 1) * 0.985, t))); }
  const spD = SO.sm(outl), spIn = spill.quads.filter(qd => qd.n[2] > -0.2);
  const bodyClip = SO.clipTo(f, vis.map(qd => SO.pd(qd.p.map(P))).join(' '));
  // the fan's contact shadow on the clay, then the fan (clipped to its outline), its ink on the sides only
  f.raw(`<g ${bodyClip}><path d="${spD}" fill="#14100c" opacity="0.3" transform="translate(${SO.w(2)},${SO.w(2.4)})" filter="url(#${blurF(f, SO.w(1.6), 'ss')})"/></g>`);
  f.raw(`<g ${SO.clipTo(f, spD)}>`); fills(f, O, spIn, { cull: -0.2 }); ashGrain(f, O, spIn, rn, 0.012, { dark: 0.45 }); f.raw('</g>');
  // the powdery edge: a soft pale fringe round the fan and grains scattered just outside it
  { let fr = ''; for (let k3 = 0; k3 < outl.length; k3 += 1) { if (rn() < 0.45) continue; const p0 = outl[k3], z = SO.w(0.7 + rn() * 1.6), c = [p0[0] + (rn() - 0.5) * SO.w(6), p0[1] + (rn() - 0.3) * SO.w(6)];
      fr += `<path d="${SO.pd(Array.from({ length: 5 }, (_, m2) => { const t = m2 / 5 * Math.PI * 2 + rn(); return [c[0] + Math.cos(t) * z, c[1] + Math.sin(t) * z * 0.7]; }))}" fill="${rn() < 0.6 ? '#b4b8bc' : '#7c8084'}"/>`; }
    f.raw(`<path d="${spD}" fill="none" stroke="#a4a8ac" stroke-width="${SO.w(3)}" opacity="0.5" filter="url(#${blurF(f, SO.w(1.4), 'pf')})"/>${fr}`); }
  // no ink round the ash: its edge is powder, broken into grains (below)
  // loose grains that rolled off the fan's front onto the shoulder (scattered, thinning out downward)
  const grain = (c, z, lit) => { const sh = Array.from({ length: 5 }, (_, m2) => { const t = m2 / 5 * Math.PI * 2 + rn(); return [c[0] + Math.cos(t) * z * (0.6 + 0.5 * rn()), c[1] + Math.sin(t) * z * (0.5 + 0.4 * rn())]; });
    return `<path d="${SO.pd(sh.map(([x, y2]) => [x + z * 0.4, y2 + z * 0.5]))}" fill="#1a1612" opacity="0.45"/><path d="${SO.pd(sh)}" fill="${lit ? '#c4c8cc' : '#8a8e92'}"/>`; };
  { let gg = ''; for (let m2 = 0; m2 < 90; m2++) { const fall = Math.pow(rn(), 0.8), y = 0.07 - fall * 0.064, spread = 0.32 * (1 - 0.55 * fall), da = (rn() - 0.5) * spread + 0.05 * Math.sin(y * 200), r = rOut(y, aS + da) + 0.0003;
      if (rn() < fall * 0.55) continue; gg += grain(P(L(r * Math.cos(aS + da), y, r * Math.sin(aS + da))), SO.w((1.1 + rn() * 2.2) * (1 - 0.4 * fall)), rn() < 0.6); }
    f.raw(`<g ${bodyClip}>${gg}</g>`); }
  // the heap on the ground against the foot at the front right: a low slumped cone with a few lumps
  const hc = [0.041 * Math.cos(aS + 0.08), 0.041 * Math.sin(aS + 0.08)];
  const heapH = (x, z) => { const dx = (x - hc[0]) / 0.022, dz = (z - hc[1]) / 0.016, d2 = dx * dx + dz * dz; return d2 >= 1 ? 0 : 0.0075 * Math.pow(1 - d2, 1.6) * (0.85 + 0.3 * noise2(x * 400, z * 400, 27)); };
  const heap = psurf((a, t) => { const x = hc[0] + Math.cos(a) * 0.022 * t * (0.9 + 0.2 * noise2(a * 2, 0, 29)), z = hc[1] + Math.sin(a) * 0.016 * t * (0.9 + 0.2 * noise2(a * 2, 0, 29)); return L(x, heapH(x, z) + 0.0003, z); }, 0, Math.PI * 2, 0, 1, 90, 14, () => '#000');
  const heapQ = heap.quads.filter(qd => { const pp = [qd.p[0][0], qd.p[0][2]]; return true; });
  for (const qd of heapQ) { if (qd.n[1] > 0) qd.n = V.mul(qd.n, -1); qd.col = ashCol(K.lumOf(qd.n), qd.p[0], 0.3, 3); }
  inkUnder(f, O, heapQ, 2.6, -1.1); fills(f, O, heapQ, { cull: -1.1 }); ashGrain(f, O, heapQ, rn, 0.012, { dark: 0.45 });
  // the lid: a domed lid with a knob, knocked toward the back left (e), tipped 14 degrees, resting on the back-left lip
  // top and the mound. Its local frame: y' up from its underside rim plane; R tips it about the axis kx (e side down)
  const phi = 14 * Math.PI / 180, kx = V.norm(V.cross([0, 1, 0], e)), R = v => rotAx(v, kx, phi);
  if (R(e)[1] > 0) throw new Error('lid tips the wrong way');
  const piv = V.add(V.mul(e, 0.0284), [0, yLip, 0]), C = V.sub(piv, R(V.mul(e, 0.0128)));
  const Ll = (x, y, z) => { const w = V.add(C, R([x, y, z])); return L(w[0], w[1], w[2]); };
  const lidP = curve([[0, 0.0292], [0.0022, 0.0294], [0.0042, 0.0284], [0.0075, 0.0236], [0.0102, 0.0168], [0.0122, 0.0098], [0.013, 0.0068], [0.0148, 0.0074], [0.0168, 0.0088], [0.019, 0.0072], [0.0204, 0.0042], [0.021, 0.0]]);
  const lidK = 1 / (0.01 * u);
  const lid = lathe3(Ll, (y, a) => lidP(y) * (1 + 0.012 * Math.sin(a * 3 + 1)), 0, 0.021, 130, 34, (n, a, y) => { const l = K.lumOf(n), p = Ll(lidP(y) * Math.cos(a), y, lidP(y) * Math.sin(a));
    let c = l > 0.74 ? mix('#a89a84', '#d6cab2', clamp((l - 0.74) / 0.22)) : l > 0.48 ? mix('#7a6e5e', '#a89a84', (l - 0.48) / 0.26) : l > 0.26 ? mix('#4a4238', '#7a6e5e', (l - 0.26) / 0.22) : mix('#221e1a', '#4a4238', l / 0.26);
    const fc = fbm3(p[0] * lidK * 0.6 + 9, p[1] * lidK * 0.6, p[2] * lidK * 0.6, 35); if (fc > 0.55) c = mix(c, '#24201c', clamp((fc - 0.55) * 3) * 0.55); return c; });
  // the lid's underside rim edge where it lifts at the front right (a thin dark band of shadow under it on the mound)
  { const pts = []; for (let i = 0; i <= 40; i++) { const a = Math.atan2(-e[2], -e[0]) - 1.3 + 2.6 * i / 40; pts.push(P(Ll(0.029 * Math.cos(a), -0.0005, 0.029 * Math.sin(a)))); }
    f.raw(`<path d="${SO.sm(pts, false)}" fill="none" stroke="#14100c" stroke-width="${SO.w(5)}" opacity="0.55" transform="translate(${SO.w(1.5)},${SO.w(3)})" filter="url(#${blurF(f, SO.w(2), 'ls')})"/>`); }
  const lv = lid.quads.filter(qd => qd.n[2] > -0.01); inkUnder(f, O, lv, 5); fills(f, O, lv);
  grainOn(f, lv, P, { freq: 0.6, amt: 0.22, amtL: 0.1, seed: 63 });
  // a dusting of ash on the lid's top where it slid through the heap (its lower, front-right side)
  { let g = ''; for (let i = 0; i < 26; i++) { const a = Math.atan2(-e[2], -e[0]) + (rn() - 0.5) * 1.6, y = 0.002 + rn() * 0.006, r = lidP(y) + 0.0002, p = P(Ll(r * Math.cos(a), y, r * Math.sin(a))), s = SO.w(1 + rn() * 2.4);
      g += `<path d="${SO.pd(Array.from({ length: 5 }, (_, j) => { const t = j / 5 * Math.PI * 2 + rn(); return [p[0] + Math.cos(t) * s * (0.6 + rn() * 0.6), p[1] + Math.sin(t) * s * 0.6]; }))}" fill="${rn() < 0.3 ? '#5c6064' : '#bcc0c4'}" opacity="0.85"/>`; }
    f.raw(g); }
  return { noFx: true };
} });

// incised strokes on a turned surface: each stroke a list of (a, y) points (a round the axis, y up, metres) cut into the
// surface at radius rf(y, a); drawn as a dark cut (its upper wall in shade) with a lit lower lip, only where the surface
// faces the camera, fading out toward the silhouette. L: local metres -> camera px; P: to screen.
function cutStrokes(f, strokes, rf, L, P, W, o = {}) { let lip = '', cut = '';
  for (const st of strokes) { const pts = crPath(st, 5), segs = []; let cur = [];
    for (const [a, y] of pts) { const r = rf(y, a) + 0.0001, fz = W([Math.cos(a), 0, Math.sin(a)])[2]; if (fz > (o.cull ?? 0.18)) cur.push(P(L(r * Math.cos(a), y, r * Math.sin(a)))); else { if (cur.length > 1) segs.push(cur); cur = []; } }
    if (cur.length > 1) segs.push(cur);
    for (const sg of segs) { const d = SO.sm(sg, false), dl = SO.sm(sg.map(([x, y]) => [x + SO.w(0.8), y + SO.w(1.4)]), false);
      lip += `<path d="${dl}" fill="none" stroke="${o.lit || '#b8c2be'}" stroke-width="${SO.w(o.lw || 1.6)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (o.shade) lip += `<path d="${SO.sm(sg.map(([x, y]) => [x - SO.w(0.4), y - SO.w(0.9)]), false)}" fill="none" stroke="#2e3a36" stroke-width="${SO.w((o.w || 3) * 1.2)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>`;
      cut += `<path d="${d}" fill="none" stroke="${o.dark || '#0c0f0e'}" stroke-width="${SO.w(o.w || 3)}" stroke-linecap="round" stroke-linejoin="round"/>`; } }
  f.raw(`<g opacity="${o.op ?? 0.9}">${lip}${cut}</g>`); }

// ---- SCRYING BOWL (Uncommon: the first Omen each round gives 1 more). Look change: seen from low so the water is a thin
// dark ellipse; runes cut round the outer wall, not a ring on a face. Set apart from the Alms Dish (a wide, shallow
// brass dish): this is a deep, heavy bowl of dark green-grey soapstone on a foot, its wall thick and steep.
// 3D (rule 7): a carved soapstone bowl 11 cm across and 6.2 cm tall: a low foot ring, the wall bellying out and
// turning in to a thick flat rim (wall 6 mm), a shallow nick in the rim at the front left (its floor 1 mm down, above
// the water). It is brim-full of still black water 2 mm under the rim. A band of ten hand-cut runes (each a different
// stave, cut a little unevenly, unevenly spaced) runs round the outer wall's upper half, the band wrapping the wall so
// the runes crowd and vanish toward the sides; each cut has a shaded upper wall, a dark floor and a lit lower lip.
// The stone is satin-polished (a soft sheen, a cool reflected light on its right) with a few pale wandering veins and
// fine grain. The camera is low (tilt 7, roll -5): the rim is a thin band, and only a thin sliver of the far water
// shows over the near rim: a black mirror holding a crisp reflection of the far inner wall and one catch-light (never
// a dark oval in a ring: eye rule).
// Anchors: the profile rOut / rIn and the rim height rimY(a) (the nick cut into it); the water at the rim height less
// 2 mm inside rIn, its reflection hung from its measured far edge; the runes laid on the outer wall by (a, y); the
// veins on the wall by (a, y).
// Layers: far inner wall (above the water) > water and its reflection > outer wall (ink underlay, fills, grain) >
// veins > runes > rim top > nick (a short broken edge with a lit lip) > near rim re-inked.
def('rl_scrying_bowl', { size: 0.15, Yc: 0.04, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 0, tilt: 7, roll: -5 }, W = p => V.rot(p, pose), O = q(0, 0.004), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -y * u, z * u]), rn = K.rngOf(633);
  const chipA = 2.1, dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const chip = a => Math.exp(-Math.pow(dA(a, chipA) / 0.12, 2)) * (1 + 0.2 * Math.sin(a * 40));
  const rimY = a => 0.062 - 0.0011 * chip(a) + 0.0003 * Math.sin(a * 3 + 1);   // a shallow nick, its floor above the water (0.060)
  const prof = curve([[0, 0.03], [0.004, 0.0335], [0.0065, 0.0322], [0.009, 0.0362], [0.018, 0.0462], [0.03, 0.0538], [0.04, 0.0558], [0.05, 0.0546], [0.057, 0.0518], [0.062, 0.0496]]);
  const rOut = (y, a) => prof(Math.min(y, 0.062)) * (1 + 0.004 * Math.sin(a * 2 + 0.5));
  const profI = curve([[0.013, 0.0], [0.017, 0.026], [0.026, 0.037], [0.04, 0.0432], [0.052, 0.0428], [0.062, 0.0408]]);
  const rIn = (y, a) => profI(y) * (1 + 0.004 * Math.sin(a * 2 + 0.5)), yW = 0.06;
  // soapstone: dark green-grey, satin (a soft reflection of the room mixed into a matte ramp)
  const STP = { smooth: true, specAt: 0.93, sky: '#7c8a86', sky2: '#a6b4ae', mid: '#3e4844', hor: '#151a18', gnd: '#262e2b', gnd2: '#303834', spec: '#e8f0ec' };
  const kk = 1 / (0.01 * u);
  const stone = (n, p, o = {}) => { const l = K.lumOf(n);
    let c = l > 0.74 ? mix('#5e6e66', '#a2b2aa', clamp((l - 0.74) / 0.2)) : l > 0.5 ? mix('#36423d', '#5e6e66', (l - 0.5) / 0.24) : l > 0.28 ? mix('#1a2220', '#36423d', (l - 0.28) / 0.22) : mix('#0a0d0c', '#1a2220', l / 0.28);
    // a cool reflected light along the turned-away (right) edge, so the dark stone holds its shape on the dark panel
    const rim = clamp((n[0] - 0.55) / 0.35) * clamp(1 - Math.abs(n[2]) * 1.6); c = mix(c, '#5a6c68', rim * 0.7);
    if (n[1] < -0.2) c = mix(c, envCol(n, STP), 0.3);
    // the soft satin sheen: a broad pale streak where the wall mirrors the key (upper left of the swell)
    const rf3 = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1], sp = V.dot(V.norm(rf3), K.L3); if (sp > 0.6) c = mix(c, '#d2dcd6', clamp((sp - 0.6) / 0.3) * 0.6);
    const mo = fbm3(p[0] * kk * 0.7, p[1] * kk * 0.7, p[2] * kk * 0.7, 41); c = mix(c, mo > 0.5 ? '#8a9a92' : '#101412', Math.abs(mo - 0.5) * 0.4);
    return o.dark ? mix(c, '#0a0c0b', o.dark) : c; };
  const outer = lathe3(L, rOut, 0, 1, 200, 50, () => '#000');
  // the outer wall runs from the foot up to the rim (its top follows rimY: re-map y to the rim per angle)
  const oF = (a, t) => { const y = t * rimY(a); return L(rOut(y, a) * Math.cos(a), y, rOut(y, a) * Math.sin(a)); };
  const oS = psurf(oF, 0, Math.PI * 2, 0, 1, 220, 54, () => '#000');
  for (const qd of oS.quads) { const rad = V.sub(L(Math.cos(qd.a), 0, Math.sin(qd.a)), L(0, 0, 0)); if (V.dot(qd.n, rad) < 0) qd.n = V.mul(qd.n, -1); qd.col = stone(qd.n, qd.p[0]); }
  // the far inner wall above the water (seen over the near rim), in its own shade
  const iF = (a, t) => { const y = yW + t * (rimY(a) - yW); return L(rIn(y, a) * Math.cos(a), y, rIn(y, a) * Math.sin(a)); };
  const iS = psurf(iF, 0, Math.PI * 2, 0, 1, 220, 4, () => '#000');
  for (const qd of iS.quads) { const rad = V.sub(L(Math.cos(qd.a), 0, Math.sin(qd.a)), L(0, 0, 0)); if (V.dot(qd.n, rad) > 0) qd.n = V.mul(qd.n, -1); qd.col = stone(qd.n, qd.p[0], { dark: 0.25 }); }
  // the rim's top: a flat cut annulus from the inner to the outer edge (its height follows the chip)
  const tF = (a, t) => { const y = rimY(a), r = rIn(y, a) + (rOut(y, a) - rIn(y, a)) * t; return L(r * Math.cos(a), y + 0.0003 * Math.sin(Math.PI * t), r * Math.sin(a)); };
  const tS = psurf(tF, 0, Math.PI * 2, 0, 1, 220, 3, () => '#000');
  for (const qd of tS.quads) { if (qd.n[1] > 0) qd.n = V.mul(qd.n, -1); const c = chip(qd.a); qd.col = c > 0.25 ? mix(stone(qd.n, qd.p[0]), '#9aa69e', 0.45 * clamp(c)) : stone(V.norm(V.add(qd.n, [-0.2, 0, 0.3])), qd.p[0]); }
  const visO = oS.quads.filter(qd => qd.n[2] > -0.01), visI = iS.quads.filter(qd => qd.n[2] > -0.01);
  inkUnder(f, O, [...visO, ...tS.quads], 5.5, -1.1);
  fills(f, O, visI);
  // the water: brim-full and still, a disc 2 mm under the rim; black, reflecting the lit far wall on its left (a dull
  // pale band along its far edge, brighter to the left) and the dark room on its right; a fine bright line where it
  // meets the far wall
  { const wp = Array.from({ length: 120 }, (_, k) => { const a = k / 120 * Math.PI * 2, r = rIn(yW, a) - 0.0002; return P(L(r * Math.cos(a), yW, r * Math.sin(a))); });
    // still black water: a black mirror. It shows a crisp reflection of the far inner wall (a grey-green band hanging
    // from the far edge, sharp along its lower boundary, the wall's stone above the waterline mirrored) and one small
    // catch-light of the key on its left; the rest pure black
    f.raw(`<path d="${SO.pd(wp)}" fill="#030404"/>`);
    const farE = [], farR = []; for (let k = 0; k <= 50; k++) { const a = Math.PI * 1.04 + k / 50 * Math.PI * 0.92, r = rIn(yW, a) - 0.0002, h = (rimY(a) - yW) * 1.0; farE.push(P(L(r * Math.cos(a), yW, r * Math.sin(a)))); farR.push(P(L(r * Math.cos(a), yW + h * 0.0 - 0.0, r * Math.sin(a) + 0.0042 + 0.0008 * Math.sin(k * 0.7)))); }
    const rb = K.E.bbox(farE), rg = `rl6wr${f.o.seed}`; f.defs.push(`<linearGradient id="${rg}" gradientUnits="userSpaceOnUse" x1="${f1(rb[0])}" y1="0" x2="${f1(rb[2])}" y2="0"><stop offset="0" stop-color="#8a9a92"/><stop offset="0.45" stop-color="#52605a"/><stop offset="1" stop-color="#1e2826"/></linearGradient>`);
    f.raw(`<g ${SO.clipTo(f, SO.pd(wp))}><path d="${SO.pd([...farE, ...farR.slice().reverse()])}" fill="url(#${rg})"/><path d="${SO.pd(farR.slice(3, 30), false)}" stroke="#a6b4ae" stroke-width="${SO.w(0.9)}" fill="none" opacity="0.7"/>`);
    const cl = [0.1, 0.34].map(k => { const a = Math.PI * (1.05 + k * 0.3), r = rIn(yW, a) * 0.6; return P(L(r * Math.cos(a), yW, r * Math.sin(a) + 0.006)); });
    f.raw(`<path d="M${f1(cl[0][0])} ${f1(cl[0][1])} L${f1(cl[1][0])} ${f1(cl[1][1])}" stroke="#f2f6f4" stroke-width="${SO.w(1.6)}" stroke-linecap="round" opacity="0.9"/></g>`); }
  fills(f, O, visO);
  grainOn(f, visO, P, { freq: 0.55, amt: 0.25, amtL: 0.12, seed: 43, lt: 0.7, lt2: 0.78, lt3: 0.74 });
  // a few pale veins wandering across the wall (continuous, uneven, two of them forking once)
  { const rf = (y, a) => rOut(y, a); const vein = (pts) => pts;
    cutStrokes(f, [[[1.0, 0.012], [1.18, 0.02], [1.3, 0.031], [1.52, 0.036], [1.66, 0.047]], [[1.3, 0.031], [1.2, 0.04], [1.24, 0.05]], [[2.35, 0.008], [2.2, 0.018], [2.28, 0.026], [2.12, 0.035]], [[0.38, 0.03], [0.55, 0.022], [0.7, 0.024], [0.86, 0.014]]],
      rf, L, P, W, { dark: '#8c9c94', lit: '#5a6862', w: 1.1, lw: 0.6, op: 0.45, cull: 0.25 }); }
  // the rune band: two hand-cut lines and nine different staves between them (each a few straight cuts, jittered)
  const y0 = 0.0395, y1 = 0.0565, ym = (y0 + y1) / 2, hh = (y1 - y0) * 0.36;
  const line = (yy, sd) => { const pts = []; for (let i = 0; i <= 60; i++) { const a = 0.05 + i / 60 * (Math.PI - 0.1); pts.push([a, yy + 0.0006 * (noise2(a * 4, sd, 45) - 0.5)]); } return pts; };
  const RUNES = [
    [[[0, -1], [0, 1]], [[0, 0.15], [0.55, 0.62]], [[0, 0.65], [0.5, 1]]],                    // fehu
    [[[-0.35, -1], [-0.35, 1]], [[-0.35, 1], [0.45, 0.5]], [[0.45, 0.5], [0.45, -1]]],          // uruz
    [[[0, -1], [0, 1]], [[0, 0.55], [0.5, 0.05]], [[0.5, 0.05], [0, -0.45]]],                   // thurisaz
    [[[0, -1], [0, 1]], [[0, 1], [0.55, 0.35]], [[0.55, 0.35], [0, -0.05]], [[0, -0.05], [0.55, -1]]], // raido
    [[[0, -1], [0, 1]], [[0, 0.05], [-0.55, 0.75]], [[0, 0.05], [0.55, 0.75]]],                 // algiz
    [[[0, -1], [0, 1]], [[-0.5, 0.6], [0, 1]], [[0, 1], [0.5, 0.6]]],                           // tiwaz
    [[[-0.25, -1], [-0.25, 1]], [[0.3, -1], [0.3, 1]], [[-0.25, 0.25], [0.3, -0.25]]],          // hagalaz
    [[[0.4, 1], [-0.35, 0.3]], [[-0.35, 0.3], [0.4, -0.25]], [[0.4, -0.25], [-0.35, -1]]],      // sowilo
    [[[0, -1], [0, 1]], [[0, 1], [0.5, 0.55]]],                                                 // laguz
    [[[0, -1], [0, 1]], [[-0.4, 0.35], [0.4, -0.3]]],                                           // naudiz
  ];
  const strokes = [line(y0, 1), line(y1, 2)];
  let acc = 0.16; RUNES.forEach((rs, i) => { acc += i ? 0.25 + 0.11 * rn() : 0; const ac = acc, aw = 0.075 * (0.9 + 0.2 * rn()), sk = (rn() - 0.5) * 0.12, yo = (rn() - 0.5) * 0.0012;
    for (const s of rs) strokes.push(s.map(([x, y]) => [ac + (x + sk * y) * aw + (rn() - 0.5) * 0.008, ym + yo + y * hh + (rn() - 0.5) * 0.0005])); });
  cutStrokes(f, strokes, rOut, L, P, W, { w: 2, lw: 2.2, lit: '#b6c6be', dark: '#1a2220', cull: 0.2, op: 1, shade: true });
  // the rim top, then the chip's broken face: a rough paler hollow under the notch, and the near rim's inner edge re-inked
  fills(f, O, tS.quads, { cull: -1.1 });
  { const pts = []; for (let i = 0; i <= 30; i++) { const a = chipA - 0.34 + 0.68 * i / 30, y = rimY(a) + 0.0002, r = rOut(y, a) + 0.0002; pts.push(P(L(r * Math.cos(a), y, r * Math.sin(a)))); }
    const low = []; for (let i = 30; i >= 0; i--) { const a = chipA - 0.3 + 0.6 * i / 30, y = rimY(a) - 0.0012 * chip(a) * (0.8 + 0.3 * Math.sin(a * 31)), r = rOut(y, a) + 0.0002; low.push(P(L(r * Math.cos(a), y, r * Math.sin(a)))); }
    f.raw(`<path d="${SO.sm(pts.slice(8, 23), false)}" fill="none" stroke="#141a18" stroke-width="${SO.w(1.6)}" opacity="0.85"/><path d="${SO.sm(pts.slice(10, 21).map(([x, y]) => [x + SO.w(0.6), y + SO.w(1.3)]), false)}" fill="none" stroke="#a8b6b0" stroke-width="${SO.w(1)}" opacity="0.6"/>`); }
  { const pts = []; for (let i = 0; i <= 80; i++) { const a = -0.15 + (Math.PI + 0.3) * i / 80, y = rimY(a); pts.push(P(L(rIn(y, a) * Math.cos(a), y, rIn(y, a) * Math.sin(a)))); }
    f.raw(`<path d="${SO.sm(pts, false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linecap="round"/>`);
    const op = []; for (let i = 0; i <= 80; i++) { const a = Math.PI * 0.55 + Math.PI * 0.4 * i / 80, y = rimY(a) - 0.0003; op.push(P(L((rOut(y, a) - 0.0006) * Math.cos(a), y, (rOut(y, a) - 0.0006) * Math.sin(a)))); }
    f.raw(`<path d="${SO.sm(op, false)}" fill="none" stroke="#c4d0ca" stroke-width="${SO.w(1.6)}" stroke-linecap="round" opacity="0.7"/>`); }
  return { noFx: true };
} });

// ---- copper by reflection (pre-compensated: a little cooler and less orange than it should end, the warm grade adds
// the rest), its tarnish darkening in soft patches, and verdigris: pale blue-green matte crust in patches that follow
// the surface (patch-sized noise in 3D on the facet's position), drawn with a flake grain (vgFlakes)
const COPPER = { smooth: true, specAt: 0.95, sky: '#d8a088', sky2: '#f8dccc', mid: '#8a5038', hor: '#24100a', gnd: '#5c321e', gnd2: '#70402a', spec: '#fff8f2' };
function copperCol(n, p, o = {}) { const k = o.k || 0.02, l = K.lumOf(n);
  let c = mix(envCol(n, COPPER), l > 0.5 ? mix('#7a4632', '#c89072', (l - 0.5) * 2) : mix('#22100a', '#7a4632', l * 2), o.matte ?? 0.3);
  // tarnish: soft darker patches (patch-sized, so no cells), a little hammer-mottle
  const t = noise3(p[0] * k * 1.1, p[1] * k * 1.1, p[2] * k * 1.1, (o.seed || 1) + 9); if (t > 0.6) c = mix(c, '#3a2016', (t - 0.6) * 0.9);
  const hm = noise3(p[0] * k * 2.5, p[1] * k * 2.5, p[2] * k * 2.5, (o.seed || 1) + 4) - 0.5; c = mix(c, hm > 0 ? '#f2c8b0' : '#20100a', Math.abs(hm) * 0.1);
  return c; }
// a hard specular streak on a turned body where it mirrors the key light: for each height, the azimuth whose normal
// best reflects the key into the camera; a tapering white stroke along those points (crisp, the way polished metal
// shows the window). surf(a, y) -> camera px point; nAt(a, y) -> normal; y0..y1 the run.
function specStreak(f, O, surf, nAt, y0, y1, w0, o = {}) { const P = p => [O[0] + p[0], O[1] + p[1]], H = V.norm(V.add(K.L3, [0, 0, 1])), sm = [];
  for (let i = 0; i <= 24; i++) { const y = y0 + (y1 - y0) * i / 24; let best = -2, ba = 0; for (let a = 0; a < Math.PI * 2; a += 0.01) { const d = V.dot(nAt(a, y), H); if (d > best) { best = d; ba = a; } } sm.push([y, ba, best]); }
  // the streak's azimuth is fitted as a straight line in (y, a) (the raw best azimuth wanders between facets)
  const n = sm.length, my = sm.reduce((t, v) => t + v[0], 0) / n, ma = sm.reduce((t, v) => t + v[1], 0) / n, sl = sm.reduce((t, v) => t + (v[0] - my) * (v[1] - ma), 0) / Math.max(1e-12, sm.reduce((t, v) => t + (v[0] - my) ** 2, 0));
  const pts = [], ws = [];
  sm.forEach(([y, , best], i) => { if (best > (o.min ?? 0.9)) { const a = ma + sl * (y - my); pts.push(P(surf(a, y))); ws.push(w0 * Math.sin(Math.PI * i / 24) * clamp((best - (o.min ?? 0.9)) / 0.06)); } });
  if (pts.length < 3) return; let g = o.glow ? `<path d="${SO.sm(pts, false)}" stroke="${o.glowCol || '#f6d4c0'}" stroke-width="${SO.w(o.glow)}" fill="none" stroke-linecap="round" opacity="0.45" filter="url(#${blurF(f, SO.w(o.glow * 0.4), 'sg')})"/>` : '';
  for (let i = 0; i < pts.length - 1; i++) g += `<path d="M${f1(pts[i][0])} ${f1(pts[i][1])} L${f1(pts[i + 1][0])} ${f1(pts[i + 1][1])}" stroke="${o.col || '#fffaf4'}" stroke-width="${f1(SO.w(Math.max(0.3, (ws[i] + ws[i + 1]) / 2)))}" stroke-linecap="round" opacity="${o.op ?? 0.9}"/>`;
  f.raw(g); }
// a patina film over a flat face (the face is a plane, so a fine fractal noise laid over its projection stays true to
// it): mottled pale blue-green crust where the noise is high, a dark corroded bed round each crust, the metal showing
// where it is low, fine powder grain. clipD: the face's outline (px); bb: its bbox; sc: crust size (px); amt: 0..1 cover.
function patina(f, clipD, bb, sc, amt, o = {}) { const id = `rl6pt${f.o.seed}_${(f._rl6pt = (f._rl6pt || 0) + 1)}`, fr = f1(1 / sc * 1000) / 1000, sd = o.seed || 3, thr = 1 - amt;
  const flt = (nm, a, bias, col, oct = 4, frq = fr) => { const c = col.match(/[0-9a-f]{2}/g).map(h => (parseInt(h, 16) / 255).toFixed(3));
    f.defs.push(`<filter id="${id}${nm}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${frq}" numOctaves="${oct}" seed="${sd}"/><feColorMatrix values="0 0 0 0 ${c[0]}  0 0 0 0 ${c[1]}  0 0 0 0 ${c[2]}  ${a} 0 0 0 ${bias}"/></filter>`); return `url(#${id}${nm})`; };
  // alpha = k * (R - thr): high k makes a crisp but ragged edge
  const rect = (fl, op) => `<rect x="${f1(bb[0])}" y="${f1(bb[1])}" width="${f1(bb[2] - bb[0])}" height="${f1(bb[3] - bb[1])}" filter="${fl}" opacity="${op}"/>`;
  const k1 = 9, bed = flt('b', k1, f1(-k1 * (thr - 0.06)), o.bed || '#1c120c'), crust = flt('c', k1 * 1.3, f1(-k1 * 1.3 * thr), o.col || '#5e9a86'), bloom = flt('l', k1, f1(-k1 * (thr + 0.08)), o.hi || '#a8d4c0');
  const grain = flt("g", 5, -3.9, "#d8ece2", 2, f1(fr * 14));
  f.raw(`<g ${SO.clipTo(f, clipD)}>${rect(bed, 0.5)}${rect(crust, 1)}${rect(bloom, 0.55)}<g opacity="0.5">${rect(grain, 1)}</g></g>`); }
// verdigris crust packed in a seam or groove: irregular powdery lumps of different sizes clustered along the line
// (several overlapping, some lone, gaps between clusters), each lump shaded as a little raised clod (lit upper left,
// shaded lower right) over a soft dark corroded bed; no rows of dots, no flat ribbon. w0: card px (lump size).
function vgCrust(f, pts, w0, rn, o = {}) { const n = pts.length, bl = blurF(f, SO.w(1.2), 'vc'), body = o.c1 || '#668a7a', lit = o.c2 || '#aac4b6', dk = o.c3 || '#22382e'; let bed = '', smear = '', lumps = '';
  const dens = i => 0.7 * noise2(i * (o.freq || 0.09), o.seed || 1, 151) + 0.3 * noise2(i * 0.5, (o.seed || 1) + 4, 152);
  // the crust's runs: where the density is high a continuous powdery smear packs the groove, its width following the
  // density (so it swells and thins), broken where the density drops
  let run = []; const flush = () => { if (run.length > 2) { for (let i2 = 0; i2 < run.length - 1; i2++) { const [p1, d1] = run[i2], [p2, d2] = run[i2 + 1], w = SO.w(w0 * (0.65 + 3 * (Math.min(d1, d2) - (o.cut ?? 0.42))));
      smear += `<path d="M${f1(p1[0])} ${f1(p1[1])} L${f1(p2[0])} ${f1(p2[1])}" stroke="${body}" stroke-width="${f1(w)}" stroke-linecap="round"/>`; bed += `<path d="M${f1(p1[0])} ${f1(p1[1])} L${f1(p2[0])} ${f1(p2[1])}" stroke="#1a120c" stroke-width="${f1(w * 1.5)}" stroke-linecap="round"/>`; } } run = []; };
  for (let i = 0; i < n; i++) { const dv = dens(i); if (dv < (o.cut ?? 0.42)) { flush(); continue; } run.push([pts[i], dv]); } flush();
  // lumps on the smear: irregular clods of different sizes, lit on their upper left
  for (let i = 0; i < n; i++) { const dv = dens(i); if (dv < (o.cut ?? 0.42) + 0.04 || rn() < 0.4) continue; const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, nn = [-d[1] / l, d[0] / l];
    const r = SO.w(w0 * (0.35 + 0.6 * rn())), off = (rn() - 0.5) * SO.w(w0) * 0.5, c = [pts[i][0] + nn[0] * off, pts[i][1] + nn[1] * off], ang = Math.atan2(d[1], d[0]);
    const sh = Array.from({ length: 7 }, (_, k) => { const t = k / 7 * Math.PI * 2 + rn() * 0.5, rr = r * (0.6 + 0.5 * rn()), x = Math.cos(t) * rr * 1.5, y = Math.sin(t) * rr * 0.7; return [c[0] + x * Math.cos(ang) - y * Math.sin(ang), c[1] + x * Math.sin(ang) + y * Math.cos(ang)]; });
    lumps += `<path d="${SO.sm(sh)}" fill="${body}" stroke="${dk}" stroke-width="${SO.w(0.6)}" stroke-opacity="0.5"/><path d="${SO.sm(sh.map(([x, y]) => [c[0] + (x - c[0]) * 0.5 - r * 0.2, c[1] + (y - c[1]) * 0.5 - r * 0.25]))}" fill="${lit}" opacity="0.7"/>`; }
  f.raw(`<g filter="url(#${bl})" opacity="0.45">${bed}</g><g filter="url(#${blurF(f, SO.w(0.5), 'vs')})">${smear}</g>${lumps}`); }
// a water drop (a small glossy bead): dark rim, lighter middle, a hard catch-light upper left
function bead(f, c, rx, ry) { const pts = Array.from({ length: 24 }, (_, k) => { const a = k / 24 * Math.PI * 2; return [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry * (Math.sin(a) > 0 ? 1 : 0.92)]; });
  f.raw(`<path d="${SO.pd(pts)}" fill="#3c5662" stroke="${INK}" stroke-width="${SO.w(1.8)}"/><ellipse cx="${f1(c[0] + rx * 0.15)}" cy="${f1(c[1] + ry * 0.25)}" rx="${f1(rx * 0.6)}" ry="${f1(ry * 0.5)}" fill="#8cb4c2" opacity="0.8"/><ellipse cx="${f1(c[0] - rx * 0.35)}" cy="${f1(c[1] - ry * 0.4)}" rx="${f1(rx * 0.28)}" ry="${f1(ry * 0.2)}" fill="#ffffff"/>`); }

// ---- WATER-CLOCK (Rare: each round start every hero gains 1 Block per unspent Prime last round, max 4). A small copper
// water-clock: one vessel dripping into another. Set apart from the Lead Ampoule (one grey flask): two copper vessels
// one above the other, a gap between them with the drip falling through it.
// 3D (rule 7): the lower vessel a hammered copper pot 6.8 cm across and 6.5 cm tall (a beaded foot, a full belly, a
// shoulder in to a flared rim 6 cm across, a soldered seam up its front right), the upper vessel a round-bottomed copper
// bowl 6.7 cm across held 2.6 cm above the pot's rim on one stout copper strap (1 cm wide, 2.2 mm thick) riveted to the
// pot's shoulder at the back left, rising past its rim and bending in to the bowl's wall, riveted there; a shorter brace
// runs from the upright in under the bowl to its bottom beside the spout, so the full bowl is carried. Under the bowl
// a short spout (5.6 mm across); at its tip a drop is forming (broadest where it leaves the spout's rim, necking to a
// hanging bead, F35) and a second drop falls halfway to the pot's mouth. The bowl is full: its water a pale sheet
// reflecting the room. Copper by reflection (a bright sky band on the faces that look up, the dark room band, the warm
// ground below) with soft tarnish, hammer facets as shallow soft dishes; verdigris as lumpy crust packed in the groove
// above the foot, up the seam, under the rim's fold and round the bowl's base. Pose {yaw 0, tilt 12, roll 4}.
// Anchors: both vessels on one vertical axis; the strap's path from its measured attachment on the pot's shoulder
// (azimuth 3.55) to the bowl's measured wall; the spout on the bowl's bottom; the forming drop at the spout's tip and
// the falling drop on the axis between the tip and the pot's rim plane; each verdigris patch laid on its surface by (a, y).
// Layers: strap (behind both) > pot (mouth: dark inside and far inner wall; outer wall; seam; hammer facets;
// verdigris; rim) > falling drop > brace and its rivets (the bowl covers its upper end) > bowl (outer wall, verdigris,
// far inner wall, water, lip) > spout > forming drop > strap rivets. The brace's anchors: the upright at 7.8 cm and the bowl's bottom by the spout.
def('rl_water_clock', { size: 0.15, Yc: 0.065, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 0, tilt: 12, roll: 4 }, W = p => V.rot(p, pose), O = q(0, 0.002), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -y * u, z * u]), rn = K.rngOf(655), k = 1 / (0.012 * u), dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  // the pot: hammered (soft dimples in its radius), a beaded foot, a full belly, a flared rolled rim
  const bProf = curve([[0, 0.0236], [0.0016, 0.0262], [0.0038, 0.0262], [0.0056, 0.0252], [0.012, 0.0292], [0.022, 0.0332], [0.03, 0.034], [0.04, 0.0326], [0.05, 0.0292], [0.0565, 0.0272], [0.0615, 0.0284], [0.0638, 0.0302], [0.0652, 0.0303], [0.066, 0.0292]]);
  const ham = (y, a) => 0.00026 * (noise2(a * 9, y * 300, 61) - 0.5) + 0.00012 * (noise2(a * 23, y * 700, 62) - 0.5);
  const bR = (y, a) => bProf(y) + (y > 0.006 && y < 0.06 ? ham(y, a) : 0), yTop = 0.066;
  const sA = 3.55, seamA = 0.5;
  const pot = lathe3(L, (y) => bProf(y), 0, yTop, 220, 70, () => '#000');   // smooth geometry: the hammering is in the tone (a sharp reflection band over dimpled normals breaks into cells)
  for (const qd of pot.quads) qd.col = copperCol(qd.n, qd.p[0], { k, seed: 5 });
  const potS = (a, y) => { const r = bR(y, a) + 0.0002; return L(r * Math.cos(a), y, r * Math.sin(a)); };
  const potN = (a, y) => { const e = 0.0005, d1 = V.sub(potS(a + e * 20, y), potS(a - e * 20, y)), d2 = V.sub(potS(a, y + e), potS(a, y - e)); let n = V.norm(V.cross(d1, d2)); if (V.dot(n, V.sub(potS(a, y), L(0, y, 0))) < 0) n = V.mul(n, -1); return n; };
  // the bowl: round-bottomed, a rolled lip
  const uProf = curve([[0.0915, 0.0068], [0.0935, 0.0165], [0.0985, 0.0248], [0.104, 0.0292], [0.11, 0.0322], [0.115, 0.0334], [0.1173, 0.0337], [0.1185, 0.0346], [0.1198, 0.0343], [0.1204, 0.0332]]);
  const uR = (y, a) => uProf(y) + 0.00015 * (noise2(a * 8, y * 300, 63) - 0.5);
  const bowl = lathe3(L, (y) => uProf(y), 0.0915, 0.1204, 200, 40, () => '#000');
  for (const qd of bowl.quads) qd.col = copperCol(qd.n, qd.p[0], { k, seed: 7 });
  const bowlS = (a, y) => { const r = uR(y, a) + 0.0002; return L(r * Math.cos(a), y, r * Math.sin(a)); };
  const bowlN = (a, y) => { const e = 0.0005, d1 = V.sub(bowlS(a + e * 20, y), bowlS(a - e * 20, y)), d2 = V.sub(bowlS(a, y + e), bowlS(a, y - e)); let n = V.norm(V.cross(d1, d2)); if (V.dot(n, V.sub(bowlS(a, y), L(0, y, 0))) < 0) n = V.mul(n, -1); return n; };
  // the strap: a flat copper bar from the pot's shoulder up past its rim and bent in to the bowl's wall (flat face out)
  const sR = (y) => bProf(y) + 0.0011, strapPts = [[sR(0.043), 0.043], [sR(0.05) + 0.0002, 0.05], [0.0318, 0.0605], [0.0322, 0.072], [0.0326, 0.086], [0.0318, 0.097], [uProf(0.1045) + 0.0011, 0.1045]];
  const sp3 = line3(strapPts.map(([r, y]) => [r * Math.cos(sA), y, r * Math.sin(sA)]), W, u, 12);
  const outward = V.norm(W([Math.cos(sA), 0, Math.sin(sA)]));
  const S = scene();
  tube3d(f, S, O, s => sp3.at(s), (s, ph) => { const a = 0.0011 * u, b = 0.005 * u; return a * b / Math.sqrt(Math.pow(b * Math.cos(ph), 2) + Math.pow(a * Math.sin(ph), 2)); },
    (n, s, ph, p) => copperCol(n, p, { k, seed: 9 }), { ns: 90, np: 28, ref: () => V.cross(outward, [0, -1, 0]).map(v => -v), ink: 4, back: 8 });
  S.flush();
  // the pot's mouth: dark inside, the far inner wall under the rim
  const inner = lathe3(L, (y, a) => bProf(y) - 0.0016, 0.05, yTop - 0.0004, 200, 6, (n) => mix('#2a160e', '#8a5a42', clamp(K.lumOf(n) * 0.9)), { inner: true });
  const visB = pot.quads.filter(qd => qd.n[2] > -0.01);
  inkUnder(f, O, visB, 5.5);
  { const mouth = Array.from({ length: 80 }, (_, i) => { const a = i / 80 * Math.PI * 2, r = bProf(yTop) - 0.0006; return P(L(r * Math.cos(a), yTop, r * Math.sin(a))); });
    f.raw(`<path d="${SO.pd(mouth)}" fill="#120a06"/>`); f.raw(`<g ${SO.clipTo(f, SO.pd(mouth))}>`); fills(f, O, inner.quads.filter(qd => qd.n[2] > 0)); f.raw('</g>'); }
  fills(f, O, visB);
  specStreak(f, O, potS, potN, 0.01, 0.052, 6, { min: 0.86, glow: 16 }); specStreak(f, O, potS, potN, 0.0605, 0.0655, 3, { min: 0.85, op: 0.8 });
  // the soldered seam up the front right: a slightly raised line, a lit edge on its left
  { const pts = []; for (let i = 0; i <= 30; i++) { const y = 0.006 + 0.052 * i / 30, a = seamA + 0.004 * Math.sin(i * 1.7); pts.push(P(potS(a, y))); }
    f.raw(`<path d="${SO.sm(pts, false)}" stroke="#1e1008" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.7"/><path d="${SO.sm(pts.map(([x, y]) => [x - SO.w(1.4), y]), false)}" stroke="#f0c4ac" stroke-width="${SO.w(1)}" fill="none" opacity="0.55"/>`); }
  // hammer facets: shallow dents across the pot's belly, each a soft dish (its upper-left wall in shade, its lower-right
  // wall catching the light), every one its own size, none in rows
  { const rh = K.rngOf(667); let hg = ''; for (let m2 = 0; m2 < 22; m2++) { const a = 0.25 + 2.65 * rh(), y = 0.012 + 0.042 * rh(), n = potN(a, y); if (n[2] < 0.3) continue; const c = P(potS(a, y)), rr = SO.w(9 + 7 * rh()), e = 0.45 + 0.35 * n[2], ang = Math.atan2(n[1], n[0]) * 180 / Math.PI + 90;
      hg += `<g transform="rotate(${f1(ang)} ${f1(c[0])} ${f1(c[1])})"><ellipse cx="${f1(c[0] - rr * 0.18)}" cy="${f1(c[1] - rr * 0.18)}" rx="${f1(rr * 0.8)}" ry="${f1(rr * 0.8 * e)}" fill="#2a120a" opacity="0.14"/><ellipse cx="${f1(c[0] + rr * 0.22)}" cy="${f1(c[1] + rr * 0.2)}" rx="${f1(rr * 0.6)}" ry="${f1(rr * 0.6 * e)}" fill="#f4c8b0" opacity="0.1"/></g>`; }
    f.raw(`<g ${SO.clipTo(f, visB.map(qd => SO.pd(qd.p.map(P))).join(' '))}><g filter="url(#${blurF(f, SO.w(1.6), 'hm')})">${hg}</g></g>`); }
  // verdigris caught in the crevices: along the groove above the foot bead, up the lower seam, under the rim's fold
  const rv = K.rngOf(661), along = (a0, a1, yf, nn) => Array.from({ length: nn + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / nn; return P(potS(a, yf(a))); });
  vgCrust(f, along(0.15, 2.95, a => 0.0062 + 0.0006 * Math.sin(a * 5), 90), 4.2, rv, { seed: 3 });
  vgCrust(f, Array.from({ length: 30 }, (_, i) => { const y = 0.007 + 0.034 * i / 29; return P(potS(seamA + 0.01, y)); }), 3.4, rv, { seed: 5, freq: 0.3, cut: 0.38 });
  vgCrust(f, along(0.4, 1.9, a => 0.0572, 40), 3.2, rv, { seed: 7, cut: 0.42 });
  // the falling drop, on the axis halfway between the spout's tip and the pot's rim plane
  { const c = P(L(0, 0.0752, 0)); bead(f, c, SO.w(4.2), SO.w(5)); }
  // the brace: a second, shorter strap from the upright (at 7.8 cm) running in and up under the bowl to its bottom
  // beside the spout, so the full bowl is carried from below, riveted at both ends
  { const S3 = scene(), pA = [0.0326 * Math.cos(sA), 0.078, 0.0326 * Math.sin(sA)], rB0 = uProf(0.0935) * 0.62, pB = [rB0 * Math.cos(sA + 0.15), 0.0935, rB0 * Math.sin(sA + 0.15)];
    const bl3 = line3([pA, [pA[0] * 0.75 + pB[0] * 0.25, 0.0842, pA[2] * 0.75 + pB[2] * 0.25], [pA[0] * 0.3 + pB[0] * 0.7, 0.0906, pA[2] * 0.3 + pB[2] * 0.7], pB], W, u, 10);
    tube3d(f, S3, O, s => bl3.at(s), (s, ph) => { const a = 0.0009 * u, b = 0.0036 * u; return a * b / Math.sqrt(Math.pow(b * Math.cos(ph), 2) + Math.pow(a * Math.sin(ph), 2)); }, (n, s, ph, p) => copperCol(n, p, { k, seed: 13 }), { ns: 50, np: 24, ref: () => [0, 1, 0], ink: 3.5, back: 6 });
    S3.flush(); for (const pp of [pA, pB]) { const c = P(L(...pp)), z = SO.w(2.6); f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(z)}" fill="#5a3426" stroke="${INK}" stroke-width="${SO.w(1.2)}"/><circle cx="${f1(c[0] - z * 0.3)}" cy="${f1(c[1] - z * 0.3)}" r="${f1(z * 0.4)}" fill="#e0b098"/>`); } }
  // the bowl: outer wall, verdigris, then its far inner wall, the water (a pale sheet reflecting the room) and its lip
  const visU = bowl.quads.filter(qd => qd.n[2] > -0.01); inkUnder(f, O, visU, 5.5); fills(f, O, visU);
  vgCrust(f, Array.from({ length: 40 }, (_, i) => { const a = 0.3 + 2.5 * i / 39; return P(bowlS(a, 0.0932)); }), 3.6, rv, { seed: 9, cut: 0.36 });
  specStreak(f, O, bowlS, bowlN, 0.096, 0.118, 5, { min: 0.84, glow: 12 });
  { const yW = 0.1162, wp = Array.from({ length: 90 }, (_, i) => { const a = i / 90 * Math.PI * 2, r = uProf(yW) - 0.0004; return P(L(r * Math.cos(a), yW, r * Math.sin(a))); }), b = K.E.bbox(wp), gid = `rl6uw${f.o.seed}`;
    const lip = Array.from({ length: 90 }, (_, i) => { const a = i / 90 * Math.PI * 2, r = uProf(0.1202) - 0.0005; return P(L(r * Math.cos(a), 0.1202, r * Math.sin(a))); });
    f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="#c4d0d2"/><stop offset="0.45" stop-color="#8a9ea4"/><stop offset="1" stop-color="#4a5a60"/></linearGradient>`);
    f.raw(`<path d="${SO.pd(lip)}" fill="#9a644c"/><path d="${SO.pd(lip)}" fill="none" stroke="#3a2016" stroke-width="${SO.w(2)}"/><path d="${SO.pd(wp)}" fill="url(#${gid})"/>`);
    f.raw(`<g ${SO.clipTo(f, SO.pd(wp))}><path d="${SO.sm(wp.slice(48, 70), false)}" stroke="#4a2c20" stroke-width="${SO.w(4)}" fill="none" opacity="0.6"/><path d="M${f1(b[0] + (b[2] - b[0]) * 0.2)} ${f1(b[1] + (b[3] - b[1]) * 0.45)} L${f1(b[0] + (b[2] - b[0]) * 0.52)} ${f1(b[1] + (b[3] - b[1]) * 0.38)}" stroke="#f4fafa" stroke-width="${SO.w(1.6)}" opacity="0.85" stroke-linecap="round"/></g>`);
    f.raw(`<path d="${SO.sm(lip.slice(0, 46), false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="${SO.sm(lip.slice(26, 44), false)}" fill="none" stroke="#f0d0bc" stroke-width="${SO.w(1.4)}" opacity="0.8" transform="translate(0,${SO.w(2)})"/>`); }
  // the spout under the bowl and the drop forming at its tip (broad where it leaves the rim, necking to a bead)
  { const S2 = scene(), sl = line3([[0, 0.0925, 0], [0, 0.0885, 0], [0, 0.0855, 0]], W, u, 6);
    tube3d(f, S2, O, s => sl.at(s), (s) => (0.0028 - 0.0004 * s) * u, (n, s, ph, p) => copperCol(n, p, { k, seed: 11 }), { ns: 12, np: 24, ref: () => [0, 0, 1], ink: 3.5, back: 6 }); S2.flush();
    const t = P(L(0, 0.0855, 0)), w0 = 0.0026 * u, hgt = 0.0068 * u;
    const dr = [[t[0] - w0, t[1]], [t[0] - w0 * 0.72, t[1] + hgt * 0.28], [t[0] - w0 * 0.42, t[1] + hgt * 0.5], [t[0] - w0 * 0.62, t[1] + hgt * 0.72], [t[0] - w0 * 0.5, t[1] + hgt * 0.95], [t[0], t[1] + hgt * 1.05], [t[0] + w0 * 0.5, t[1] + hgt * 0.95], [t[0] + w0 * 0.62, t[1] + hgt * 0.72], [t[0] + w0 * 0.42, t[1] + hgt * 0.5], [t[0] + w0 * 0.72, t[1] + hgt * 0.28], [t[0] + w0, t[1]]];
    f.raw(`<path d="${SO.sm(dr)}" fill="#3c5662" stroke="${INK}" stroke-width="${SO.w(1.8)}"/><path d="${SO.sm(dr.slice(2, 9).map(([x, y]) => [x + (t[0] - x) * 0.35 + SO.w(0.6), y + SO.w(0.4)]), false)}" fill="none" stroke="#8cb4c2" stroke-width="${SO.w(2.4)}" opacity="0.7"/><ellipse cx="${f1(t[0] - w0 * 0.3)}" cy="${f1(t[1] + hgt * 0.74)}" rx="${f1(w0 * 0.17)}" ry="${f1(w0 * 0.22)}" fill="#ffffff"/>`); }
  // the rivets: domed copper heads where the strap meets the pot and the bowl
  for (const [r, y] of [[sR(0.0455) + 0.0011, 0.0455], [uProf(0.1045) + 0.0022, 0.1042]]) { const c = P(L(r * Math.cos(sA), y, r * Math.sin(sA))), z = SO.w(3.2);
    f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(z)}" fill="#5a3426" stroke="${INK}" stroke-width="${SO.w(1.4)}"/><circle cx="${f1(c[0] - z * 0.3)}" cy="${f1(c[1] - z * 0.3)}" r="${f1(z * 0.4)}" fill="#e0b098"/>`); }
  return { noFx: true };
} });

// ---- KINDLING COAL (Common: Kindled cards are raised by 2, as if Primed). A lump of coal glowing at its heart, in a
// twist of iron wire. Kept a rough fractured lump (never a button, a gem or a bomb): an uneven many-faced silhouette,
// the glow only deep inside its cracks, the wire laid over it so it never rings a dark centre and never sticks out as a
// fuse.
// 3D (rule 7): a lump of bituminous coal about 5 cm across: a true polyhedron of flat fracture faces meeting in sharp
// arrises, satin-black, the faces that look up catching the room as cool grey sheen, faint bedding lines, each face a
// little dished, every lit arris a continuous catch-light. It has split along its cleat: a main crack in straight
// breaks with sharp turns, and a short second branch splitting off it at a shallow angle partway down. Each crack is a
// dark wedge: soot-black lips, a wide red-brown far wall, a thin orange seam (no highlight) only at its bottom with
// dark on both sides of it (F16); the fire warms the lips round it; ash dusted along the far lip (F8). Soft iron wire 1.4 mm thick, dark grey, is bound round it in
// two crossing bands; the first band's ends meet on the front face near the right edge and leave the surface there,
// twisting round each other about two uneven turns (thin strands on a tight orbit, the cut tips parting), lying across
// the face at right angles to the band, toward the lit right, thinning to cut tips.
// Pose {yaw 26, tilt 18, roll -8}.
// Anchors: the lump is the intersection of 25 planes (measured directions and depths); each wire band is a tilted plane
// section of it, lifted by the wire's radius, split into runs by exact visibility (the ray from each point toward the
// camera clipped against every plane of the lump), so every visible end lies on the outline;
// the first band's meeting point is on a lit stretch of the upper front face, clear of the crossing; the twist starts at the first band's meeting point and runs
// along that face's tangent; each crack is straight runs between corners measured on the surface (th, ph).
// Layers: wire runs behind the lump > lump (ink underlay, faces, bedding, glints, arrises) > cracks (lip warmth, wedge,
// walls, seam, lip arris, ash) > wire runs in front > twist.
def('rl_kindling_coal', { size: 0.085, Yc: 0.03, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 26, tilt: 18, roll: -8 }, W = p => V.rot(p, pose), O = q(0, 0.024), P = p => [O[0] + p[0], O[1] + p[1]], rn = K.rngOf(677);
  const T = p => W([p[0] * u, -p[1] * u, p[2] * u]);   // local metres (y up) -> camera px
  // the lump: planes [nx, ny, nz, depth] (local, y up), trimmed by an ellipsoid
  const PL = [[1, 0.25, 0.1, 0.019], [-1, 0.1, -0.15, 0.0235], [0.2, 1, 0.05, 0.0135], [0.1, -1, 0.05, 0.0145], [0.05, 0.15, 1, 0.0155], [-0.1, 0, -1, 0.0165],
    [0.75, 0.62, 0.15, 0.0165], [-0.7, 0.68, 0.2, 0.0178], [0.62, 0.25, 0.72, 0.0158], [-0.6, 0.3, 0.7, 0.0172], [0.5, -0.55, 0.62, 0.0152], [-0.65, -0.5, 0.5, 0.0182],
    [0.25, 0.7, -0.66, 0.0158], [0.78, -0.25, -0.55, 0.0172], [-0.35, 0.6, 0.72, 0.0158], [-0.9, -0.3, 0.3, 0.0218], [0.35, 0.85, 0.4, 0.0148], [-0.2, -0.75, -0.6, 0.0165], [0.2, 0.45, 0.88, 0.0163], [-0.45, 0.9, -0.1, 0.0158], [0.9, 0.0, 0.45, 0.0186], [0.05, -0.6, 0.8, 0.0152], [-0.85, 0.35, -0.4, 0.0214], [0.55, 0.55, -0.6, 0.0172], [-0.25, 0.25, 0.94, 0.0158]].map(([a, b, c, d]) => { const n = V.norm([a, b, c]); return [n, d * (0.97 + 0.06 * rn())]; });
  // the lump as a true polyhedron (half-space intersection): crisp facets, no stepped edges
  const rOf = d => { let r = 1; for (const [n, h] of PL) { const c = V.dot(d, n); if (c > 1e-4) r = Math.min(r, h / c); } return r; };
  const sph = (th, ph) => [Math.cos(ph) * Math.cos(th), Math.sin(ph), Math.cos(ph) * Math.sin(th)];
  const surfL = (th, ph) => { const d = sph(th, ph), r = rOf(d); return V.mul(d, r); };
  const det3 = (a, b, c) => V.dot(a, V.cross(b, c)), verts = [];
  for (let i = 0; i < PL.length; i++) for (let j = i + 1; j < PL.length; j++) for (let k2 = j + 1; k2 < PL.length; k2++) {
    const [a1, h1] = PL[i], [a2, h2] = PL[j], [a3, h3] = PL[k2], D = det3(a1, a2, a3); if (Math.abs(D) < 1e-6) continue;
    const x = V.mul(V.add(V.add(V.mul(V.cross(a2, a3), h1), V.mul(V.cross(a3, a1), h2)), V.mul(V.cross(a1, a2), h3)), 1 / D);
    if (PL.every(([n, h]) => V.dot(n, x) <= h + 1e-7)) verts.push({ x, on: [i, j, k2] }); }
  const ctr = T([0, 0, 0]);
  const COAL = { smooth: true, specAt: 0.97, sky: '#4e545c', sky2: '#6c747c', mid: '#202326', hor: '#060607', gnd: '#2a2e34', gnd2: '#3a4048', spec: '#eef2f6' };
  const kk = 1 / (0.006 * u), faces = [];
  PL.forEach(([n, h], i) => { const vs = verts.filter(v => v.on.includes(i)).map(v => v.x); if (vs.length < 3) return;
    const c = V.mul(vs.reduce((s2, v) => V.add(s2, v), [0, 0, 0]), 1 / vs.length), ax1 = V.norm(V.sub(vs[0], c)), ax2 = V.cross(n, ax1);
    const uniq = []; for (const v of vs) if (!uniq.some(w => V.dot(V.sub(v, w), V.sub(v, w)) < 1e-12)) uniq.push(v);
    uniq.sort((p1, p2) => Math.atan2(V.dot(V.sub(p1, c), ax2), V.dot(V.sub(p1, c), ax1)) - Math.atan2(V.dot(V.sub(p2, c), ax2), V.dot(V.sub(p2, c), ax1)));
    const nc = V.norm(T(n)); faces.push({ pts: uniq.map(T), n: nc, c: T(c), i }); });
  const vf = faces.filter(fc => fc.n[2] > 0.01), H = V.norm(V.add(K.L3, [0, 0, 1]));
  const drawLump = () => {
  // ink: the silhouette (all visible faces filled in ink, stroked wide)
  f.raw(vf.map(fc => `<path d="${SO.pd(fc.pts.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(10.4)}" stroke-linejoin="round"/>`).join(''));
  // each face: satin-black coal by reflection, each a little dished (conchoidal): a radial falloff from a bright spot
  // toward the key, so the tone curves across the face; a cool reflected light on the faces turned right and down
  vf.forEach((fc, fi) => { const l = K.lumOf(fc.n), base = mix(envCol(fc.n, COAL), l > 0.5 ? mix('#121316', '#34373c', (l - 0.5) * 2) : mix('#040405', '#121316', l * 2), 0.4), gl = V.dot(fc.n, H);
    const cc = fc.pts.map(P), b = K.E.bbox(cc), gid = `rl6cf${f.o.seed}_${fi}`, R = Math.max(b[2] - b[0], b[3] - b[1]);
    const rimL = clamp((fc.n[0] * 0.7 + fc.n[1] * 0.6 - 0.15) * 2) * clamp(1.25 - fc.n[2]);
    const lt = mix(base, '#9aa4ac', clamp((gl - 0.55) * 1.6) * 0.8 + 0.06), dk = mix(mix(base, '#020203', 0.3), '#5a646c', rimL * 0.85);
    const fx = b[0] + (b[2] - b[0]) * (0.25 + 0.2 * rn()), fy = b[1] + (b[3] - b[1]) * (0.2 + 0.2 * rn());
    f.defs.push(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${f1(fx)}" cy="${f1(fy)}" r="${f1(R * 0.95)}"><stop offset="0" stop-color="${lt}"/><stop offset="0.5" stop-color="${base}"/><stop offset="1" stop-color="${dk}"/></radialGradient>`);
    const d = SO.pd(cc); let g = `<path d="${d}" fill="url(#${gid})" stroke="url(#${gid})" stroke-width="${SO.w(0.8)}" stroke-linejoin="round"/>`;
    // bedding: two or three faint straight bands across the face, one direction for the whole lump (never crossing)
    let bd = ''; const dir = P(T([0.04, 0.012, 0.0])), o0 = P(T([0, 0, 0])), dv = V.norm([dir[0] - o0[0], dir[1] - o0[1], 0]), nv = [-dv[1], dv[0]];
    for (let k3 = -9; k3 <= 9; k3++) { if (noise2(k3 * 0.7, fi, 141) < 0.6) continue; const off = (k3 + 0.3 * Math.sin(k3 * 2.1 + fi)) * SO.w(7), c0 = [o0[0] + nv[0] * off, o0[1] + nv[1] * off];
      bd += `<path d="M${f1(c0[0] - dv[0] * 400)} ${f1(c0[1] - dv[1] * 400)} L${f1(c0[0] + dv[0] * 400)} ${f1(c0[1] + dv[1] * 400)}" stroke="${k3 % 2 ? '#8a9298' : '#020203'}" stroke-width="${SO.w(1.1)}" opacity="${k3 % 2 ? f1(0.05 + 0.14 * l) : 0.22}"/>`; }
    g += `<g ${SO.clipTo(f, d)}>${bd}</g>`;
    if (gl > 0.86) { const m0 = [cc.reduce((s2, p2) => s2 + p2[0], 0) / cc.length, cc.reduce((s2, p2) => s2 + p2[1], 0) / cc.length], kz = 0.55;
      g += `<g ${SO.clipTo(f, d)}><path d="${SO.sm(cc.map(([x, y]) => [m0[0] + (x - m0[0]) * kz - (b[2] - b[0]) * 0.12, m0[1] + (y - m0[1]) * kz - (b[3] - b[1]) * 0.14]))}" fill="#e4eaee" opacity="${f1(clamp((gl - 0.86) * 6) * 0.45 * 100) / 100}" filter="url(#${blurF(f, SO.w(1.4), 'gl')})"/></g>`; }
    f.raw(g); });
  // the arrises: every edge between two visible faces drawn whole: a continuous catch-light where it faces the key
  // (tapering out at both ends), a dark crease where it turns away
  { let g = ''; const seen = {};
    for (const v of verts) for (const w of verts) { if (v === w) continue; const sh = v.on.filter(x => w.on.includes(x)); if (sh.length < 2) continue; const key = Math.min(sh[0], sh[1]) + '_' + Math.max(sh[0], sh[1]); if (seen[key]) continue; seen[key] = 1;
      const f1v = faces.find(fc => fc.i === sh[0]), f2v = faces.find(fc => fc.i === sh[1]); if (!f1v || !f2v || f1v.n[2] < 0.01 || f2v.n[2] < 0.01) continue;
      const nm = V.norm(V.add(f1v.n, f2v.n)), l = K.lumOf(nm), A = P(T(v.x)), B = P(T(w.x)), len = Math.hypot(B[0] - A[0], B[1] - A[1]); if (len < SO.w(3)) continue;
      if (l > 0.6) { const gid = `rl6ar${f.o.seed}_${key}`, op = clamp((l - 0.6) * 3) * 0.85;
        f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(B[0])}" y2="${f1(B[1])}"><stop offset="0" stop-color="#d4dce2" stop-opacity="0"/><stop offset="0.25" stop-color="#d4dce2" stop-opacity="${f1(op * 100) / 100}"/><stop offset="0.75" stop-color="#d4dce2" stop-opacity="${f1(op * 100) / 100}"/><stop offset="1" stop-color="#d4dce2" stop-opacity="0"/></linearGradient>`);
        g += `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="url(#${gid})" stroke-width="${SO.w(1.6)}" stroke-linecap="round"/>`; }
      else if (l < 0.42) g += `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="#020203" stroke-width="${SO.w(1.2)}" opacity="0.5"/>`; }
    f.raw(g); }
  };
  // the wire: a closed plane section of the lump, lifted by the wire's radius. Its two ends meet at the lump's right
  // edge (the section's rightmost point on screen) and leave the surface together there, twisting round each other three
  // turns out to the right, sagging a little; the cut tips splay. One strand runs tip -> twist -> round the whole loop
  // -> back to the meeting point; the other runs from the meeting point out along the twist, so there is no gap.
  const wr = 0.00072, Wv = v => W([v[0], -v[1], v[2]]);
  // which side of the lump a surface point is on: the camera-space normal of the face it lies on (the active plane)
  const faceN = p3 => { const d = V.norm(p3); let best = 1e9, nb = PL[0][0]; for (const [n, h] of PL) { const c = V.dot(d, n); if (c > 1e-4 && h / c < best) { best = h / c; nb = n; } } return nb; };
  // a point on the wire is seen if the ray from it toward the camera misses the lump (clipped against every plane)
  const vC = [W([1, 0, 0])[2], -W([0, 1, 0])[2], W([0, 0, 1])[2]];
  const isFront = p3 => { let s0 = 1e-6, s1 = 1e9; for (const [n, h] of PL) { const a2 = V.dot(n, vC), b2 = h - V.dot(n, p3); if (Math.abs(a2) < 1e-9) { if (b2 < 0) return true; continue; } const sv = b2 / a2; if (a2 > 0) s1 = Math.min(s1, sv); else s0 = Math.max(s0, sv); if (s0 > s1) return true; } return s0 > s1; };
  // the first band: a plane section of the lump lifted by the wire's radius; its two ends meet on the front face near
  // the right edge (the rightmost point of the band that still faces us)
  const m = V.norm([0.5, 0.45, 0.74]), e1 = V.norm(V.cross(m, [0, 0, 1])), e2 = V.cross(m, e1);
  const onW = t => { const d = V.norm(V.add(V.mul(e1, Math.cos(t)), V.mul(e2, Math.sin(t)))), r = rOf(d); return V.mul(d, r + wr * 1.15); };
  let t0 = 0, bx = -1e9; for (let t = 0; t < Math.PI * 2; t += 0.005) { const p3 = onW(t), sp = T(p3), nW = Wv(faceN(p3)); if (nW[2] < 0.5 || sp[1] - ctr[1] > -0.006 * u || Math.abs(sp[0] - ctr[0]) > 0.014 * u) continue; const sc = K.lumOf(nW) + nW[2]; if (sc > bx) { bx = sc; t0 = t; } }   // a lit stretch on the upper front, clear of the crossing   // a lit stretch of the front face, toward the right
  const M = onW(t0);
  // the second band crossing it the other way, a closed loop
  const m2 = V.norm([0.0, 0.95, 0.2]), e1b = V.norm(V.cross(m2, [0, 0, 1])), e2b = V.cross(m2, e1b);
  const onW2 = t => { const d = V.norm(V.add(V.mul(e1b, Math.cos(t)), V.mul(e2b, Math.sin(t)))), r = rOf(d); return V.mul(d, r + wr * 1.15); };
  // soft iron, dark grey by reflection (kept dark in the source: the warm grade lifts it), a little rust, a dark band
  const IRW = { smooth: true, specAt: 0.9, sky: '#747a80', sky2: '#a4aab0', mid: '#40454a', hor: '#0e1012', gnd: '#2e3236', gnd2: '#383c40', spec: '#eef2f4' };
  const wireCol = (n, s, ph, p) => { const l = K.lumOf(n); let c = mix(envCol(n, IRW), l > 0.5 ? '#585c60' : '#141618', 0.3); const rs = noise3(p[0] * kk * 0.7, p[1] * kk * 0.7, p[2] * kk * 0.7, 85); if (rs > 0.62) c = mix(c, l > 0.5 ? '#4e4036' : '#221a14', clamp((rs - 0.62) * 4) * 0.6); return c; };
  const back = [], front = [];
  // a band drawn as runs split where it turns behind the lump, each run its own tube (front runs drawn over the lump,
  // back runs under it), so every visible end lies on the lump's outline
  const hull = convexHull(verts.map(v => P(T(v.x)))), inHull = q2 => { let pos = 0, neg = 0; for (let k3 = 0; k3 < hull.length; k3++) { const a2 = hull[k3], b2 = hull[(k3 + 1) % hull.length], c3 = (b2[0] - a2[0]) * (q2[1] - a2[1]) - (b2[1] - a2[1]) * (q2[0] - a2[0]); if (c3 > 0) pos++; else if (c3 < 0) neg++; } return !(pos && neg); };   // inside a convex polygon of either winding
  const band = (pts3, rad) => { const fl = pts3.map(isFront), N3 = pts3.length;
    const ext = fl;
    const runs = []; let cur = [], fr = null; for (let k3 = 0; k3 < N3; k3++) { const p3 = pts3[k3], ff = ext[k3]; if (fr !== null && ff !== fr) { cur.push(p3); runs.push([fr, cur]); cur = [p3]; } else cur.push(p3); fr = ff; } runs.push([fr, cur]);
    for (const [ff, r3] of runs) { if (r3.length < 2) continue; const A = arcOf(r3.map(T)), SSr = { add: (z, d) => (ff ? front : back).push({ z, d }) };
      tube3d(f, SSr, O, s2 => A.at(s2), () => rad, wireCol, { ns: Math.max(8, r3.length * 2), np: 14, ref: () => [0, 0, 1], ink: 2.6, back: 3 }); } };
  band(Array.from({ length: 361 }, (_, k3) => onW(t0 + Math.PI * 2 * k3 / 360)), wr * u);   // a closed loop through the meeting point: the band runs into the twist from both sides
  { let tb2 = 0; for (let t = 0; t < Math.PI * 2; t += 0.01) if (Wv(faceN(onW2(t)))[2] < -0.5) { tb2 = t; break; }   // start the closed loop round the back
    band(Array.from({ length: 321 }, (_, k3) => onW2(tb2 + k3 / 320 * Math.PI * 2)), wr * u * 0.95); }
  // the twist: at the meeting point both ends leave the surface together and wind round each other two and a half
  // turns, lying up and to the right along the face (lifted a little), each strand thinning to its cut tip
  { const nM = faceN(M), tb = V.sub(onW(t0 + 0.01), onW(t0 - 0.01)), tg0 = V.norm(V.cross(nM, tb)), tg = T(tg0)[0] > 0 ? tg0 : V.mul(tg0, -1), outD = V.norm(V.add(tg, V.mul(nM, 0.35))), sA = V.norm(V.cross(outD, nM)), sB = V.cross(outD, sA), Lt = 0.013, turns = 2.2;
    const strand = k => Array.from({ length: 61 }, (_, i2) => { const s2 = i2 / 60, a2 = k * Math.PI + (s2 + 0.07 * Math.sin(s2 * Math.PI * 3)) * Math.PI * 2 * turns, rr = wr * 0.45 * sstep(clamp(s2 / 0.1)), sp2 = s2 > 0.85 ? (s2 - 0.85) / 0.15 * wr * 1.6 * (k ? 1 : -1) : 0; return V.add(V.add(M, V.mul(outD, s2 * Lt)), V.add(V.mul(sA, Math.cos(a2) * rr + sp2), V.mul(sB, Math.sin(a2) * rr))); });
    const Sf = { add: (z, d) => front.push({ z: z + 1e4, d }) };
    for (const k of [0, 1]) { const A = arcOf(crPath(strand(k), 2).map(T)); tube3d(f, Sf, O, s2 => A.at(s2), s2 => wr * u * 0.95 * (1 - 0.3 * s2), wireCol, { ns: 140, np: 12, ref: () => [0, 0, 1], ink: 1.8, back: 3 }); } }
  back.sort((a, b) => a.z - b.z).forEach(x => x.d());
  drawLump();
  // the cracks: the coal split along its cleat in straight breaks with sharp turns; a short second branch splits off
  // the main one at a shallow angle partway down (a fork in the fracture, never a letter). Each gap is a dark wedge:
  // soot-black lips, red-brown walls, a thin bright orange seam only at its bottom; the fire warms the lips round it
  const proj = ([th, ph]) => P(T(V.mul(surfL(th, ph), 1.002)));
  const cracks = [{ cp: [[1.08, 1.12], [1.32, 0.8], [1.22, 0.52], [1.52, 0.2], [1.42, -0.3]], W0: 15 }, { cp: [[1.24, 0.46], [1.5, 0.36], [1.66, 0.12]], W0: 8 }];   // corners turn 25+ degrees where the break crosses a facet edge
  cracks.forEach(({ cp, W0 }, ci) => {
    // straight runs between the projected corners, sampled evenly
    const cs = cp.map(proj), pts = []; for (let k3 = 0; k3 < cs.length - 1; k3++) for (let m3 = 0; m3 < 8; m3++) pts.push([cs[k3][0] + (cs[k3 + 1][0] - cs[k3][0]) * m3 / 8, cs[k3][1] + (cs[k3 + 1][1] - cs[k3][1]) * m3 / 8]); pts.push(cs[cs.length - 1]);
    const n = pts.length, wd = i2 => { const s2 = i2 / (n - 1); return SO.w(W0 * (ci === 1 ? Math.min(1, (1 - s2) / 0.7) * Math.min(1, s2 / 0.08 + 0.35) : Math.min(1, s2 / 0.15, (1 - s2) / 0.22))); };
    // each straight run keeps its own normal, so the sides stay straight
    const runN = k3 => { const d = [cs[k3 + 1][0] - cs[k3][0], cs[k3 + 1][1] - cs[k3][1]], l = Math.hypot(...d) || 1; return [-d[1] / l, d[0] / l]; }, sg0 = (() => { const v = runN(0); return v[0] * -0.8 + v[1] * -0.6 < 0 ? -1 : 1; })();
    // one side for the whole crack; at each corner the two runs' normals are mitred (the sides meet in a sharp corner)
    const nrm = i2 => { const k3 = Math.min(cs.length - 2, Math.floor(i2 / 8)); let v = runN(k3); if (i2 % 8 === 0 && k3 > 0) { const w2 = runN(k3 - 1), b2 = [v[0] + w2[0], v[1] + w2[1]], lb = Math.hypot(...b2) || 1, c2 = Math.max(0.45, (b2[0] * v[0] + b2[1] * v[1]) / lb); v = [b2[0] / lb / c2, b2[1] / lb / c2]; } return [v[0] * sg0, v[1] * sg0]; };
    const side = k => pts.map((p2, i2) => [p2[0] + nrm(i2)[0] * wd(i2) * k, p2[1] + nrm(i2)[1] * wd(i2) * k]);
    const lipA = side(0.5), lipB = side(-0.5), gap = SO.pd([...lipA, ...lipB.slice().reverse()]), seam = side(-0.35), m0 = Math.floor(n * 0.12), m1 = Math.ceil(n * 0.85);
    // the fire's warmth on the lips (from the crack), kept low and close
    f.raw(`<path d="${SO.pd(pts.slice(1, n - 1), false)}" stroke="#6a2808" stroke-width="${f1(SO.w(W0 * 2.4))}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.5" filter="url(#${blurF(f, SO.w(5), 'cu')})"/><path d="${SO.pd(pts.slice(2, n - 2), false)}" stroke="#c05e1a" stroke-width="${f1(SO.w(W0 * 2.2))}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.95" filter="url(#${blurF(f, SO.w(5.5), 'cu')})"/>`);
    // the wedge: soot-black, the far wall (which we look into) red-brown, the near wall black; the thin orange seam at
    // the bottom with a small soft glow
    const wall = (k0, k1, col) => `<path d="${SO.pd([...side(k0), ...side(k1).reverse()])}" fill="${col}"/>`;
    f.raw(`<path d="${gap}" fill="#0a0503" stroke="${INK}" stroke-width="${SO.w(1.6)}" stroke-linejoin="miter"/>`);
    f.raw(`<g ${SO.clipTo(f, gap)}>${wall(0.5, 0.36, '#140604')}${wall(0.36, -0.28, '#4a1a08')}${wall(-0.42, -0.5, '#0c0403')}<path d="${SO.pd(seam.slice(m0, m1), false)}" stroke="#c05e1a" stroke-width="${SO.w(W0 * 0.3)}" fill="none" stroke-linejoin="miter"/></g>`);
    // the near lip's arris: a cool catch-light; ash dusted along the far lip in broken patches
    f.raw(`<path d="${SO.pd(lipB.slice(2, n - 2), false)}" stroke="#8a929a" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.55" transform="translate(0,${SO.w(0.8)})"/>`);
    { const lp = side(0.95), seg = []; for (let i2 = 1; i2 < n - 2; i2++) if (noise2(i2 * 0.35, ci, 129) > 0.45) seg.push(`M${f1(lp[i2][0])} ${f1(lp[i2][1])} L${f1(lp[i2 + 1][0])} ${f1(lp[i2 + 1][1])}`);
      f.raw(`<path d="${seg.join(' ')}" stroke="#8a8e92" stroke-width="${SO.w(4)}" stroke-linecap="round" fill="none" opacity="0.4" filter="url(#${blurF(f, SO.w(1.4), 'ad')})"/>`); } });
  front.sort((a, b) => a.z - b.z).forEach(x => x.d());
  return { noFx: true };
} });

// ---- WITCH BOTTLE (Uncommon: when a card or flask cleanses a hero, the foremost foe gains 1 Hex). A stoneware
// bellarmine bottle, its bearded face, bent pins in the cork. Original look line restored (2026-12-17: a real face on
// an object that has one is allowed): the bellarmine's bearded mask is on the FRONT, the bottle's defining feature.
// 3D (rule 7): a salt-glazed stoneware bellarmine 14 cm tall: a low foot, a round full belly (4.7 cm radius), a
// shoulder sweeping in to a long narrow neck with a rolled collar at the mouth (the long neck sets it apart from the
// Lead Ampoule's gourd); a strap handle opposite the mask (aH = aM + PI), from the neck down to the shoulder, its loop
// showing past the neck at the back right. The applied mask is moulded in relief on the front of the neck where it
// meets the shoulder (centre azimuth aM = PI/2 + 0.42, turned a little to our left so the face is seen at three
// quarters; centre height 9.8 cm), laid in its own arc coordinates (X along the surface, Y up): a domed oval pad
// (2.4 x 3.3 cm, narrowing a little toward the forehead, its features fading toward its rim) standing 2-3 mm proud; a
// heavy, level brow ridge (falling a little at its outer ends: calm, not frowning); two eyeballs in sunken sockets,
// each half-lidded (a heavy upper lid, a little prouder than the ball, over its top third, the glaze pooled along the
// lid's edge), a drilled pupil just under the lid; a long nose ridge swelling to a bulbous tip with two drilled
// nostrils; full cheeks; a curling moustache of two lobes from under the nose; a small slot of a mouth.
// The beard flows from under the mouth down the shoulder onto the belly as a raised wedge of S-curved locks (6 mm
// proud), widest over the shoulder and tapering to a point low on the belly; each lock a rounded ridge lit on its upper
// left, a dark groove between locks. Salt glaze: brown shaded by the form, a fine orange-peel mottle, darker iron
// speckles, glossy (a hard window highlight low on the belly's lit side, searched only on bare glaze so it never
// crosses the beard); the glaze pools dark in every recess of the mask (under the brow, round the eyeballs, along the
// lid edges, the pupils, nostrils, mouth, under the moustache) and thins pale on its crests (brow, lids, nose, cheeks,
// moustache), which is what makes a moulded face read in stoneware. A cork is driven into the mouth, standing 9 mm
// proud, four iron pins pushed into its top and bent over at different heights and angles. Pose {yaw 0, tilt 24, roll 6}.
// Anchors: the body profile prof(y) about the axis; the mask's relief, pools and crests by its arc coordinates (X, Y)
// from (aM, yM); the beard's locks from the mask's chin by (X, y); the mask's pooled-glaze lines (brow underside, lid
// edges, nose side, moustache underside, mouth) laid on the same surface; the handle's two roots on the measured neck
// and shoulder; the cork in the measured mouth; each pin from a point on the cork's top.
// Layers: body (mask and beard relief included, ink, glaze grain, speckles) > the mask region again at a finer mesh >
// beard shadow edge > beard grooves and lit edges > mask pooled-glaze lines > window highlight > handle (masked out
// behind the neck's measured outline) > cork > pins.
def('rl_witch_bottle', { size: 0.15, Yc: 0.065, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 0, tilt: 24, roll: 6 }, W = p => V.rot(p, pose), O = q(0, 0.004), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -y * u, z * u]), rn = K.rngOf(691), dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), k = 1 / (0.01 * u);
  const prof = curve([[0, 0.0262], [0.0028, 0.0285], [0.0055, 0.0278], [0.012, 0.0362], [0.024, 0.0448], [0.038, 0.0472], [0.052, 0.0452], [0.064, 0.04], [0.076, 0.0302], [0.086, 0.0202], [0.095, 0.0152], [0.106, 0.0132], [0.116, 0.0128], [0.124, 0.0136], [0.1275, 0.0162], [0.1325, 0.0166], [0.1345, 0.0152]]);
  const aM = Math.PI / 2 + 0.42, yM = 0.098;
  const G = (x, s) => Math.exp(-(x * x) / (s * s));
  // ---- the mask: relief h (m), pool (glaze pooled dark) and crest (glaze thin and pale) at arc coordinates (X, Y)
  const segD = (X, Y, pts) => { let best = 1e9, bs = 0; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = clamp(((X - ax) * dx + (Y - ay) * dy) / l2);
      const d = Math.hypot(X - ax - dx * t, Y - ay - dy * t); if (d < best) { best = d; bs = (i + t) / (pts.length - 1); } } return [best, bs]; };
  const mous = [-1, 1].map(sg => Array.from({ length: 10 }, (_, i) => { const t = i / 9; return [sg * (0.0010 + 0.0098 * t), -0.0086 - 0.0012 * t - 0.0046 * Math.pow(t, 2.4)]; }));
  const browY = X => 0.0064 - 0.0009 * Math.pow(X / 0.011, 2);   // a level heavy ridge, falling a little at its outer ends
  const maskAt = (X, Y) => {
    const qd = Math.pow(X / (0.0124 - 0.0012 * clamp((Y - 0.004) / 0.01)), 2) + Math.pow((Y + 0.0008) / (Y > 0.004 ? 0.0152 : 0.0168), 2); if (qd > 1.25) return null;
    const pad = sstep(clamp((1.04 - qd) / 0.12)), inF = sstep(clamp((1.0 - qd) / 0.22));
    let h = 0.0013 * pad + 0.0011 * Math.sqrt(Math.max(0, 1 - qd)), pool = 0.35 * clamp(1 - Math.abs(qd - 1.04) / 0.06) * (qd > 0.9 ? 1 : 0), crest = 0;
    // the brow: a heavy, level ridge; the glaze pooled in its shadow below
    const yb = browY(X), br = G(Y - yb, 0.0021) * inF; h += 0.0014 * br; crest += 0.5 * G(Y - yb - 0.0005, 0.0011) * inF; pool += 0.55 * G(Y - (yb - 0.0026), 0.0010) * inF * clamp((0.0105 - Math.abs(X)) / 0.003);
    // the eyes: sunken sockets, round eyeballs in them, each HALF-LIDDED: a heavy upper lid (a dome a little prouder
    // than the ball) covers the ball's top third, its lower edge a gentle downward curve with the glaze pooled under it;
    // the drilled pupil sits just under the lid's edge
    for (const sg of [-1, 1]) { const ex = sg * 0.0049, ey = 0.0011, d = Math.hypot(X - ex, (Y - ey) * 1.12), lidE = ey + 0.0007 - 0.0005 * Math.pow((X - ex) / 0.0024, 2);
      if (d < 0.0036) h -= 0.0012 * (1 - Math.pow(d / 0.0036, 2));
      if (d < 0.0023) { if (Y > lidE) { h += 0.0024 * Math.sqrt(1 - Math.pow(d / 0.0026, 2)); crest += 0.45 * G(Math.hypot(X - ex + 0.0006, Y - lidE - 0.0009), 0.0008); }
        else { h += 0.0019 * Math.sqrt(1 - Math.pow(d / 0.0023, 2)); crest += 0.3 * G(Math.hypot(X - ex + 0.0006, Y - lidE + 0.0006), 0.0006); } }
      if (d < 0.0024) pool += 0.85 * G(Y - lidE + 0.00025, 0.00028);
      pool += 0.8 * G(d - 0.0028, 0.00045);
      h += 0.0009 * G(d - 0.0026, 0.0005) * (Y > ey - 0.0004 ? 1 : 0.25); crest += 0.35 * G(d - 0.0026, 0.0004) * (Y > ey ? 1 : 0);
      const dp = Math.hypot(X - ex - sg * 0.0002, Y - ey + 0.0004); if (dp < 0.0008 && Y < lidE) { h -= 0.0005 * (1 - dp / 0.0008); pool += 0.95 * G(dp, 0.0006); } }
    // the nose: a ridge from between the brows to a bulbous tip, drilled nostrils
    { const t = (0.0036 - Y) / 0.0112; if (t > -0.1 && t < 1.15) { const tt = clamp(t), wN = 0.0013 + 0.0021 * Math.pow(tt, 1.4), hN = (0.0011 + 0.0021 * Math.pow(tt, 1.2) + 0.0008 * G(tt - 0.9, 0.09)) * sstep(clamp((1.12 - t) / 0.14)) * sstep(clamp((t + 0.1) / 0.15));
        h += hN * G(X, wN); crest += 0.6 * G(X + 0.0004, wN * 0.45) * sstep(clamp((1.05 - t) / 0.2)) * clamp(t * 3); }
      for (const sg of [-1, 1]) { const dn = Math.hypot(X - sg * 0.0021, (Y + 0.0074) * 1.3); pool += 0.95 * G(dn, 0.0007); if (dn < 0.0008) h -= 0.0006 * (1 - dn / 0.0008); } }
    // the cheeks
    for (const sg of [-1, 1]) h += 0.0008 * G(Math.hypot(X - sg * 0.0074, Y + 0.0042), 0.0031);
    // the moustache: two curling lobes from under the nose, the glaze pooled along their lower edge
    for (const m of mous) { const [d, s2] = segD(X, Y, m), wd = 0.0017 * (1 - 0.45 * s2); h += 0.0017 * (1 - 0.35 * s2) * G(d, wd); crest += 0.5 * G(d, wd * 0.4) * (1 - s2 * 0.5);
      const [d2] = segD(X, Y + 0.0016, m); pool += 0.45 * G(d2, 0.0006) * (d > wd * 0.6 ? 1 : 0); }
    // the mouth: a short slot under the moustache
    { const mt = G(Y + 0.0121, 0.0006) * sstep(clamp((0.0034 - Math.abs(X)) / 0.0012)); pool += 0.9 * mt; h -= 0.0006 * mt; }
    return { h: h * inF * pad, pool: clamp(pool), crest: clamp(crest) };
  };
  const mXY = (a, y) => [dA(a, aM) * prof(y), y - yM];
  const maskH = (y, a) => { const [X, Y] = mXY(a, y); if (Math.abs(X) > 0.016 || Math.abs(Y) > 0.02) return 0; const m = maskAt(X, Y); return m ? m.h : 0; };
  // ---- the beard: from under the mouth (y 0.0855) down the shoulder to a point low on the belly; locks laid by the arc
  // distance X from the mask's centre line, so the beard is as wide as the face at the chin and spreads over the shoulder
  const yB0 = yM - 0.0122, yB1 = 0.036, wB = t => (0.0092 + 0.0225 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.12)), 0.9)) * (1 - 0.6 * Math.pow(t, 3)), Sx = t => 0.0028 * Math.sin(t * 4.2 - 0.6) - 0.0028 * Math.sin(-0.6);
  const lockAt = (y, a) => { const t = (yB0 - y) / (yB0 - yB1); if (t < 0 || t > 1) return null; const w = wB(t), X = dA(a, aM) * prof(y), da = X - Sx(t); if (Math.abs(da) > w) return null;
    const lk = da / 0.0044 + 0.45 * Math.sin(t * 7 + da * 700), ridge = Math.pow(Math.abs(Math.cos(Math.PI * lk)), 0.7), mass = Math.sqrt(Math.max(0, 1 - Math.pow(da / w, 2))) * sstep(clamp(t / 0.07)) * sstep(clamp((1 - t) / 0.12)); return { ridge, mass }; };
  const beard = (y, a) => { const r = lockAt(y, a); return r ? 0.006 * r.mass * (0.4 + 0.6 * r.ridge) : 0; };
  const rB = (y, a) => prof(y) + beard(y, a) + maskH(y, a);
  const GL = { smooth: true, specAt: 0.93, sky: '#a48468', sky2: '#d8c0a8', mid: '#5a3c26', hor: '#1c120a', gnd: '#3a2618', gnd2: '#46301e', spec: '#fff8f0' };
  const glaze = (n, p, a, y) => { const l = K.lumOf(n);
    let c = l > 0.72 ? mix('#7a5232', '#ae8058', clamp((l - 0.72) / 0.24)) : l > 0.46 ? mix('#4a2e1a', '#7a5232', (l - 0.46) / 0.26) : l > 0.24 ? mix('#22140a', '#4a2e1a', (l - 0.24) / 0.22) : mix('#100804', '#22140a', l / 0.24);
    c = mix(c, envCol(n, GL), 0.25);
    const mo = fbm3(p[0] * k * 0.9, p[1] * k * 0.9, p[2] * k * 0.9, 93);
    // salt-glaze: a fine orange-peel mottle (small pits and lighter flecks) laid over the form's own shading, a faint
    // iron-brown variation at a larger scale (never blotches)
    const op2 = noise3(p[0] * k * 6, p[1] * k * 6, p[2] * k * 6, 94); c = mix(c, op2 > 0.5 ? mix(c, '#d4a478', 0.6) : '#1a0e06', Math.abs(op2 - 0.5) * 0.4);
    c = mix(c, mo > 0.5 ? '#3a2010' : '#9a7048', Math.abs(mo - 0.5) * 0.25);
    // the beard's locks: the glaze pools dark in the grooves and thins pale on the crests
    const lr = lockAt(y, a); if (lr && lr.mass > 0.05) { const m3 = Math.min(1, lr.mass * 2); c = lr.ridge < 0.6 ? mix(c, '#140802', (0.6 - lr.ridge) / 0.6 * 0.85 * m3) : mix(c, '#d49e68', (lr.ridge - 0.6) / 0.4 * 0.5 * m3 * (0.4 + l)); }
    // the mask: glaze pooled dark in its recesses, thin and pale on its crests
    { const [X, Y] = mXY(a, y); if (Math.abs(X) < 0.016 && Math.abs(Y) < 0.02) { const m = maskAt(X, Y); if (m) { c = mix(c, '#120602', m.pool * 0.88); c = mix(c, '#e0ac74', m.crest * 0.55 * (0.35 + l)); } } }
    return c; };
  const body = lathe3(L, rB, 0, 0.1345, 420, 220, () => '#000');
  for (const qd of body.quads) { qd.col = glaze(qd.n, qd.p[0], qd.a, qd.b); }
  // the mask region again at a finer mesh (its features are 1-3 mm), drawn over the body
  const fine = lathe3(L, rB, yM - 0.019, yM + 0.0185, 150, 190, () => '#000', { a0: aM - 1.25, a1: aM + 1.25 });
  for (const qd of fine.quads) { qd.col = glaze(qd.n, qd.p[0], qd.a, qd.b); }
  const bS = (a, y) => { const r = rB(y, a) + 0.0002; return L(r * Math.cos(a), y, r * Math.sin(a)); };
  const bN = (a, y) => { const e = 0.0004, d1 = V.sub(bS(a + e * 20, y), bS(a - e * 20, y)), d2 = V.sub(bS(a, y + e), bS(a, y - e)); let n = V.norm(V.cross(d1, d2)); if (V.dot(n, V.sub(bS(a, y), L(0, y, 0))) < 0) n = V.mul(n, -1); return n; };
  // the handle: a flat strap opposite the mask, from the neck to the shoulder, bowed out
  const aH = aM + Math.PI, hA = [prof(0.112) * 0.96, 0.112], hB = [prof(0.07) * 0.97, 0.07];
  const hp = [[hA[0], hA[1]], [hA[0] + 0.009, 0.1155], [hA[0] + 0.02, 0.109], [0.0372, 0.095], [0.037, 0.082], [hB[0] + 0.002, hB[1] + 0.002]];
  const h3 = line3(hp.map(([r, y]) => [r * Math.cos(aH), y, r * Math.sin(aH)]), W, u, 12);
  const outH = V.norm(W([Math.cos(aH), 0, Math.sin(aH)])), side = V.norm(W([-Math.sin(aH), 0, Math.cos(aH)]));
  // the handle lies behind the neck (opposite the mask): all of it is drawn after the body, masked out where the neck
  // stands between it and the camera (the neck's projected outline above the shoulder), so only the loop that shows past
  // the neck and its root on the back of the shoulder are seen
  const back = [], front = [], SS = { add: (z, d) => front.push({ z, d }) };
  tube3d(f, SS, O, s => h3.at(s), (s, ph) => { const a = 0.0034 * u, b = 0.0062 * u * (1 - 0.15 * Math.sin(Math.PI * s)); return a * b / Math.sqrt(Math.pow(b * Math.cos(ph), 2) + Math.pow(a * Math.sin(ph), 2)); },
    (n, s, ph, p) => glaze(n, p, 0, 0), { ns: 80, np: 24, ref: () => side, ink: 4.5, back: 6 });
  back.sort((a, b) => a.z - b.z).forEach(x => x.d());
  const vis = body.quads.filter(qd => qd.n[2] > -0.01);
  inkUnder(f, O, vis, 5.5); fills(f, O, vis);
  fills(f, O, fine.quads.filter(qd => qd.n[2] > -0.01));
  // salt-glaze pitting (orange peel) and iron speckles: fine grain, then a scatter of small dark specks
  grainOn(f, vis, P, { freq: 0.7, amt: 0.3, amtL: 0.18, seed: 95 });
  { let g = ''; for (let i = 0; i < 70; i++) { const a = Math.PI * (0.05 + 0.9 * rn()), y = 0.006 + rn() * 0.1, n = bN(a, y); if (n[2] < 0.25) continue; const c = P(bS(a, y)), z = SO.w(0.8 + rn() * rn() * 2.2);
      g += `<path d="${SO.pd(Array.from({ length: 5 }, (_, m) => { const t = m / 5 * Math.PI * 2 + rn(); return [c[0] + Math.cos(t) * z, c[1] + Math.sin(t) * z * 0.8]; }))}" fill="#160a04" opacity="${f1((0.5 + 0.4 * rn()) * 100) / 100}"/>`; } f.raw(g); }

  // the beard stands proud: a soft shadow along its right-hand and lower edge on the glaze
  { const ed = []; for (let k3 = 0; k3 <= 50; k3++) { const t = k3 / 50, y = yB0 - t * (yB0 - yB1), a = aM + (Sx(t) - wB(t) * 0.98) / prof(y); ed.push(P(bS(a, y))); }
    f.raw(`<path d="${SO.sm(ed.slice(3), false)}" stroke="#120802" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round" opacity="0.5" transform="translate(${SO.w(2)},${SO.w(2)})" filter="url(#${blurF(f, SO.w(2), 'bsh')})"/>`); }
  // the grooves between the locks: traced on the surface (each follows the S of its locks), a dark line in the groove
  // and the next lock's lit upper-left edge beside it, only where the beard stands proud and faces us
  { let dk = '', lt = ''; for (let m2 = -8; m2 <= 8; m2++) { const run = [], runs = [];
      for (let k3 = 0; k3 <= 60; k3++) { const t = k3 / 60, y = yB0 - t * (yB0 - yB1), X = Sx(t) + 0.0044 * (m2 + 0.5 - 0.25 * Math.sin(t * 9)), a = aM + X / prof(y), h = beard(y, a), n = bN(a, y);
        if (h > 0.0016 && n[2] > 0.08) run.push(P(bS(a, y))); else if (run.length) { if (run.length > 3) runs.push(run.slice()); run.length = 0; } }
      if (run.length > 3) runs.push(run.slice());
      for (const r of runs) { dk += `<path d="${SO.sm(r, false)}" stroke="#140a04" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round" opacity="0.75"/>`; lt += `<path d="${SO.sm(r.map(([x, y2]) => [x + SO.w(2.4), y2 + SO.w(0.8)]), false)}" stroke="#c8925e" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.55"/>`; } }
    f.raw(`<g filter="url(#${blurF(f, SO.w(0.5), 'bg')})">${lt}${dk}</g>`); }
  // the mask's pooled-glaze lines: under the brow, the lid edges, the nose's shaded side, under the moustache, the
  // mouth; each laid on the surface by (X, Y) and drawn only where it faces us
  { const onM = (X, Y) => { const y = yM + Y, a = aM + X / prof(y); return { p: P(bS(a, y)), n: bN(a, y) }; };
    const stroke = (pts, w, col, op) => { const run = []; let g = ''; for (const [X, Y] of pts) { const m = onM(X, Y); if (m.n[2] > 0.12) run.push(m.p); else { if (run.length > 2) g += `<path d="${SO.sm(run, false)}" stroke="${col}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round" opacity="${op}"/>`; run.length = 0; } }
      if (run.length > 2) g += `<path d="${SO.sm(run, false)}" stroke="${col}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round" opacity="${op}"/>`; return g; };
    const line = (fn, n = 24) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
    let g = '';
    for (const sg of [-1, 1]) { g += stroke(line(t => { const X = sg * (0.0012 + 0.0098 * t); return [X, browY(X) - 0.0021]; }), 2.4, '#0e0602', 0.85);
      g += stroke(line(t => { const X = sg * 0.0049 + (t - 0.5) * 0.0044; return [X, 0.0011 + 0.0007 - 0.0005 * Math.pow((X - sg * 0.0049) / 0.0024, 2) - 0.00025]; }), 2, '#0e0602', 0.8); }
    g += stroke(line(t => [0.0016 + 0.0012 * t, 0.002 - 0.0092 * t]), 1.6, '#160a04', 0.55);
    for (const m of mous) g += stroke(m.map(([X, Y]) => [X, Y - 0.0013]), 1.8, '#0e0602', 0.75);
    g += stroke(line(t => [-0.003 + 0.006 * t, -0.0121 - 0.0004 * Math.sin(Math.PI * t)]), 2.2, '#0a0402', 0.9);
    f.raw(`<g filter="url(#${blurF(f, SO.w(0.4), 'ml')})">${g}</g>`); }
  // the glaze's hard window highlight on the belly's lit side, and a small one on the shoulder and the collar
  // the window highlight: on the belly's lit side, searched only on bare glaze (off the beard), so it never crosses it
  { const H = V.norm(V.add(K.L3, [0, 0, 1])), sm = [];
    for (let i = 0; i <= 20; i++) { const y = 0.016 + 0.034 * i / 20; let best = -2, ba = 0; for (let a = Math.PI * 0.5; a < Math.PI * 1.1; a += 0.01) { if (beard(y, a) > 0 || beard(y, a + 0.12) > 0) continue; const dd = V.dot(bN(a, y), H); if (dd > best) { best = dd; ba = a; } } sm.push([y, ba, best]); }
    const pts = sm.filter(v => v[2] > 0.8).map(([y, a]) => P(bS(a, y)));
    if (pts.length > 2) { const n = pts.length; let g = `<path d="${SO.sm(pts, false)}" stroke="#f4dcc4" stroke-width="${SO.w(12)}" fill="none" stroke-linecap="round" opacity="0.4" filter="url(#${blurF(f, SO.w(4.5), 'sg')})"/>`;
      for (let i = 0; i < n - 1; i++) g += `<path d="M${f1(pts[i][0])} ${f1(pts[i][1])} L${f1(pts[i + 1][0])} ${f1(pts[i + 1][1])}" stroke="#fffaf4" stroke-width="${f1(SO.w(0.4 + 4.6 * Math.sin(Math.PI * (i + 0.5) / (n - 1))))}" stroke-linecap="round" opacity="0.9"/>`;
      f.raw(g); } }
  { const ring = y => Array.from({ length: 96 }, (_, i) => { const a = i / 96 * Math.PI * 2; return P(L(Math.cos(a) * (prof(y) + 0.0003), y, Math.sin(a) * (prof(y) + 0.0003))); });
    const lft = [], rgt = []; let top = [], bot = [];
    for (let y = 0.083; y <= 0.1346; y += 0.0015) { const r = ring(y); lft.push(r.reduce((m, p) => p[0] < m[0] ? p : m)); rgt.push(r.reduce((m, p) => p[0] > m[0] ? p : m)); }
    const r1 = ring(0.1345), r0 = ring(0.083), cy1 = r1.reduce((m, p) => m + p[1] / r1.length, 0), cy0 = r0.reduce((m, p) => m + p[1] / r0.length, 0);
    top = r1.filter(p => p[1] <= cy1).sort((p1, p2) => p2[0] - p1[0]); bot = r0.filter(p => p[1] >= cy0).sort((p1, p2) => p1[0] - p2[0]);
    const neck = [...bot, ...rgt, ...top, ...lft.slice().reverse()], mk = `rl6nk${f.o.seed}`;
    f.defs.push(`<mask id="${mk}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="#fff"/><path d="${SO.pd(neck)}" fill="#000"/></mask>`);
    f.raw(`<g mask="url(#${mk})">`); front.sort((a, b) => a.z - b.z).forEach(x => x.d()); f.raw('</g>'); }
  // the cork, driven into the mouth and standing 9 mm proud, its top seen a little from above
  const corkR = curve([[0.127, 0.0114], [0.132, 0.0116], [0.138, 0.0112], [0.1425, 0.0106], [0.1435, 0.0094], [0.1442, 0.006], [0.1445, 0.0]]);
  const cork = lathe3(L, (y, a) => corkR(y) * (1 + 0.04 * Math.sin(a * 2 + 1) + 0.02 * noise2(a * 5, y * 200, 97)), 0.127, 0.1445, 120, 24, (n, a, y) => { const l = K.lumOf(n); return l > 0.6 ? mix('#9a7c58', '#d2b48a', (l - 0.6) / 0.4) : mix('#3e2c1a', '#9a7c58', l / 0.6); });
  const cv = cork.quads.filter(qd => qd.n[2] > -0.01); inkUnder(f, O, cv, 4); fills(f, O, cv);
  { let g = ''; for (const qd of cv) { if (rn() < 0.88) continue; const c = P(qd.p[0]), z = SO.w(0.6 + rn() * 1.6); g += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(z)}" ry="${f1(z * 0.6)}" fill="#2a1a0c" opacity="0.75"/>`; } f.raw(g); }
  // the pins: iron, pushed into the cork's top and bent over (each its own height, bend and direction), round heads
  const PINP = { smooth: true, specAt: 0.88, sky: '#a4acb2', sky2: '#dce2e6', mid: '#545a60', hor: '#16181a', gnd: '#2e3236', gnd2: '#3a3e42', spec: '#ffffff' };
  const pins = [[-0.0045, 0.003, 0.011, 0.009, 2.5, 0.95], [0.005, -0.002, 0.015, 0.008, 0.15, 1.25], [0.0012, 0.0055, 0.007, 0.01, 1.35, 0.75], [-0.001, -0.005, 0.013, 0.006, 3.9, 1.5]];
  const SP = scene();
  for (const [x0, z0, h1, l2, dir, ang] of pins) { const b0 = [x0, 0.1438, z0], b1 = [x0 + 0.0008, 0.1438 + h1, z0], d2 = [Math.cos(dir) * Math.sin(ang), Math.cos(ang), Math.sin(dir) * Math.sin(ang)], b2 = V.add(b1, V.mul(d2, l2));
    const pl = line3([b0, V.add(b0, V.mul(V.sub(b1, b0), 0.6)), b1, V.add(b1, V.mul(d2, 0.002)), b2], W, u, 8);
    tube3d(f, SP, O, s => pl.at(s), () => 0.0006 * u, (n) => envCol(n, PINP), { ns: 40, np: 10, ref: () => [0, 0, 1], ink: 2.4, back: 3 });
    const hc = P(L(...b2)); SP.add(L(...b2)[2] + 0.5, () => f.raw(`<circle cx="${f1(hc[0])}" cy="${f1(hc[1])}" r="${SO.w(4.4)}" fill="#5a6066" stroke="${INK}" stroke-width="${SO.w(1.8)}"/><circle cx="${f1(hc[0] - SO.w(1.3))}" cy="${f1(hc[1] - SO.w(1.3))}" r="${SO.w(1.6)}" fill="#f0f4f6"/>`)); }
  SP.flush();
  return { noFx: true };
} });

// ---- BLACK MIRROR SHARD (Rare: once a round, the first foe whose attack is Dodged or fully Blocked gains 3 Doom).
// Look change: no face (eyes). A blade-like obsidian shard with a rag wound round its base as a grip, a pale streak of
// reflected light.
// 3D (rule 7): a broken scrying mirror of polished obsidian, 17 cm long and 6 mm thick: a broad irregular blade, one
// edge nearly straight (the old break), the other stepped where a flake came off, drawn to a sharp point; below broad
// shoulders a narrow tang (the grip) 4.4 cm long, so it reads as a crude glass knife, never a brush. Its front is the
// polished mirror face; its edges are knapped (a ring of shallow rounded conchoidal flake scars, each its own width,
// dark glossy glass with a short curved catch-light, bright on the lit left edge). The polished face reflects the dark
// room (black, a little lighter toward its upper left), one pale window streak across it on a slant, crisp on its upper
// edge and fading below, and a second dimmer broad reflection low on the blade (no shapes in either).
// Its base is bound in a grip of dirty grey-brown linen wound up it in an uneven overlapping spiral, bunched thicker
// toward the bottom (each turn its own width, its lower edge lying over the turn below with a soft shadow under it),
// stained, a short soft flap of the last strip hanging from the bottom, frayed.
// Pose {yaw 16, tilt 8, roll 38}: the point up and to the right, the mirror face turned a little toward the right.
// Anchors: the blade outline (local metres) and its half-width hw(y) at each height; the bevel ring inset from the
// outline by a varying width; the streak laid on the face's plane; the grip wound round the blade's measured section
// (an ellipse hw(y) plus the rag's bulk); the flap from the grip's lowest turn.
// Layers: back bevels > front bevels (flake scars) > scar catch-lights > mirror face > reflections > grip (ink, wrap,
// shading, weave, grain, turn edges) > flap.
def('rl_black_mirror_shard', { size: 0.2, Yc: 0.055, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 16, tilt: 8, roll: 38 }, W = p => V.rot(p, pose), O = q(0.006, 0.03), P = p => [O[0] + p[0], O[1] + p[1]], rn = K.rngOf(701);
  const L = (x, y, z) => W([x * u, -y * u, z * u]);
  // the blade outline, counter-clockwise from the base left (x right, y up, metres)
  // straight fracture edges with sharp turns (glass breaks in straight runs), a stepped notch where a flake came off
  const ctl = [[-0.0092, -0.032], [0.0086, -0.032], [0.0094, 0.012], [0.0196, 0.022], [0.0262, 0.044], [0.0248, 0.052], [0.0184, 0.06], [0.0108, 0.098], [0.0026, 0.142], [-0.0046, 0.122], [-0.0098, 0.112], [-0.0094, 0.1], [-0.0162, 0.078], [-0.0238, 0.056], [-0.0226, 0.036], [-0.0172, 0.02], [-0.0102, 0.012]];   // a narrow tang under broad shoulders
  const outl = []; for (let i = 0; i < ctl.length; i++) { const a = ctl[i], b = ctl[(i + 1) % ctl.length], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.0008)); for (let k2 = 0; k2 < m; k2++) outl.push([a[0] + (b[0] - a[0]) * k2 / m, a[1] + (b[1] - a[1]) * k2 / m]); }
  outl.push(outl[0]);
  const N = outl.length - 1, th = 0.003;
  // the bevel ring: each outline point pulled in by its own width (the flake scars), sharp edge at mid thickness
  // knapping: the edge is a run of flake scars of different sizes (3 to 8 mm along the edge); each scar is a shallow
  // scallop, so the bevel is widest at a scar's middle and pinches to a ridge between scars
  const scar = [], sid = []; { let i = 0, k3 = 0; while (i < N) { const len = 9 + Math.floor(rn() * 16); for (let m2 = 0; m2 < len && i < N; m2++, i++) { scar.push(m2 / Math.max(1, len - 1)); sid.push(k3); } k3++; } }
  const depthOf = k3 => [0.0018, 0.0026, 0.002, 0.003, 0.0017, 0.0024][k3 % 6] * (0.85 + 0.3 * noise2(k3, 0.3, 103));
  // each scar a shallow rounded scallop: widest at its middle, pinching to a ridge where it meets the next; narrower
  // toward the point so the bevels never cross
  const bevW = i => (0.0003 + depthOf(sid[i]) * Math.pow(Math.sin(Math.PI * scar[i]), 0.6)) * (0.25 + 0.75 * clamp((0.142 - outl[i][1]) / 0.03));
  const inner = outl.slice(0, N).map((p, i) => { const a = outl[(i - 1 + N) % N], b = outl[(i + 1) % N], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, nI = [-d[1] / l, d[0] / l]; return [p[0] + nI[0] * bevW(i), p[1] + nI[1] * bevW(i)]; });
  const GLS = { smooth: true, specAt: 0.99, sky: '#3c434a', sky2: '#5a636c', mid: '#1a1d22', hor: '#060708', gnd: '#0e1012', gnd2: '#121416', spec: '#e8eef4' };   // dark glossy glass: no chrome
  const quads = [];
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, o0 = outl[i], o1 = outl[j], i0 = inner[i], i1 = inner[j];
    for (const sd of [1, -1]) { const p = [L(o0[0], o0[1], 0), L(o1[0], o1[1], 0), L(i1[0], i1[1], sd * th), L(i0[0], i0[1], sd * th)];
      let n = V.norm(V.cross(V.sub(p[2], p[0]), V.sub(p[3], p[1]))); if (V.dot(n, W([0, 0, sd])) < 0) n = V.mul(n, -1);
      // each scar a little dished: its normal tipped by its own noise
      // each scar is dished: its normal swings across it (concave), and each scar is tipped its own way
      const sw = (scar[i] - 0.5) * 0.35, tp = [0.5 * (noise2(sid[i] * 1.7, sd, 105) - 0.5), 0.5 * (noise2(sid[i] * 1.7, sd + 3, 106) - 0.5), 0];
      const ed = V.norm(V.sub(p[1], p[0])); n = V.norm(V.add(V.add(n, V.mul(ed, -sw)), tp));
      quads.push({ p, n, z: p.reduce((s2, q2) => s2 + q2[2], 0) / 4 + sd * 0.5, col: mix(envCol(n, GLS), '#050607', 0.25 * Math.pow(Math.sin(Math.PI * scar[i]), 2)), sd }); } }
  const vis = quads.filter(qd => qd.n[2] > 0);
  const faceD = SO.pd(inner.map(([x, y]) => P(L(x, y, th))));
  // ink: the silhouette (the bevels and the face, filled in ink and stroked wide)
  f.raw(vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(10)}" stroke-linejoin="round"/>`).join('') + `<path d="${faceD}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(10)}" stroke-linejoin="round"/>`);
  fills(f, O, vis.sort((a, b) => a.z - b.z), { cull: 0 });
  // the ridge lines between scars on the lit (left) bevel: a few fine pale lines where a scar's edge catches the light
  // each scar's catch-light: a short curved arc inside the scallop near its middle (its own length), bright on the lit
  // left edge, dim on the right
  { let g2 = ''; const nS = sid[N - 1] + 1; for (let k3 = 0; k3 < nS; k3++) { const idx = []; for (let i = 0; i < N; i++) if (sid[i] === k3) idx.push(i); if (idx.length < 4) continue;
      const lit = outl[idx[0]][0] < 0.004, i0 = idx[Math.floor(idx.length * (0.2 + 0.1 * rn()))], i1 = idx[Math.floor(idx.length * (0.68 + 0.12 * rn()))], pts = [];
      for (let i = i0; i <= i1; i++) { const sc = Math.sin(Math.PI * scar[i]), kk2 = 0.35 + 0.25 * sc; pts.push(P(L(outl[i][0] + (inner[i][0] - outl[i][0]) * kk2, outl[i][1] + (inner[i][1] - outl[i][1]) * kk2, th * kk2))); }
      if (pts.length > 2) g2 += `<path d="${SO.sm(pts, false)}" stroke="${lit ? '#e6ecf2' : '#8a949c'}" stroke-width="${SO.w(lit ? 1.4 : 1)}" fill="none" stroke-linecap="round" opacity="${lit ? 0.85 : 0.45}"/>`; }
    f.raw(g2); }
  // the mirror face: the dark room reflected (a little lighter toward the upper left), then the window streak on a
  // slant, crisp along its upper edge and fading down, and a thinner second streak
  { const b = K.E.bbox(inner.map(([x, y]) => P(L(x, y, th)))), gid = `rl6mf${f.o.seed}`;
    f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="#3a4048"/><stop offset="0.35" stop-color="#181b20"/><stop offset="1" stop-color="#050607"/></linearGradient>`);
    f.raw(`<path d="${faceD}" fill="url(#${gid})"/>`);
    const st = (y0, y1, w, op) => { const A = P(L(-0.03, y0, th)), B = P(L(0.03, y1, th)), A2 = P(L(-0.03, y0 - w, th)), B2 = P(L(0.03, y1 - w, th)), sid = `rl6ms${f.o.seed}_${Math.round(y0 * 1e4)}`;
      f.defs.push(`<linearGradient id="${sid}" gradientUnits="userSpaceOnUse" x1="${f1((A[0] + B[0]) / 2)}" y1="${f1((A[1] + B[1]) / 2)}" x2="${f1((A2[0] + B2[0]) / 2)}" y2="${f1((A2[1] + B2[1]) / 2)}"><stop offset="0" stop-color="#e2e8ee" stop-opacity="${op}"/><stop offset="0.25" stop-color="#b8c2cc" stop-opacity="${op * 0.7}"/><stop offset="1" stop-color="#8a96a2" stop-opacity="0"/></linearGradient>`);
      return `<path d="${SO.pd([A, B, B2, A2])}" fill="url(#${sid})"/>`; };
    f.raw(`<g ${SO.clipTo(f, faceD)}>${st(0.084, 0.056, 0.03, 0.85)}${st(0.104, 0.078, 0.006, 0.55)}${st(0.04, 0.026, 0.02, 0.32)}</g>`);
    // a hard spec line along the face's lit edge (the polish meeting the bevel on the upper left)
    const le = inner.filter(([x, y]) => x < -0.004 && y > 0.045 && y < 0.122).map(([x, y]) => P(L(x + 0.0006, y, th)));
    if (le.length > 2) f.raw(`<path d="${SO.sm(le, false)}" stroke="#ffffff" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.8"/>`); }
  // the grip: linen strips wound round the base in an overlapping spiral (y -0.006 to 0.036)
  const hw = y => { let lo = -1e9, hi = 1e9; for (let i = 0; i < N; i++) { const a = outl[i], b = outl[i + 1]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (x > 0) hi = Math.min(hi, x); else lo = Math.max(lo, x); } } return [lo > -1e8 ? lo : -0.016, hi < 1e8 ? hi : 0.015]; };
  const y0g = -0.033, y1g = 0.013, pitch = t => 0.0068 + 0.0034 * noise2(t * 1.7, 0.5, 112);
  const turns = []; { let y = y1g; while (y > y0g - 0.004) { turns.push(y); y -= pitch(turns.length); } }
  const phaseOf = (y, ang) => { const yy = y + (ang / (Math.PI * 2)) * 0.0085; for (let k = 0; k < turns.length - 1; k++) if (yy <= turns[k] && yy > turns[k + 1]) return [(turns[k] - yy) / (turns[k] - turns[k + 1]), k]; return [0.5, -1]; };
  const LIN = SO.mat('#a49678', 'matte', { lit: '#d8ccae', shade: '#3e3628' });
  const gripF = (ang, y) => { const [lo, hi] = hw(Math.max(-0.031, Math.min(0.011, y))), cx = (lo + hi) / 2, bulk = 0.0018 + 0.0008 * clamp((0.0 - y) / 0.03) + 0.0008 * noise2(ang * 1.5, y * 120, 108), A = (hi - lo) / 2 + bulk, B = th + bulk + 0.0004, [fr] = phaseOf(y, ang);
    const lift = 0.0011 * Math.pow(1 - fr, 1.4) + 0.0005 * noise2(ang * 3, y * 300, 107), ends = Math.min(1, (y - y0g) / 0.003, (y1g - y) / 0.002);
    return L(cx + Math.cos(ang) * (A + lift) * (0.85 + 0.15 * clamp(ends)), y, Math.sin(ang) * (B + lift) * (0.85 + 0.15 * clamp(ends))); };
  const grip = psurf(gripF, 0, Math.PI * 2, y0g, y1g, 160, 90, () => '#000');
  const gc = L(0, (y0g + y1g) / 2, 0);
  // linen: lit by the cylinder's own normal (light on its upper-left side, a clear terminator, reflected light at the
  // far edge), each turn's overlap shading the turn below; stains in soft patches
  for (const qd of grip.quads) { const [lo, hi] = hw(Math.max(-0.031, Math.min(0.011, qd.b))), bk = 0.0018 + 0.0008 * clamp((0.0 - qd.b) / 0.03), A = (hi - lo) / 2 + bk, B = th + bk + 0.0004, nC = V.norm(W([Math.cos(qd.a) / A, 0, Math.sin(qd.a) / B]));
    const ctr = L((lo + hi) / 2, qd.b, 0); if (V.dot(qd.n, V.sub(qd.p[0], ctr)) < 0) qd.n = V.mul(qd.n, -1);
    const [fr, k2] = phaseOf(qd.b, qd.a), l0 = K.lumOf(nC), l = clamp(l0 * 1.1 - 0.05 + 0.15 * (K.lumOf(qd.n) - l0)) * (fr > 0.8 ? 0.7 + 0.3 * (1 - (fr - 0.8) / 0.2) * 0 + 0.3 * 0 + 0.7 * 0 : 1) * (fr > 0.8 ? 0.72 : 1);
    let c = l > 0.55 ? mix('#8e8470', '#cac2aa', clamp((l - 0.55) / 0.35)) : l > 0.3 ? mix('#4e4636', '#8e8470', (l - 0.3) / 0.25) : mix('#221e16', '#4e4636', l / 0.3);
    const stn = fbm3(qd.p[0][0] * 0.03, qd.p[0][1] * 0.03, qd.p[0][2] * 0.03, 109); if (stn > 0.5) c = mix(c, '#3a2a18', clamp((stn - 0.5) * 3) * 0.6);
    if (k2 >= 0 && k2 % 3 === 1) c = mix(c, '#7a6c52', 0.2); qd.col = c; }
  const gv = grip.quads.filter(qd => qd.n[2] > -0.01);
  inkUnder(f, O, gv, 4.5); fills(f, O, gv, { blur: SO.w(0.6) });
  grainOn(f, gv, P, { freq: 1.3, amt: 0.4, amtL: 0.25, seed: 111 });
  // the weave: fine threads running along each strip (a few per turn, wavy, broken), faint
  { let tg = ''; for (let k2 = 0; k2 < turns.length - 1; k2++) for (const fr of [0.28, 0.5, 0.72]) { const pts = []; for (let i2 = 0; i2 <= 60; i2++) { const ang = i2 / 60 * Math.PI * 2, y = turns[k2] - fr * (turns[k2] - turns[k2 + 1]) - (ang / (Math.PI * 2)) * 0.0085 + 0.00012 * Math.sin(i2 * 2.7 + fr * 9); if (y < y0g + 0.001 || y > y1g - 0.0006 || W([Math.cos(ang), 0, Math.sin(ang)])[2] < 0.1) { pts.push(null); continue; } pts.push(P(gripF(ang, y))); }
      let cur = []; const fl = () => { if (cur.length > 3) tg += `<path d="${SO.sm(cur, false)}" stroke="${fr === 0.5 ? '#3a3022' : '#f0e8d0'}" stroke-width="${SO.w(0.8)}" fill="none" opacity="${fr === 0.5 ? 0.35 : 0.3}" stroke-dasharray="${SO.w(6 + 5 * rn())} ${SO.w(2 + 3 * rn())}"/>`; cur = []; };
      for (const pp of pts) { if (pp) cur.push(pp); else fl(); } fl(); }
    f.raw(`<g ${SO.clipTo(f, gv.map(qd => SO.pd(qd.p.map(P))).join(' '))}>${tg}</g>`); }
  // each turn's lower edge: a crisp line with a soft shadow on the turn below
  { let g = '', sh = ''; for (let k2 = 1; k2 < turns.length; k2++) { const pts = []; for (let i = 0; i <= 60; i++) { const ang = i / 60 * Math.PI * 2, y = turns[k2] - (ang / (Math.PI * 2)) * 0.0085; if (y < y0g + 0.001 || y > y1g - 0.0005) continue; const p = gripF(ang, y + 0.0001), nz = W([Math.cos(ang), 0, Math.sin(ang)])[2]; if (nz > -0.1) pts.push(P(p)); else if (pts.length) { pts.push(null); } }
      const runs = []; let cur = []; for (const p of pts) { if (p) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur);
      for (const r of runs) { sh += `<path d="${SO.sm(r, false)}" stroke="#1a140c" stroke-width="${SO.w(4)}" fill="none" opacity="0.45" transform="translate(0,${SO.w(2.2)})"/>`; g += `<path d="${SO.sm(r, false)}" stroke="#2a2016" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round"/>`; } }
    f.raw(`<g ${SO.clipTo(f, gv.map(qd => SO.pd(qd.p.map(P))).join(' '))}><g filter="url(#${blurF(f, SO.w(1.4), 'gs')})">${sh}</g>${g}</g>`); }
  // the loose end: a short soft flap of the last strip hanging straight down from the lowest turn's front (8 mm, the
  // strip's own width), curling a little, its end frayed into a few threads
  { const base0 = gripF(Math.PI * 0.46, y0g + 0.0035), wdir = V.norm(V.sub(gripF(Math.PI * 0.46 + 0.3, y0g + 0.0035), base0)), Lf = 0.0075 * u, Wf = 0.0034 * u;
    const F = (a, t) => { const dn = [0.35 * t * Lf, t * Lf, 0.25 * t * t * Lf], cu = 0.6 * Math.sin(Math.PI * a) * t + 0.3 * Math.sin(a * 9) * t * t; return V.add(V.add(base0, dn), V.add(V.mul(wdir, (a - 0.5) * 2 * Wf * (1 - 0.15 * t)), [0, 0, cu * Wf])); };
    const fl = psurf(F, 0, 1, 0, 1, 8, 14, () => '#000');
    for (const qd of fl.quads) { if (qd.n[2] < 0) qd.n = V.mul(qd.n, -1); const l = K.lumOf(qd.n); qd.col = mix(l > 0.5 ? mix('#8e8470', '#c4bca4', (l - 0.5) * 2) : mix('#3e382a', '#8e8470', l * 2), '#3a2a18', 0.2 * qd.b); }
    inkUnder(f, O, fl.quads, 2.6, -1.1); fills(f, O, fl.quads, { cull: -1.1 });
    const rf = K.rngOf(713), e = Array.from({ length: 7 }, (_, k3) => P(F(0.1 + 0.8 * k3 / 6, 1)));
    f.raw(fibres(rf, e.map(([x, y]) => [x, y, 0.1, 1]), SO.w(5), ['#c8bc9c', '#8a7c60', '#5a4e3a'], 1)); }
  return { noFx: true };
} });

// ---- SUNDIAL GNOMON (Common: a Delayed foe also gains 1 Vulnerable). A bronze sundial blade, snapped off, green with
// age. Bronze (never gold): an olive-yellow old bronze (hue apart from the copper Water-Clock) behaving as metal, as the
// Water-Clock's copper does: each flat face shows the room by reflection, a sweep of light, a hard white spec streak and
// a hard dark reflection band; each edge face a bright gleam at its arris and a darker back half. The blade stands on
// the broken wedge of its dial, so it reads as a sundial and apart from the Astrolabe Hand's plate.
// 3D (rule 7): a cast bronze gnomon plate 9.6 cm long, 5.6 cm high and 4.5 mm thick: a right triangle whose long edge
// is the style (filed straight, worn bright), its upright back edge cut into a scrolled notch with a curl. It stands on
// the noon line of a horizontal dial plate 3.5 mm thick; a wedge of it is left: on the left the dial's round rim
// survives as a clean arc (radius 7.4 cm, 82 degrees of it) with a raised chapter ring just inside it, the rest is a torn break (fresh,
// paler bronze). Eight hour lines fan from the dial's centre to the chapter ring (no numerals). The key light throws the
// blade's shadow across the plate. Verdigris only as crust packed in the hour lines, the scroll's notch and the root
// where the blade meets the plate; a soft tarnish at the faces' edges. Pose {yaw 50, tilt 32, roll -6}.
// Anchors: the dial's centre is the style's foot; the wedge, rim arc, chapter ring and hour lines in the plate's own
// coordinates; the blade on the plate's noon line; the shadow from the blade's outline along the light onto the
// plate's top plane; the crust along each measured cut, the scroll and the root.
// Layers: wedge (ink, walls, edge gleams, bevels, top: reflection, tarnish, hour lines, chapter ring, crust) > shadow >
// blade (ink, walls, edge gleams, bevels, face: reflection, tarnish) > crust in the scroll > wear on the style's arris.
def('rl_sundial_gnomon', { size: 0.15, Yc: 0.03, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 50, tilt: 32, roll: -6 }, W = p => V.rot(p, pose), O = q(0.004, 0.012), P = p => [O[0] + p[0], O[1] + p[1]], rn = K.rngOf(721);
  // olive-yellow old bronze (pre-compensated: the source sits greener than it ends, the warm grade pushes it toward ochre)
  const BRZ = { smooth: true, specAt: 0.92, sky: '#8a8a70', sky2: '#bcbca2', mid: '#4c4a36', hor: '#16160e', gnd: '#323022', gnd2: '#3c3a2a', spec: '#fbfaee' };
  const BRZH = { smooth: false, specAt: 0.9, sky: '#9c9878', sky2: '#d2ceaa', mid: '#5a563c', hor: '#12110a', gnd: '#2e2c1e', gnd2: '#3a3826', spec: '#fffbe8' };
  const shade = (n, kind) => kind === 'front' ? envCol(n, BRZ) : envCol(n, BRZH);
  // a metal edge face: the colour of its reflection, its front half a bright gleam where it faces the key and its back
  // half darker (the edge is rounded by wear, so it turns away from the light behind the arris)
  const edges = (pl3, skip) => { let g2 = ''; for (const fc of pl3.faces) { if (fc.k !== 'wall' || (skip && skip(fc))) continue; const q = fc.p.map(P), l = K.lumOf(fc.n), mA = [(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2], mB = [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2];
      g2 += `<path d="${SO.pd([mA, mB, q[2], q[3]])}" fill="#14130c" opacity="${f1((0.35 + 0.25 * l) * 100) / 100}"/>`; if (l > 0.62) g2 += `<path d="M${f1(q[0][0])} ${f1(q[0][1])} L${f1(q[1][0])} ${f1(q[1][1])}" stroke="#fff8dc" stroke-width="${SO.w(1.4)}" opacity="${f1(clamp((l - 0.62) * 3) * 0.9 * 100) / 100}"/>`; }
    f.raw(g2); };
  // a flat polished face by reflection: a diagonal sweep of sky, a hard white spec streak, then the hard dark band of the
  // room and the ground below it (the water clock's copper, in bronze); a soft tarnish only at its edges
  const metalFace = (d, b, gid, ang, sp) => { const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, R = Math.max(b[2] - b[0], b[3] - b[1]) * 0.6, ca = Math.cos(ang), sa = Math.sin(ang);
    f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(cx - ca * R)}" y1="${f1(cy - sa * R)}" x2="${f1(cx + ca * R)}" y2="${f1(cy + sa * R)}"><stop offset="0" stop-color="#7e7a5c"/><stop offset="${sp - 0.12}" stop-color="#aca888"/><stop offset="${sp - 0.025}" stop-color="#d4d0b0"/><stop offset="${sp - 0.01}" stop-color="#fbf8e4"/><stop offset="${sp + 0.015}" stop-color="#c2be9c"/><stop offset="${sp + 0.1}" stop-color="#6a6646"/><stop offset="${sp + 0.15}" stop-color="#1e1c12"/><stop offset="${sp + 0.27}" stop-color="#2a281a"/><stop offset="1" stop-color="#5e5a3c"/></linearGradient>`);
    f.raw(`<path d="${d}" fill="url(#${gid})"/><g ${SO.clipTo(f, d)}><path d="${d}" fill="none" stroke="#1a180c" stroke-width="${SO.w(9)}" opacity="0.45" filter="url(#${blurF(f, SO.w(3), 'te')})"/></g>`); };
  const tipX = -0.0485, thp = 0.0035 * u;
  // the dial wedge (plate coords X along the noon line from the dial's centre, Yp across; metres), counter-clockwise
  // the dial's round rim survives on the left (th < -0.25: a clean arc of radius 7.4 cm); the rest is the torn break
  const RIM = 0.074, rimEnd = -0.25, Rb0 = th2 => 0.066 + 0.006 * Math.sin(th2 * 7 + 1) + 0.008 * (noise2(th2 * 3, 0.5, 131) - 0.5) - 0.012 * Math.max(0, th2 - 0.7);
  const Rb = th2 => th2 < rimEnd ? RIM : th2 < rimEnd + 0.12 ? RIM + (Rb0(th2) - RIM) * sstep((th2 - rimEnd) / 0.12) : Rb0(th2);
  const wedge = []; for (let i = 0; i <= 40; i++) { const th2 = -1.7 + 2.72 * i / 40, r = Rb(th2) + (th2 > rimEnd + 0.1 && i % 3 === 1 ? (rn() - 0.5) * 0.004 : 0); wedge.push([Math.cos(th2) * r, Math.sin(th2) * r]); }
  wedge.push([-0.006, 0.011], [-0.011, 0.002], [-0.008, -0.009]);
  const Wh = p => W([p[0] + tipX * u, -p[2] + thp / 2, -p[1]]);
    const plt = plate3d(f, O, wedge.map(([x, y]) => [x * u, y * u]), thp, 0.0006 * u, Wh, (n, kind, fc) => kind === 'wall' && fc.i < 40 && Math.atan2(wedge[fc.i][1], wedge[fc.i][0]) > rimEnd + 0.08 ? mix('#c4bc96', '#7a7452', 0.25 + 0.4 * noise2(fc.i * 0.7, 1, 133)) : shade(n, kind), { ink: 5.5 });
  edges(plt, fc => fc.i < 40 && Math.atan2(wedge[fc.i][1], wedge[fc.i][0]) > rimEnd + 0.08);
  const topP = (X, Yp) => Wh([X * u, -Yp * u, thp / 2 + 0.3]), topPts = plt.inn.map(([x, y]) => P(plt.L(x, y, plt.zf))), topD = SO.pd(topPts), tb = K.E.bbox(topPts);
  metalFace(topD, tb, `rl6gp${f.o.seed}`, 0.5, 0.42);
  // the engravings: hour lines fanning from the dial's centre to the chapter ring (no numerals: at icon size they read as dashes)
  { const cut = (pts, w = 2.2) => { const sc = pts.map(([X, Yp]) => P(topP(X, Yp))); return `<path d="${SO.sm(sc.map(([x, y]) => [x + SO.w(0.6), y + SO.w(1.1)]), false)}" stroke="#d0caa0" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.55" stroke-linecap="round"/><path d="${SO.sm(sc, false)}" stroke="#160c06" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round" opacity="0.85"/>`; };
    let g = '', vg = []; const hrs = [-1.5, -1.17, -0.86, -0.56, -0.27, 0.25, 0.53, 0.84];
    // every hour line fans from the dial's centre (the style's foot) and stops at the chapter ring
    for (const h of hrs) { const r1 = Math.min(Rb(h) - 0.012, 0.058), line = [[Math.cos(h) * 0.004, Math.sin(h) * 0.004], [Math.cos(h) * r1, Math.sin(h) * r1]]; g += cut(line, 2.4); vg.push(line); }
    // the raised chapter ring just inside the rim (a low bead: its inner side lit, its outer side in shade), on the
    // surviving arc only
    const ring = (r, ww, col, op) => { const pts = []; for (let k3 = 0; k3 <= 30; k3++) { const h = -1.66 + (rimEnd + 0.02 + 1.66) * k3 / 30; pts.push(P(topP(Math.cos(h) * r, Math.sin(h) * r))); } return `<path d="${SO.sm(pts, false)}" stroke="${col}" stroke-width="${SO.w(ww)}" fill="none" stroke-linecap="round" opacity="${op}"/>`; };
    g += ring(0.0655, 3.2, '#1a180c', 0.7) + ring(0.0632, 2.4, '#c8c4a0', 0.9) + ring(0.0668, 1.6, '#3a3624', 0.8);
    f.raw(`<g ${SO.clipTo(f, topD)}>${g}</g>`);
    // verdigris packed in the cuts (crusty, broken along each line) and along the root where the blade meets the plate
    vg.forEach((ln, li) => vgCrust(f, Array.from({ length: 24 }, (_, k3) => { const t = 0.12 + 0.85 * k3 / 23; return P(topP(ln[0][0] + (ln[1][0] - ln[0][0]) * t, ln[0][1] + (ln[1][1] - ln[0][1]) * t)); }), 3.4, rn, { seed: 21 + li, freq: 0.15, cut: 0.36 }));
    vgCrust(f, Array.from({ length: 40 }, (_, k3) => P(topP(0.004 + 0.088 * k3 / 39, 0.0034))), 5, rn, { seed: 31, freq: 0.1, cut: 0.3 }); }
  // the blade's outline (x right, y up, metres), counter-clockwise: the foot along the plate from the style's foot to
  // the back, up the scrolled back edge, then the style straight back down to its foot
  const foot = []; for (let i = 0; i <= 8; i++) foot.push([tipX + 0.0015 + (0.0432 - tipX - 0.0015) * i / 8, 0.0]);
  const back = crPath([[0.0432, 0.0], [0.0446, 0.008], [0.0418, 0.016], [0.0352, 0.021], [0.0318, 0.028], [0.0332, 0.0356], [0.0378, 0.0372], [0.0392, 0.0336], [0.0368, 0.0318], [0.0372, 0.0406], [0.0428, 0.0468], [0.0448, 0.0556]], 4);
  const outlM = [...foot, ...back.slice(1), [tipX, 0.0012]];
  // the shadow: each outline point carried along the light onto the plate's top plane, filled soft and dark on the top
  { const nP = V.norm(W([0, -1, 0])), P0 = W([0, 0, 0]), Ld = K.L3, sp = outlM.map(([x, y]) => { const pg = W([x * u, -y * u, 0]), t = V.dot(V.sub(pg, P0), nP) / V.dot(Ld, nP); return P(V.sub(pg, V.mul(Ld, t))); });
    f.raw(`<g ${SO.clipTo(f, topD)}><path d="${SO.pd(sp)}" fill="#120a06" opacity="0.5" filter="url(#${blurF(f, SO.w(1.6), 'gs')})"/></g>`); }
  const th = 0.0045 * u, bev = 0.0007 * u;
  const pl = plate3d(f, O, outlM.map(([x, y]) => [x * u, y * u]), th, bev, W, shade, { ink: 5.5 });
  const faceP = (x, y) => W([x * u, -y * u, th / 2 + 0.3]);
  const clipFace = SO.pd(pl.inn.map(([x, y]) => P(pl.L(x, y, pl.zf)))), fb = K.E.bbox(pl.inn.map(([x, y]) => P(pl.L(x, y, pl.zf))));
  edges(pl);
  metalFace(clipFace, fb, `rl6gf${f.o.seed}`, 0.15, 0.36);
  // crust packed in the scroll's notch
  vgCrust(f, back.slice(8, 30).map(([x, y]) => P(faceP(x - 0.0016, y))), 5, rn, { seed: 33, freq: 0.12, cut: 0.3 });
  // the style's arris: the filed edge worn bright along its length (a crisp pale line, broken where crust caught it)
  { const A = back[back.length - 1], B = [tipX, 0.0012]; let g = ''; for (let i = 0; i < 12; i++) { if (i === 4 || i === 9) continue; const t0 = i / 12, t1 = (i + 1.02) / 12, p0 = P(faceP(A[0] + (B[0] - A[0]) * t0, A[1] + (B[1] - A[1]) * t0 - 0.0005)), p1 = P(faceP(A[0] + (B[0] - A[0]) * t1, A[1] + (B[1] - A[1]) * t1 - 0.0005));
      g += `<path d="M${f1(p0[0])} ${f1(p0[1])} L${f1(p1[0])} ${f1(p1[1])}" stroke="#eee8c6" stroke-width="${SO.w(1.6)}" stroke-linecap="butt" opacity="${f1((0.55 + 0.35 * noise2(i * 0.6, 1, 135)) * 100) / 100}"/>`; } f.raw(g); }
  return { noFx: true };
} });

// ---- ALMANAC PAGE (Common: the first Prime each fight is 2 more). A torn, folded almanac page, star tables, a burnt
// corner. The tables are ruled columns of irregular hand-inked figures, kept faint (never rows of identical marks).
// 3D (rule 7): a leaf of rag paper 11 cm wide and 15 cm tall, torn from its book along the left edge (a ragged, fibrous
// tear), folded once down the middle and standing half open (each half turned 20 degrees about the crease, the fold a
// valley toward us), each half curling a little toward its free edge. The right half faces the key (lit), the left half
// is in its shade; its top-left corner is dog-eared, folded down over the page so its bare back shows, and a pale cut
// edge along the top shows the paper's thickness. Printed on it: a red rubric heading over the right half's top (a line
// of hand-inked letters, no readable words), a crescent moon at the left half's head, and under them star tables: thin
// ruled columns and a few cross-rules, each cell a few hand-inked numerals (each digit jittered, its own size and slant)
// or now and then a small hand-drawn star or crescent sign, faint brown-black ink, some cells blank. Foxing in a few small brown spots. The bottom right corner is burnt away: a
// ragged curve where the paper ends in black crumbling char with a broken ember line in it (F8), a brown scorch fading
// in from it. Pose {yaw 22, tilt 16, roll -9}.
// Anchors: everything is laid in the page's own coordinates (s across, t up) and carried through the folded surface
// pg(s, t): the outline (tear, edges, burn line), the tables, the rubric, the moon, the foxing and the scorch band all
// follow the fold and the curl; the dog-ear is the corner triangle reflected across its fold line in the page's metric
// plane. Layers: page halves (ink underlay, shaded fills) > paper grain > tables, rubric, moon (clipped to the page) >
// foxing > scorch band > char edge and embers > outline ink > cut edge > dog-ear's shadow, back face and fold edge.
def('rl_almanac_page', { size: 0.17, Yc: 0.075, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 22, tilt: 16, roll: -9 }, W = p => V.rot(p, pose), O = q(0, 0.0), P = p => [O[0] + p[0], O[1] + p[1]], rn = K.rngOf(731);
  const PW = 0.11, PH = 0.15, fa = 20 * Math.PI / 180;
  // the folded page: s 0..1 across (0 = torn left edge), t 0..1 up
  const pg = (s, t) => { const x = (s - 0.5) * PW, ax = Math.abs(x), z = ax * Math.sin(fa) + 0.011 * Math.pow(ax / (PW / 2), 3) + 0.0012 * Math.sin(t * 5 + s * 3), xx = x * Math.cos(fa); return W([xx * u, -t * PH * u, z * u]); };
  // the burn line: the corner (1, 0) is gone inside a ragged curve
  const burn = (s, t) => { const d = Math.hypot((1 - s) * 1.25, t * 0.95); return d - 0.36 - 0.07 * (noise2(s * 4, t * 4, 117) - 0.5) - 0.035 * (noise2(s * 11, t * 11, 118) - 0.5) - 0.012 * (noise2(s * 30, t * 30, 116) - 0.5); };
  // the outline in page coords: bottom edge to the burn, along the burn, up the right edge, the top, down the tear
  const outl = []; const tear = s => 0.012 * (noise2(s * 30, 0.5, 119) - 0.5) + 0.006 * Math.sin(s * 77);
  for (let i = 0; i <= 30; i++) { const s = i / 30 * 0.62; if (burn(s, 0) > 0) outl.push([s, 0.004 * Math.sin(i)]); }
  { const st = outl[outl.length - 1]; const bpts = []; for (let k2 = 0; k2 <= 80; k2++) { const ang = k2 / 80 * Math.PI / 2; let lo = 0, hi = 0.9; for (let it = 0; it < 30; it++) { const m = (lo + hi) / 2, s = 1 - Math.cos(ang) * m / 1.25, t = Math.sin(ang) * m / 0.95; if (burn(s, t) < 0) lo = m; else hi = m; }
      const m = (lo + hi) / 2, s = 1 - Math.cos(ang) * m / 1.25, t = Math.sin(ang) * m / 0.95; if (s <= 1 && t >= 0 && s >= 0 && t <= 1) bpts.push([s, t]); } outl.push(...bpts); }
  for (let i = 1; i <= 20; i++) { const t = outl[outl.length - 1][1] + (1 - outl[outl.length - 1][1]) * i / 20; outl.push([1 + 0.002 * Math.sin(i * 2), t]); }
  // the top edge runs to the dog-ear's fold, the fold line runs down to the torn edge, then the tear runs down
  const DA = [0.25, 1.0], DB = [0.006, 0.83];   // the fold line of the dog-eared top-left corner (page coords)
  for (let i = 1; i <= 30; i++) { const s2 = 1 - i / 30 * (1 - DA[0]); outl.push([s2, 1 + 0.003 * Math.sin(i * 1.7)]); }
  for (let i = 1; i < 10; i++) outl.push([DA[0] + (DB[0] - DA[0]) * i / 10, DA[1] + (DB[1] - DA[1]) * i / 10]);
  for (let i = 0; i < 34; i++) { const t = DB[1] - i / 34 * DB[1]; outl.push([tear(t) + 0.006, t]); }
  const outlS = outl.map(([s, t]) => P(pg(s, t))), pageD = SO.pd(outlS);
  // the two halves: quads lit by their normals (the curl shades each half across its width)
  const half = (s0, s1) => psurf(pg, s0, s1, 0, 1, 40, 50, () => '#000');
  const PAP = SO.mat('#b8ae98', 'matte', { lit: '#e2dac6', shade: '#5a5242' });
  const qs = [...half(0, 0.5).quads, ...half(0.5, 1).quads];
  for (const qd of qs) { if (qd.n[2] < 0) qd.n = V.mul(qd.n, -1); qd.col = smoothM(PAP, K.lumOf(qd.n)); }
  f.raw(`<path d="${pageD}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(9)}" stroke-linejoin="round"/>`);
  f.raw(`<g ${SO.clipTo(f, pageD)}>`); fills(f, O, qs, { cull: -1.1, blur: SO.w(1.4) }); f.raw('</g>');
  f.raw(`<g ${SO.clipTo(f, pageD)}>`); grainOn(f, qs, P, { freq: 0.8, amt: 0.25, amtL: 0.2, seed: 121 }); f.raw('</g>');
  const ink = (pts, col, w, op) => `<path d="${SO.sm(pts.map(([s, t]) => P(pg(s, t))), false)}" stroke="${col}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
  let g = '';
  // the rubric heading: a line of hand-inked letters in red (each a little stroke group, no readable word), over the right half
  { let s = 0.56; while (s < 0.92) { const h = 0.022 + 0.006 * rn(), w = 0.012 + 0.012 * rn(), t0 = 0.9; const kind = Math.floor(rn() * 4);
      const L2 = kind === 0 ? [[s, t0], [s + w * 0.3, t0 + h], [s + w * 0.7, t0 + h * 0.4], [s + w, t0 + h * 0.9]] : kind === 1 ? [[s, t0 + h], [s + w * 0.2, t0], [s + w * 0.6, t0 + h * 0.6], [s + w, t0 + h * 0.2]] : kind === 2 ? [[s + w * 0.1, t0 + h * 0.9], [s, t0 + h * 0.3], [s + w * 0.5, t0], [s + w, t0 + h * 0.5]] : [[s, t0], [s + w * 0.5, t0 + h], [s + w, t0]];
      g += ink(L2, '#8a2a1c', 1.7, 0.85); s += w + 0.006 + (rn() < 0.2 ? 0.02 : 0); } }
  // a crescent moon printed at the left half's head: two circles in the page's metric plane, inked solid with a pale
  // outline gap, its horns pointing right
  const crescent = (s0, t0, R, op = 0.85, ow = 1.4) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * 0.5 + Math.PI * i / 24 * 1.0 + 0.0; pts.push([s0 + Math.cos(a + Math.PI * 0.0) * R / PW * 0.0 + Math.cos(Math.PI / 2 + Math.PI * i / 24) * R / PW, t0 + Math.sin(Math.PI / 2 + Math.PI * i / 24) * R / PH]); }
      for (let i = 24; i >= 0; i--) { const a = Math.PI / 2 + Math.PI * i / 24; pts.push([s0 + R * 0.38 / PW + Math.cos(a) * R * 0.78 / PW, t0 + Math.sin(a) * R * 0.86 / PH]); }
      return `<path d="${SO.sm(pts.map(([s2, t2]) => P(pg(s2, t2))))}" fill="#2c2014" opacity="${op}" stroke="#2c2014" stroke-width="${SO.w(ow)}" stroke-linejoin="round"/>`; };
  g += crescent(0.36, 0.905, 0.009);
  // the star tables: ruled columns on each half, cross-rules every few rows, each cell a different hand-inked figure
  // hand-inked numerals: each drawn from a rough digit shape, every point jittered, its own slant, size and weight
  const DIG = [[[0.3, 0], [0.32, 1], [0.12, 0.8]], [[0, 0.8], [0.3, 1], [0.6, 0.75], [0, 0], [0.62, 0.02]], [[0, 0.9], [0.5, 1], [0.25, 0.55], [0.6, 0.3], [0.3, 0], [0, 0.1]], [[0.45, 0], [0.45, 1], [0, 0.35], [0.65, 0.35]],
    [[0.55, 1], [0.05, 1], [0, 0.55], [0.5, 0.5], [0.55, 0.15], [0.05, 0]], [[0.5, 1], [0.05, 0.4], [0.2, 0], [0.55, 0.2], [0.4, 0.5], [0.05, 0.35]], [[0, 1], [0.6, 1], [0.2, 0]], [[0.55, 0.6], [0.2, 0.5], [0.1, 0.8], [0.4, 1], [0.55, 0.7], [0.45, 0]]];
  const figure = (s, t, sz) => { const d = DIG[Math.floor(rn() * DIG.length)], sl = 0.15 + 0.2 * rn(), sc = sz * (0.85 + 0.3 * rn()), asp = PH / PW;
    return ink(d.map(([x, y]) => [s + (x + sl * y + (rn() - 0.5) * 0.12) * sc * asp * 0.55, t + (y + (rn() - 0.5) * 0.1) * sc]), '#3a2c1c', 1 + 0.4 * rn(), 0.36 + 0.16 * rn()); };
  // a hand-drawn five-point star (an outline, each point its own length), for the star tables' signs
  const star = (s0, t0, R) => { const pts = []; const rot = rn() * 1.2; for (let k3 = 0; k3 < 10; k3++) { const a = rot + k3 / 10 * Math.PI * 2, r = (k3 % 2 ? 0.42 : 1) * R * (0.85 + 0.3 * rn()); pts.push([s0 + Math.cos(a) * r / PW, t0 + Math.sin(a) * r / PH]); }
    return `<path d="${SO.pd(pts.map(([s2, t2]) => P(pg(s2, t2))))}" fill="none" stroke="#3a2c1c" stroke-width="${SO.w(1.1)}" stroke-linejoin="round" opacity="0.6"/>`; };
  for (const [s0, s1, cols] of [[0.08, 0.46, 4], [0.55, 0.95, 4]]) { const tTop = 0.82, tBot = 0.1, cw = (s1 - s0) / cols;
    for (let c2 = 0; c2 <= cols; c2++) { const s = s0 + c2 * cw + 0.002 * Math.sin(c2 * 3); g += ink([[s, tTop + 0.01], [s + 0.002, (tTop + tBot) / 2], [s, tBot]], '#3a2a18', c2 === 0 || c2 === cols ? 1.4 : 0.9, 0.45); }
    g += ink([[s0, tTop + 0.01], [s1, tTop + 0.012]], '#3a2a18', 1.3, 0.5);
    let t = tTop - 0.03, row = 0; while (t > tBot + 0.01) { for (let c2 = 0; c2 < cols; c2++) { if (rn() < 0.1) continue; const nf = 1 + Math.floor(rn() * 2.4); const kind = rn(); if (kind < 0.13) g += star(s0 + c2 * cw + cw * (0.35 + 0.3 * rn()), t + 0.008, 0.002 + 0.0008 * rn()); else if (kind < 0.19) g += crescent(s0 + c2 * cw + cw * (0.3 + 0.3 * rn()), t + 0.008, 0.0016 + 0.0005 * rn(), 0.42, 0.6); else for (let k2 = 0; k2 < nf; k2++) g += figure(s0 + c2 * cw + 0.016 + k2 * 0.021 + rn() * 0.003, t, 0.017 + 0.004 * rn()); }
      row++; if (row % 4 === 0) g += ink([[s0, t - 0.009], [s1, t - 0.008]], '#3a2a18', 0.8, 0.35); t -= 0.034 + 0.004 * rn(); } }
  // foxing: a few small brown spots, each irregular
  for (let i = 0; i < 9; i++) { const s = 0.05 + 0.9 * rn(), t = 0.05 + 0.9 * rn(), c = P(pg(s, t)), z = SO.w(1.5 + rn() * 3.5); g += `<path d="${SO.pd(Array.from({ length: 6 }, (_, m) => { const a = m / 6 * Math.PI * 2 + rn(); return [c[0] + Math.cos(a) * z * (0.6 + 0.6 * rn()), c[1] + Math.sin(a) * z * (0.6 + 0.6 * rn())]; }))}" fill="#7a5a34" opacity="${f1((0.2 + 0.3 * rn()) * 100) / 100}"/>`; }
  // the crease: a darker valley line and a lit ridge beside it
  g += ink([[0.5, 0.0], [0.5, 1.0]], '#4a4232', 2.2, 0.55) + ink([[0.507, 0.02], [0.507, 0.98]], '#f2ecda', 1.2, 0.5);
  f.raw(`<g ${SO.clipTo(f, pageD)}>${g}</g>`);
  // the burn: a brown scorch fading in from the burn line, then the char band at the very edge (black, crumbling), a
  // broken ember line along part of it and a few ember flecks (F8)
  // points along the curve where burn(s, t) = c(angle) (the burn line is c = 0)
  const burnCurve = (c) => { const out = []; for (let k2 = 0; k2 <= 90; k2++) { const ang = k2 / 90 * Math.PI / 2, cc = c(ang); let lo = 0, hi = 1.2; for (let it = 0; it < 30; it++) { const m = (lo + hi) / 2, s2 = 1 - Math.cos(ang) * m / 1.25, t2 = Math.sin(ang) * m / 0.95; if (burn(s2, t2) < cc) lo = m; else hi = m; }
      const m = (lo + hi) / 2, s2 = 1 - Math.cos(ang) * m / 1.25, t2 = Math.sin(ang) * m / 0.95; if (s2 <= 1.001 && t2 >= -0.001) out.push([s2, t2]); } return out; };
  { const edge = burnCurve(() => 0), charIn = burnCurve(a => 0.022 + 0.022 * noise2(a * 9, 2, 123) + 0.01 * noise2(a * 25, 3, 124)), scorch = burnCurve(a => 0.06 + 0.03 * noise2(a * 5, 4, 125));
    const S2 = pts => pts.map(([s2, t2]) => P(pg(s2, t2)));
    const charD = SO.pd([...S2(edge), ...S2(charIn).reverse()]), scD = SO.pd([...S2(edge), ...S2(scorch).reverse()]);
    // the scorch: brown, darkening toward the char (soft), then the char band itself: black-brown, crazed, flaky
    f.raw(`<g ${SO.clipTo(f, pageD)}><path d="${scD}" fill="#7a4a20" opacity="0.5" filter="url(#${blurF(f, SO.w(4), 'sc')})"/><path d="${SO.sm(S2(charIn), false)}" stroke="#4a2810" stroke-width="${SO.w(9)}" fill="none" opacity="0.7" filter="url(#${blurF(f, SO.w(2.5), 'sc')})"/><path d="${charD}" fill="#1a0e08"/></g>`);
    // crazing: short cracks across the char, and pale ash flakes curling at its outer edge
    let cg = ''; const E = S2(edge), CI = S2(charIn);
    for (let i = 3; i < E.length - 3; i += 2) { if (rn() < 0.5) continue; const a = E[i], b = CI[Math.min(CI.length - 1, i + (rn() < 0.5 ? -1 : 1))], m = [(a[0] + b[0]) / 2 + (rn() - 0.5) * SO.w(3), (a[1] + b[1]) / 2 + (rn() - 0.5) * SO.w(3)];
      cg += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(m[0])} ${f1(m[1])} L${f1(b[0])} ${f1(b[1])}" stroke="#4e3a2a" stroke-width="${SO.w(0.9)}" fill="none" opacity="0.8"/>`; }
    for (let i = 2; i < E.length - 2; i++) { if (rn() < 0.75) continue; const a = E[i], z = SO.w(1.2 + rn() * 2.2); cg += `<path d="${SO.pd(Array.from({ length: 5 }, (_, m) => { const t3 = m / 5 * Math.PI * 2 + rn(); return [a[0] + Math.cos(t3) * z, a[1] + Math.sin(t3) * z * 0.6]; }))}" fill="${rn() < 0.6 ? '#6a6460' : '#8a847e'}" opacity="0.85"/>`; }
    // the broken ember line: runs of orange along the burn edge, a few flecks inside the char
    for (let i = 2; i < E.length - 3; i++) { if (noise2(i * 0.25, 7, 127) < 0.55) continue; const a = E[i], b = E[i + 1]; cg += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="#c05e1a" stroke-width="${SO.w(1.8)}" stroke-linecap="round"/>`; }
    for (let i = 0; i < 6; i++) { const j = Math.floor(rn() * (E.length - 1)), a = E[j], b = CI[j], tt = 0.2 + rn() * 0.5, c = [a[0] + (b[0] - a[0]) * tt, a[1] + (b[1] - a[1]) * tt]; cg += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${SO.w(0.8 + rn() * 0.8)}" fill="#c05e1a"/>`; }
    f.raw(`<g ${SO.clipTo(f, pageD)}>${cg}</g>`); }
  // the page's outline: thin ink, the torn left edge a paler fibrous lip
  f.raw(`<path d="${pageD}" fill="none" stroke="${INK}" stroke-width="${SO.w(3)}" stroke-linejoin="round"/>`);
  // the paper's thickness: a pale cut edge just inside the top and right edges, a dark line under it
  { const te = []; for (let i = 0; i <= 30; i++) te.push(P(pg(1 - i / 30 * (1 - DA[0]), 0.994))); const re = []; for (let i = 0; i <= 16; i++) re.push(P(pg(0.994, 1 - i / 16 * 0.45)));
    f.raw(`<path d="${SO.sm(te, false)}" stroke="#f4eedc" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.85"/><path d="${SO.sm(re, false)}" stroke="#d8d0b8" stroke-width="${SO.w(1.3)}" fill="none" opacity="0.7"/>`); }
  // the dog-ear: the top-left corner folded down over the page along the fold line (its triangle reflected across the
  // line in the page's metric plane), its back face shown (bare, a little darker and yellower, no print), a soft
  // shadow under it on the page, a lit fold edge
  { const M2 = ([s2, t2]) => [s2 * PW, t2 * PH], Mi = ([x, y]) => [x / PW, y / PH], A = M2(DA), B = M2(DB), d = [B[0] - A[0], B[1] - A[1]], dl = Math.hypot(...d), e = [d[0] / dl, d[1] / dl];
    const refl = p2 => { const v = [p2[0] - A[0], p2[1] - A[1]], k3 = v[0] * e[0] + v[1] * e[1], pr = [A[0] + e[0] * k3, A[1] + e[1] * k3]; return [2 * pr[0] - p2[0], 2 * pr[1] - p2[1]]; };
    const corner = [DA, [0.12, 1.003], [0.0, 1.0], [0.004, 0.93], DB].map(p2 => Mi(refl(M2(p2)))).map(([s2, t2]) => [s2 + 0.004, t2]);
    const cS = corner.map(([s2, t2]) => P(pg(s2, t2))), cD = SO.pd(cS);
    f.raw(`<g ${SO.clipTo(f, pageD)}><path d="${cD}" fill="#2a2216" opacity="0.4" transform="translate(${SO.w(3)},${SO.w(4)})" filter="url(#${blurF(f, SO.w(2.4), 'de')})"/></g>`);
    const b = K.E.bbox(cS), gid = `rl6de${f.o.seed}`; f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(cS[0][0])}" y1="${f1(cS[0][1])}" x2="${f1(cS[2][0])}" y2="${f1(cS[2][1])}"><stop offset="0" stop-color="#e2d6b4"/><stop offset="1" stop-color="#a89878"/></linearGradient>`);
    f.raw(`<path d="${cD}" fill="url(#${gid})" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><path d="M${f1(cS[0][0])} ${f1(cS[0][1])} L${f1(cS[4][0])} ${f1(cS[4][1])}" stroke="#fbf6e6" stroke-width="${SO.w(1.6)}" opacity="0.9" transform="translate(${SO.w(1)},${SO.w(1)})"/>`); }
  { const te = outl.slice(outl.length - 32, outl.length - 2).map(([s, t]) => P(pg(s + 0.006, t))); f.raw(`<path d="${SO.sm(te, false)}" stroke="#efe6d0" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.7"/>`); }
  return { noFx: true };
} });
