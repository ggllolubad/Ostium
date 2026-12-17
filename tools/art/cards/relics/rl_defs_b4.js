// Batch 4 relics: Alms Dish, Rusted Gate Key, Church Nail, Mason's Plumb-Bob, Iron Hinge, Scold's Bridle, Wall Rivet and
// Fencer's Cuff (general relics: the iron, lead, brass and leather of the abbey and the road, worn and used). Built as
// the batch-1 to batch-3 examples are: each object made real in 3D (camera space px: x right, y down, z toward the
// camera), lit by the key light (upper left, toward us) and projected; polished metal coloured by what it reflects
// (K.envCol); old beaten iron in a soft, broken tone with hard light only on its arrises (F30); natural forms shaded by
// their real normals. Every relic is turned off straight-on.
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
const blurF = (f, sd, tag = 'b') => { const id = `rl4${tag}${f.o.seed}_${(f._rl4b = (f._rl4b || 0) + 1)}`; f.defs.push(`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`); return id; };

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
    S.add(zc + (o.dz || 0), () => { let g = '', fl = ''; for (const qd of qs.filter(x => x.gz > -0.02).sort((a, b) => a.z - b.z)) { const pc = V.mul(V.add(qd.p3[0], qd.p3[2]), 0.5), c = col(qd.n, qd.s, qd.ph, pc), d = SO.pd(qd.p3.map(P)); g += `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.3)}" stroke-linejoin="round"/>`; if (o.flake) fl += o.flake(qd.p3.map(P), qd.n, pc, qd.s, qd.ph); } f.raw(g + fl); });
  }
  return { FR, pt, nrm, P, NS, NP };
}
// a quad list drawn as one solid (from the batch-3 file): an ink underlay (every visible facet filled in ink and
// stroked wide), then the facets far to near. quads: { p: [[x, y, z] px about O] x4, n, col, z }.
function mesh(f, O, quads, o = {}) {
  const P = p => [O[0] + p[0], O[1] + p[1]], vis = quads.filter(qd => qd.n[2] > (o.cull ?? -0.01)), inkW = SO.w(o.ink || 5.5);
  let g = '', k = '';
  if (!o.noInk) for (const qd of vis) k += `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${f1(inkW * 2)}" stroke-linejoin="round"/>`;
  let fl = ''; for (const qd of vis.sort((a, b) => a.z - b.z)) { const d = SO.pd(qd.p.map(P)); g += `<path d="${d}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.3)}" stroke-linejoin="round"/>`; if (o.flake) fl += o.flake(qd.p.map(P), qd.n, qd.p[0]); }
  f.raw(k + g + fl);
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
  const cid = `rl4gc${f.o.seed}_${(f._rl4g = (f._rl4g || 0) + 1)}`, fid = cid + 'f', fid2 = cid + 'g', bb = K.E.bbox(qs.flatMap(qd => qd.p.map(P)));
  f.defs.push(`<clipPath id="${cid}">${qs.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`);
  f.defs.push(`<filter id="${fid}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${o.freq || 0.22}" numOctaves="2" seed="${o.seed || 5}"/><feColorMatrix values="0 0 0 0 ${o.dk || 0.06}  0 0 0 0 ${o.dk2 || 0.04}  0 0 0 0 ${o.dk3 || 0.03}  0 0 0 -2.6 1.45"/></filter>`);
  f.defs.push(`<filter id="${fid2}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${o.freq || 0.22}" numOctaves="2" seed="${(o.seed || 5) + 31}"/><feColorMatrix values="0 0 0 0 ${o.lt || 0.92}  0 0 0 0 ${o.lt2 || 0.86}  0 0 0 0 ${o.lt3 || 0.76}  0 0 0 -2.8 1.38"/></filter>`);
  f.raw(`<g clip-path="url(#${cid})"><rect x="${f1(bb[0])}" y="${f1(bb[1])}" width="${f1(bb[2] - bb[0])}" height="${f1(bb[3] - bb[1])}" filter="url(#${fid})" opacity="${o.amt ?? 0.55}"/><rect x="${f1(bb[0])}" y="${f1(bb[1])}" width="${f1(bb[2] - bb[0])}" height="${f1(bb[3] - bb[1])}" filter="url(#${fid2})" opacity="${o.amtL ?? 0.25}"/></g>`);
  return cid;
}

// ---- THE CHURCH NAIL (Common: Thorns damage also lays 1 Bleed). A big square-headed iron nail, bent, dried blood on its
// point. Kept a big bent nail ALONE (the Coffin Nail stands in a board).
// 3D (rule 7): a hand-forged spike 15 cm long, square in section (1.8 cm across under the head), its four faces a little
// crowned and covered in flat hammer facets (each blow one plane: crisp tone steps along each face), tapering to a point; bent 40 degrees at 58% of its length (it was drawn out of a door); a
// square head 3.3 cm across and 0.8 cm thick, its top forged into a four-sided pyramid (four clear flat faces meeting at
// a near-centred apex). It lies along a diagonal: the head upper left and nearest, its pyramid facing up-left into the
// key, the shank running right and away, bent down at the point (pose yaw 36, tilt 22, roll 28). Dark old forged iron
// (F30): a soft broken tone, hard light only along the lit arrises and the head's lit rim and ridges; rust patches with
// ink-grain flakes (F34) in the bend and under the head; dried blood, a brown-black crust with a dull red sheen, caked
// over the point and ending up the shank in a ragged tide line where it flakes (chips lifting, bare iron between), with
// two runs along two arrises.
// Anchors: the shank from the centre line C(s) (head at s 0, point at 1) and its section frame; the head on s 0 in the
// same frame (its underside meeting the shank); blood and rust laid per facet by s and angle. Layers: shank slices and
// the head, depth-sorted (ink underlay per slice; one for the head) > the head's top rim and ridge lines > arris
// highlights along the shank (only where bare iron).
def('rl_church_nail', { size: 0.17, Yc: 0.08, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const S = scene(), pose = { yaw: 36, tilt: 22, roll: 28 }, rng = K.rngOf(11), W = p => V.rot(p, pose), O = q(0.0, 0.085);
  const Lr = 0.15, sb = 0.58, bend = 40 * Math.PI / 180;
  // the centre line in the nail's own frame (metres; x along the nail, y down), bent down in the x-y plane after sb
  const cl = []; { let p = [0, 0], a = 0; const n = 200; for (let i = 0; i <= n; i++) { const s = i / n; cl.push([p[0], p[1], 0]); const t = clamp((s - sb) / 0.12); a = bend * sstep(t); p = [p[0] + Math.cos(a) * Lr / n, p[1] + Math.sin(a) * Lr / n]; } }
  const A = arcOf(cl), c0 = A.at(0.5);
  const C = s => { const p = A.at(s); return W([(p[0] - c0[0] - 0.01) * u, (p[1] - c0[1] + 0.01) * u, p[2] * u]); };
  const half = s => (s < 0.72 ? 0.0088 - 0.0028 * s / 0.72 : 0.006 * Math.pow(Math.max(0, 1 - (s - 0.72) / 0.28), 0.8)) * u + SO.w(0.5);
  const ph0 = -Math.PI / 4, sq = (ph) => { const c = Math.abs(Math.cos(ph - ph0)), s2 = Math.abs(Math.sin(ph - ph0)); return 1 / Math.pow(Math.pow(c, 12) + Math.pow(s2, 12), 1 / 12); };
  const ham = (s, ph) => { const fi = Math.floor(((ph - ph0) / (Math.PI / 2) + 8.5)); return 1 + 0.11 * (noise2(s * 11, fi * 3.1, 7) - 0.5) + 0.05 * (noise2(s * 31, fi * 1.7, 9) - 0.5); };
  const crown = ph => { const a = ((ph - ph0 + Math.PI / 4) % (Math.PI / 2) + Math.PI / 2) % (Math.PI / 2) - Math.PI / 4, t = Math.tan(a); return 1 + 0.1 * (1 - t * t); };
  const rad = (s, ph) => half(s) * sq(ph) * crown(ph) * ham(s, ph);
  // blood: caked over the point, thinning up the shank in a ragged tide line; one run along the lower arris
  const tideAt = ph => 0.74 + 0.07 * (noise2(ph * 3, 1.3, 21) - 0.5) * 2 + 0.03 * Math.sin(ph * 5);
  const blood = (s, ph, p) => { const tide = tideAt(ph);
    const dph = Math.atan2(Math.sin(ph - ph0 - Math.PI * 0.75), Math.cos(ph - ph0 - Math.PI * 0.75)), dph2 = Math.atan2(Math.sin(ph - ph0 - Math.PI * 0.25), Math.cos(ph - ph0 - Math.PI * 0.25));
    const run = (Math.abs(dph) < 0.16 * (1 - (0.74 - s) / 0.2) && s > 0.54) || (Math.abs(dph2) < 0.12 * (1 - (0.74 - s) / 0.1) && s > 0.64) ? 1 : 0;
    return s > tide || run ? 1 : 0; };
  const k = 1 / (0.012 * u);
  // hammer facets: the shank's faces are a patchwork of flat blows, each one plane (its normal tipped its own way), so the
  // tone changes in crisp steps along each face
  const facet = (n, s, ph) => { const fi = Math.floor(((ph - ph0) / (Math.PI / 2) + 8.5)), ci = Math.floor(s * 17 + fi * 0.37 + 0.6 * noise2(s * 6, fi, 13)); return V.norm(V.add(n, [0.4 * (hash3(ci, fi, 1, 5) - 0.5), 0.4 * (hash3(ci, fi, 2, 5) - 0.5), 0.25 * (hash3(ci, fi, 3, 5) - 0.5)])); };
  const col = (n0, s, ph, p) => { const n = facet(n0, s, ph), io = { k, rust: 0.2, seed: 11, dark: 0.22, rustLift: 0.35, rustBias: (pp, nn) => (s > 0.52 && s < 0.74 ? 0.1 : 0) + (s < 0.07 ? 0.14 : 0) - 0.08 * Math.max(0, K.lumOf(nn) - 0.6) * 3 }; let c = ironCol(n, p, io);
    if (blood(s, ph, p)) { const l = K.lumOf(n), bn = noise3(p[0] * k * 3, p[1] * k * 3, p[2] * k * 3, 41), fl = noise3(p[0] * k * 5, p[1] * k * 5, p[2] * k * 5, 43), nearTide = s < tideAt(ph) + 0.06;
      if (!(nearTide && fl > 0.66)) { c = l > 0.5 ? mix('#3e120c', '#6a1e14', (l - 0.5) * 2) : mix('#140504', '#3e120c', l * 2); if (bn > 0.62) c = mix(c, '#2a0c08', 0.5); if (l > 0.82 && bn < 0.4) c = mix(c, '#9a5a4c', 0.4); } }
    return c; };
  // the blood's flaking edge: chips of dried crust lifting along the tide line (a dark chip with a lit upper edge), and the
  // shank's rust grain (ink flakes, F34)
  const ro = { k, rust: 0.2, seed: 11, rng, flakes: 0.1 };
  const flake = (pts2, n, p, s, ph) => { if (s > tideAt(ph) - 0.03 && s < tideAt(ph) + 0.07 && n[2] > 0.45 && rng() < 0.2) { const c = pts2[0], z = SO.w(1.2 + rng() * 1.8), a0 = rng() * 3;
      const sh = Array.from({ length: 6 }, (_, i2) => { const a2 = a0 + i2 / 6 * Math.PI * 2, rr = z * (0.5 + 0.6 * rng()); return [c[0] + Math.cos(a2) * rr, c[1] + Math.sin(a2) * rr * 0.7]; });
      return `<path d="${SO.pd(sh)}" fill="#1e0a06" stroke="#0a0402" stroke-width="${SO.w(0.8)}"/><path d="${SO.pd(sh.slice(3), false)}" stroke="#7a4434" stroke-width="${SO.w(1)}" fill="none"/>`; }
    return s < tideAt(ph) - 0.05 ? rustFlakes(pts2, n, p, ro) : ''; };
  const tb = tube3d(f, S, O, C, rad, col, { ns: 380, np: 72, ref: () => [0, 0, 1], ink: 5.5, relief: 1, flake });
  // the head: a square block on s 0 (its half-width hw, thickness ht) with a low hammered pyramid on its top
  const F0 = tb.FR[0], hw = 0.0165 * u, ht = 0.008 * u, ap = 0.0105 * u, T = F0.T, Nn = F0.N, Bn = F0.B;
  const rotq = (a, b) => { const c = Math.cos(ph0), s2 = Math.sin(ph0); return V.add(V.mul(Nn, a * c - b * s2), V.mul(Bn, a * s2 + b * c)); };
  const base = V.add(F0.c, V.mul(T, 0.002 * u)), top = V.sub(base, V.mul(T, ht)), apex = V.add(V.sub(top, V.mul(T, ap)), rotq(-0.2 * hw, 0.15 * hw));
  const cor = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => [a * hw * (1 + 0.05 * a * b), b * hw]);
  const bot = cor.map(([a, b]) => V.add(base, rotq(a * 0.96, b * 0.96))), tp = cor.map(([a, b]) => V.add(top, rotq(a, b)));
  // the sides: four quads, a little irregular from the hammer; the top: a height field over the square (a low pyramid
  // with an off-centre apex, its four facets meeting in crisp ridges, dimpled by hammer blows)
  const ctr = V.mul(V.add(base, top), 0.5), sideQ = [];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, pp = [bot[i], bot[j], tp[j], tp[i]], m = pp.reduce((a, b) => V.add(a, b), [0, 0, 0]).map(v => v / 4);
    let n = V.norm(V.cross(V.sub(pp[2], pp[0]), V.sub(pp[3], pp[1]))); if (V.dot(n, V.sub(m, ctr)) < 0) n = V.mul(n, -1);
    sideQ.push({ p: pp, n, z: m[2], col: ironCol(n, m, { k, rust: 0.2, seed: 12, dark: 0.15 }) }); }
  const apx = [-0.08, 0.06], hgt = (a, b) => { const x = a - apx[0] * (1 - Math.abs(a)), y = b - apx[1] * (1 - Math.abs(b)); return ap * (1 - Math.max(Math.abs(x), Math.abs(y))) + 0.0002 * u * (noise2(a * 3.2, b * 3.2, 15) - 0.5) - 0.0 * u * Math.pow(noise2(a * 7, b * 7, 16), 3); };
  const topF = (a, b) => V.sub(V.add(top, rotq(a * hw, b * hw)), V.mul(T, hgt(a, b)));
  const topS = psurf(topF, -1, 1, -1, 1, 64, 64, () => '#000');
  topS.quads.forEach(qd => { if (V.dot(qd.n, V.mul(T, -1)) < 0) { qd.n = V.mul(qd.n, -1); } });
  const headQ = [...sideQ, ...topS.quads.map(qd => Object.assign(qd, { col: ironCol(qd.n, qd.p[0], { k, rust: 0.08, seed: 12, dark: 0.15 }) }))];
  S.add(Math.max(...headQ.map(x => x.z)) + 2, () => {
    // ink underlay for the whole head, then the sides, then the top (it is nearer the camera than the sides it caps)
    const all = [...sideQ.filter(x => x.n[2] > -0.01), ...topS.quads]; let g = '';
    for (const qd of all) g += `<path d="${SO.pd(qd.p.map(tb.P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(11)}" stroke-linejoin="round"/>`;
    for (const qd of sideQ.filter(x => x.n[2] > -0.01).sort((a, b) => a.z - b.z)) g += `<path d="${SO.pd(qd.p.map(tb.P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`;
    for (const qd of topS.quads) g += `<path d="${SO.pd(qd.p.map(tb.P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`;
    // the top's rim (where it meets the sides), inked; its ridges catch the light on the lit side, dark on the far side
    g += `<path d="${SO.pd(tp.map(tb.P))}" fill="none" stroke="${INK}" stroke-width="${SO.w(3.2)}" stroke-linejoin="round"/>`;
    const apex2 = tb.P(topF(apx[0], apx[1]));
    for (let i = 0; i < 4; i++) { const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i], a = tb.P(topF(c[0] * 0.98, c[1] * 0.98)), nn = topS.nrm(c[0] * 0.6 + apx[0] * 0.4, c[1] * 0.6 + apx[1] * 0.4), lm = K.lumOf(V.dot(nn, T) > 0 ? V.mul(nn, -1) : nn);
      g += lm > 0.6 ? `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(apex2[0])} ${f1(apex2[1])}" stroke="#eef0f2" stroke-width="${SO.w(2)}" stroke-linecap="round" opacity="0.8"/>` : `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(apex2[0])} ${f1(apex2[1])}" stroke="${INK}" stroke-width="${SO.w(1.4)}" stroke-linecap="round" opacity="0.5"/>`; }
    // the top's lit rim: a hard highlight along the two edges that face the key
    for (let i = 0; i < 4; i++) { const a = tp[i], b = tp[(i + 1) % 4], e = V.norm(V.sub(V.mul(V.add(a, b), 0.5), top)); if (K.lumOf(V.add(e, V.mul(T, -0.6))) > 0.7) g += `<path d="${SO.pd([a, b].map(tb.P), false)}" stroke="#f2f4f6" stroke-width="${SO.w(2.4)}" stroke-linecap="round" opacity="0.9"/>`; }
    f.raw(g); });
  S.flush();
  // the arrises along the shank that face the key: a hard pale line, broken where rust or blood covers it
  { let g = ''; for (let c = 0; c < 4; c++) { const ph = ph0 + Math.PI / 4 + c * Math.PI / 2; let run = [];
      const out = () => { if (run.length > 1 && Math.hypot(run[0][0] - run[run.length - 1][0], run[0][1] - run[run.length - 1][1]) > SO.w(40)) g += `<path d="${SO.sm(run, false)}" stroke="#b8bec4" stroke-width="${SO.w(4.5)}" fill="none" stroke-linecap="round" opacity="0.35"/><path d="${SO.sm(run, false)}" stroke="#eef0f2" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round" opacity="0.9"/>`; run = []; };
      for (let i = 4; i < tb.NS - 6; i++) { const s = tb.FR[i].s, n = tb.nrm(i, ph), p = tb.pt(i, ph, -0.3), cv = col(n, s, ph, p);
        const lit = K.lumOf(n) > 0.6 && n[2] > 0.1, bare = !blood(s, ph, p) && rustAt(p, n, { k, rust: 0.18, seed: 11 }) < 0.12;
        if (lit && bare) run.push(tb.P(p)); else out(); } out(); }
    f.raw(g); }
  return { noFx: true };
} });

// a forged iron plate with holes, textured: plate3d for the solid (walls, bevels), its front face covered by a grid of
// small quads coloured per point by col(n, p3) (n: the front's normal tipped by the hammering), clipped to the front;
// holes cut through everything by a mask, each showing its inner wall (the far wall seen through it) and a lit lower
// lip. outer, holes: local px outlines (x right, y UP), outer counter-clockwise. o.bevel(n, p) colours the bevels.
function texPlate(f, O, W, outer, holes, th, bev, col, o = {}) {
  const mid = `rl4pm${f.o.seed}_${(f._rl4pm = (f._rl4pm || 0) + 1)}`, P = p => [O[0] + p[0], O[1] + p[1]], zf = th / 2;
  const hp = (h, z) => h.map(([x, y]) => P(W([x, -y, z])));
  if (holes.length) { f.defs.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="#fff"/>${holes.map(h => `<path d="${SO.pd(hp(h, zf))}" fill="#000"/>`).join('')}</mask>`); f.raw(`<g mask="url(#${mid})">`); }
  const fwd = W([0, 0, 1]);
  const shade = (n, k, fc) => { const m = fc.p.reduce((a, b) => V.add(a, b), [0, 0, 0]).map(v => v / fc.p.length);
    if (k === 'bevel') return o.bevel ? o.bevel(n, m) : col(n, m);
    if (k === 'wall') return mix(col(n, m), '#0c0a08', 0.3);
    return col(n, m); };
  const pl = plate3d(f, O, outer, th, bev, W, shade, { ink: o.ink || 5.5 });
  // the front's texture
  const fr = pl.faces.find(x => x.k === 'front'), frD = SO.pd(fr.p.map(P)), b = K.E.bbox(pl.inn), g0 = o.grid || SO.w(3.2);
  let g = '', fl = ''; const ex = (b[2] - b[0]), ey = (b[3] - b[1]), nx = Math.ceil(ex / g0), ny = Math.ceil(ey / g0);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x0 = b[0] + ex * i / nx, x1 = b[0] + ex * (i + 1) / nx, y0 = b[1] + ey * j / ny, y1 = b[1] + ey * (j + 1) / ny;
    const c3 = W([(x0 + x1) / 2, -(y0 + y1) / 2, zf]), hm = o.hammer ?? 0.18, tilt = [(noise2(c3[0] * 0.05, c3[1] * 0.05, 31) - 0.5) * hm, (noise2(c3[0] * 0.05, c3[1] * 0.05, 32) - 0.5) * hm];
    const n = V.norm(W([tilt[0] + (o.bow ? o.bow((x0 + x1) / 2, (y0 + y1) / 2)[0] : 0), tilt[1] + (o.bow ? o.bow((x0 + x1) / 2, (y0 + y1) / 2)[1] : 0), 1])), cc = col(n, c3);
    const qp = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => P(W([x, -y, zf]))); g += `<path d="${SO.pd(qp)}" fill="${cc}" stroke="${cc}" stroke-width="${SO.w(1)}"/>`; if (o.flake) fl += o.flake(qp, n, c3); }
  f.raw(`<g ${SO.clipTo(f, frD)}>${g}${fl}${o.over ? o.over(pl) : ''}</g>`);
  if (holes.length) { f.raw('</g>');
    for (const h of holes) { const F = hp(h, zf), B = hp(h, -zf), fd = SO.pd(F), c0 = h.reduce((a, q2) => [a[0] + q2[0] / h.length, a[1] + q2[1] / h.length], [0, 0]);
      const wc = o.wall || mix(col(W([0, 1, 0.3]), W([c0[0], -c0[1], 0])), '#1a100a', 0.5);
      f.raw(`<g ${SO.clipTo(f, fd)}><path d="${fd} ${SO.pd(B)}" fill="${mix(wc, '#0a0806', 0.25)}" fill-rule="evenodd"/><path d="${SO.pd(B)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.2)}" opacity="0.8"/></g><path d="${fd}" fill="none" stroke="${INK}" stroke-width="${SO.w(3.6)}" stroke-linejoin="round"/>`);
      // the hole's lower edge (its bevel facing up, toward the key) catches the light just inside the front outline
      const n = h.length, lip = []; for (let i = 0; i < n; i++) { const a = h[i], bq = h[(i + 1) % n], e = [bq[0] - a[0], bq[1] - a[1]], l = Math.hypot(...e) || 1, nn = [e[1] / l, -e[0] / l];
        const sgn = o.holeCW ? -1 : 1; if (sgn * (nn[1] * 0.8 - nn[0] * 0.6) < -0.35) { lip.push([a, bq]); } }
      for (const [a, bq] of lip) { const pa = P(W([a[0], -a[1], zf])), pb = P(W([bq[0], -bq[1], zf])); f.raw(`<path d="M${f1(pa[0])} ${f1(pa[1] + SO.w(2.2))} L${f1(pb[0])} ${f1(pb[1] + SO.w(2.2))}" stroke="#d4d8da" stroke-width="${SO.w(1.8)}" stroke-linecap="round" opacity="0.75"/>`); } } }
  return pl;
}

// ---- THE RUSTED GATE KEY (Common: gaining Taunt gives 4 Block). A long iron key, heavily rusted, its bow shaped like a gate.
// 3D (rule 7): a forged church-door key 18.5 cm long, all in one plane: the bow a little wrought gate 7.6 cm wide (four
// palings, the outer two the posts, each running up through the top rail into its own spear finial on a neck, the
// posts' taller; a top rail and a bottom rail; one diagonal brace from the bottom left to the top right that cuts each
// opening into two triangles of its own size; the openings dark), 8 mm thick with bevelled edges; a round shank 19 mm thick with a turned collar and bead under the bow and a second collar at
// the bit, its end rounded; a bit 3 cm long and 3.6 cm deep with two ward slots of different depths cut in its end. The key's plane is
// turned 34 degrees (yaw: the bow's left wall shows its thickness), tipped back (pitch -14), and the key runs down-right
// (roll -38): the bow upper left, the bit lower right. Heavy rust (F34): the crust's tone smooth (dark rims, warmer
// middles, darker brown; orange only on raised flakes), its grain drawn as ink flakes gathered in clumps (dark pits with a lit lip, raised scale, scales lifting
// with a shadow beneath, a few bare-iron flecks), patches of bare blue-grey iron (a mid value well off the panel, a pale
// edge toward the key, a darker shaded side) worn through on the
// shank's lit side and its collars, their edges ragged and crowded with pits; the bevels that face the key rubbed back to bright iron in broken runs.
// Anchors: every part in the key's own plane (metres, the shank's axis x 0, the bow's centre at y 0.07); the openings
// between the palings clipped by the brace's band; the shank from the bow's bottom rail past the bit; the collars on
// the shank; the bit on the shank's right side; the openings cut through the bow (each with its far inner wall and a lit lower lip). Layers: bit plate > shank and collars
// (depth-sorted, ink underlay per slice) > bow plate (walls, bevels, textured front, then the openings).
def('rl_rusted_gate_key', { size: 0.18, Yc: 0.08, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { pitch: -14, yaw: 34, roll: -38 }, W = p => V.rot(p, pose), O = q(0.0, 0.07), k = 1 / (0.01 * u), rng = K.rngOf(23);
  const io = (o2 = {}) => Object.assign({ k: k * 0.7, rust: 0.62, seed: 23, rustLift: 0.3, rustHi: '#6e4230', dark: 0.15, bare: true, ragged: 0.09, stain: 0.02, rng, flakes: 0.14, flakeSize: 1.7, cluster: 2.4, edgePits: true, lifting: true }, o2), BS = 1.18, DY = 0.022, K2 = p2 => p2.map(([x, y]) => [x * u, y * u]);
  const flake = o2 => (pts2, n, p) => rustFlakes(pts2, n, p, io(o2));
  // the key's frame: y up along the key, the bow's centre at y = 0.07 (so the key's middle sits near the origin)
  const yb = 0.07;
  // ---- the bit (drawn first: the shank lies over its root)
  const bit = [[0.004, -0.103], [0.034, -0.103], [0.034, -0.1115], [0.022, -0.1115], [0.022, -0.118], [0.034, -0.118], [0.034, -0.127], [0.014, -0.127], [0.014, -0.132], [0.034, -0.132], [0.034, -0.1395], [0.004, -0.1395]].map(([x, y]) => [x, y + DY]);
  const rustBit = (n, p) => ironCol(n, p, io({ rust: 0.7 }));
  texPlate(f, O, W, K2(bit).reverse(), [], 0.007 * u, 0.0018 * u, rustBit, { bevel: (n, p) => wornEdge(n, p, rustBit, k), flake: flake({ rust: 0.7 }) });
  // ---- the shank: a round rod with a collar under the bow and one at the bit, a rounded end past the bit
  const S = scene();
  const y0s = yb - 0.034 * BS, y1s = -0.144 + DY, yAt = s => y0s + (y1s - y0s) * s;   // y along the key (m) at s
  const C = s => W([0, -yAt(s) * u, 0]);
  const bump = (y, c, w, h) => h * Math.exp(-Math.pow((y - c) / w, 2));
  const rad = (s) => { const y = yAt(s); return (0.0095 + bump(y, y0s - 0.006, 0.0032, 0.0034) + bump(y, y0s - 0.0135, 0.0022, 0.0019) + bump(y, -0.1 + DY, 0.0024, 0.0024) - (y < y1s + 0.006 ? 0.0066 * Math.pow((y1s + 0.006 - y) / 0.006, 2) : 0)) * u; };
  const shO = { rust: 0.62, rustBias: (pp, nn) => -2.2 * Math.max(0, K.lumOf(nn) - 0.6) + 0.12 * (noise3(pp[0] * k * 0.5, pp[1] * k * 0.5, pp[2] * k * 0.5, 24) - 0.5) };
  const shCol = (n, s, ph, p) => ironCol(n, p, io(shO));
  tube3d(f, S, O, C, s => rad(s), shCol, { ns: 260, np: 56, ref: () => W([0, 0, 1]), ink: 5.5, flake: flake(shO) });
  S.flush();
  // ---- the bow: a little wrought gate. Four palings (the outer two are the posts), each running up through the top
  // rail into its own spear finial (the posts' a little taller); a top rail and a bottom rail; one diagonal brace from
  // the bottom left to the top right across the three openings (so each opening is cut into two triangles of its own size)
  const pal = [[-0.027, 0.0045, 0.042], [-0.009, 0.0036, 0.0385], [0.009, 0.0036, 0.0385], [0.027, 0.0045, 0.042]];   // [x, half width, finial tip]
  const yT = 0.017, yN = 0.0205, yB = -0.03, yR0 = 0.0105, yR1 = -0.0225;   // top of the top rail, finial neck, bottom, the openings' top and bottom
  const fin = ([x, hw, tip]) => { const nk = hw * 0.6, wd = hw + 0.0036, ym = yN + 0.0058; return [[x - nk, yT], [x - nk, yN], [x - wd, ym], [x, tip], [x + wd, ym], [x + nk, yN], [x + nk, yT]]; };
  const outer = [[-0.009, yB], [pal[0][0] - pal[0][1], yB], [pal[0][0] - pal[0][1], yT]];
  pal.forEach((pp, i) => { outer.push(...fin(pp)); if (i < pal.length - 1) outer.push([pal[i + 1][0] - pal[i + 1][1] * 0.55, yT]); else outer.push([pp[0] + pp[1], yT]); });
  outer.push([pal[3][0] + pal[3][1], yB], [0.009, yB], [0.0055, yB - 0.004], [-0.0055, yB - 0.004]);
  // the openings between the palings, each clipped by the brace into two pieces (Sutherland-Hodgman on a half plane)
  const b0 = [-0.0225, yR1], b1 = [0.0225, yR0], bd = [b1[0] - b0[0], b1[1] - b0[1]], bl = Math.hypot(...bd), bn = [-bd[1] / bl, bd[0] / bl], bw = 0.0029;
  const clipHP = (poly, sg) => { const sd = p2 => sg * ((p2[0] - b0[0]) * bn[0] + (p2[1] - b0[1]) * bn[1]) - bw, out = [];
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = sd(a), db = sd(b); if (da >= 0) out.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
  const holes0 = []; for (let i = 0; i < 3; i++) { const xa = pal[i][0] + pal[i][1], xb2 = pal[i + 1][0] - pal[i + 1][1], rect = [[xa, yR1], [xb2, yR1], [xb2, yR0], [xa, yR0]];
    for (const sg of [1, -1]) { const h = clipHP(rect, sg); if (h.length > 2) holes0.push(h); } }
  const sc = pts => pts.map(([x, y]) => [x * BS, y * BS]);
  const holes = holes0.map(h => sc(h).map(([x, y]) => [x * u, (y + yb) * u]));
  const bowCol = (n, p) => ironCol(n, p, io({ rust: 0.62 }));
  texPlate(f, O, W, K2(sc(outer).map(([x, y]) => [x, y + yb])).reverse(), holes.map(h => h.slice().reverse()), 0.008 * u, 0.002 * u, bowCol, { bevel: (n, p) => wornEdge(n, p, bowCol, k), holeCW: true, wall: '#0c0705', grid: SO.w(2.4), flake: flake({ rust: 0.62 }) });
  return { noFx: true };
} });

// ---- THE WALL RIVET (Rare: round end, the hero with most Block spends half as damage to the foremost foe). A fist-sized
// iron rivet with a chip of stone wall round it.
// 3D (rule 7): a wall rivet torn out of a wall with a chip of the wall still on it: the chip a thin slab of limestone
// 2.6 cm thick, about 12 cm across, its dressed face with a broken outline (ten uneven straight edges), its broken sides
// flat fracture planes, a little rough; the rivet passes through the slab's thickness: a low hand-hammered snap head
// (5.8 cm across, 1.9 cm high) sits on the dressed face; the shank (2.3 cm across, 3 cm out) comes out of the slab's
// back and runs 4.6 cm to its tail, peened flat into a squat disc 1.6x as wide, rounded rim, flat end (one mid iron
// tone), rust on the disc's rim and side: one closed turned solid. Seen from above (pose yaw 35, tilt 15, roll 76): the dressed face looks up and toward us,
// so the head reads as a low dome on top of a slab (never a disc in a ring: eye rule), the slab's broken edge shows its
// thickness, and the shank and tail hang below and behind it. The head is matte forged iron, a mosaic of flat hammer
// blows (about 50 Voronoi cells of uneven size over its plan, drawn as smooth projected polygons, each tipped its own way,
// a thin lit edge on its upper-left border and a dark one on its lower-right, broken), matte dark forged iron (whole head
// ~70 lum, the middle held at the mid tone, darkest only along the lower-right rim: no dark mass inside the oval), its
// hard light a thin broken band on the upper-left rim; a soft contact shadow on the stone at its
// lower right; the head kept free of rust flecks; rust ran from the head's
// lower edge down the face (world down, measured from the pose) in two uneven tapering runs; the stone is flecked
// and pitted, two hairline cracks; the shank and tail are dark iron with some rust, ink-grain flakes (F34).
// Anchors: all on the rivet's axis (local x, the dressed face at x 0): the head on the face, the slab's outline round the
// axis, the shank from inside the slab, the tail at its end; the rust runs from the head's lower edge in the face's plane
// (clipped to it). Layers: shank and tail (ink underlay, rust flakes) > slab facets (ink underlay) > flecks, pits and
// cracks (clipped to the slab) > rust runs (clipped to the dressed face) > head (ink underlay, rust flakes) > rim band.
def('rl_wall_rivet', { size: 0.16, Yc: 0.07, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 35, tilt: 15, roll: 76 }, W0 = p => V.rot(p, pose), O = q(0.005, 0.07), rng = K.rngOf(29), P = p => [O[0] + p[0], O[1] + p[1]];
  const Wm = (x, y, z) => W0([(x - 0.03) * u, y * u, z * u]);   // local metres (x along the axis, from the dressed face) to camera px
  const k = 1 / (0.012 * u), quads = [];
  const stoneM = { deep: '#1c1d20', sh: '#36373b', mid: '#58574f', lit: '#6e6c63', top: '#7a786e' };
  // stone shaded smoothly by its normal (a matte ramp), its tone drifting a little over large areas (no per-facet noise)
  const stoneCol = (n, p, rough) => { const l = K.lumOf(n), g = noise3(p[0] * k * 1.2, p[1] * k * 1.2, p[2] * k * 1.2, 51);
    let c = ramp([[0.12, stoneM.deep], [0.3, stoneM.sh], [0.5, mix(stoneM.sh, stoneM.mid, 0.6)], [0.66, stoneM.mid], [0.8, stoneM.lit], [0.95, stoneM.top]], l);
    return mix(c, g > 0.5 ? '#d6d4ca' : '#3a3a3e', Math.abs(g - 0.5) * (rough ? 0.35 : 0.22)); };
  // ---- the chip: a broken block round the axis. Its dressed face (x 0) is an irregular polygon; its back (x ~T0) a
  // smaller, jittered one; between them flat fracture planes, each a little rough (displaced along its own normal)
  const T0 = 0.026, FO = [[0.066, 0.2], [0.054, 0.75], [0.062, 1.3], [0.044, 1.95], [0.052, 2.6], [0.07, 3.15], [0.062, 3.7], [0.046, 4.3], [0.054, 4.85], [0.06, 5.6]].map(([r, a]) => [Math.sin(a) * r * 1.0, Math.cos(a) * r * 0.84]);
  const BO = FO.map(([y, z], i) => [y * (0.86 + 0.07 * Math.sin(i * 2.1)) + 0.003 * Math.cos(i * 3.3), z * (0.86 + 0.07 * Math.cos(i * 1.7)) - 0.003 * Math.sin(i * 2.7)]), BX = FO.map((_, i) => T0 * (0.9 + 0.2 * Math.sin(i * 1.9 + 0.4)));
  const cen = Wm(T0 / 2, 0, 0), NF = FO.length, chipQ = [];
  for (let i = 0; i < NF; i++) { const j2 = (i + 1) % NF, A0 = [0, ...FO[i]], A1 = [0, ...FO[j2]], B0 = [BX[i], ...BO[i]], B1 = [BX[j2], ...BO[j2]];
    const Lp = (a, t) => { const top = A0.map((v, c) => v + (A1[c] - v) * a), bot = B0.map((v, c) => v + (B1[c] - v) * a); return top.map((v, c) => v + (bot[c] - v) * t); };
    const pn = V.norm(V.cross(V.sub(Lp(1, 0), Lp(0, 0)), V.sub(Lp(0, 1), Lp(0, 0))));
    const sf = psurf((a, t) => { const b = Lp(a, t), d = 0.0042 * (noise2(a * 3 + i * 7, t * 2.5, 63) - 0.5) * 2 * Math.sin(Math.PI * a) * Math.min(1, t * 4) + 0.0014 * (noise2(a * 9 + i * 5, t * 7, 64) - 0.5);
      return Wm(b[0] + pn[0] * d, b[1] + pn[1] * d, b[2] + pn[2] * d); }, 0, 1, 0, 1, 44, 22, () => '#000');
    sf.quads.forEach(qd => { const m = qd.p.reduce((a, b) => V.add(a, b), [0, 0, 0]).map(v => v / 4); if (V.dot(qd.n, V.sub(m, cen)) < 0) qd.n = V.mul(qd.n, -1); qd.col = stoneCol(qd.n, m, true); qd.wall = i; });
    chipQ.push(...sf.quads); }
  // the dressed face and the back as fans from the axis
  const fan = (pts, xs, dirSign) => { const out = []; for (let i = 0; i < pts.length; i++) { const j2 = (i + 1) % pts.length;
      for (let r2 = 0; r2 < 6; r2++) { const a = r2 / 6, b = (r2 + 1) / 6, pp = [[a, i], [b, i], [b, j2], [a, j2]].map(([t, idx]) => Wm(xs[idx] * t + (xs.mid || 0) * (1 - t), pts[idx][0] * t, pts[idx][1] * t));
        const m = pp.reduce((x, y) => V.add(x, y), [0, 0, 0]).map(v => v / 4); let n = V.norm(V.cross(V.sub(pp[2], pp[0]), V.sub(pp[3], pp[1]))); if (V.dot(n, V.sub(m, cen)) < 0) n = V.mul(n, -1);
        out.push({ p: pp, n, z: m[2], col: stoneCol(n, m, dirSign > 0) }); } } return out; };
  const faceQ = fan(FO, FO.map(() => 0), -1), backQ = fan(BO, Object.assign(BX.slice(), { mid: T0 * 1.02 }), 1);
  quads.push(...chipQ, ...faceQ, ...backQ);
  // ---- iron: the head, the shank and the tail. Old forged iron, matte, rust in patches with ink grain (F34)
  const ro = (r2, o2 = {}) => Object.assign({ k: k * 0.8, rust: r2, seed: 29, rustLift: 0.45, rustHi: '#9a6242', rng, flakes: 0.14 }, o2);
  const ironK = (n, p, r2 = 0.3) => ironCol(n, p, ro(r2));
  // the head: a low snap head 6 cm across and 1.3 cm high, hand-hammered: its surface is a mosaic of flat hammer facets
  // (each facet one normal: crisp tone changes, never a smooth mirror), a slightly flattened crown; matte iron
  const RD = 0.029, HD = 0.019, hcell = (th, rr) => { const ri = Math.min(3, Math.floor(rr * 4)), ti = Math.floor((th / (Math.PI * 2)) * (6 + ri * 4) + ri * 0.37); return [ri, ti]; };
  const hgt = rr => HD * Math.pow(Math.max(0, 1 - rr * rr), 0.7) * (rr < 0.3 ? 0.97 + 0.1 * rr : 1);
  const dome = psurf((th, rr) => { const r = RD * rr; return Wm(-hgt(rr), Math.sin(th) * r, Math.cos(th) * r); }, 0, Math.PI * 2, 0, 1, 220, 64, () => '#000');
  // irregular hammer facets: Voronoi cells over the head's plan (seeds scattered unevenly, cells of uneven size), each
  // cell one blow, its normal tipped its own way; dark forged iron toned by a matte ramp, the reflection darkest lower right
  // the head's base tone: matte dark forged iron by its smooth dome normal (lit half ~95-100 lum, whole head ~70; the
  // darkest values only where the dome turns away along its lower-right rim), never a mirror
  const headTone = l => ramp([[0.25, '#16181a'], [0.45, '#26292c'], [0.62, '#383c40'], [0.78, '#474b50'], [0.9, '#53585c'], [1, '#5e6368']], l);
  const cD = Wm(0.004, 0, 0); dome.quads.forEach(qd => { const m = qd.p[0]; if (V.dot(qd.n, V.sub(m, cD)) < 0) qd.n = V.mul(qd.n, -1); qd.col = headTone(K.lumOf(qd.n)); });
  // hammer blows: ~50 Voronoi cells over the head's plan (seeds spread by rejection, uneven sizes), each drawn as a smooth
  // polygon projected onto the dome, its tone from its own slightly tipped plane, its border a thin lit edge on the
  // upper-left side of the dent and a dark edge on the lower-right side
  const fr = K.rngOf(63), seeds = []; for (let t = 0; t < 4000 && seeds.length < 50; t++) { const x = (fr() * 2 - 1) * 0.98, y = (fr() * 2 - 1) * 0.98; if (Math.hypot(x, y) > 0.96) continue; const md = 0.17 + 0.1 * fr(); if (seeds.every(sd => Math.hypot(sd[0] - x, sd[1] - y) > md)) seeds.push([x, y, fr() - 0.5, fr() - 0.5, fr() - 0.5]); }
  const planP = (x, y) => { const rr = Math.min(0.995, Math.hypot(x, y)); return Wm(-hgt(rr), x * RD, y * RD); };
  const planN = (x, y) => { const e = 0.01, a3 = V.sub(planP(x + e, y), planP(x - e, y)), b3 = V.sub(planP(x, y + e), planP(x, y - e)); let n = V.norm(V.cross(a3, b3)); if (V.dot(n, V.sub(planP(x, y), cD)) < 0) n = V.mul(n, -1); return n; };
  const cellPolys = seeds.map((sd, si) => { let poly = Array.from({ length: 48 }, (_, k2) => { const a3 = k2 / 48 * Math.PI * 2; return [Math.sin(a3) * 0.97, Math.cos(a3) * 0.97]; });
    seeds.forEach((o3, oi) => { if (oi === si) return; const mx = (sd[0] + o3[0]) / 2, my = (sd[1] + o3[1]) / 2, nx = o3[0] - sd[0], ny = o3[1] - sd[1], out = [];
      for (let k2 = 0; k2 < poly.length; k2++) { const A3 = poly[k2], B3 = poly[(k2 + 1) % poly.length], da = (A3[0] - mx) * nx + (A3[1] - my) * ny, db = (B3[0] - mx) * nx + (B3[1] - my) * ny;
        if (da <= 0) out.push(A3); if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); out.push([A3[0] + (B3[0] - A3[0]) * t, A3[1] + (B3[1] - A3[1]) * t]); } } poly = out; });
    return { sd, poly }; }).filter(c => c.poly.length > 2);

  // the shank out of the slab's back and its tail peened flat into a squat mushroom: one closed turned solid (a
  // profile in (x along the axis, r) swept round the axis: the shank 2.3 cm across, the tail a disc 1.6x as wide with a
  // rounded rim and a flat, hammered end face), so no inner wall can show
  const RS = 0.0115, xs0 = T0 * 0.45, xs1 = T0 + 0.05;
  const sprof = [[xs0, RS], [xs1 - 0.011, RS], [xs1 - 0.0085, RS * 1.08], [xs1 - 0.0065, RS * 1.45], [xs1 - 0.0045, RS * 1.62], [xs1 - 0.0022, RS * 1.64], [xs1 - 0.0006, RS * 1.5], [xs1, RS * 1.2], [xs1 + 0.0004, RS * 0.6], [xs1 + 0.0005, 0]];
  const SA = arcOf(crPath(sprof, 6)), axD = V.norm(V.sub(Wm(1, 0, 0), Wm(0, 0, 0)));
  const shank = psurf((th, t) => { const [x, r] = SA.at(t); const rr = r * (1 + 0.06 * (noise2(th * 2, t * 3, 67) - 0.5) * (t > 0.6 ? 1 : 0)); return Wm(x, Math.sin(th) * rr, Math.cos(th) * rr); }, 0, Math.PI * 2, 0, 1, 120, 90, () => '#000');
  shank.quads.forEach(qd => { const t = qd.b, a2 = SA.at(Math.max(0, t - 0.004)), b2 = SA.at(Math.min(1, t + 0.004)), dx = b2[0] - a2[0], dr = b2[1] - a2[1], l = Math.hypot(dx, dr) || 1;
    const rad3 = V.norm(V.sub(Wm(0, Math.sin(qd.a), Math.cos(qd.a)), Wm(0, 0, 0))), n = V.norm(V.add(V.mul(axD, -dr / l), V.mul(rad3, dx / l)));
    qd.n = n; const [x3] = SA.at(t), endF = x3 > xs1 - 0.0004, rim = x3 > xs1 - 0.009 && !endF;
    // the end face hammered flat: one mid iron tone with a little variation, no darker than its rim; rust on the disc's rim and side
    qd.col = endF ? mix('#4c5156', '#62676c', noise3(qd.p[0][0] * k * 2, qd.p[0][1] * k * 2, 0, 66)) : mix(ironK(n, qd.p[0], rim ? 0.36 : 0.16), '#141210', 0.12); });
  // ---- draw by object, far to near, each with its own ink underlay: the shank (behind the slab), the chip, the
  // chip's texture, the rust runs, the head
  const grp = (qs, inkW = 11, fo) => { const vis = qs.filter(qd => qd.n[2] > -0.02); let g = '', fl = '';
    for (const qd of vis) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(inkW)}" stroke-linejoin="round"/>`;
    for (const qd of vis.sort((a, b) => a.z - b.z)) { g += `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`; if (fo) fl += rustFlakes(qd.p.map(P), qd.n, qd.p[0], fo); }
    f.raw(g + fl); return vis; };
  grp(shank.quads, 11, ro(0.22));
  const stoneVis = grp(quads);
  // the stone's grain: fine dark and pale flecks of uneven size scattered over it (not in rows), small pits (a dark
  // hollow with a lit lower-right lip), two hairline cracks across the dressed face; clipped to the chip
  { const cid = `rl4st${f.o.seed}`; f.defs.push(`<clipPath id="${cid}">${stoneVis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`);
    const bb = K.E.bbox(stoneVis.flatMap(qd => qd.p.map(P))), r = K.rngOf(71); let g = '';
    const blob = (c, rr, n2 = 7) => Array.from({ length: n2 }, (_, i2) => { const a2 = i2 / n2 * Math.PI * 2, m2 = 0.6 + 0.7 * r(); return [c[0] + Math.cos(a2) * rr * m2, c[1] + Math.sin(a2) * rr * m2 * 0.8]; });
    for (let i2 = 0; i2 < 520; i2++) { const c = [bb[0] + r() * (bb[2] - bb[0]), bb[1] + r() * (bb[3] - bb[1])], dk = r() < 0.6, rr = SO.w(0.6 + r() * r() * 2.2);
      g += `<path d="${SO.pd(blob(c, rr, 5))}" fill="${dk ? '#25241f' : '#e4e2d8'}" opacity="${f1((dk ? 0.2 + r() * 0.35 : 0.15 + r() * 0.3) * 100) / 100}"/>`; }
    for (let i2 = 0; i2 < 22; i2++) { const c = [bb[0] + r() * (bb[2] - bb[0]), bb[1] + r() * (bb[3] - bb[1])], rr = SO.w(1.6 + r() * 2.8), pts = blob(c, rr, 8);
      g += `<path d="${SO.pd(pts.map(([x, y]) => [x + SO.w(1), y + SO.w(1.2)]))}" fill="#dcdad0" opacity="0.6"/><path d="${SO.pd(pts)}" fill="#1a1916" opacity="0.8"/>`; }
    const crack = (pts) => { const pp = pts.map(([y, z]) => P(Wm(-0.0002, y, z))); return `<path d="${SO.sm(pp.map(([x, y]) => [x + SO.w(1), y + SO.w(1.4)]), false)}" stroke="#e2e0d6" stroke-width="${SO.w(1.3)}" fill="none" opacity="0.7"/><path d="${SO.sm(pp, false)}" stroke="#14130f" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round"/>`; };
    g += crack([[-0.066, 0.016], [-0.052, 0.024], [-0.042, 0.02], [-0.033, 0.027]]) + crack([[0.04, -0.05], [0.047, -0.036], [0.056, -0.031], [0.064, -0.016]]);
    f.raw(`<g clip-path="url(#${cid})">${g}</g>`);
    // the rust runs: streaks that ran from the head's lower edge down the dressed face (world down projected on the face,
    // measured from the pose), each thinning, of different lengths, with a stain where they start; clipped to the face
    const Wy = W0([0, 1, 0]), Wz = W0([0, 0, 1]), dl = Math.hypot(Wy[1], Wz[1]), dn = [Wy[1] / dl, Wz[1] / dl], sd = [-dn[1], dn[0]];
    const faceD = SO.pd(FO.map(([y, z]) => P(Wm(0, y, z)))), rid = blurF(f, SO.w(1.2), 'rr'); let rg = '';
    for (const [o2, L2, w2] of [[-0.32, 0.05, 0.0058], [0.42, 0.024, 0.0036]]) { const st = [dn[0] * RD * 0.92 + sd[0] * RD * o2 * 0.8, dn[1] * RD * 0.92 + sd[1] * RD * o2 * 0.8];
      const at = (t, w) => P(Wm(-0.0003, st[0] + dn[0] * L2 * t + sd[0] * w, st[1] + dn[1] * L2 * t + sd[1] * w));
      rg += `<path d="${SO.sm([at(-0.15, -w2), at(0.45, -w2 * 0.75), at(0.85, -w2 * 0.45), at(1, 0), at(0.85, w2 * 0.45), at(0.45, w2 * 0.75), at(-0.15, w2)])}" fill="#5e3418" opacity="0.75"/>`; }
    f.raw(`<g ${SO.clipTo(f, faceD)}><g filter="url(#${rid})">${rg}</g></g>`); }
  // the head's contact shadow on the stone, toward the lower right (away from the key), soft, clipped to the face
  { const sh = Array.from({ length: 40 }, (_, i2) => { const a3 = i2 / 40 * Math.PI * 2; return P(Wm(-0.0003, Math.sin(a3) * RD * 1.08, Math.cos(a3) * RD * 1.08)); }).map(([x, y]) => [x + SO.w(10), y + SO.w(12)]), bid = blurF(f, SO.w(5), 'rs');
    f.raw(`<g ${SO.clipTo(f, SO.pd(FO.map(([y, z]) => P(Wm(0, y, z)))))}><path d="${SO.pd(sh)}" fill="#0a0806" opacity="0.7" filter="url(#${bid})"/></g>`); }
  grp(dome.quads, 11);
  { let g = ''; const L2 = [-0.6, -0.8];
    for (const { sd, poly } of cellPolys) { const dense = []; for (let k2 = 0; k2 < poly.length; k2++) { const A3 = poly[k2], B3 = poly[(k2 + 1) % poly.length]; for (let t = 0; t < 4; t++) dense.push([A3[0] + (B3[0] - A3[0]) * t / 4, A3[1] + (B3[1] - A3[1]) * t / 4]); }
      const cx = poly.reduce((a3, q3) => a3 + q3[0], 0) / poly.length, cy = poly.reduce((a3, q3) => a3 + q3[1], 0) / poly.length, rc = Math.hypot(cx, cy);
      const n0 = planN(cx, cy), nn = V.norm(V.add(n0, V.mul([sd[2], sd[3], sd[4]], 0.34))), pts2 = dense.map(([x, y]) => P(planP(x, y)));
      // the middle of the head stays at the mid tone (no dark mass inside the oval: eye rule); only rim cells go dark
      let l = K.lumOf(nn); if (rc < 0.6) l = Math.max(l, 0.66);
      g += `<path d="${SO.pd(pts2)}" fill="${headTone(l)}"/>`;
      const sc = P(planP(cx, cy));
      for (let k2 = 0; k2 < poly.length; k2++) { const A3 = poly[k2], B3 = poly[(k2 + 1) % poly.length]; if (Math.hypot(A3[0], A3[1]) > 0.955 && Math.hypot(B3[0], B3[1]) > 0.955) continue;
        const pa = P(planP(...A3)), pb = P(planP(...B3)), mid = [(pa[0] + pb[0]) / 2 - sc[0], (pa[1] + pb[1]) / 2 - sc[1]], ml = Math.hypot(...mid) || 1, side = (mid[0] * L2[0] + mid[1] * L2[1]) / ml;
        // a dent: its upper-left wall faces away from the key (the rim above it catches light on the cell's upper-left
        // border), its lower-right wall faces the key and the rim beyond it is in shade
        const keep = noise2(k2 * 1.7, sd[0] * 9 + sd[1] * 5, 66) > 0.42; if (!keep) continue;
        if (side > 0.45) g += `<path d="M${f1(pa[0])} ${f1(pa[1])} L${f1(pb[0])} ${f1(pb[1])}" stroke="#6e7378" stroke-width="${SO.w(1.1)}" stroke-linecap="round" opacity="0.45"/>`;
        else if (side < -0.45) g += `<path d="M${f1(pa[0])} ${f1(pa[1])} L${f1(pb[0])} ${f1(pb[1])}" stroke="#0e1012" stroke-width="${SO.w(1.2)}" stroke-linecap="round" opacity="0.4"/>`; } }
    const hd = SO.pd(Array.from({ length: 64 }, (_, k2) => { const a3 = k2 / 64 * Math.PI * 2; return P(planP(Math.sin(a3) * 0.995, Math.cos(a3) * 0.995)); }));
    f.raw(`<g ${SO.clipTo(f, hd)}>${g}</g>`); }
  // the head's lit rim: a hard pale band along its upper-left edge where the hammered flank turns to the key
  // the hard highlight: a thin broken band right on the upper-left rim (no streak across the dome)
  { const c0 = P(dome.pt(0, 0)), r = K.rngOf(64); let g = '', run = [];
    const out = () => { if (run.length > 2) g += `<path d="${SO.sm(run, false)}" stroke="#d2d6d8" stroke-width="${SO.w(2.4 + r())}" fill="none" stroke-linecap="round" opacity="0.95"/>`; run = []; };
    for (let i2 = 0; i2 <= 200; i2++) { const th = i2 / 200 * Math.PI * 2, pp = P(dome.pt(th, 0.95)), ang = Math.atan2(pp[1] - c0[1], pp[0] - c0[0]);
      if (ang < -Math.PI * 0.3 && ang > -Math.PI * 1.02 && noise2(i2 * 0.14, 2, 65) > 0.3) run.push(pp); else out(); } out(); f.raw(g); }
  return { noFx: true };
} });

// a turned shell from a profile [[r, y] ...] (metres, y up) swept round its axis: Fm(r, y, th) -> camera px (the pose
// and any dents applied there). Returns psurf quads (th along a, the profile along b), normals made to face the side
// the profile's left points to (o.flip to turn them).
function sweep(Fm, prof, NT, NS, col, o = {}) {
  const A = arcOf(prof), th0 = o.th0 || 0, th1 = o.th1 ?? Math.PI * 2;
  return psurf((th, s) => { const [r, y] = A.at(s); return Fm(r, y, th, s); }, th0, th1, 0, 1, NT, NS, col, o);
}

// ---- THE ALMS DISH (Uncommon: when the Vessel gives stacks back it gains that much Block). A shallow dented brass dish,
// a few coins and a smear of wax in it. Look change: seen from low, so the dish is a shallow ellipse with its rim and
// coins standing up, never a ring round a dark centre.
// 3D (rule 7): a hammered brass alms dish 21 cm across and 3.9 cm deep: a flat floor on a low foot ring, a curved wall, a
// broad flat rim and a rolled lip. Seen from low (tilt 19: its mouth a shallow ellipse whose inside is the bright far
// wall, not a dark hole), leaned (roll -7). Two dents: a deep one knocked into the rim at the front right (the rim and
// lip pushed down and in), a shallow one in the wall at the left. In it: two silver pennies leaning against the far
// inner wall at different angles and turns (each a different ellipse, so no pair of round shapes), a copper coin lying on
// the floor in front of them; each struck with a worn long cross (its long arm upright in the coin's own plane, the
// cross-bar high, each coin's cross turned a little differently) and a beaded border; tallow from a candle that once
// stood on the far rim: a lumpy blob on the rim and three runs of different length down the far inner wall, each thinning
// to a bead, the longest pooling on the floor. Brass is shaded by reflection (K.envCol, a tarnished-brass palette whose
// lights stay below gold), its normals broken a little by the hammering; the inside darkens toward the floor (less of
// the room reaches down there) so the dish reads as a hollow; tarnish in the hollows. The dents are broad and shallow.
// Anchors: the dish from its axis and profile; the dents on the profile by angle; the coins' lower edges on the floor
// where it meets the far wall, their faces leaning back on it, each casting a soft shadow down-right onto the wall; the
// wax on the far rim and down the measured inner wall at its angle. Layers: the whole dish (one ink underlay, so no
// seam) > wax > coin shadows, coins (each with its ink) and their struck faces > the dish's near half again, fills
// only (it hides the coins' feet) > the near rim's inner edge inked over them.
def('rl_alms_dish', { size: 0.22, Yc: 0.04, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 0, tilt: 19, roll: -7 }, W = p => V.rot(p, pose), O = q(0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  const BR = { smooth: true, specAt: 0.88, sky: '#9a8c66', sky2: '#cfc29a', mid: '#64563a', hor: '#18130a', gnd: '#382e1e', gnd2: '#463a28', spec: '#f6f0de' };
  const k = 1 / (0.02 * u);
  // the dents: a deep one in the rim at the front right (th 1.05: th PI/2 faces us), a shallow one in the wall at the left
  const dent = (r, y, th) => { const d1 = Math.exp(-Math.pow(Math.atan2(Math.sin(th - 1.05), Math.cos(th - 1.05)) / 0.36, 2)) * sstep(clamp((r - 0.07) / 0.03)), d2 = Math.exp(-Math.pow(Math.atan2(Math.sin(th - 2.75), Math.cos(th - 2.75)) / 0.42, 2)) * Math.exp(-Math.pow((r - 0.072) / 0.014, 2));
    return [r - 0.003 * d1 - 0.0015 * d2, y - 0.0055 * d1 + 0.0025 * d2]; };
  const Fm = (r, y, th) => { const [r2, y2] = dent(r, y, th); return W([Math.cos(th) * r2 * u, -y2 * u, Math.sin(th) * r2 * u]); };
  // the profile: the inner surface from the centre out to the lip, round the rolled lip, back under the rim and wall to
  // the foot ring and the underside
  const prof = crPath([[0.0, 0.0045], [0.046, 0.0045], [0.058, 0.007], [0.069, 0.016], [0.077, 0.028], [0.082, 0.035], [0.088, 0.0375], [0.099, 0.0385]], 6)
    .concat(crPath([[0.099, 0.0385], [0.1025, 0.0378], [0.1038, 0.0355], [0.1018, 0.0338], [0.098, 0.0352]], 4).slice(1))
    .concat(crPath([[0.098, 0.0352], [0.087, 0.0352], [0.081, 0.0325], [0.075, 0.0245], [0.066, 0.0122], [0.058, 0.0045], [0.054, 0.0], [0.05, 0.0], [0.047, 0.003], [0.0, 0.003]], 6).slice(1));
  const tarn = p => noise3(p[0] * k, p[1] * k, p[2] * k, 81);
  const dish = sweep(Fm, prof, 360, 150, () => '#000');
  const axisC = W([0, -0.015 * u, 0]);
  dish.quads.forEach(qd => { const m = qd.p.reduce((a, b) => V.add(a, b), [0, 0, 0]).map(v => v / 4); });
  // normals: the profile runs out along the top and back underneath, so cross(d/dth, d/ds) points up on the inner
  // surface and down underneath; keep the geometric normal and colour by reflection, tarnish in the low places
  // the inside darkens toward the floor (less of the room reaches down there), so the dish reads as a hollow at 22 px
  const brassCol = (n, p, inner, b2) => { let c = envCol(n, BR, inner ? 0.9 - 0.5 * sstep(clamp((b2 - 0.62) / 0.2)) : 1); const t = tarn(p); if (t > 0.58) c = mix(c, '#2c2414', (t - 0.58) * 1.4); if (t < 0.25) c = mix(c, '#5a5a3a', (0.25 - t) * 1.2); return c; };
  dish.quads.forEach(qd => { const p0 = qd.p[0], hk = k * 1.3, hn = [noise3(p0[0] * hk, p0[1] * hk, p0[2] * hk, 86) - 0.5, noise3(p0[0] * hk, p0[1] * hk, p0[2] * hk, 87) - 0.5, 0];
    qd.col = brassCol(V.norm(V.add(qd.n, V.mul(hn, 0.22))), p0, qd.b > 0.53, qd.b); });   // (the sweep runs from the underside's centre, b 0, round the lip, b ~0.5, to the floor's centre, b 1)
  const quads = dish.quads.slice();
  // ---- the coins: thin discs (r 1.25 cm, 1.6 mm thick). c: centre (local metres), nrm: the face normal (local)
  const coin = (c, nrm, R, th2, m, seed) => { const n0 = V.norm(nrm), a = V.norm(V.cross(n0, Math.abs(n0[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = V.cross(n0, a), out = [];
    const L = (x, y, z) => W([x * u, -y * u, z * u]), pt = (ang, rr, h) => { const v = V.add(V.add(V.mul(a, Math.cos(ang) * rr), V.mul(b, Math.sin(ang) * rr)), V.mul(n0, h)); return L(c[0] + v[0], c[1] + v[1], c[2] + v[2]); };
    const cc = (n, p, face) => { const l = K.lumOf(n); let col = mix(envCol(n, m.pal, face ? 1 : 0.8), ramp([[0.2, m.pal.hor], [0.45, m.pal.gnd], [0.65, m.pal.mid], [0.85, m.pal.sky], [1, m.pal.sky2]], l), 0.65); const t = noise3(p[0] * k * 5, p[1] * k * 5, p[2] * k * 5, seed); if (t > 0.7) col = mix(col, m.tarn, (t - 0.7) * 1.2); return col; };
    // faces (both), slightly domed relief: a worn cross and a rim bead, as small changes of the normal
    for (const sd of [1, -1]) { const sf = psurf((ang, rr) => { const x = Math.cos(ang) * rr, y = Math.sin(ang) * rr, cross = (Math.abs(x) < 0.12 || Math.abs(y) < 0.12) && rr < 0.8 ? 1 : 0, bead = rr > 0.84 && rr < 0.93 ? 1 : 0;
        return pt(ang, rr * R, sd * th2 / 2 * (1 + 0.35 * (cross + bead) - 0.2 * rr * rr)); }, 0, Math.PI * 2, 0, 1, 48, 14, () => '#000');
      const nf = L(...V.add(c, V.mul(n0, sd))), c0 = L(...c), fd = V.norm(V.sub(nf, c0));
      sf.quads.forEach(qd => { if (V.dot(qd.n, fd) < 0) qd.n = V.mul(qd.n, -1); qd.col = cc(qd.n, qd.p[0], true); }); out.push(...sf.quads); }
    const edge = psurf((ang, h) => pt(ang, R, h * th2 / 2), 0, Math.PI * 2, -1, 1, 64, 2, () => '#000'), c0 = L(...c);
    edge.quads.forEach(qd => { const m2 = qd.p[0]; if (V.dot(qd.n, V.sub(m2, c0)) < 0) qd.n = V.mul(qd.n, -1); qd.col = mix(cc(qd.n, m2, false), '#141008', 0.2); }); out.push(...edge.quads);
    return out; };
  const SIL = { pal: { smooth: true, specAt: 0.9, sky: '#aab2b8', sky2: '#d4dade', mid: '#7a8288', hor: '#2c3034', gnd: '#4e545a', gnd2: '#5e646a', spec: '#ffffff' }, tarn: '#5a5c56' };
  const COP = { pal: { smooth: true, specAt: 0.9, sky: '#a8745a', sky2: '#c48e70', mid: '#6a3e2c', hor: '#22120c', gnd: '#46281c', gnd2: '#583424', spec: '#f8dcc8' }, tarn: '#2e3a2a' };
  // two pennies stand leaning on the far inner wall (th -PI/2 is the far side), the third lies on the floor near us
  const coins = [[[0.032, 0.0135, -0.055], [-0.62, 0.62, 0.48], 0.0125, SIL, 83], [[-0.034, 0.0098, -0.042], [0.3, 0.95, 0.32], 0.012, SIL, 84], [[-0.002, 0.0064, -0.024], [0.06, 1, 0.08], 0.0118, COP, 85]];
  // draw by object, far to near (each with its own ink underlay): the dish's far half, the coins, the dish's near half
  const grp = (qs, inkW = 11) => { const vis = qs.filter(qd => qd.n[2] > -0.02); let g = '';
    for (const qd of vis) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(inkW)}" stroke-linejoin="round"/>`;
    for (const qd of vis.sort((a2, b2) => a2.z - b2.z)) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`; f.raw(g); };
  // the whole dish once (one ink underlay, so no seam), then the wax and coins, then the near half's fills again without
  // ink (it hides the coins' feet) and the near rim's inner edge inked over them
  const near = quads.filter(qd => Math.sin(qd.a) > 0.05);
  grp(quads);
  // the wax: tallow dripped from a candle once stood on the far rim: a lumpy blob on the rim's top, three runs of
  // different length down the far inner wall (each following the wall, thinning, ending in a bead), the longest reaching
  // the floor in a small flat puddle
  { const innerAt = (t) => { const pts = [[0.093, 0.0385], [0.086, 0.0368], [0.08, 0.032], [0.074, 0.024], [0.066, 0.0135], [0.058, 0.007], [0.05, 0.0048]]; const x = t * (pts.length - 1), i2 = Math.min(pts.length - 2, Math.floor(x)), fr2 = x - i2; return [pts[i2][0] + (pts[i2 + 1][0] - pts[i2][0]) * fr2, pts[i2][1] + (pts[i2 + 1][1] - pts[i2][1]) * fr2]; };
    const TAL = SO.mat('#cbbd96', 'wax', { lit: '#efe5c6', shade: '#76684a' }), r = K.rngOf(89), up = 0.0007;
    const run = (th, t1, w0) => { const L2 = [], R2 = [], n = 16; for (let i2 = 0; i2 <= n; i2++) { const t = i2 / n * t1, [rr, y] = innerAt(t), w = w0 * (1 - 0.45 * i2 / n) * (i2 > n - 2 ? 1.3 : 1);
        L2.push(P(Fm(rr - up, y + up, th - w / rr))); R2.push(P(Fm(rr - up, y + up, th + w / rr))); }
      const [re, ye] = innerAt(Math.min(1, t1 + 0.05)); return [...L2, P(Fm(re - up, ye + up, th)), ...R2.reverse()]; };
    const thC = -1.95, runs = [run(thC - 0.07, 1.0, 0.0034), run(thC + 0.05, 0.55, 0.0028), run(thC + 0.15, 0.32, 0.0022)];
    const pud = Array.from({ length: 18 }, (_, i2) => { const a2 = i2 / 18 * Math.PI * 2, rr = 0.047 + Math.sin(a2) * 0.006 * (1 + 0.2 * Math.sin(a2 * 3)), th = thC - 0.07 + Math.cos(a2) * 0.13 * (1 + 0.15 * Math.cos(a2 * 2)); return P(Fm(rr, 0.0052, th)); });
    const blob = Array.from({ length: 22 }, (_, i2) => { const a2 = i2 / 22 * Math.PI * 2, k2 = 1 + 0.2 * Math.sin(a2 * 3 + 0.4), th = thC + 0.03 + Math.cos(a2) * 0.2 * k2, rr = 0.0935 + Math.sin(a2) * 0.007 * k2; return P(Fm(rr, 0.0392 + 0.0012 * Math.max(0, Math.sin(a2)), th)); });
    K.organic(f, pud, TAL, { depth: SO.w(3), ink: 3, hatch: 0.1 });
    for (const sh of runs) K.organic(f, sh, TAL, { depth: SO.w(4), ink: 3.2, hatch: 0.12 });
    K.organic(f, blob, TAL, { depth: SO.w(5), ink: 3.4, hatch: 0.12 });
    f.raw(`<path d="${SO.sm(blob.slice(12, 19).map(p2 => [p2[0] + SO.w(1.5), p2[1] + SO.w(1.5)]), false)}" stroke="#fffaf0" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.65"/>`); }
  // the far half's rim edge over the inner floor's seam is inked as one continuous line (where the inner wall turns
  // into the rim, seen from the front)
  const csh = blurF(f, SO.w(3), 'cs');
  for (const [c, nrm, R, m, sd] of coins) { { const cq = coin(c, nrm, R, 0.0016, m, sd).filter(qd => qd.n[2] > -0.02); f.raw(`<g filter="url(#${csh})" opacity="0.6" transform="translate(${SO.w(5)},${SO.w(6)})">${cq.map(qd => `<path d="${SO.pd(qd.p.map(P))}" fill="#120c04"/>`).join('')}</g>`); }
    grp(coin(c, nrm, R, 0.0016, m, sd), 6);
    // the coin's face: a worn long cross (its long arm upright in the coin's own plane, the arm that points most up on
    // screen, the cross-bar high) and a beaded border, struck in low relief (a dark cut, a lit lower lip)
    const n0 = V.norm(nrm), e1 = V.norm(V.cross(n0, [0, 1, 0])), e2 = V.cross(n0, e1), scY = d => W([d[0] * u, -d[1] * u, d[2] * u])[1];
    let best = 0, bv = 1e9; for (let t = 0; t < 72; t++) { const a3 = t / 72 * Math.PI * 2, d = V.add(V.mul(e1, Math.cos(a3)), V.mul(e2, Math.sin(a3))), y = scY(d); if (y < bv) { bv = y; best = a3; } }
    const tw = (sd - 84) * 0.22, upD = V.add(V.mul(e1, Math.cos(best + tw)), V.mul(e2, Math.sin(best + tw))), rtD = V.cross(upD, n0);
    const Fp = (x, y) => P(W(V.mul(V.add(V.add(c, V.mul(rtD, x * R)), V.add(V.mul(upD, y * R), V.mul(n0, 0.0009))), u).map((v, i2) => i2 === 1 ? -v : v)));
    const ln = (pts, wd = 1.6) => { const pp = pts.map(([x, y]) => Fp(x, y)); return `<path d="${SO.sm(pp.map(p2 => [p2[0] + SO.w(0.8), p2[1] + SO.w(1.2)]), false)}" stroke="#ffffff" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.65"/><path d="${SO.sm(pp, false)}" stroke="${m === COP ? '#2a160c' : '#2c3034'}" stroke-width="${SO.w(wd)}" fill="none" stroke-linecap="round" opacity="0.85"/>`; };
    f.raw(ln([[0, -0.66], [0, 0.6]], 2) + ln([[-0.36, 0.26], [0.36, 0.26]], 2) + ln(Array.from({ length: 30 }, (_, i2) => { const t = 0.3 + i2 / 29 * 4.6; return [Math.cos(t) * 0.82, Math.sin(t) * 0.82]; }))); }
  { const vis = near.filter(qd => qd.n[2] > -0.02); let g = ''; for (const qd of vis.sort((a2, b2) => a2.z - b2.z)) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`; f.raw(g); }
  // the near rim's inner edge (where the rim's flat top turns down into the inner wall): the line the coins pass behind
  { let run = []; const pts = []; for (let i2 = 0; i2 <= 120; i2++) { const th = 0.06 * Math.PI + 0.88 * Math.PI * i2 / 120; pts.push(P(Fm(0.0868, 0.0372, th))); }
    f.raw(`<path d="${SO.sm(pts, false)}" stroke="${INK}" stroke-width="${SO.w(4)}" fill="none" stroke-linecap="round"/>`); }
  return { noFx: true };
} });

// a cord (laid rope, three strands with a long lay) along a 3D centre line pts (camera px, about O): tube3d with three
// helical grooves that never cross (F10), each strand lit by the key, a matte fibre colour; returns the tube.
function cord(f, S, O, pts, R, m, o = {}) {
  const A = arcOf(pts), lay = o.lay || 0.55 / R;
  const rad = (s, ph) => { const g = Math.pow((1 + Math.cos(3 * (ph - lay * s * A.L))) / 2, 0.45); return R * (0.82 + 0.18 * g) * (o.rad ? o.rad(s) : 1); };
  const col = (n, s, ph, p) => { const l = K.lumOf(n), g = (1 + Math.cos(3 * (ph - lay * s * A.L))) / 2, fz = noise3(p[0] * 0.25, p[1] * 0.25, p[2] * 0.25, o.seed || 91);
    let c = ramp([[0.15, m.deep], [0.35, m.sh], [0.55, m.mid], [0.78, m.lit], [0.95, mix(m.lit, '#fff8ea', 0.4)]], l * (0.72 + 0.28 * g));
    if (g < 0.12) c = mix(c, '#1a120a', 0.55); if (fz > 0.7) c = mix(c, m.sh, 0.25); return o.col ? o.col(c, s, p) : c; };
  return tube3d(f, S, O, A.at, rad, col, { ns: o.ns || Math.max(60, Math.round(A.L / SO.w(1.6))), np: 24, ref: o.ref || (() => [0, 0, 1]), ink: o.ink || 4, dz: o.dz });
}
// an overhand knot tied in a cord: a trefoil pulled open along its axis ax (unit, camera), centred at c (px), size s
// (px): returns the centre line (px) from its entry to its exit
function overhand(c, ax, s, n = 90) {
  const a = V.norm(ax), b0 = V.norm(V.cross(a, [0, 0, 1])), b1 = V.cross(a, b0), out = [];
  for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2 + 0.55, x = Math.sin(t) + 2 * Math.sin(2 * t), y = Math.cos(t) - 2 * Math.cos(2 * t), z = -Math.sin(3 * t), st = (i / n - 0.5) * 6;
    out.push(V.add(c, V.add(V.add(V.mul(b0, x * s * 0.27), V.mul(b1, z * s * 0.34)), V.mul(a, y * s * 0.17 + st * s * 0.4)))); }
  return out; }

// ---- THE MASON'S PLUMB-BOB (Common: a hero who does not move keeps half its Block). A pear-shaped lead plumb-bob on a
// knotted string.
// 3D (rule 7): a cast lead bob 11.4 cm long, turned: a sharp point at the bottom, the body swelling to its widest (6.5 cm)
// high up like an upturned pear and rounding over into a short neck and a flat cap with the string's hole; a faint
// casting seam runs down its left side. It hangs on its hemp cord mid-swing (the cord and the bob's axis one straight
// line, leaned 15 degrees: roll 15), seen a little from above (tilt 12), so the cap's top shows. The cord (three strands,
// a long lay) comes out of the cap's hole through an overhand knot sitting on the cap (the stop), runs up 3.4 cm to a
// second overhand knot that closes a hanging loop (a narrow tear turned off the picture plane), and that knot's short
// tail sticks out sideways with a frayed end of loose fibres. Lead is shaded dull: a matte ramp with only a little of the
// reflected room in it (a low-contrast palette, no dark horizon band); chalky white bloom (lead's oxide) in fine powdery specks gathered
// on the lower body toward the point; three shallow dents of different size.
// Anchors: the bob from its axis and profile (its cap at the profile's top); the cord's centre line from the hole in the
// cap, along the axis; the knots on the cord's line (each an opened trefoil: a real knot of the cord itself); the loop and
// the tail from the upper knot. Layers: the bob (ink underlay) > seam and dents > cord, knots, loop and tail
// depth-sorted (ink underlay per slice) > fibres at the frayed end.
def('rl_masons_plumb_bob', { size: 0.17, Yc: 0.085, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { tilt: 12, roll: 15 }, W = p => V.rot(p, pose), O = q(0.0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  const BSB = 1.35, L = (x, y, z) => W([x * u * BSB, -y * u * BSB, z * u * BSB]), k = 1 / (0.012 * u);
  const LEADP = { smooth: true, specAt: 0.9, sky: '#8a9298', sky2: '#a8b0b4', mid: '#5c656c', hor: '#444c52', gnd: '#3c4448', gnd2: '#424a50', spec: '#dfe4e6' };
  const leadCol = (n, p) => { const l = K.lumOf(n); let c = mix(envCol(n, LEADP), ramp([[0.15, '#1c2024'], [0.35, '#363e44'], [0.55, '#5a6268'], [0.72, '#7e868c'], [0.92, '#a4acb0']], l), 0.7);
    // lead's white bloom: a powdery crust gathered low on the body toward the point (fine grain, uneven edge)
    const low = clamp((p[1] - (L(0, 0.034, 0)[1])) / (0.03 * u)), bl = noise3(p[0] * k * 1.6, p[1] * k * 1.6, p[2] * k * 1.6, 93) * 0.6 + low * 0.5, br = clamp((bl - 0.5) * 3.5), gr = noise3(p[0] * k * 16, p[1] * k * 16, p[2] * k * 16, 94), gr2 = noise3(p[0] * k * 5, p[1] * k * 5, p[2] * k * 5, 95);
    if (br > 0 && gr > 0.66 - 0.2 * br) c = mix(c, '#d2d6ce', 0.45 + 0.4 * br); else if (br > 0.3 && gr2 > 0.55) c = mix(c, '#9a9e98', 0.3 * br);
    return c; };
  // the profile (r, y), y up from the point
  const prof = crPath([[0.0, 0.0], [0.0016, 0.004], [0.0026, 0.0075], [0.0075, 0.016], [0.0135, 0.027], [0.0195, 0.038], [0.0232, 0.048], [0.0238, 0.056], [0.0215, 0.064], [0.0165, 0.0705], [0.0105, 0.0745], [0.0078, 0.0765], [0.0088, 0.0782], [0.0088, 0.0818], [0.0066, 0.0838], [0.0, 0.0842]], 8);
  const bob = sweep((r, y, th) => L(Math.cos(th) * r, y, Math.sin(th) * r), prof, 220, 160, () => '#000');
  const ax0 = L(0, 0.04, 0); bob.quads.forEach(qd => { const m = qd.p[0], rel = V.sub(m, ax0), ax = V.norm(V.sub(L(0, 1, 0), L(0, 0, 0))), radial = V.sub(rel, V.mul(ax, V.dot(rel, ax)));
    if (V.dot(qd.n, radial) < 0 && qd.b < 0.93) qd.n = V.mul(qd.n, -1); if (qd.b >= 0.93 && V.dot(qd.n, ax) < 0) qd.n = V.mul(qd.n, -1); qd.col = leadCol(qd.n, m); });
  mesh(f, O, bob.quads, { ink: 5.5 });
  // the casting seam (a faint raised line down the left side) and a few nicks: a dark cut with a lit lip, short, uneven
  { const seam = Array.from({ length: 30 }, (_, i) => { const y = 0.006 + 0.068 * i / 29, A2 = arcOf(prof); let r0 = 0; for (let s2 = 0; s2 <= 1; s2 += 0.005) { const [rr, yy] = A2.at(s2); if (yy >= y) { r0 = rr; break; } } return P(L(Math.cos(2.45) * r0, y, Math.sin(2.45) * r0)); });
    f.raw(`<path d="${SO.sm(seam, false)}" stroke="#c4cace" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.55"/><path d="${SO.sm(seam.map(p2 => [p2[0] + SO.w(1.6), p2[1]]), false)}" stroke="#1a1e22" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.45"/>`);
    const nick = (y, th, len, ang) => { const r0 = (() => { const A2 = arcOf(prof); for (let s2 = 0; s2 <= 1; s2 += 0.005) { const [rr, yy] = A2.at(s2); if (yy >= y) return rr; } return 0.01; })();
      const a2 = P(L(Math.cos(th) * r0, y, Math.sin(th) * r0)), b2 = P(L(Math.cos(th + len) * r0, y + ang, Math.sin(th + len) * r0));
      return `<path d="M${f1(a2[0])} ${f1(a2[1] + SO.w(1.4))} L${f1(b2[0])} ${f1(b2[1] + SO.w(1.4))}" stroke="#d8dcde" stroke-width="${SO.w(1.3)}" opacity="0.7"/><path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="#101416" stroke-width="${SO.w(1.8)}" stroke-linecap="round"/>`; };
    // dents: shallow knocks in the soft lead, each a hollow dark on its upper-left inner wall and lit on its lower-right
    const dent = (y, th, rr, el, rot) => { const r0 = (() => { const A2 = arcOf(prof); for (let s2 = 0; s2 <= 1; s2 += 0.004) { const [r3, y3] = A2.at(s2); if (y3 >= y) return r3; } return 0.01; })();
      const c = P(L(Math.cos(th) * r0, y, Math.sin(th) * r0)), z = SO.w(rr), E2 = (a2, k2) => { const xx = Math.cos(a2) * z * k2, yy = Math.sin(a2) * z * el * k2; return [c[0] + xx * Math.cos(rot) - yy * Math.sin(rot), c[1] + xx * Math.sin(rot) + yy * Math.cos(rot)]; };
      const arc = (a0, a1, k2, n = 9) => Array.from({ length: n }, (_, j2) => E2(a0 + (a1 - a0) * j2 / (n - 1), k2));
      return `<path d="${SO.sm([...arc(Math.PI * 0.95, Math.PI * 1.9, 1), ...arc(Math.PI * 1.9, Math.PI * 0.95, 0.45)])}" fill="#1a1e22" opacity="0.75"/><path d="${SO.sm([...arc(-0.05, Math.PI * 0.8, 0.92), ...arc(Math.PI * 0.8, -0.05, 0.5)])}" fill="#c4cace" opacity="0.6"/>`; };
    f.raw(dent(0.047, 1.35, 9, 0.6, 0.3) + dent(0.03, 1.9, 6, 0.7, -0.4) + dent(0.058, 0.85, 5, 0.55, 0.1));
    }
  // ---- the cord: from the cap's hole up the axis, the stop knot on the cap, up to the loop knot, the loop, the tail
  const S = scene(), hemp = SO.mat('#a8926a', 'matte', { lit: '#dcc8a0', shade: '#4a3c26' }), cR = 0.0019 * u;
  const ax = V.norm(V.sub(L(0, 1, 0), L(0, 0, 0))), at = y => L(0, y, 0);
  const kA = overhand(at(0.0882), ax, 0.0054 * u), kB = overhand(at(0.1135), ax, 0.0054 * u);
  const line = (a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => V.add(a, V.mul(V.sub(b, a), i / n)));
  const main = [...line(at(0.0825), kA[0], 3).slice(0, -1), ...kA, ...line(kA[kA.length - 1], kB[0], 20).slice(1, -1), ...kB];
  // the loop: up from the knot's exit, round a narrow tear (turned off the picture plane) and back down into the knot
  const top = kB[kB.length - 1], side = V.norm(V.cross(ax, [0, 0, 1])), dep = V.norm(V.cross(ax, side));
  const loop = crPath([top, V.add(top, V.add(V.mul(ax, 0.012 * u), V.mul(side, 0.004 * u))), V.add(top, V.add(V.mul(ax, 0.027 * u), V.add(V.mul(side, 0.0075 * u), V.mul(dep, 0.004 * u)))), V.add(top, V.add(V.mul(ax, 0.036 * u), V.mul(dep, 0.006 * u))),
    V.add(top, V.add(V.mul(ax, 0.028 * u), V.add(V.mul(side, -0.0072 * u), V.mul(dep, 0.003 * u)))), V.add(top, V.add(V.mul(ax, 0.01 * u), V.mul(side, -0.0045 * u))), V.add(kB[Math.round(kB.length * 0.6)], V.mul(dep, 0.002 * u))], 10);
  cord(f, S, O, [...main, ...loop.slice(1)], cR, hemp, { seed: 95 });
  // the tail: out of the knot's side, short, ending frayed
  const t0 = kB[Math.round(kB.length * 0.35)], tail = crPath([t0, V.add(t0, V.add(V.mul(side, 0.006 * u), V.mul(ax, 0.002 * u))), V.add(t0, V.add(V.mul(side, 0.013 * u), V.mul(ax, 0.007 * u)))], 8);
  cord(f, S, O, tail, cR * 0.95, hemp, { seed: 96, rad: s => s > 0.85 ? 1 + 0.4 * (s - 0.85) / 0.15 : 1 });
  S.flush();
  // the frayed end: a few loose fibres of different length and angle splaying out of the cut
  { const e = P(tail[tail.length - 1]), dd = V.norm(V.sub(tail[tail.length - 1], tail[tail.length - 3])), d2 = [dd[0], dd[1]], dl = Math.hypot(...d2), dn = [d2[0] / dl, d2[1] / dl], sd2 = [-dn[1], dn[0]];
    let g = ''; for (const [a2, L2, w] of [[-0.5, 11, 1.6], [-0.15, 16, 1.4], [0.2, 9, 1.8], [0.55, 13, 1.3], [0.05, 6, 1.6]]) { const dir = [dn[0] + sd2[0] * a2, dn[1] + sd2[1] * a2], l2 = Math.hypot(...dir), tip = [e[0] + dir[0] / l2 * SO.w(L2), e[1] + dir[1] / l2 * SO.w(L2) + SO.w(L2 * 0.25)];
      g += `<path d="M${f1(e[0])} ${f1(e[1])} Q${f1((e[0] + tip[0]) / 2 + sd2[0] * SO.w(2))} ${f1((e[1] + tip[1]) / 2)} ${f1(tip[0])} ${f1(tip[1])}" stroke="${INK}" stroke-width="${SO.w(w + 2.2)}" fill="none" stroke-linecap="round"/><path d="M${f1(e[0])} ${f1(e[1])} Q${f1((e[0] + tip[0]) / 2 + sd2[0] * SO.w(2))} ${f1((e[1] + tip[1]) / 2)} ${f1(tip[0])} ${f1(tip[1])}" stroke="${hemp.lit}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round"/>`; }
    f.raw(g); }
  return { noFx: true };
} });

// ---- THE IRON HINGE (Uncommon: Fortified Block grows by 3 each round kept). A heavy strap hinge torn from a door, oak
// splinters still bolted on.
// 3D (rule 7): a forged strap hinge 24 cm long and 6 mm thick: 4.6 cm wide at its eye, tapering to 2.4 cm, ending in a
// spade-shaped terminal; at its wide end the strap was rolled into an eye round the door's pintle, and wrenching it off
// sprang the eye open into a loose curl that opens out toward its tip (no tube end, no ring: eye rule). It lies on one
// piece of oak board it was bolted to: a chunk 12 cm long, 11 cm wide and 2.8 cm thick whose grain runs ACROSS the strap
// (as on a door, where strap hinges cross the boards), so the same grain lines run under the strap on both sides; its
// far end is sawn, its near end split along the grain, ragged, with five splinters, each a tuft of thin fibres of
// different length and splay in the oak's own colours. Three fastenings, all different: two domed bolt heads of
// different size and a square clench-nail head, each in a ring of rust. The strap casts a soft shadow on the board (down
// and right, away from the key). The strap's free end runs past the split end and is bent down a little where it was
// levered. Laid flat and seen from above at an angle (yaw -38, tilt 56, roll 6). Old beaten iron (F30): a soft broken
// tone on a strap forged a little crowned across its width (a lit band, a dark band), a hard pale line on its lit bevel
// broken where rust has eaten it, rust patches with ink-grain flakes (F34); weathered grey-brown oak with grain lines of
// different weight, spacing and darkness, two checks along the grain.
// Anchors: the board in its own frame (x along the strap, y up, z across; its top at y 0); the strap's centre line on
// the board's top, curling up round the pintle's axis beyond the sawn edge and bending down past the split end; the
// bolt heads on the strap's top at measured s; the splinter tufts from points on the split end; the shadow from the
// strap's own outline laid on the board. Layers: board (ink underlay; top and walls) > grain and checks (clipped to the
// top) > splinters > strap shadow (clipped to the top) > strap (ink underlay, faces and edges depth-sorted, rust
// flakes) > lit bevel line > bolt heads with their rust rings.
def('rl_iron_hinge', { size: 0.24, Yc: 0.06, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: -38, tilt: 56, roll: 6 }, W0 = p => V.rot(p, pose), O = q(0.0, 0.05), P = p => [O[0] + p[0], O[1] + p[1]];
  const Wm = (x, y, z) => W0([(x + 0.02) * u, -y * u, z * u]), k = 1 / (0.012 * u);
  // ---- the board: an outline in x (along the grain) and z (across), extruded down 2.8 cm
  const OAK = { deep: '#140e08', sh: '#2c2218', mid: '#4c4032', lit: '#665846', top: '#776a56' };
  const oakCol = (n, p, grainU) => { const l = K.lumOf(n); let c = ramp([[0.15, OAK.deep], [0.32, OAK.sh], [0.52, OAK.mid], [0.72, OAK.lit], [0.9, OAK.top]], l);
    if (grainU !== undefined) { const gz = grainU, gl = noise2(gz * 260, 0.3, 101), gw = noise2(gz * 90 + p[0] * 0.01, 1.3, 102);
      if (gl > 0.72) c = mix(c, OAK.deep, 0.45 * (gl - 0.72) / 0.28 + 0.15); else if (gw > 0.7) c = mix(c, '#c8b496', 0.18); }
    return mix(c, '#8a8a84', 0.12); };   // weathered: a little grey
  const torn = [[0.008, 0.056], [-0.004, 0.042], [0.012, 0.026], [0.0, 0.01], [0.018, -0.005], [0.004, -0.02], [-0.006, -0.034], [0.01, -0.046], [-0.003, -0.056]];
  const top = [[-0.098, 0.056], ...torn, [-0.098, -0.056]];   // (x, z), clockwise from above
  const T = 0.028, quads = [];
  const boardTop = (x, z) => [x, 0.0006 * Math.sin(z * 90 + x * 30), z];
  // the top face: a grid over its bounds, kept to the outline
  const inside = (x, z) => { let c = false; for (let i = 0, j = top.length - 1; i < top.length; j = i++) { const [xi, zi] = top[i], [xj, zj] = top[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const NX = 110, NZ = 100, x0 = -0.098, x1 = 0.02, z0 = -0.057, z1 = 0.057;
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const xa = x0 + (x1 - x0) * i / NX, xb = x0 + (x1 - x0) * (i + 1) / NX, za = z0 + (z1 - z0) * j / NZ, zb = z0 + (z1 - z0) * (j + 1) / NZ;
    if (!inside((xa + xb) / 2, (za + zb) / 2)) continue;
    const pp = [[xa, za], [xb, za], [xb, zb], [xa, zb]].map(([x, z]) => Wm(...boardTop(x, z))), n = V.norm(W0([0, -1, 0.0]));
    quads.push({ p: pp, n, z: pp[0][2], col: oakCol(n, pp[0], (xa + xb) / 2), kind: 'top' }); }
  // the walls: down from each outline edge
  for (let i = 0; i < top.length; i++) { const a = top[i], b = top[(i + 1) % top.length], tornE = i >= 1 && i <= torn.length;
    const NS2 = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.0025)), NV2 = 18;
    for (let s2 = 0; s2 < NS2; s2++) for (let v2 = 0; v2 < NV2; v2++) { const A = [a[0] + (b[0] - a[0]) * s2 / NS2, a[1] + (b[1] - a[1]) * s2 / NS2], B = [a[0] + (b[0] - a[0]) * (s2 + 1) / NS2, a[1] + (b[1] - a[1]) * (s2 + 1) / NS2];
      const ya = -T * v2 / NV2, yb = -T * (v2 + 1) / NV2, jag = (x, y) => tornE ? 0.0035 * (noise2(x * 110, y * 60, 103) - 0.5) : 0;
      const pp = [[A, ya], [B, ya], [B, yb], [A, yb]].map(([[x, z], y]) => Wm(x + jag(z, y), y, z));
      let n = V.norm(V.cross(V.sub(pp[2], pp[0]), V.sub(pp[3], pp[1]))); const mid = V.mul(pp.reduce((s3, p3) => V.add(s3, p3), [0, 0, 0]), 0.25), ctr = Wm(-0.04, -T / 2, 0);
      if (V.dot(n, V.sub(mid, ctr)) < 0) n = V.mul(n, -1);
      let c = oakCol(n, mid); if (tornE) { const fb = noise2(A[1] * 70, ya * 12, 104); c = mix(c, fb > 0.5 ? '#9a8668' : '#1a120a', Math.min(0.45, Math.abs(fb - 0.5) * 1.1)); } else { const gl = noise2(ya * 700 + 3 * noise2(A[0] * 20, ya * 50, 106), A[0] * 6, 105); if (gl > 0.62) c = mix(c, OAK.deep, 0.25 + (gl - 0.62)); else if (gl < 0.25) c = mix(c, '#8c7e66', 0.2); }
      quads.push({ p: pp, n, z: mid[2], col: c }); } }
  const vis = quads.filter(qd => qd.n[2] > -0.02); let g = '';
  for (const qd of vis) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(11)}" stroke-linejoin="round"/>`;
  for (const qd of vis.sort((a, b) => a.z - b.z)) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`;
  f.raw(g);
  // the grain on the board's top: long lines along x of different weight, spacing and darkness, wandering a little,
  // some breaking off; two checks (cracks along the grain: a dark gap with a lit lower lip); clipped to the top face
  { const topD = SO.pd(top.map(([x, z]) => P(Wm(...boardTop(x, z))))); let gg = ''; const r = K.rngOf(117);
    // (the grain runs ACROSS the strap, as on a door: strap hinges are laid across the boards, so one board shows on
    // both sides of the strap with the same grain running under it)
    for (let x = -0.097, idx = 0; x < 0.02; idx++) { x += 0.0026 + r() * 0.0042; const w = 0.6 + r() * r() * 2.4, op = 0.25 + r() * 0.45, za = -0.06 + (r() < 0.25 ? r() * 0.03 : 0), zb = 0.06 - (r() < 0.25 ? r() * 0.03 : 0);
      const pts = []; for (let z = za; z <= zb; z += 0.004) pts.push(P(Wm(...boardTop(x + 0.0011 * Math.sin(z * 55 + idx) + 0.0007 * (noise2(z * 40, idx, 119) - 0.5), z))));
      gg += `<path d="${SO.sm(pts, false)}" stroke="${r() < 0.75 ? OAK.deep : '#b0a48c'}" stroke-width="${SO.w(w)}" fill="none" opacity="${f1(op * 100) / 100}" stroke-linecap="round"/>`; }
    for (const [xc, za, zb, wd] of [[-0.075, -0.06, 0.01, 3.2], [-0.028, -0.02, 0.06, 2.6]]) { const pts = []; for (let z = za; z <= zb; z += 0.003) pts.push(P(Wm(...boardTop(xc + 0.0015 * Math.sin(z * 45) + 0.0006 * (noise2(z * 70, xc * 100, 120) - 0.5), z))));
      gg += `<path d="${SO.sm(pts.map(p2 => [p2[0], p2[1] + SO.w(1.8)]), false)}" stroke="#a89c84" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.8"/><path d="${SO.sm(pts, false)}" stroke="#0c0806" stroke-width="${SO.w(wd)}" fill="none" stroke-linecap="round"/>`; }
    f.raw(`<g ${SO.clipTo(f, topD)}>${gg}</g>`); }
  // the top's edge over the torn end, inked; the splinters: long slivers standing out of the torn end, few and uneven
  f.raw(`<path d="${SO.pd(top.slice(0, torn.length + 2).map(([x, z]) => P(Wm(...boardTop(x, z)))), false)}" stroke="${INK}" stroke-width="${SO.w(3)}" fill="none" stroke-linejoin="round"/>`);
  // splinters as fibrous tufts in the oak's own colours: each a few thin tapering fibres of different length and splay,
  // springing from one point on the torn end (lit fibres on top, darker ones under)
  { const r = K.rngOf(119); let g2 = '';
    for (const [zc, y0, L2, ang, up] of [[0.034, -0.004, 0.028, 0.15, 0.004], [-0.024, -0.003, 0.022, 0.02, 0.005], [0.048, -0.016, 0.013, -0.3, -0.002], [-0.046, -0.014, 0.016, 0.28, 0.0], [0.008, -0.02, 0.011, -0.05, -0.003]]) {
      const xb = torn.reduce((bb, t) => Math.abs(t[1] - zc) < Math.abs(bb[1] - zc) ? t : bb, torn[0])[0] - 0.002, nf = 6 + Math.floor(r() * 4), fibres = [];
      for (let m = 0; m < nf; m++) { const a2 = ang + (r() - 0.5) * 0.35, L3 = L2 * (0.5 + 0.7 * r()), u2 = up * (0.5 + r()) + (r() - 0.5) * 0.004, zo = (r() - 0.5) * 0.006, w = SO.w(1.1 + r() * 1.6);
        const b3 = Wm(xb, y0 + (r() - 0.5) * 0.004, zc + zo), t3 = Wm(xb + L3 * Math.cos(a2), y0 + u2, zc + zo + L3 * Math.sin(a2)), mid = Wm(xb + L3 * 0.5 * Math.cos(a2), y0 + u2 * 0.4, zc + zo + L3 * 0.5 * Math.sin(a2) + (r() - 0.5) * 0.003);
        fibres.push({ z: t3[2] + (r() - 0.5), b: P(b3), m: P(mid), t: P(t3), w, lit: r() < 0.6 }); }
      fibres.sort((a3, b3) => a3.z - b3.z).forEach(fb => { const d = [fb.t[0] - fb.b[0], fb.t[1] - fb.b[1]], l = Math.hypot(...d) || 1, nn = [-d[1] / l, d[0] / l];
        const sh = [[fb.b[0] + nn[0] * fb.w, fb.b[1] + nn[1] * fb.w], [fb.m[0] + nn[0] * fb.w * 0.5, fb.m[1] + nn[1] * fb.w * 0.5], fb.t, [fb.m[0] - nn[0] * fb.w * 0.5, fb.m[1] - nn[1] * fb.w * 0.5], [fb.b[0] - nn[0] * fb.w, fb.b[1] - nn[1] * fb.w]];
        g2 += `<path d="${SO.sm(sh)}" fill="${fb.lit ? OAK.top : OAK.mid}" stroke="${INK}" stroke-width="${SO.w(0.9)}" stroke-linejoin="round"/>` + (fb.lit ? `<path d="${SO.sm([sh[0], sh[1], sh[2]], false)}" stroke="${OAK.top}" stroke-width="${SO.w(1)}" fill="none"/>` : ''); }); }
    f.raw(g2); }
  // ---- the strap: a bent ribbon. Its centre line (x, y) by s (0 at the curl's tip, 1 at the spade's point), z across
  const xE = -0.1, rC = 0.011, curl = 1.25 * Math.PI;   // the eye: a curl of radius 1.1 cm round the pintle's axis at x = xE + 0.0, y = rC
  const Lflat = 0.215, Lc = rC * curl, Ltot = Lc + Lflat;
  const cl = s => { const d = s * Ltot; if (d < Lc) { const a = -Math.PI / 2 - (Lc - d) / rC, sp = 1 + 1.5 * Math.pow(1 - d / Lc, 1.3); return [xE + 0.004 + Math.cos(a) * rC * sp, rC + 0.003 + Math.sin(a) * rC * sp, a]; }   // the eye sprung open: the curl opens out toward its tip
    const x = xE + 0.004 + (d - Lc), bend = x > 0.03 ? -0.18 * Math.pow((x - 0.03) / 0.1, 2) * 0.1 : 0; return [x, 0.003 + bend, 0]; };
  const halfW = s => { const d = s * Ltot - Lc; if (d < 0) return 0.023; const t = d / Lflat; if (t < 0.78) return 0.023 - 0.011 * t / 0.78;
    const u2 = (t - 0.78) / 0.22; return u2 < 0.12 ? 0.012 - 0.003 * u2 / 0.12 : u2 < 0.5 ? 0.009 + 0.008 * Math.sin(Math.PI * (u2 - 0.12) / 0.76) : (0.009 + 0.008 * Math.sin(Math.PI * (u2 - 0.12) / 0.76)) * Math.pow(Math.max(0, (1 - u2) / 0.5), 0.8); };
  const th2 = 0.003;   // half thickness
  const tan = s => { const a = cl(Math.max(0, s - 0.002)), b = cl(Math.min(1, s + 0.002)); const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; };
  const SP = (s, w, h) => { const c = cl(s), t = tan(s), nrm = [-t[1], t[0]]; return Wm(c[0] + nrm[0] * h, c[1] + nrm[1] * h, w * halfW(s)); };
  const rng = K.rngOf(107), iron = (n, p, r2) => ironCol(n, p, { k, rust: r2, seed: 107, rustLift: 0.35, dark: 0.24, lift: 0.12 }), ro = { k, rust: 0.16, seed: 107, rng, flakes: 0.1 };
  const sq = [], NS3 = 420, NW = 24;
  for (let i = 0; i < NS3; i++) { const sa = i / NS3, sb = (i + 1) / NS3; if (halfW(sa) < 1e-4 && halfW(sb) < 1e-4) continue;
    for (let j = 0; j < NW; j++) { const wa = -1 + 2 * j / NW, wb = -1 + 2 * (j + 1) / NW;
      for (const h of [th2, -th2]) { const pp = [SP(sa, wa, h), SP(sb, wa, h), SP(sb, wb, h), SP(sa, wb, h)]; let n = V.norm(V.cross(V.sub(pp[1], pp[0]), V.sub(pp[3], pp[0])));
        const c = cl((sa + sb) / 2), t = tan((sa + sb) / 2), out = W0([-t[1] * Math.sign(h), -t[0] * Math.sign(h), 0]); if (V.dot(n, out) < 0) n = V.mul(n, -1);
        const hm = noise3(pp[0][0] * k * 0.9, pp[0][1] * k * 0.9, pp[0][2] * k * 0.9, 108) - 0.5, hm2 = noise3(pp[0][0] * k * 0.9, pp[0][1] * k * 0.9, pp[0][2] * k * 0.9, 118) - 0.5, wm = (wa + wb) / 2;
        // the strap is forged a little crowned across its width: its normal tips toward each edge (a lit band, a dark band)
        n = V.norm(V.add(V.add(n, V.mul(W0([0, 0, 1]), 0.95 * wm * Math.sign(h))), W0([0.2 * hm, 0, 0.2 * hm2])));
        sq.push({ p: pp, n, z: pp.reduce((s3, p3) => s3 + p3[2], 0) / 4, col: iron(n, pp[0], 0.16), face: true }); } }
    // the two long edges (walls)
    for (const w of [-1, 1]) { const pp = [SP(sa, w, th2), SP(sb, w, th2), SP(sb, w, -th2), SP(sa, w, -th2)]; let n = V.norm(V.cross(V.sub(pp[1], pp[0]), V.sub(pp[3], pp[0])));
      const cen2 = SP((sa + sb) / 2, 0, 0); if (V.dot(n, V.sub(pp[0], cen2)) < 0) n = V.mul(n, -1); const l = K.lumOf(n);
      sq.push({ p: pp, n, z: pp.reduce((s3, p3) => s3 + p3[2], 0) / 4 + 0.01, col: l > 0.62 ? (noise2(sa * 60, w, 109) > 0.3 ? '#c8ccd0' : iron(n, pp[0], 0.5)) : mix(iron(n, pp[0], 0.5), '#0c0a08', 0.3) }); } }
  // the strap's shadow on the board: its flat part's outline laid on the board's top, pushed away from the key (down and
  // right on screen), soft, clipped to the board's top, so the strap sits ON one board
  { const L2 = [], R2 = []; for (let i2 = 0; i2 <= 60; i2++) { const s2 = Lc / Ltot + (0.98 - Lc / Ltot) * i2 / 60, c2 = cl(s2); if (c2[0] > 0.012) break; L2.push(P(Wm(c2[0], 0, halfW(s2) * 1.05))); R2.push(P(Wm(c2[0], 0, -halfW(s2) * 1.05))); }
    const shd = [...L2, ...R2.reverse()].map(([x, y]) => [x + SO.w(9), y + SO.w(12)]), bid = blurF(f, SO.w(3.5), 'hs');
    f.raw(`<g ${SO.clipTo(f, SO.pd(top.map(([x, z]) => P(Wm(...boardTop(x, z))))))}><path d="${SO.pd(shd)}" fill="#0c0806" opacity="0.75" filter="url(#${bid})"/></g>`); }
  const svis = sq.filter(qd => qd.n[2] > -0.02); g = '';
  for (const qd of svis) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(11)}" stroke-linejoin="round"/>`;
  let sfl = ''; for (const qd of svis.sort((a, b) => a.z - b.z)) { g += `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`; if (qd.face) sfl += rustFlakes(qd.p.map(P), qd.n, qd.p[0], ro); }
  g += sfl;
  f.raw(g);
  // the strap's lit bevel: a hard pale line along its top face's edge that faces the key, broken where rust has eaten
  // it (long irregular runs), and along the curl's crown
  { const sm = 0.5, a2 = P(SP(sm, 1, th2)), b2 = P(SP(sm, -1, th2)), wUp = (a2[0] - b2[0]) * -0.6 + (a2[1] - b2[1]) * -0.8 > 0 ? 1 : -1; let run = [], g2 = '';
    const out = () => { if (run.length > 4) g2 += `<path d="${SO.pd(run, false)}" stroke="#d8dcde" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round" opacity="0.85"/>`; run = []; };
    for (let i2 = 0; i2 <= 300; i2++) { const s2 = Lc / Ltot + 0.02 + (0.98 - Lc / Ltot - 0.02) * i2 / 300; if (halfW(s2) < 0.002) { out(); continue; } const p3 = SP(s2, wUp * 0.93, th2 * 1.05);
      if (noise2(s2 * 9, 3.3, 121) > 0.38 && rustAt(p3, [0, 0, 1], { k, rust: 0.16, seed: 107 }) < 0) run.push(P(p3)); else out(); } out(); f.raw(g2); }
  // ---- the fastenings on the strap's top: two domed bolt heads of different size and a square clench-nail head
  const sOfX = x => (x - (xE + 0.004)) / Ltot + Lc / Ltot;
  const head = (x, w, R, H, square, seed) => { const s = sOfX(x), c = SP(s, w, th2), t = tan(s), up = V.norm(W0([-t[1], -t[0], 0])), a2 = V.norm(W0([t[0], -t[1], 0])), b2 = V.norm(W0([0, 0, 1]));
    const hq = psurf((ang, rr) => { const sqf = square ? 1 / Math.max(Math.abs(Math.cos(ang - 0.4)), Math.abs(Math.sin(ang - 0.4))) : 1, r = R * u * rr * Math.min(sqf, 1.35), h = H * u * (square ? (1 - Math.max(Math.abs(Math.cos(ang - 0.4)), Math.abs(Math.sin(ang - 0.4))) * rr * 0.4 - 0.6 * rr * rr * 0) : Math.pow(Math.max(0, 1 - rr * rr), 0.6));
      return V.add(c, V.add(V.add(V.mul(a2, Math.cos(ang) * r), V.mul(b2, Math.sin(ang) * r)), V.mul(up, h))); }, 0, Math.PI * 2, 0, 1, 64, 18, () => '#000');
    hq.quads.forEach(qd => { if (V.dot(qd.n, V.sub(qd.p[0], c)) < 0) qd.n = V.mul(qd.n, -1); const l = K.lumOf(qd.n); qd.col = mix(ironCol(qd.n, qd.p[0], { k, rust: 0.35, seed }), envCol(qd.n, { specAt: 0.9, sky: '#6c7278', sky2: '#8a9096', mid: '#3c4044', hor: '#121416', gnd: '#24282c', gnd2: '#2e3236', spec: '#f2f4f6' }), 0.6); });
    // a rust ring where it meets the strap (water sat there): an irregular brown crust round the head
    const ring = Array.from({ length: 24 }, (_, i) => { const ang = i / 24 * Math.PI * 2, rr = R * u * (1.35 + 0.35 * noise2(i * 0.7, seed, 110)); return P(V.add(c, V.add(V.mul(a2, Math.cos(ang) * rr), V.mul(b2, Math.sin(ang) * rr)))); });
    f.raw(`<path d="${SO.sm(ring)}" fill="#4a2c1a" opacity="0.75"/>`);
    mesh(f, O, hq.quads, { ink: 4 }); };
  head(-0.07, -0.25, 0.0085, 0.0055, false, 111); head(-0.032, 0.3, 0.0065, 0.0045, false, 112); head(0.0, -0.05, 0.0058, 0.0028, true, 113);
  return { noFx: true };
} });

// ---- THE FENCER'S CUFF (Common: a Finisher's first hit deals 1 more per Momentum spent). A scuffed leather gauntlet cuff,
// notches cut in its edge.
// 3D (rule 7): the flared cuff of a fencing gauntlet, cut off below the hand: a cone of thick leather (3.5 mm), 9 cm
// across at the wrist and 15 cm across its mouth, 10 cm long, a little oval in section,
// the mouth cut on a slant and drawn up into a point over the back of the hand, the wrist end turned over in a rolled
// hem. A darker strap 1.5 cm wide runs round it near the wrist, through a forged iron buckle on the side that faces us
// (a rounded-square frame, its centre bar and the prong lying along the strap) and on out of it as a free end that ends
// in a point. A tally of six clean V-cuts, evenly spaced and of one depth, is cut into the mouth's rim where the rim is
// the outline (measured: the rim points on the projected cuff's convex hull), so each cut opens onto the background; each
// cut shows one lit face and one shaded face (the newest two still pale). It lies on its side, its axis leaning up to the
// right (roll 70), turned a little (yaw -22) and seen from above and in front (tilt 20): the mouth opens to show the
// lining, one pale desaturated suede tone with one soft step darker on its shaded wall (never a dark hole: eye rule),
// framed by the rim's cut edge (5.5 mm of leather, lit tan toward the key); the six cuts are narrow pointed V-wedges.
// The wrist hem is turned over, so it shows the pale flesh side of the leather: the wrist end reads open too. The leather is cel-banded by its true surface normal (deep, shade,
// mid, lit, top; the bands run along the cone), pebble-grained, waxed (a soft sheen where it faces the key), scuffed with
// short pale scratches; a stitched seam runs from the strap to the mouth.
// Anchors: the cone from its axis (local y, the wrist at y 0); the notches by angle across the middle of the rim's
// measured outline run; the strap round the measured surface; the buckle where the surface faces us
// most, the prong and the strap's free end from it; seam and scuffs on measured surface points. Layers: lining (far
// side) > outer surface, edge faces and strap (depth-sorted over one ink underlay) > pebble grain (clipped) > scuffs >
// the mouth's rim ink > seam > buckle frame, bar and prong > the strap's free end.
def('rl_fencers_cuff', { size: 0.17, Yc: 0.07, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { tilt: 20, roll: 70, yaw: -22 }, W = p => V.rot(p, pose), O = q(0.0, 0.065), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -(y - 0.05) * u, z * u]), k = 1 / (0.01 * u);
  const LTH = { deep: '#24160c', sh: '#3e2814', mid: '#5e4028', lit: '#82603e', top: '#9c7a58' };
  const SUE = { deep: '#2a2016', sh: '#5a4834', mid: '#8e7656', lit: '#b49c78', top: '#c8b28e' };
  const leather = (n, p, m) => { const l = K.lumOf(n), g = noise3(p[0] * k * 0.6, p[1] * k * 0.6, p[2] * k * 0.6, 131), g2 = noise3(p[0] * k * 6, p[1] * k * 6, p[2] * k * 6, 132);
    // cel bands (hard steps, as the passed props): deep, shade, mid, lit, top
    let c = l > 0.82 ? m.top : l > 0.64 ? m.lit : l > 0.47 ? m.mid : l > 0.3 ? m.sh : m.deep;
    c = mix(c, g > 0.5 ? '#a08060' : '#1e120a', Math.abs(g - 0.5) * 0.18);   // the leather's tone drifting a little (no blotches)
    // waxed leather: a soft sheen where the surface faces the key's reflection
    const sp = V.dot(V.norm([2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1]), K.L3); if (m === LTH && sp > 0.75) c = mix(c, '#e8d2b4', (sp - 0.75) * 1.6);
    return c; };
  // the notches: [angle (th, 0 = right, PI/2 = toward us at the rim), depth (m), half-width (rad), fresh]
  // a tally: six clean V-cuts, evenly spaced and of one depth (the newest two still pale)
  let notches = [];   // placed below, once the rim's outline is measured
  const cut = th => { let d = 0; for (const [a, dp, hw] of notches) { const da = Math.atan2(Math.sin(th - a), Math.cos(th - a)); d = Math.max(d, dp * Math.max(0, 1 - Math.abs(da) / hw)); } return d; };
  const H = 0.1, rW = 0.045, rM = 0.075, TH = 0.0055;
  const R = t => rW + (rM - rW) * Math.pow(t, 1.25);   // the flare
  const len0 = th => H + 0.01 * Math.sin(th - 0.3) + 0.012 * Math.pow(Math.max(0, Math.cos(th - 2.6)), 3), len = th => len0(th) - cut(th);   // the mouth cut on a slant: longer over the back of the hand
  const ov = th => 1 - 0.14 * Math.cos(2 * th - 0.4);   // the section a little oval
  // creases round the wrist: small waves in the radius by height, wandering in angle
  const crease = () => 0;   // (folds dropped: they broke the cel bands into ragged strata)
  const hem = y => y < 0.012 ? 0.0028 * Math.sin(Math.PI * y / 0.012) : 0;
  const Fo = (th, t) => { const y = t * len(th), r = R(y / H) * ov(th) + crease(th, y) + hem(y); return L(Math.cos(th) * r, y, Math.sin(th) * r); };
  const Fi = (th, t) => { const y = t * len(th), r = R(y / H) * ov(th) - TH + crease(th, y) * 0.7; return L(Math.cos(th) * r, y, Math.sin(th) * r); };
  // the tally goes where the mouth's rim IS the outline (measured: the rim points on the convex hull of the projected
  // cuff), so each V-cut opens onto the background: six even cuts across the middle of the longest such run
  { const NTH = 360, rim = Array.from({ length: NTH }, (_, i2) => { const th = i2 / NTH * Math.PI * 2, p3 = L(Math.cos(th) * R(len0(th) / H) * ov(th), len0(th), Math.sin(th) * R(len0(th) / H) * ov(th)); return [p3[0], p3[1], i2]; });
    const body = []; for (let i2 = 0; i2 < 72; i2++) for (const t of [0, 0.5]) { const th = i2 / 72 * Math.PI * 2, y = t * H, r = R(y / H) * ov(th) + hem(y), p3 = L(Math.cos(th) * r, y, Math.sin(th) * r); body.push([p3[0], p3[1], -1]); }
    const hull = K.convexHull([...rim, ...body]), onH = new Set(hull.filter(h => h[2] >= 0).map(h => h[2]));
    // the hull keeps only corners: mark every rim point lying within 1 px of a hull edge
    for (const [x, y, id] of rim) for (let h = 0; h < hull.length; h++) { const A2 = hull[h], B2 = hull[(h + 1) % hull.length], d = [B2[0] - A2[0], B2[1] - A2[1]], l = Math.hypot(...d) || 1, t = ((x - A2[0]) * d[0] + (y - A2[1]) * d[1]) / (l * l), dist = Math.abs((x - A2[0]) * d[1] - (y - A2[1]) * d[0]) / l; if (t > -0.01 && t < 1.01 && dist < 1.2) onH.add(id); }
    let best = [], run = []; for (let k2 = 0; k2 < NTH * 2; k2++) { const id = k2 % NTH; if (onH.has(id)) { run.push(id); if (run.length > best.length && run.length <= NTH) best = run.slice(); } else run = []; }
    const a0 = best[0] / NTH * Math.PI * 2, span = best.length / NTH * Math.PI * 2, n6 = 6, step = span * 0.86 / n6;
    const st2 = span * 0.94 / n6; notches = Array.from({ length: n6 }, (_, i2) => [a0 + span * 0.03 + st2 * (i2 + 0.5), 0.015, st2 * 0.13, i2 >= n6 - 2 ? 1 : 0]); }
  const outer = psurf(Fo, 0, Math.PI * 2, 0, 1, 420, 110, () => '#000'), inner = psurf(Fi, 0, Math.PI * 2, 0, 1, 260, 40, () => '#000');
  const axisPt = y => L(0, y, 0), axd = V.norm(V.sub(axisPt(1), axisPt(0)));
  const radial = (p3) => { const rel = V.sub(p3, axisPt(0)); return V.sub(rel, V.mul(axd, V.dot(rel, axd))); };
  // the surface's true normal from (angle, height), not from the mesh's parameters (the mesh's height runs to the
  // notched mouth, which would streak the shading along the notches' angles)
  const rOf = (th, y) => R(y / H) * ov(th) + crease(th, y) + hem(y);
  const trueN = (th, y) => { const e = 1e-4, r = rOf(th, y), rt = (rOf(th + e, y) - rOf(th - e, y)) / (2 * e), ry = (rOf(th, y + e) - rOf(th, y - e)) / (2 * e);
    const dth = [rt * Math.cos(th) - r * Math.sin(th), 0, rt * Math.sin(th) + r * Math.cos(th)], dy = [ry * Math.cos(th), 1, ry * Math.sin(th)];
    let n = V.norm(V.cross(dy, dth)); if (n[0] * Math.cos(th) + n[2] * Math.sin(th) < 0) n = V.mul(n, -1); return V.norm(W([n[0], -n[1], n[2]])); };
  // the wrist hem is turned over, so its outer face is the pale flesh side of the leather: the wrist end reads open
  outer.quads.forEach(qd => { qd.n = trueN(qd.a, qd.b * len(qd.a)); const y = qd.b * len(qd.a); qd.col = y < 0.011 ? (K.lumOf(qd.n) > 0.45 ? '#c4b69a' : '#9c8e74') : leather(qd.n, qd.p[0], LTH); });
  // the lining: one pale, desaturated suede tone, one soft step darker on the wall that faces away from the key
  inner.quads.forEach(qd => { qd.n = V.mul(trueN(qd.a, qd.b * len(qd.a)), -1); const l = K.lumOf(qd.n); qd.col = mix(l > 0.42 ? '#c4b69a' : '#9c8e74', '#c4b69a', clamp((l - 0.36) / 0.12) * (l > 0.42 ? 0 : 1)); qd.z -= 4; });

  // the edge faces: the mouth's cut edge (leather thickness, pale where freshly cut) and the hem's fold
  const edge = psurf((th, k2) => { const y = len(th), r = R(y / H) * ov(th) - TH * k2 + crease(th, y) * (1 - 0.3 * k2); return L(Math.cos(th) * r, y, Math.sin(th) * r); }, 0, Math.PI * 2, 0, 1, 520, 2, () => '#000');
  edge.quads.forEach(qd => { if (V.dot(qd.n, axd) < 0) qd.n = V.mul(qd.n, -1); const th = qd.a, fresh = notches.some(([a, dp, hw, fr]) => fr && Math.abs(Math.atan2(Math.sin(th - a), Math.cos(th - a))) < hw);
    const nt = notches.find(([a, dp, hw]) => Math.abs(Math.atan2(Math.sin(th - a), Math.cos(th - a))) < hw), sd = nt ? Math.sign(Math.atan2(Math.sin(th - nt[0]), Math.cos(th - nt[0]))) : 0;
    // each cut shows its two faces: one lit (fresh cuts pale raw leather), one in shade; the uncut rim stays leather-dark
    // the uncut rim's cut edge: the leather's thickness, lit tan where it faces the key (a clear edge round the mouth)
    qd.col = nt ? (sd > 0 ? (fresh ? '#ecd2a8' : '#c09a6c') : (fresh ? '#6a4a2e' : '#2e1c10')) : (K.lumOf(qd.n) > 0.45 ? '#c8a274' : '#8a6644'); qd.z += 0.3; });
  const wrist = psurf((th, k2) => { const r = R(0) * ov(th) - TH * k2; return L(Math.cos(th) * r, 0, Math.sin(th) * r); }, 0, Math.PI * 2, 0, 1, 200, 2, () => '#000');
  wrist.quads.forEach(qd => { if (V.dot(qd.n, axd) > 0) qd.n = V.mul(qd.n, -1); qd.col = '#5a3a24'; });
  // the wrist strap: a band of darker leather 1.5 cm wide round the cuff near the wrist (proud by 2.5 mm), its edges
  // inked; the buckle on the side that faces us
  const yS0 = 0.016, yS1 = 0.031, strapR = (th, y) => R(y / H) * ov(th) + crease(th, y) + 0.0026;
  const STR = { deep: '#0e0804', sh: '#24160c', mid: '#46301e', lit: '#6c4c32', top: '#86644a' };
  const strap = psurf((th, t) => { const y = yS0 + (yS1 - yS0) * t; return L(Math.cos(th) * strapR(th, y), y, Math.sin(th) * strapR(th, y)); }, 0, Math.PI * 2, 0, 1, 260, 8, () => '#000');
  strap.quads.forEach(qd => { if (V.dot(qd.n, radial(qd.p[0])) < 0) qd.n = V.mul(qd.n, -1); qd.col = leather(qd.n, qd.p[0], STR); qd.z += 0.6; });
  const strapEdges = []; for (const y of [yS0, yS1]) { const e = psurf((th, kk) => { const r = strapR(th, y) - 0.0026 * kk; return L(Math.cos(th) * r, y, Math.sin(th) * r); }, 0, Math.PI * 2, 0, 1, 260, 1, () => '#000');
    e.quads.forEach(qd => { qd.col = '#2a1a0e'; qd.z += 0.6; if (V.dot(qd.n, V.mul(axd, y === yS0 ? -1 : 1)) < 0) qd.n = V.mul(qd.n, -1); }); strapEdges.push(...e.quads); }
  // the side of the cuff that faces us most (for the buckle and the seam)
  let thF = 0, bz = -1e9; for (let i2 = 0; i2 < 360; i2++) { const th = i2 / 360 * Math.PI * 2, n = outer.nrm(th, 0.3); const sc2 = n[2] - 0.4 * n[1]; if (sc2 > bz) { bz = sc2; thF = th; } }
  const all = [...inner.quads, ...outer.quads, ...edge.quads, ...wrist.quads, ...strap.quads, ...strapEdges], vis = all.filter(qd => qd.n[2] > -0.02);
  let g = ''; for (const qd of vis) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(11)}" stroke-linejoin="round"/>`;
  for (const qd of vis.sort((a, b) => a.z - b.z)) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`;
  f.raw(g);
  // the leather's pebble grain over the outer surface and the strap; pale scuffs where the cuff wore against things (the
  // mouth's lip and the high side), short and of different direction; creases round the wrist above the strap (a dark
  // fold with a lit ridge on its upper side), following the surface
  grainOn(f, vis.filter(qd => outer.quads.includes(qd) || strap.quads.includes(qd)), P, { freq: 0.5, amt: 0.3, amtL: 0.12, seed: 7 });
  { const r = K.rngOf(133); let gg = '';
    for (let i2 = 0; i2 < 18; i2++) { const th = thF + (r() - 0.5) * 2.2, y = 0.05 + r() * r() * 0.05 + (r() < 0.4 ? 0.04 : 0), n = outer.nrm(th, Math.min(0.98, y / len(th))); if (n[2] < 0.15) continue;
      const pa = P(Fo(th, Math.min(0.98, y / len(th)))), ang = (r() - 0.5) * 2.6 + 0.4, L2 = SO.w(3 + r() * r() * 18), pb = [pa[0] + Math.cos(ang) * L2, pa[1] + Math.sin(ang) * L2];
      gg += `<path d="M${f1(pa[0])} ${f1(pa[1])} L${f1(pb[0])} ${f1(pb[1])}" stroke="#c8a882" stroke-width="${SO.w(1 + r() * 1.6)}" stroke-linecap="round" opacity="${f1((0.25 + r() * 0.35) * 100) / 100}"/>`; }
    f.raw(gg); }
  // the mouth's outer rim, inked as one line (it separates the outer surface from the lining seen inside)
  { const rim = Array.from({ length: 361 }, (_, i) => { const th = i / 360 * Math.PI * 2, y = len(th), r = R(y / H) * ov(th) + crease(th, y); return { p: P(L(Math.cos(th) * r, y, Math.sin(th) * r)), z: L(Math.cos(th) * r, y, Math.sin(th) * r)[2] }; });
    let run = [], gg = ''; const out2 = () => { if (run.length > 1) gg += `<path d="${SO.pd(run, false)}" stroke="${INK}" stroke-width="${SO.w(3.4)}" fill="none" stroke-linejoin="round"/>`; run = []; };
    const zc = L(0, H, 0)[2]; rim.forEach(x => { if (x.z > zc - 2) run.push(x.p); else out2(); }); out2(); f.raw(gg); }
  // the seam: two edges of the leather butted and stitched along the cuff, a little left of the side facing us; the
  // stitches slant, their spacing and length vary a little, one is broken
  { const thS = thF + 0.22, seam = Array.from({ length: 40 }, (_, i2) => { const y = 0.034 + (len(thS) - 0.04) * i2 / 39; return P(L(Math.cos(thS) * (R(y / H) * ov(thS) + crease(thS, y)), y, Math.sin(thS) * (R(y / H) * ov(thS) + crease(thS, y)))); });
    let gg = `<path d="${SO.sm(seam, false)}" stroke="#120a06" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(seam.map(p2 => [p2[0] + SO.w(1.4), p2[1] + SO.w(1)]), false)}" stroke="#a88462" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.6"/>`;
    const r = K.rngOf(137); for (let t = 0.03; t < 0.97; t += 0.055 + r() * 0.04) { if (Math.abs(t - 0.55) < 0.04) continue; const A2 = arcOf(seam), c0 = A2.at(t), c1 = A2.at(Math.min(1, t + 0.01)), d = [c1[0] - c0[0], c1[1] - c0[1]], dl = Math.hypot(...d) || 1, nn = [-d[1] / dl, d[0] / dl], Ls = SO.w(4 + r() * 3.5), sk = (r() - 0.5) * 1.6;
      const a2 = [c0[0] - nn[0] * Ls * 0.5 - d[0] / dl * SO.w(1.5 + sk), c0[1] - nn[1] * Ls * 0.5 - d[1] / dl * SO.w(1.5 + sk)], b2 = [c0[0] + nn[0] * Ls * 0.5 + d[0] / dl * SO.w(1.5 + sk), c0[1] + nn[1] * Ls * 0.5 + d[1] / dl * SO.w(1.5 + sk)];
      gg += `<path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="#1a100a" stroke-width="${SO.w(3.2)}" stroke-linecap="round"/><path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="#c8b08a" stroke-width="${SO.w(1.6)}" stroke-linecap="round"/>`; }
    f.raw(gg); }
  // the buckle: a forged iron frame (a rounded rectangle of square bar) lying on the strap where it faces us, its tongue
  // across it; the strap's end runs out of it toward the mouth a little, its tip cut to a point
  { const th = thF - 0.05, yc = (yS0 + yS1) / 2, rr = strapR(th, yc) + 0.0012, c3 = L(Math.cos(th) * rr, yc, Math.sin(th) * rr), nrm3 = V.norm(V.sub(c3, L(0, yc, 0))), ax3 = axd, tg3 = V.norm(V.cross(nrm3, ax3));
    const bw = 0.012, bh = 0.011, rim3 = Array.from({ length: 41 }, (_, i2) => { const a2 = i2 / 40 * Math.PI * 2, x = Math.cos(a2), y = Math.sin(a2), sq2 = 1 / Math.pow(Math.pow(Math.abs(x), 5) + Math.pow(Math.abs(y), 5), 1 / 5); return V.add(c3, V.add(V.mul(tg3, x * sq2 * bw * u), V.mul(ax3, y * sq2 * bh * u))); });
    const S2 = scene(); tube3d(f, S2, O, arcOf(rim3).at, () => SO.w(6.4), (n, s2, ph, p3) => ramp([[0.3, '#121416'], [0.6, '#2a2e32'], [0.8, '#4c5156'], [0.9, '#8e949a'], [0.97, '#ffffff']], K.lumOf(n)), { ns: 160, np: 14, ink: 4, ref: () => nrm3 });
    const tong = [V.add(c3, V.mul(ax3, -bh * 1.0 * u)), V.add(c3, V.add(V.mul(ax3, bh * 0.75 * u), V.mul(nrm3, 0.0015 * u)))];
    tube3d(f, S2, O, arcOf(tong).at, () => SO.w(3.6), (n, s2, ph, p3) => ramp([[0.2, '#101214'], [0.5, '#3e4246'], [0.75, '#8a9096'], [0.92, '#e0e4e6']], K.lumOf(n)), { ns: 20, np: 12, ink: 3.4, ref: () => nrm3, dz: 3 });
    // the prong: hinged on the centre bar, lying along the strap through it to the frame's far side
    const prong = [V.add(c3, V.add(V.mul(tg3, -0.001 * u), V.mul(nrm3, 0.002 * u))), V.add(c3, V.add(V.mul(tg3, bw * 1.15 * u), V.mul(nrm3, 0.0022 * u)))];
    tube3d(f, S2, O, arcOf(prong).at, s2 => SO.w(3.4 - 1.4 * s2), (n, s2, ph, p3) => ramp([[0.3, '#121416'], [0.6, '#33373b'], [0.8, '#a4aab0'], [0.94, '#ffffff']], K.lumOf(n)), { ns: 20, np: 12, ink: 3.2, ref: () => nrm3, dz: 4 });
    S2.flush(); }
  // the strap's free end: out of the buckle and on round the cuff over the strap for 4 cm, ending in a point
  { const th0 = thF - 0.05, yc = (yS0 + yS1) / 2, wS = (yS1 - yS0) * 0.42, sg = Math.sign(V.dot(V.norm(V.sub(L(Math.cos(th0 + 0.1), yc, Math.sin(th0 + 0.1)), L(Math.cos(th0), yc, Math.sin(th0)))), [1, 0, 0])) || 1;
    const tail = psurf((t, v) => { const th = th0 + sg * (0.16 + 0.5 * t), wt = t > 0.82 ? Math.max(0.02, 1 - (t - 0.82) / 0.18) : 1, y = yc + v * wS * wt, rr = strapR(th, y) + 0.0024; return L(Math.cos(th) * rr, y, Math.sin(th) * rr); }, 0, 1, -1, 1, 60, 6, () => '#000');
    tail.quads.forEach(qd => { if (V.dot(qd.n, radial(qd.p[0])) < 0) qd.n = V.mul(qd.n, -1); qd.col = leather(qd.n, qd.p[0], STR); });
    mesh(f, O, tail.quads, { ink: 4 }); }


  return { noFx: true };
} });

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

// ---- THE SCOLD'S BRIDLE (Uncommon: a hit stopped by Block alone gives the attacker 1 Weaken). A small iron cage mask with a
// tongue plate, hinged open, rusted. Look change: turned to the side, hinged open, the tongue plate forward; its eye
// openings must not read as eyes.
// 3D (rule 7): an empty head-cage of forged iron straps (2.1 cm wide, 3.6 mm thick), sized to a head: a hoop round the head
// at the mouth (20 x 16 cm), a crown strap from the hoop's back up over the head and down the forehead to a hinge barrel
// (the strap's end wrapped round it), a cross strap over the crown from ear to ear (riveted where they cross), and the
// visor: the strap that ran from that hinge down the nose, widening into the mouth plate whose hasp shut over a staple
// on the hoop's front; it is swung open 35 degrees forward and up on its hinge. The tongue plate (5.6 cm) hangs on a
// pivot pin under the mouth plate's lower end and, open, hangs straight down under its own weight, three short spikes
// of different length standing out of its face toward the front. Also on the hoop: a hinge knuckle at the near side,
// the hasp's staple at the front, a hasp loop hanging open at the back. Seen from the side, the face turned to our right
// and a little toward us (yaw -28), looked down on a little (tilt 16, roll -4): no eye openings are framed toward us.
// Heavily rusted: the straps cel-banded across their crowned width, the crust's tone smooth with ink-grain flakes (F34),
// bare iron rubbed bright on its lit edges in broken runs; far straps dimmer.
// Anchors: everything on the head's frame (x forward, y up, z to the head's left; the hoop at y 0); the crown and cross
// straps from the hoop's measured points; the hinge at the crown strap's front end; the visor rotated about the hinge's
// axis; the tongue from the pivot on the visor's measured end, along world down; the spikes on the tongue's face;
// staple, knuckle, hasp and rivets on the straps' measured points. Layers: every strap slice depth-sorted with its own
// ink (far parts dimmer) > spikes, pivot knuckle, rivets, the hoop's knuckle and hasp, the forehead hinge barrel.
def('rl_scolds_bridle', { size: 0.26, Yc: 0.09, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: -28, tilt: 16, roll: -4 }, W0 = p => V.rot(p, pose), O = q(-0.01, 0.07), P = p => [O[0] + p[0], O[1] + p[1]];
  const Wm = (x, y, z) => W0([x * u, -(y - 0.07) * u, z * u]), k = 1 / (0.012 * u), S = scene();
  const ZN = Wm(0, 0.07, 0.09)[2], ZF = Wm(0, 0.07, -0.09)[2], dim = z => clamp((ZN - z) / (ZN - ZF)) * 0.3;
  const rng = K.rngOf(141), ro = { k: k * 0.7, rust: 0.62, seed: 141, rustLift: 0.7, rustHi: '#9c6844', cel: true, lift: 0.3, rng, flakes: 0.16, flakeSize: 1.15 };
  const col = (n, p, kind) => { const c = ironCol(n, p, ro); return kind === 'edge' ? wornEdge(n, p, () => mix(c, '#0e0c0a', 0.25), k) : c; }, flake = (pts2, n, p) => rustFlakes(pts2, n, p, ro);
  const A = 0.1, B = 0.08, HW = 0.0105 * u, TH = 0.0018 * u;
  // the hoop: horizontal, round the head at the mouth; its face normal points out, its width runs up
  const hoopC = s => { const t = s * Math.PI * 2; return Wm(Math.cos(t) * A, 0, Math.sin(t) * B); };
  strap3d(f, S, O, hoopC, s => { const t = s * Math.PI * 2; return V.sub(Wm(Math.cos(t) * B, 0, Math.sin(t) * A), Wm(0, 0, 0)); }, () => HW, TH, col, { ns: 480, dim, flake, crown: 0.75 });
  // the crown strap: from the hoop's back (x -A) up over the head and down the forehead to the hinge (y 0.1 at the front)
  const t1 = Math.asin(0.088 / 0.155), crown = s => { const t = Math.PI - s * (Math.PI - t1); return [Math.cos(t) * A, Math.sin(t) * 0.155, 0]; };
  strap3d(f, S, O, s => Wm(...crown(s)), s => { const t = Math.PI - s * (Math.PI - t1); return V.sub(Wm(Math.cos(t) / A, Math.sin(t) / 0.155, 0), Wm(0, 0, 0)); }, () => HW, TH, col, { ns: 300, dim, flake, crown: 0.75 });
  // the cross strap: from the hoop's left side up over the crown to its right side (the y-z plane, x -0.01)
  const cross = s => { const t = s * Math.PI; return [-0.01, Math.sin(t) * 0.153, -Math.cos(t) * B]; };
  strap3d(f, S, O, s => Wm(...cross(s)), s => { const t = s * Math.PI; return V.sub(Wm(0, Math.sin(t) / 0.152, -Math.cos(t) / B), Wm(0, 0, 0)); }, () => HW * 0.9, TH, col, { ns: 280, dim, flake, crown: 0.75 });
  // the visor: closed it hangs from the forehead hinge down the nose to the hoop's front (a gentle outward curve),
  // widening at the bottom into the mouth plate, whose hasp drops over a staple on the hoop's front; swung open 35
  // degrees about the hinge's axis (forward and up), so it stands out in front of the face
  const hin = crown(1), sw = 35 * Math.PI / 180;
  const rotH = ([x, y, z]) => { const dx = x - hin[0], dy = y - hin[1]; return [hin[0] + dx * Math.cos(sw) - dy * Math.sin(sw), hin[1] + dx * Math.sin(sw) + dy * Math.cos(sw), z]; };
  const vis0 = s => [hin[0] + (A + 0.006 - hin[0]) * s + 0.012 * Math.sin(Math.PI * s), hin[1] * (1 - s), 0];
  const visC = s => rotH(vis0(s)), vT = s => V.norm(V.sub(vis0(Math.min(1, s + 0.01)), vis0(Math.max(0, s - 0.01))));
  const visN = s => { const t = vT(s), n0 = [t[1], -t[0], 0], r0 = rotH([hin[0] + n0[0], hin[1] + n0[1], 0]); return V.sub(Wm(...r0), Wm(...hin)); };
  strap3d(f, S, O, s => Wm(...visC(s)), visN, s => HW * (1 + 1.9 * sstep(clamp((s - 0.55) / 0.35))), TH, col, { ns: 220, dz: 0.5, flake, crown: 0.75 });
  // the tongue plate: hung on a pivot pin under the mouth plate's lower end; worn, it lay flat in the mouth; now it
  // hangs straight down under its own weight (world down), its face toward the front; three short spikes of different
  // length stand out of that face (pointing forward)
  const pv = visC(0.97), TL = 0.056, tng = s => [pv[0] - 0.004, pv[1] - 0.006 - TL * s, 0];
  strap3d(f, S, O, s => Wm(...tng(s)), () => V.sub(Wm(1, 0, 0), Wm(0, 0, 0)), s => HW * 1.25 * (s > 0.7 ? Math.max(0.35, 1 - (s - 0.7) / 0.3 * 0.65) : 1), TH * 1.4, col, { ns: 90, dz: 2, flake, crown: 0.75 });
  // the hasp's staple on the hoop's front, where the mouth plate shuts: a small U of iron standing out of the band
  const stp = crPath([[A + 0.001, -0.004, -0.006], [A + 0.009, -0.003, -0.006], [A + 0.011, 0.004, 0.0], [A + 0.009, 0.011, 0.006], [A + 0.001, 0.012, 0.006]].map(p3 => Wm(...p3)), 8);
  tube3d(f, S, O, arcOf(stp).at, () => 0.0024 * u, (n, s2, ph, p3) => col(n, p3, 'face'), { ns: 40, np: 12, ink: 3.4, dz: 1 });
  S.flush();
  // the spikes on the tongue's face (short iron cones pointing forward) and the pivot's knuckle across its top
  const fwd = V.norm(V.sub(Wm(1, 0, 0), Wm(0, 0, 0)));
  for (const [sp, zz, L2] of [[0.3, -0.006, 0.017], [0.55, 0.005, 0.022], [0.78, -0.002, 0.014]]) { const b3 = Wm(...V.add(tng(sp), [0.0026, 0, zz])), t3 = V.add(b3, V.mul(fwd, L2 * u)), a = P(b3), t2 = P(t3), d = [t2[0] - a[0], t2[1] - a[1]], l = Math.hypot(...d) || 1, nn = [-d[1] / l, d[0] / l], w = SO.w(5.5);
    const pts = [[a[0] + nn[0] * w * 1.4, a[1] + nn[1] * w * 1.4], t2, [a[0] - nn[0] * w * 1.4, a[1] - nn[1] * w * 1.4]];
    f.raw(`<path d="${SO.pd(pts)}" fill="#5a3a26" stroke="${INK}" stroke-width="${SO.w(3)}" stroke-linejoin="round"/><path d="${SO.pd([[a[0] * 0.6 + pts[0][0] * 0.4, a[1] * 0.6 + pts[0][1] * 0.4], t2], false)}" stroke="#c8ccce" stroke-width="${SO.w(1.6)}" stroke-linecap="round"/>`); }
  { const kn = [Wm(pv[0] - 0.004, pv[1] - 0.004, -0.011), Wm(pv[0] - 0.004, pv[1] - 0.004, 0.011)], S5 = scene(); tube3d(f, S5, O, arcOf(kn).at, () => 0.0042 * u, (n, s2, ph, p3) => col(n, p3, 'face'), { ns: 14, np: 18, ink: 3.6 }); S5.flush(); }
  const rivet = (p3, R2) => { const c = P(Wm(...p3)); f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R2 + SO.w(2.6))}" fill="${INK}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R2)}" fill="#4a3426"/><circle cx="${f1(c[0] - R2 * 0.3)}" cy="${f1(c[1] - R2 * 0.35)}" r="${f1(R2 * 0.45)}" fill="#a89484"/>`); };
  rivet([-0.01, 0.154, 0.002], SO.w(5));
  // the hoop's side hinge (near side: a knuckle standing across the hoop) and the hasp at the back (a staple standing
  // out of the hoop with the hasp's loop hanging open from it)
  { const S3 = scene(), side = [0.012, 0, B + 0.001], k0 = Wm(side[0], side[1] - 0.011, side[2] + 0.004), k1 = Wm(side[0], side[1] + 0.011, side[2] + 0.004);
    tube3d(f, S3, O, arcOf([k0, k1]).at, () => 0.0052 * u, (n, s2, ph, p3) => col(n, p3, 'face'), { ns: 14, np: 22, ink: 4 }); S3.flush();
    const hasp = crPath([[-A - 0.002, 0.004, -0.006], [-A - 0.012, 0.0, -0.01], [-A - 0.016, -0.012, -0.012], [-A - 0.012, -0.022, -0.01], [-A - 0.004, -0.018, -0.007]].map(p3 => Wm(...p3)), 8);
    const S4 = scene(); tube3d(f, S4, O, arcOf(hasp).at, () => 0.0026 * u, (n, s2, ph, p3) => col(n, p3, 'face'), { ns: 50, np: 14, ink: 3.6 }); S4.flush(); }
  for (const p3 of [[-A + 0.002, 0.005, 0.002], [-0.01, 0.005, B + 0.002]]) rivet(p3, SO.w(4));
  // the forehead hinge: a barrel across the strap's end, the crown strap and the visor both wrapped round it
  { const kn = [Wm(hin[0], hin[1], -HW / u * 1.05), Wm(hin[0], hin[1], HW / u * 1.05)], S3 = scene(); tube3d(f, S3, O, arcOf(kn).at, () => 0.0058 * u, (n, s2, ph, p3) => col(n, p3, 'face'), { ns: 16, np: 20, ink: 4 }); S3.flush(); }
  return { noFx: true };
} });
