// Batch 9 relics: Last Rites Oil, Coffin Nail, Grave-Dirt Locket, Wayfarer's Lantern Hook, Cartographer's Needle,
// Fence's Thumb-Ring, Field Kettle and Shrine Candle Stub (general relics: the deathbed and the grave, and the road's small
// gear: a priest's oil flask, a nail through a coffin board, a locket of grave earth, a lantern hook on a staff, a map
// maker's needle, a fence's ring, a camp kettle, a shrine candle). Built as the batch-1 to batch-8 examples are: each
// object made real in 3D (camera space px: x right, y down, z toward the camera), lit by the key light (upper left,
// toward us) and projected; polished metal coloured by what it reflects (K.envCol); wood, wax, earth, paper and glass
// shaded by their real normals with their own grain; rust and grime drawn as ink-grain flakes (F34). Every relic is
// turned off straight-on.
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
const blurF = (f, sd, tag = 'b') => { const id = `rl9${tag}${f.o.seed}_${(f._rl9b = (f._rl9b || 0) + 1)}`; f.defs.push(`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`); return id; };

// a tube in camera space about the screen point O (from the batch-2 file): centre line C(s) (px, s 0..1), radius
// rad(s, ph) round it, the section's frame from the tangent and a reference direction ref(s); each facet lit by
// col(n, s, ph, p3). Each slice is a depth item with an ink underlay item a little behind it (F1). o.flake(pts2, n, p3,
// s, ph) -> svg: marks laid on each visible facet after its fill (rust flakes; from the batch-4 file).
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
  for (const qd of vis.sort((a, b) => a.z - b.z)) { const d = SO.pd(qd.p.map(P)); g += `<path d="${d}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.3)}" stroke-linejoin="round"/>`; }
  // o.blur: soften the facets (px) inside the silhouette (clipped to the facets' union), never the ink
  if (o.blur) { const id = `rl9mc${f.o.seed}_${(f._rl9mc = (f._rl9mc || 0) + 1)}`, fid = blurF(f, o.blur, 'mb'); f.defs.push(`<clipPath id="${id}">${vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`); g = `<g clip-path="url(#${id})"><g filter="url(#${fid})">${g}</g></g>`; }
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
  const cid = `rl9gc${f.o.seed}_${(f._rl9g = (f._rl9g || 0) + 1)}`, fid = cid + 'f', fid2 = cid + 'g', bb = K.E.bbox(qs.flatMap(qd => qd.p.map(P)));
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

// ---- more helpers (from the batch-6, batch-7 and batch-8 files)
// the ink outline of a see-through body: a ring of ink just outside the union of its faces (a mask: the faces stroked
// wide in white, then filled in black), so the glass inside stays clear; pts: screen polygons
function outlineOf(f, polys, w) { const id = `rl9ol${f.o.seed}_${(f._rl9ol = (f._rl9ol || 0) + 1)}`, d = polys.map(pp => SO.pd(pp)), bb = K.E.bbox(polys.flat());
  f.defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000">${d.map(x => `<path d="${x}" fill="#fff" stroke="#fff" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>`).join('')}${d.map(x => `<path d="${x}" fill="#000" stroke="#000" stroke-width="${SO.w(0.8)}"/>`).join('')}</mask>`);
  f.raw(`<rect x="${f1(bb[0] - w * 2)}" y="${f1(bb[1] - w * 2)}" width="${f1(bb[2] - bb[0] + w * 4)}" height="${f1(bb[3] - bb[1] + w * 4)}" fill="${INK}" mask="url(#${id})"/>`); }
// one ink underlay for a whole tube drawn with { noInk: true } (a flat strip's per-slice ink shows through as hatching):
// every facet filled in ink and stroked wide, drawn at once before the scene is flushed
function tubeInk(f, T, w = 5) { let g = ''; for (let i = 0; i < T.NS; i++) for (let k2 = 0; k2 < T.NP; k2++) { const a0 = k2 / T.NP * Math.PI * 2, a1 = (k2 + 1) / T.NP * Math.PI * 2, d = SO.pd([T.pt(i, a0), T.pt(i + 1, a0), T.pt(i + 1, a1), T.pt(i, a1)].map(T.P));
  g += `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(SO.w(w) * 2)}" stroke-linejoin="round"/>`; } f.raw(g); }
// a candle flame on a wick tip b (px), height h, width w, leaning by lean (px at the tip): cel bands from ember orange at
// its edge to a pale core low down (no reds), a dark outline
function flame(f, b, h, w, lean) {
  const tg = (k, kh) => { const W = w * k, H = h * kh; return [[b[0] - W * 0.32, b[1]], [b[0] - W * 0.5, b[1] - H * 0.22], [b[0] - W * 0.44 + lean * 0.15, b[1] - H * 0.48], [b[0] - W * 0.2 + lean * 0.45, b[1] - H * 0.74], [b[0] + lean, b[1] - H], [b[0] + W * 0.3 + lean * 0.4, b[1] - H * 0.56], [b[0] + W * 0.5, b[1] - H * 0.24], [b[0] + W * 0.34, b[1] + H * 0.02], [b[0], b[1] + H * 0.07]]; };
  f.raw(`<path d="${SO.sm(tg(1, 1))}" fill="#b2561a" stroke="#3a1a08" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><path d="${SO.sm(tg(0.76, 0.82))}" fill="#e8902e"/><path d="${SO.sm(tg(0.52, 0.58))}" fill="#f6cc64"/><path d="${SO.sm(tg(0.3, 0.34))}" fill="#fff2c4"/>`);
}
// offset a 2D centre line sideways by w(t) * k: + to the left of travel
function sideLine(pts, w, k) { const n = pts.length; return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, off = w(i / (n - 1)) * k;
  return [p[0] - d[1] / l * off, p[1] + d[0] / l * off]; }); }
// a chain link (an oval of round wire) about centre c (camera px), long axis d and the link's plane normal pn (unit
// camera vectors), half-length hl, half-width hw, wire radius wr (px): drawn into scene S as tube slices
function link3(f, S, O, c, d, pn, hl, hw, wr, col, o = {}) {
  const e = V.norm(V.cross(pn, d)), st = hl - hw;
  const per = 4 * st + 2 * Math.PI * hw, C = s => { let x = ((s % 1) + 1) % 1 * per;
    if (x < 2 * st) return V.add(c, V.add(V.mul(d, -st + x), V.mul(e, hw))); x -= 2 * st;
    if (x < Math.PI * hw) { const a = x / hw; return V.add(c, V.add(V.mul(d, st + Math.sin(a) * hw), V.mul(e, Math.cos(a) * hw))); } x -= Math.PI * hw;
    if (x < 2 * st) return V.add(c, V.add(V.mul(d, st - x), V.mul(e, -hw))); x -= 2 * st;
    const a = x / hw; return V.add(c, V.add(V.mul(d, -st - Math.sin(a) * hw), V.mul(e, -Math.cos(a) * hw))); };
  if (o.oneInk) { const T = tube3d(f, S, O, C, (s) => wr * (o.rad ? o.rad(s) : 1), col, { ns: o.ns || 48, np: o.np || 14, ref: () => pn, noInk: true }); S.add(c[2] - wr * 1.5, () => tubeInk(f, T, o.ink || 2.2)); return T; }
  return tube3d(f, S, O, C, (s) => wr * (o.rad ? o.rad(s) : 1), col, { ns: o.ns || 48, np: o.np || 14, ref: () => pn, ink: o.ink || 2.6, back: o.ink ? 0.5 : 2 });
}
// a hard specular streak on a turned body where it mirrors the key light: for each height, the azimuth whose normal
// best reflects the key into the camera; a tapering white stroke along those points. surf(a, y) -> camera px point;
// nAt(a, y) -> normal; y0..y1 the run.
function specStreak(f, O, surf, nAt, y0, y1, w0, o = {}) { const P = p => [O[0] + p[0], O[1] + p[1]], H = V.norm(V.add(K.L3, [0, 0, 1])), sm = [];
  for (let i = 0; i <= 24; i++) { const y = y0 + (y1 - y0) * i / 24; let best = -2, ba = 0; for (let a = 0; a < Math.PI * 2; a += 0.01) { const d = V.dot(nAt(a, y), H); if (d > best) { best = d; ba = a; } } sm.push([y, ba, best]); }
  const n = sm.length, my = sm.reduce((t, v) => t + v[0], 0) / n, ma = sm.reduce((t, v) => t + v[1], 0) / n, sl = sm.reduce((t, v) => t + (v[0] - my) * (v[1] - ma), 0) / Math.max(1e-12, sm.reduce((t, v) => t + (v[0] - my) ** 2, 0));
  const pts = [], ws = [];
  sm.forEach(([y, , best], i) => { if (best > (o.min ?? 0.9)) { const a = ma + sl * (y - my); pts.push(P(surf(a, y))); ws.push(w0 * Math.sin(Math.PI * i / 24) * clamp((best - (o.min ?? 0.9)) / 0.06)); } });
  if (pts.length < 3) return; let g = o.glow ? `<path d="${SO.sm(pts, false)}" stroke="${o.glowCol || '#f6d4c0'}" stroke-width="${SO.w(o.glow)}" fill="none" stroke-linecap="round" opacity="0.45" filter="url(#${blurF(f, SO.w(o.glow * 0.4), 'sg')})"/>` : '';
  for (let i = 0; i < pts.length - 1; i++) g += `<path d="M${f1(pts[i][0])} ${f1(pts[i][1])} L${f1(pts[i + 1][0])} ${f1(pts[i + 1][1])}" stroke="${o.col || '#fffaf4'}" stroke-width="${f1(SO.w(Math.max(0.3, (ws[i] + ws[i + 1]) / 2)))}" stroke-linecap="round" opacity="${o.op ?? 0.9}"/>`;
  f.raw(g); }
// a ragged blob outline (n points) round c (px), radius r, squash el, turned rot; rn: seeded random
const blob = (rn, c, r, el = 0.75, rot = 0, n = 9, j = 0.45) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + (rn() - 0.5) * 0.3, rr = r * (1 - j / 2 + j * rn()), x = Math.cos(a) * rr, y = Math.sin(a) * rr * el; return [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot)]; });
// grave earth: black-brown loam, its lit tops a cool grey-brown, crumbs of paler clay and dark humus
const EARTH = [[0, '#0c0806'], [0.3, '#22180f'], [0.55, '#3c2c1e'], [0.75, '#5a4632'], [0.92, '#7a654c']];
// clods of earth: a few raised matte lumps (F29: lit upper left, a dark lower-right edge, never a flat patch), each its own
// size and shape, on screen points pts [[x, y, r]...]
function clods(f, rn, pts, o = {}) { let g = '';
  for (const [x, y, r] of pts) { const sh = blob(rn, [x, y], r, 0.62 + 0.25 * rn(), (rn() - 0.5) * 1.2, 8, 0.5), c = [x, y];
    g += `<path d="${SO.sm(sh)}" fill="${o.dark || '#160e08'}" transform="translate(${f1(r * 0.22)},${f1(r * 0.26)})" opacity="0.8"/>`;
    g += `<path d="${SO.sm(sh)}" fill="${o.mid || '#3a2a1c'}" stroke="${o.ink || '#0e0805'}" stroke-width="${SO.w(o.inkW ?? 1.1)}"/>`;
    g += `<path d="${SO.sm(sh.map(([a, b]) => [c[0] + (a - c[0]) * 0.55 - r * 0.2, c[1] + (b - c[1]) * 0.5 - r * 0.24]))}" fill="${o.lit || '#6a5640'}" opacity="0.85"/>`;
    if (rn() < (o.crumb ?? 0.35)) { const cc = [x + (rn() - 0.5) * r, y + (rn() - 0.5) * r * 0.6]; g += `<path d="${SO.pd(blob(rn, cc, r * 0.22, 0.7, rn() * 3, 5, 0.5))}" fill="${rn() < 0.5 ? '#8a7458' : '#0a0604'}" opacity="0.8"/>`; } }
  f.raw(g); }


// ---- FIELD KETTLE (Common: camp rest heals 40% instead of 30%). A small dented iron kettle, soot-black, steam at the
// spout.
// 3D (rule 7): a cast-iron camp kettle 9.4 cm across the belly and 8.3 cm to its knob: a low foot ring, a full squat
// belly, a shoulder in to a rolled rim 5.5 cm across, a loose lid (a low dome with a turned knob) sitting in the rim.
// Knocked about on the road: three dents of different size pushed into the belly (two on the front left, one high on the
// right under the spout). A spout 6.8 cm long rises from the belly's right side, swelling where it is cast into the wall
// and tapering to a cut tip 0.9 cm across. A wrought-iron bail (4 mm round bar) stands up from two lugs on the shoulder
// at right angles to the spout, leaned back 18 degrees, each end bent through its lug's eye. Soot: the iron blackened
// all over, thickest round the belly where the fire licks it (a velvety matte black with a brown cast), the lit faces
// still showing worn iron (a cool grey lift so the kettle reads on the dark panel, F22/F23), the rim, knob and bail rubbed
// to bare iron by hands; a little rust in small patches as ink flakes (F34). Steam
// rises from the spout's tip: a thin curl that widens, drifts left as it rises and breaks into two soft wisps (no holes
// or dark marks in it: never a face). Pose {yaw -22, tilt 16, roll 6}: the spout to the right and a little toward us,
// seen a little from above so the lid's dome shows.
// Anchors: everything on the kettle's axis (local y up from its foot); each dent a dip in the body's radius at its
// angle and height; the spout's centre line from its measured root on the belly's surface (angle 0.1, y 2.6 cm) out to
// its tip; the lugs on the shoulder's surface at the spout's angle +/- 90 degrees; the bail from the lugs' eyes; the steam
// from the spout tip's measured point. Layers: spout (its root runs into the belly, so the body's right edge covers the
// join) > bail behind the axis > body and lid (ink underlay, facets) > soot grain and rust flakes > lid-gap line, the
// rim bead's and lid's lit crowns > lugs > bail in front > the spout's cut tip (a lit lip, the bore only a crescent) >
// steam (its root over the bore).
def('rl_field_kettle', { size: 0.17, Yc: 0.07, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(901), pose = { yaw: -22, tilt: 16, roll: 6 }, W = p => V.rot(p, pose), O = q(0.0, 0.07), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -(y - 0.045) * u, z * u]), k = 1 / (0.01 * u);
  // the profile (r by y): foot ring, belly, shoulder, rim bead, the lid's seat, the lid's dome, the knob
  const prof = curve([[0, 0.0315], [0.0025, 0.0335], [0.004, 0.0322], [0.008, 0.0385], [0.016, 0.0448], [0.026, 0.047], [0.036, 0.0455], [0.046, 0.0402], [0.053, 0.0335], [0.0575, 0.0285], [0.0598, 0.0286], [0.0612, 0.0294], [0.0624, 0.0284], [0.0632, 0.0262],
    [0.0645, 0.0258], [0.067, 0.0232], [0.0705, 0.0175], [0.0728, 0.0105], [0.0738, 0.0052], [0.075, 0.0042], [0.0768, 0.0066], [0.0788, 0.0072], [0.0808, 0.0062], [0.0824, 0.0036], [0.0832, 0.0005]]);
  const dents = [[2.05, 0.021, 0.006, 0.55, 0.0032], [1.55, 0.03, 0.0045, 0.38, 0.0022], [0.62, 0.04, 0.004, 0.3, 0.0018]];   // [angle, y, sy (m), sa (rad), depth]
  const dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const rf = (y, a) => { let r = prof(y); if (y > 0.006 && y < 0.054) for (const [da, dy, sy, sa, dp] of dents) { const t = Math.pow(dA(a, da) / sa, 2) + Math.pow((y - dy) / sy, 2); r -= dp * Math.exp(-t * 1.6); } return r; };
  // soot-black iron: the soft broken iron tone pushed to a velvety brown-black where the soot is thick, its lit faces
  // still lifted to a cool worn grey; rubbed bare where hands go (rim, knob)
  const soot = (y, p) => clamp(0.55 + 0.5 * Math.exp(-Math.pow((y - 0.018) / 0.02, 2)) + 0.25 * (noise3(p[0] * k * 0.7, p[1] * k * 0.7, p[2] * k * 0.7, 903) - 0.5));
  const kCol = (n, y, p, bare = 0) => { const l = K.lumOf(n), io = { k, rust: 0.08, seed: 905, dark: 0.1, lift: 0.4 }, iron = ironCol(n, p, io);
    const sv = soot(y, p) * (1 - bare), sootC = l > 0.82 ? mix('#2e2c2a', '#8a8e92', (l - 0.82) / 0.18) : l > 0.55 ? mix('#0e0d0c', '#2e2c2a', (l - 0.55) / 0.27) : mix('#040403', '#0e0d0c', l / 0.55);
    let c = mix(iron, sootC, 0.66 + 0.32 * sv);
    // worn iron shows through the soot where the light is brightest (a cool lift, so the kettle reads on the panel)
    if (l > 0.86) c = mix(c, '#b4bac0', clamp((l - 0.86) / 0.14) * 0.55);
    // a cool rim light along the left edge (the sky behind the key catching the turned-away flank)
    const rl = clamp((-n[0] - 0.62) / 0.3) * clamp(1 - Math.abs(n[2]) * 1.6); if (rl > 0) c = mix(c, '#8e9aa6', rl * 0.6);
    // the reflected light from the ground on the turned-away lower right: a cool rim so the shadow side keeps its form
    const rim = clamp((n[0] * 0.8 + n[1] * 0.5 - 0.35) / 0.5); if (rim > 0) c = mix(c, '#3c4044', rim * 0.6);
    return c; };
  const S = scene(), zAx = L(0, 0.04, 0)[2], lineK = pts => line3(pts.map(([x, y, z]) => [x, y - 0.045, z]), W, u, 10);
  const body = lathe3(L, rf, 0, 0.0832, 240, 150, (n, a, y) => { const bare = y > 0.058 && y < 0.0635 ? 0.7 : y > 0.074 ? 0.8 : 0; return kCol(n, y, L(Math.cos(a) * rf(y, a), y, Math.sin(a) * rf(y, a)), bare); });
  const visB = body.quads.filter(qd => qd.n[2] > -0.01);
  // ---- the spout: its root on the belly's surface at angle aS, rising out and up to the tip
  const aS = 0.1, ry = 0.026, rr = rf(ry, aS), out = [Math.cos(aS), 0, Math.sin(aS)];
  const sp = [[rr - 0.004, ry - 0.002], [rr + 0.004, ry + 0.004], [rr + 0.012, ry + 0.014], [rr + 0.019, ry + 0.028], [rr + 0.025, ry + 0.041], [rr + 0.0315, ry + 0.05]];
  const spL = lineK(sp.map(([r, y]) => [out[0] * r, y, out[2] * r])), spR = s => (0.0074 - 0.0028 * s + 0.0042 * Math.exp(-s * 9)) * u;
  // ---- the bail: a 4 mm bar from the lug at aS + PI/2 over the lid to the lug at aS - PI/2, leaned back
  const aL = [aS + Math.PI / 2 + 0.6, aS - Math.PI / 2 + 0.6], yLug = 0.0545, lean = -18 * Math.PI / 180;
  // each lug: a cast ear standing out radially from the shoulder (a rounded tab 6.5 mm proud, 1.8 mm thick) with an eye
  // 3.2 mm across through it; the eye's centre is where the bail's end passes through
  const eyeR = a => rf(yLug, a) + 0.0042, yEye = yLug + 0.0018, rLug = eyeR(aL[0]);
  const bailP = []; for (let i = 0; i <= 24; i++) { const t = i / 24, th = Math.PI * t, x = -Math.cos(th) * rLug, h = Math.sin(th) * 0.048 * (1 - 0.18 * Math.pow(Math.sin(th), 6));
    // in the bail's plane: x along the lug axis, h up; leaned back about the lug axis (toward -out)
    const up = h * Math.cos(lean), back = h * Math.sin(lean), dir = [Math.cos(aL[1]), Math.sin(aL[1])], bk = [Math.cos(aL[1] + Math.PI / 2), 0, Math.sin(aL[1] + Math.PI / 2)];
    bailP.push([dir[0] * x + bk[0] * back, yEye + up, dir[1] * x + bk[2] * back]); }
  // each end runs on through its eye toward the body and is turned down inside the ear (hidden by it)
  const endT = p => [p[0] * 0.94, p[1] - 0.0015, p[2] * 0.94];
  const bail = lineK([endT(bailP[0]), ...bailP, endT(bailP[24])]);
  tube3d(f, S, O, s => bail.at(s), () => 0.0021 * u, (n, s, ph, p) => { const l = K.lumOf(n); return l > 0.7 ? mix('#7a828a', '#e4e8ec', (l - 0.7) / 0.3) : ironCol(n, p, { k, rust: 0.18, seed: 907, dark: 0.25, lift: 0.3 }); }, { ns: 160, np: 16, ref: () => W([0, -1, 0]), ink: 3.4, back: 4 });
  for (const a of aL) { const Rd = [Math.cos(a), 0, Math.sin(a)], base = [Math.cos(a) * rf(yLug, a), yLug, Math.sin(a) * rf(yLug, a)], nn = W(Rd); if (nn[2] < -0.35) continue;
    const Tg = [-Math.sin(a), 0, Math.cos(a)], E = (r, h, tt) => L(base[0] + Rd[0] * r + Tg[0] * tt, base[1] + h, base[2] + Rd[2] * r + Tg[2] * tt);
    const outl = [[-0.001, -0.006], [0.0025, -0.0046], [0.0056, -0.0012], [0.0068, 0.0022], [0.0058, 0.0052], [0.0036, 0.0068], [0.0008, 0.0064], [-0.001, 0.0056]];
    const zE = E(0.004, 0.002, 0)[2];
    S.add(zE + 0.004 * u, () => {
      // the ear: its two faces and its edge (a short wall), the near face shaded by its own normal
      const tt = 0.0009, fN = W(Tg), side = fN[2] >= 0 ? 1 : -1, front = outl.map(([r, h]) => P(E(r, h, tt * side))), back = outl.map(([r, h]) => P(E(r, h, -tt * side)));
      const fc = kCol(V.mul(fN, side), yLug, E(0.003, 0, 0), 0.5);
      let g = `<path d="${SO.pd(back)}" fill="#141210" stroke="${INK}" stroke-width="${SO.w(5)}" stroke-linejoin="round"/>`;
      for (let i = 0; i < outl.length; i++) { const j = (i + 1) % outl.length, q4 = [front[i], front[j], back[j], back[i]]; g += `<path d="${SO.pd(q4)}" fill="#2a2826" stroke="#2a2826" stroke-width="${SO.w(1)}"/>`; }
      g += `<path d="${SO.pd(front)}" fill="${fc}" stroke="${INK}" stroke-width="${SO.w(2.4)}" stroke-linejoin="round"/>`;
      // its lit top edge (toward the key)
      g += `<path d="${SO.sm(front.slice(3, 7), false)}" stroke="#aab2b8" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
      // the eye with the bail's end through it: the hole's dark ring round the bar, the bar crossing it lit on top
      const ec = E(0.0042 - 0.0001, 0.0018, tt * side), eye = Array.from({ length: 18 }, (_, i) => { const an = i / 18 * Math.PI * 2; return P(E(0.0042 + Math.cos(an) * 0.0016, 0.0018 + Math.sin(an) * 0.0016, tt * side)); });
      const b0 = P(bail.at(a === aL[0] ? 0.0 : 1)), b1 = P(bail.at(a === aL[0] ? 0.035 : 0.965));
      g += `<path d="${SO.pd(eye)}" fill="#0a0908"/><g ${SO.clipTo(f, SO.pd(eye))}><path d="M${f1(b0[0])} ${f1(b0[1])} L${f1(b1[0])} ${f1(b1[1])}" stroke="#4a4846" stroke-width="${f1(0.0042 * u)}" stroke-linecap="round"/><path d="M${f1(b0[0])} ${f1(b0[1] - 0.0009 * u)} L${f1(b1[0])} ${f1(b1[1] - 0.0009 * u)}" stroke="#c0c6cc" stroke-width="${SO.w(1.4)}" stroke-linecap="round"/></g>`;
      f.raw(g); }); }
  // the body as one depth item at the axis: ink underlay, facets, then its own marks
  S.add(zAx, () => {
    inkUnder(f, O, visB, 5.5); fills(f, O, visB);
    const hull = SO.pd(convexHull(visB.flatMap(qd => qd.p.map(P))));
    // soot grain: velvety fine specks, darker and paler (clipped to the body)
    grainOn(f, visB, P, { freq: 0.3, amt: 0.25, amtL: 0.04, seed: 9 });
    // rust as ink flakes (F34) inside the rust patches ironCol laid down (same seed and scale)
    { let fl = ''; const ro = { k, rust: 0.08, seed: 905, rng: rn, flakes: 0.05, cluster: true }; for (const qd of visB) fl += rustFlakes(qd.p.map(P), qd.n, qd.p[0], ro); f.raw(fl); }
    // the big dent on the front left: a hard-edged shadow inside its upper-left wall (the wall turned from the key) and a
    // lit lip along its lower-right edge (the far wall catching it); the smaller dents stay in the form's own shading
    { const [da, dy, sy, sa] = dents[0], ring = (k2, off = 0.0002) => Array.from({ length: 28 }, (_, i) => { const tt = i / 28 * Math.PI * 2, a2 = da + Math.cos(tt) * sa * k2, y2 = dy + Math.sin(tt) * sy * k2 * 1.3; return P(L(Math.cos(a2) * (rf(y2, a2) + off), y2, Math.sin(a2) * (rf(y2, a2) + off))); });
      const r1 = ring(0.82), bb = K.E.bbox(r1), sw = bb[2] - bb[0], shh = bb[3] - bb[1], inner = r1.map(([x, y]) => [x + sw * 0.12, y + shh * 0.24]);
      // the shadow: the dent's outline minus the same outline pushed toward the lower right (a hard crescent upper left)
      const mid = `rl9dn${f.o.seed}`; f.defs.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><path d="${SO.sm(r1)}" fill="#fff"/><path d="${SO.sm(inner)}" fill="#000"/></mask>`);
      f.raw(`<path d="${SO.sm(r1)}" fill="#050404" opacity="0.5" mask="url(#${mid})"/>`);
      const lit = ring(0.86, 0.0003).slice(1, 12); f.raw(`<path d="${SO.sm(lit, false)}" stroke="#a4acb4" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round" opacity="0.8"/>`); }
    // the lid's edge: a dark gap where it sits in the rim, the rim bead's lit crown on the near side, the knob's spec
    const ringAt = (y, rd, a0, a1, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return P(L(Math.cos(a) * (rf(y, a) + rd), y, Math.sin(a) * (rf(y, a) + rd))); });
    f.raw(`<path d="${SO.sm(ringAt(0.0636, 0.0002, 0.1, Math.PI - 0.1), false)}" stroke="${INK}" stroke-width="${SO.w(2.6)}" fill="none" opacity="0.9"/>`);
    f.raw(`<path d="${SO.sm(ringAt(0.0612, 0.0002, Math.PI * 0.45, Math.PI * 1.02), false)}" stroke="#dfe4e8" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.9"/>`);
    // the knob: a hard spec on its lit shoulder
    f.raw(`<path d="${SO.sm(ringAt(0.0792, 0.0002, Math.PI * 0.62, Math.PI * 0.95, 12), false)}" stroke="#eef2f4" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.9"/>`);
    f.raw(`<path d="${SO.sm(ringAt(0.0695, 0.0002, Math.PI * 0.55, Math.PI * 0.95, 20), false)}" stroke="#9aa2aa" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round" opacity="0.6"/>`);
  });
  // the spout: drawn first (its slices pushed behind everything), sooted like the body
    tube3d(f, S, O, s => spL.at(s), (s) => spR(s), (n, s, ph, p) => kCol(n, 0.018 + s * 0.03, p, 0), { ns: 90, np: 30, ref: () => W([0, 0, 1]), ink: 4.6, back: 3, dz: -1e4 });
  S.flush();
  // the spout's cut tip: a lit lip of iron round a bore seen at a slant (a narrow crescent, under the steam's root)
  const tip = spL.at(1), tipB = spL.at(0.97), dT = V.norm(V.sub(tip, tipB));
  { const e1 = V.norm(V.cross(dT, [0, 0, 1])), e2 = V.cross(dT, e1), rT = spR(1) * 0.98, rim = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return P(V.add(tip, V.add(V.mul(e1, Math.cos(a) * rT), V.mul(e2, Math.sin(a) * rT)))); });
    // the cut tip's lip: a thick lit ring of iron; the bore only a narrow dark crescent at its far side, half hidden by
    // the steam leaving it (never a round dark hole)
    const c0 = P(tip), up2 = [0, -1], bore = rim.map(([x, y]) => [x + (c0[0] - x) * 0.45 + up2[0] * rT * 0.18, y + (c0[1] - y) * 0.62 + up2[1] * rT * 0.22]);
    f.raw(`<path d="${SO.pd(rim)}" fill="#5a5856" stroke="${INK}" stroke-width="${SO.w(2.2)}"/><g ${SO.clipTo(f, SO.pd(rim))}><path d="${SO.pd(bore)}" fill="#1c1a18"/></g>`); }
  // the steam: off the tip, a thin curl that widens, drifts up and to the left, thins and breaks into two wisps (soft,
  // see-through, no dark marks: F36 and never a face)
  { const s0 = P(tip), sid = blurF(f, SO.w(2.6), 'st'), sid2 = blurF(f, SO.w(5), 'st2'), off = (dx, dy) => [s0[0] + SO.w(dx), s0[1] + SO.w(dy)];
    const wisp = (pts, w0, w1, op, blur = sid) => { const cl = crPath(pts, 8), Lf = sideLine(cl, t => w0 + (w1 - w0) * t, 1), Rt = sideLine(cl, t => w0 + (w1 - w0) * t, -1);
      return `<path d="${SO.sm([...Lf, ...Rt.reverse()])}" fill="#c8ccc8" opacity="${op}" filter="url(#${blur})"/><path d="${SO.sm(sideLine(cl, t => (w0 + (w1 - w0) * t) * 0.45, 1), false)}" stroke="#f2f4f2" stroke-width="${f1((w0 + w1) * 0.35)}" fill="none" opacity="${op * 0.8}" filter="url(#${sid})" stroke-linecap="round"/>`; };
    f.raw(wisp([off(0, 2), off(6, -14), off(12, -36), off(4, -60), off(-10, -80), off(-20, -98)], SO.w(5), SO.w(10), 0.75));
    f.raw(wisp([off(-20, -100), off(-26, -118), off(-22, -140), off(-30, -160)], SO.w(9), SO.w(13), 0.42, sid2));
    f.raw(wisp([off(-14, -96), off(0, -114), off(6, -132)], SO.w(6), SO.w(9), 0.3, sid2)); }
  return { noFx: true };
} });


// ---- SHRINE CANDLE STUB (Common: praying at a shrine costs no gold). A burnt-down votive stub in a tin cup, wax over the
// rim. Look change: not the trinket icon's candle on a block; the tin cup with its loop handle leads the silhouette, so
// it reads apart from the twin-wick candle (a wide wax drum), the hour candle (tall, in a dish) and the brimstone lamp.
// 3D (rule 7): a tinplate cup 5.6 cm across and 4.6 cm tall: a flat base on a low turned-over foot, straight walls
// flaring a little, a rolled bead at the rim, a soldered seam up the back left; a loop handle of folded tin strip (1 cm
// wide) riveted to the wall near the rim and near the foot on the right, bowed out 2.1 cm into a D. The votive has burnt
// down inside it: the wax fills the cup to 0.4 cm under the rim, its top a crater sloping 8 mm down to the wick, its edge
// standing up as a ragged wall against the tin; at the front left the wax has welled over the rim in a broad tongue that
// covers the bead and runs down the outside in two drips, broadest at the rim and tapering to hanging beads (F35), the
// longer one to the foot. A short curled wick burns with a small flame (ember orange to a pale core, no red), a warm glow
// only round the flame (F36); the flame warms the wax under it and the inside of the rim. Tin by reflection (a dull
// cool grey, not chrome: mixed with a matte ramp), dulled in soft patches, rust flecks (ink flakes, F34) along the seam and
// the rim bead where the tinning has worn. Pose {yaw 18, tilt 34, roll -8}: the handle to the right and a little away, seen
// from above so the wax top shows inside the rim and the wick stands well inside the mouth.
// Anchors: everything on the cup's axis (local y up from the base); the wax top inside the measured inner wall; the
// tongue on the rim bead at angle 2.3; each drip from its point on the bead down the measured outer wall; the handle's
// centre line from its two rivet points on the outer wall at angle -0.35; the wick at the crater's lowest point, the
// flame on the wick's tip, the glow on the flame. Layers: the mouth (dark) > far inner wall above the wax (warmed by the
// flame) > wax top (crater, molten pool, the ragged edge's lit lip; clipped to the mouth) > cup outer wall (ink
// underlay, facets) > seam and its rust flecks > foot line > rust flecks on the bead > the bead's lit crown > spec streak
// > handle (one ink underlay, strip slices) and its rivets > tongue of wax over the rim > drips > wick > glow > flame.
def('rl_shrine_candle_stub', { size: 0.1, Yc: 0.04, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(911), pose = { yaw: 18, tilt: 34, roll: -8 }, W = p => V.rot(p, pose), O = q(0.0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -(y - 0.025) * u, z * u]), k = 1 / (0.006 * u), lineC = pts => line3(pts.map(([x, y, z]) => [x, y - 0.025, z]), W, u, 10);
  const H = 0.046, yW = H - 0.0075;
  const rO = curve([[0, 0.0262], [0.0012, 0.0268], [0.0024, 0.026], [0.004, 0.0262], [0.02, 0.0268], [0.04, 0.0276], [0.0432, 0.0279], [0.0442, 0.0288], [0.0452, 0.0292], [0.046, 0.0286]]);
  const rI = y => rO(Math.min(y, 0.0432)) - 0.0006;
  // tinplate: dull cool grey by reflection mixed with a matte ramp; soft darker dulling; rust only in flecks
  const TIN = { smooth: true, specAt: 0.9, sky: '#9ea8ae', sky2: '#d0d8dc', mid: '#5e666c', hor: '#1a1e22', gnd: '#384046', gnd2: '#464e54', spec: '#ffffff' };
  const tinCol = (n, p, o = {}) => { const l = K.lumOf(n); let c = mix(envCol(n, TIN), l > 0.5 ? mix('#848c92', '#ccd4d8', (l - 0.5) * 2) : mix('#2a3034', '#848c92', l * 2), 0.5);
    const t = noise3(p[0] * k * 0.6, p[1] * k * 0.6, p[2] * k * 0.6, 913); if (t > 0.58) c = mix(c, '#3a3630', (t - 0.58) * 1.3);
    if (o.warm) c = mix(c, '#d8a060', o.warm); return c; };
  // ---- the inside: the far inner wall above the wax (lit warm by the flame), then the wax top
  const inner = lathe3(L, (y) => rI(y), yW - 0.002, 0.0446, 160, 6, (n, a, y) => tinCol(n, L(Math.cos(a) * rI(y), y, Math.sin(a) * rI(y)), { warm: 0.22 }), { inner: true });
  const mouth = Array.from({ length: 90 }, (_, i) => { const a = i / 90 * Math.PI * 2; return P(L(Math.cos(a) * (rO(0.0452) - 0.0004), 0.0452, Math.sin(a) * (rO(0.0452) - 0.0004))); });
  f.raw(`<path d="${SO.pd(mouth)}" fill="#2a2620" stroke="${INK}" stroke-width="${SO.w(4)}"/>`);
  f.raw(`<g ${SO.clipTo(f, SO.pd(mouth))}>`); fills(f, O, inner.quads.filter(qd => qd.n[2] > 0)); f.raw('</g>');
  // the wax top: a crater sloping in to the wick (its lowest point a little off centre), its edge a ragged wall standing
  // up against the tin (higher at the back, broken lower at the front left where it welled over)
  const aT = 2.3, dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const rimH = a => yW + 0.0016 + 0.0012 * noise2(Math.cos(a) * 2 + 3, Math.sin(a) * 2, 915) + (H - 0.0026 - yW - 0.0016) * Math.exp(-Math.pow(dA(a, aT) / 0.45, 2));
  const wc = [0.001, -0.007], topY = (a, s) => { const r = s; return yW - 0.004 * Math.pow(1 - r, 1.3) + (rimH(a) - yW) * Math.pow(r, 8); };
  const WAX = [[0.0, '#4a3e2a'], [0.3, '#7a6a4c'], [0.55, '#ab9a76'], [0.75, '#cfc09c'], [0.92, '#e8dcbc']];
  const waxT = psurf((a, s) => { const r = rI(yW) * s; return L(wc[0] * (1 - s) + Math.cos(a) * r, topY(a, s), wc[1] * (1 - s) + Math.sin(a) * r); }, 0, Math.PI * 2, 0, 1, 120, 30, () => '#000');
  const up = V.norm(V.sub(L(0, 1, 0), L(0, 0, 0)));
  const fp = L(wc[0], yW - 0.004 + 0.004, wc[1]);
  waxT.quads.forEach(qd => { if (V.dot(qd.n, up) < 0) qd.n = V.mul(qd.n, -1); const l = K.lumOf(qd.n), d = Math.hypot(...V.sub(qd.p[0], fp)) / u; // the burnt-down value ramp: pale and lit at the wax's ragged edge, darkening down the crater toward the pool; the
    // front wall's shadow lying on the wax inside the near rim (a hard-edged crescent, the key being upper left and
    // toward us, the tall tin wall above the wax shades it)
    const sq = qd.b, an = qd.a, z3 = Math.sin(an); let c = ramp(WAX, 0.08 + 0.38 * l + 0.42 * Math.pow(sq, 1.4));
    const fs = z3 > 0.05 && sq > 0.55 - 0.25 * z3 ? 1 : 0; if (fs) c = mix(c, '#2e2418', 0.62);
    c = mix(c, '#f4d898', clamp(1 - d / 0.012) * 0.5); const g = noise3(qd.p[0][0] * k, qd.p[0][1] * k, qd.p[0][2] * k, 917); c = mix(c, g > 0.5 ? '#f0e6cc' : '#6a5a40', Math.abs(g - 0.5) * 0.25); qd.col = c; });
  f.raw(`<g ${SO.clipTo(f, SO.pd(mouth))}>`); fills(f, O, waxT.quads.filter(qd => qd.n[2] > 0), { blur: SO.w(0.8) });
  // the molten pool round the wick: a glossy lens, its far edge catching the light
  { const pool = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, r = 0.0062 * (1 + 0.12 * Math.sin(a * 3 + 1)); return P(L(wc[0] + Math.cos(a) * r, yW - 0.0036, wc[1] + Math.sin(a) * r)); });
    f.raw(`<path d="${SO.sm(pool)}" fill="#e8c070" opacity="0.8"/><path d="${SO.sm(pool.slice(22, 36), false)}" stroke="#fff6dc" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.8"/>`); }
  // the wax's ragged edge where it stands against the tin: a lit lip along the far side (it faces the flame and the key)
  { const lip = Array.from({ length: 50 }, (_, i) => { const a = Math.PI * 1.08 + i / 49 * Math.PI * 0.86; return P(L(Math.cos(a) * (rI(yW) - 0.0012), rimH(a) - 0.0004, Math.sin(a) * (rI(yW) - 0.0012))); });
    f.raw(`<path d="${SO.sm(lip, false)}" stroke="#fff2d2" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.7"/><path d="${SO.sm(lip.map(([x, y]) => [x, y + SO.w(3)]), false)}" stroke="#8a7656" stroke-width="${SO.w(2.6)}" fill="none" opacity="0.45" filter="url(#${blurF(f, SO.w(1.5), 'wl')})"/>`); }
  f.raw('</g>');
  // ---- the cup's outer wall
  const outer = lathe3(L, (y) => rO(y), 0, 0.046, 200, 60, (n, a, y) => tinCol(n, L(Math.cos(a) * rO(y), y, Math.sin(a) * rO(y))));
  const visO = outer.quads.filter(qd => qd.n[2] > -0.01 && qd.b < 0.0458);
  inkUnder(f, O, visO, 5); fills(f, O, visO);
  const ringAt = (y, rd, a0, a1, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return P(L(Math.cos(a) * (rO(y) + rd), y, Math.sin(a) * (rO(y) + rd))); });
  // the seam up the back left (just in view at the left edge): a raised line, its lit edge, rust flecks along it; the
  // foot's turned-over edge
  const seamA = 2.75;
  { const pts = Array.from({ length: 24 }, (_, i) => { const y = 0.003 + 0.04 * i / 23; return P(L(Math.cos(seamA) * (rO(y) + 0.0002), y, Math.sin(seamA) * (rO(y) + 0.0002))); });
    f.raw(`<path d="${SO.sm(pts, false)}" stroke="#1a1814" stroke-width="${SO.w(2.4)}" fill="none" opacity="0.8"/><path d="${SO.sm(pts.map(([x, y]) => [x + SO.w(1.6), y]), false)}" stroke="#c4ccd0" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.6"/>`);
    let rf2 = ''; for (let i = 0; i < 14; i++) { const t = rn(), c = pts[Math.floor(t * 23)], s = SO.w(1 + rn() * 2.2); const sh = blob(rn, [c[0] + (rn() - 0.3) * SO.w(5), c[1] + (rn() - 0.5) * SO.w(4)], s, 0.6, rn() * 3, 6);
      rf2 += `<path d="${SO.pd(sh.map(([x, y]) => [x + SO.w(0.6), y + SO.w(0.7)]))}" fill="#c08050" opacity="0.5"/><path d="${SO.pd(sh)}" fill="${rn() < 0.6 ? '#4a2814' : '#7a4424'}" opacity="0.85"/>`; } f.raw(rf2); }
  f.raw(`<path d="${SO.sm(ringAt(0.0024, 0.0002, 0.05, Math.PI - 0.05), false)}" stroke="${INK}" stroke-width="${SO.w(2)}" fill="none" opacity="0.7"/>`);
  // rust flecks where the rim bead's tinning has worn (small, uneven, never a row)
  { let rg = ''; for (let i = 0; i < 16; i++) { const a = 0.2 + rn() * 2.8, y = 0.0444 + (rn() - 0.5) * 0.0012, c = P(L(Math.cos(a) * (rO(y) + 0.0002), y, Math.sin(a) * (rO(y) + 0.0002))); if (Math.abs(dA(a, aT)) < 0.55) continue; const sh = blob(rn, c, SO.w(0.9 + rn() * 1.8), 0.6, rn() * 3, 6); rg += `<path d="${SO.pd(sh)}" fill="${rn() < 0.5 ? '#5a3018' : '#8a5030'}" opacity="0.85"/>`; } f.raw(rg); }
  // the bead's lit crown on the near side (a hard pale line where it faces the key), broken by the wax tongue
  f.raw(`<path d="${SO.sm(ringAt(0.0454, 0.0001, Math.PI * 0.5, Math.PI * 0.62), false)}" stroke="#eef2f4" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(ringAt(0.0454, 0.0001, Math.PI * 1.0, Math.PI * 1.06), false)}" stroke="#eef2f4" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  specStreak(f, O, (a, y) => L(Math.cos(a) * rO(y), y, Math.sin(a) * rO(y)), (a, y) => W([Math.cos(a), 0, Math.sin(a)]), 0.006, 0.04, 3, { min: 0.8, op: 0.85 });
  // ---- the handle: a folded tin strip from the upper rivet out into a D and back to the lower rivet (right side)
  // the handle's angle: where the outer wall meets the cup's right silhouette (measured), so both rivets sit on the
  // right outer wall and the D bows out beside the cup
  let aH = 0, bx = -1e9; for (let i = 0; i < 360; i++) { const a2 = i / 360 * Math.PI * 2, w = W([Math.cos(a2), 0, Math.sin(a2)]); if (w[0] > bx) { bx = w[0]; aH = a2; } } aH -= 0.12;
  const hy0 = 0.0405, hy1 = 0.0075, ro0 = rO(hy0) + 0.0007, ro1 = rO(hy1) + 0.0007, dir = [Math.cos(aH), Math.sin(aH)];
  const hp = [[ro0, hy0 - 0.0035], [ro0, hy0 - 0.0005], [ro0 + 0.0055, hy0 + 0.0016], [ro0 + 0.0155, hy0 - 0.0018], [ro0 + 0.0205, hy0 - 0.012], [ro1 + 0.019, hy1 + 0.011], [ro1 + 0.011, hy1 + 0.0026], [ro1, hy1 + 0.0008], [ro1, hy1 - 0.0025]];
  const hl = lineC(hp.map(([r, y]) => [dir[0] * r, y, dir[1] * r]));
  { const S = scene(), tW = 0.0009 * u, tB = 0.0052 * u, sideV = W([-Math.sin(aH), 0, Math.cos(aH)]);
    const T = tube3d(f, S, O, s => hl.at(s), (s, ph) => tW * tB / Math.sqrt(Math.pow(tB * Math.cos(ph), 2) + Math.pow(tW * Math.sin(ph), 2)), (n, s, ph, p) => tinCol(n, p), { ns: 70, np: 24, ref: () => sideV, noInk: true });
    tubeInk(f, T, 4.5); S.flush();
    // the strip's folded edges: a lit line along its upper edge
    // the rivets: low domes at both ends
    for (const [r, y] of [[ro0 + 0.0009, hy0 - 0.0022], [ro1 + 0.0009, hy1 - 0.0012]]) { const c = P(L(dir[0] * r, y, dir[1] * r)), z = SO.w(3.2);
      f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(z * 0.8)}" ry="${f1(z)}" fill="#5c6468" stroke="${INK}" stroke-width="${SO.w(1.4)}"/><ellipse cx="${f1(c[0] - z * 0.25)}" cy="${f1(c[1] - z * 0.35)}" rx="${f1(z * 0.3)}" ry="${f1(z * 0.35)}" fill="#e4eaec"/>`); } }
  // ---- the wax tongue welled over the rim at aT: a sheet over the bead (from the wax's edge inside, over the bead's
  // top, down its outside), then two drips down the outer wall, broadest at the rim, tapering to beads (F35)
  const waxM = SO.mat('#c2b290', 'wax', { lit: '#ece0c0', shade: '#6e5e42' });
  const onO = (a, y, off = 0.0007) => P(L(Math.cos(a) * (rO(y) + off), y, Math.sin(a) * (rO(y) + off)));
  { const tg = []; for (let i = 0; i <= 16; i++) { const a = aT - 0.5 + i / 16; tg.push(onO(a, 0.0462 + 0.0004 * Math.sin(i), 0.0004)); }
    for (let i = 16; i >= 0; i--) { const a = aT - 0.5 + i / 16, dn = 0.0032 + 0.0016 * Math.sin(i * 1.3 + 0.5) + 0.002 * Math.exp(-Math.pow((i - 6) / 3, 2)); tg.push(onO(a, 0.0446 - dn)); }
    K.organic(f, tg, waxM, { depth: SO.w(4), hatch: 0.1, ink: 2.4 }); }
  for (const [a, len, w0] of [[aT - 0.12, 0.031, 0.0036], [aT + 0.3, 0.016, 0.0028]]) {
    const NS2 = 16, cl = []; for (let i = 0; i <= NS2; i++) { const t = i / NS2; cl.push(onO(a + 0.03 * Math.sin(t * 5 + a), 0.042 - len * t, 0.0009)); }
    const wd = t => w0 * u * (1.6 - 1.1 * Math.pow(t, 0.7)) * (0.88 + 0.24 * noise2(t * 5 + a, a, 919));
    const Lf = sideLine(cl, wd, 0.5), Rr = sideLine(cl, wd, -0.5), e = cl[NS2], br = w0 * u * 0.42, bc = [e[0], e[1] + br * 0.35];
    const bead = Array.from({ length: 13 }, (_, kk) => { const t = Math.PI * kk / 12; return [bc[0] - Math.cos(t) * br, bc[1] + Math.sin(t) * br * 1.05]; });
    const dd = (p1, p2) => Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
    const pts = [...Lf.slice(0, -1), ...(dd(bead[0], Lf[Lf.length - 1]) < dd(bead[12], Lf[Lf.length - 1]) ? bead : bead.slice().reverse()), ...Rr.slice(0, -1).reverse()];
    f.raw(`<path d="${SO.sm(pts)}" fill="#1a1a18" opacity="0.3" transform="translate(${SO.w(3)},${SO.w(2)})"/>`);
    K.organic(f, pts, waxM, { depth: SO.w(4), hatch: 0.1, ink: 2.4 });
    f.raw(`<path d="${SO.sm(Lf.slice(1, -2), false)}" stroke="#f4ead0" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" transform="translate(${SO.w(1.4)},0)" opacity="0.8"/>`); }
  // ---- the wick, the glow (only round the flame) and the flame
  const wb = P(L(wc[0], yW - 0.0038, wc[1])), wt = P(L(wc[0] + 0.0012, yW + 0.003, wc[1])), wtip = [wt[0] + SO.w(4), wt[1] + SO.w(2)];
  f.raw(`<path d="M${f1(wb[0])} ${f1(wb[1])} Q${f1(wb[0] - SO.w(2))} ${f1((wb[1] + wt[1]) / 2)} ${f1(wt[0])} ${f1(wt[1])} L${f1(wtip[0])} ${f1(wtip[1])}" stroke="${INK}" stroke-width="${SO.w(6)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f1(wb[0])} ${f1(wb[1])} Q${f1(wb[0] - SO.w(2))} ${f1((wb[1] + wt[1]) / 2)} ${f1(wt[0])} ${f1(wt[1])}" stroke="#2a2018" stroke-width="${SO.w(3)}" fill="none" stroke-linecap="round"/><circle cx="${f1(wtip[0])}" cy="${f1(wtip[1])}" r="${SO.w(1.8)}" fill="#b2561a"/>`);
  const fb = [wb[0] + SO.w(1), wb[1] - 0.0034 * u], gl = blurF(f, SO.w(14), 'gl');
  f.raw(`<ellipse cx="${f1(fb[0])}" cy="${f1(fb[1] - 0.012 * u)}" rx="${f1(0.014 * u)}" ry="${f1(0.019 * u)}" fill="#f0a048" opacity="0.3" filter="url(#${gl})"/>`);
  flame(f, fb, 0.021 * u, 0.0085 * u, -0.0018 * u);
  // the wick's black core seen low in the flame (only its root: the flame is bright above it)
  f.raw(`<path d="M${f1(fb[0] - SO.w(1.2))} ${f1(fb[1] + SO.w(1.5))} Q${f1(fb[0] - SO.w(2.2))} ${f1(fb[1] - 0.0015 * u)} ${f1(fb[0] - SO.w(0.4))} ${f1(fb[1] - 0.0028 * u)}" stroke="#2a1c18" stroke-width="${f1(0.0011 * u)}" fill="none" stroke-linecap="round" opacity="0.85"/>`);
  return { noFx: true };
} });


// ---- FENCE'S THUMB-RING (Common: merchants charge 20% less). A heavy brass thumb ring, worn smooth, a coin soldered on.
// A ring is the eye-risk shape, so it is turned steeply (the hole a narrow sliver) and the coin breaks the ring.
// 3D (rule 7): a cast brass thumb ring: inner radius 1.07 cm, the band 0.76 cm wide and 0.36 cm thick, D-section (flat
// inside, domed outside), worn smooth so its edges are rounded and its brass shows soft broad reflections, no tool
// marks; dark grime along the inside edges. Brass, not gold: a brass palette by reflection mixed with a worn matte ramp
// (pre-compensated for the warm grade, its lit kept below gold), a hard light streak where the outer face mirrors the
// key and a dark reflection band beside it, tarnish in soft patches. A worn gold coin 1.9 cm across and 1.3 mm thick (coins
// may be gold) is soldered on the band's outer face (wider than the band, so it overhangs both edges and breaks the
// loop): its face struck with a bust in profile (no eye drawn: only the silhouette in low relief, a few worn locks and a
// fillet in the hair) inside a plain raised rim, all rubbed low by wear (the high points bright); its milled edge a
// short wall ridged across, some ridges worn away; a lumpy fillet of dull grey solder squeezed out under its rim where the band runs out from under it.
// Pose: the ring's axis turned 64 degrees off the view (yaw 64), looked down on 24 degrees, rolled -30, so the band is a
// steep loop on a falling diagonal and its hole a narrow slot (its inner wall lit brass, never a round dark centre); the
// coin sits on the band where it faces up and toward us most, so its face reads as a broad ellipse at the loop's top.
// Anchors: the band from its centre circle and section (t round the ring, v round the section); the coin on the band's
// outer surface point at t = tC (measured: the band normal closest to up-and-toward-camera), its face normal that
// surface's normal; the bust laid in the coin's face axes, stood upright on screen; the solder fillet along the coin's
// rim points that lie over the band on the near side. Layers: band (ink underlay, facets, the inner-edge grime in its
// colours) > coin (edge wall, face, the rim's inner edge, bust and hair, worn high points, rim spec) > solder fillet.
def('rl_fences_thumb_ring', { size: 0.045, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(921), pose = { yaw: 64, tilt: 24, roll: -30 }, W = p => V.rot(p, pose), O = q(0.0, 0.02), P = p => [O[0] + p[0], O[1] + p[1]];
  const Rc = 0.0125, hw = 0.0038, th = 0.0036, k = 1 / (0.003 * u);
  // the section: v round it; a: along the axis (+/- hw), r: radial offset from the centre circle (D-section)
  const sec = v => { const c = Math.cos(v), s = Math.sin(v); return [hw * Math.sign(c) * Math.pow(Math.abs(c), 0.55), s > 0 ? th * 0.62 * Math.pow(s, 0.65) : -th * 0.38 * Math.pow(-s, 0.25)]; };
  const bandP = (t, v) => { const [a, r] = sec(v), R = (Rc + r) * u; return W([Math.cos(t) * R, Math.sin(t) * R, a * u]); };
  const band = psurf(bandP, 0, Math.PI * 2, 0, Math.PI * 2, 220, 40, () => '#000');
  // brass by reflection (the cleared alms-dish palette), mixed with a worn matte ramp; grime in soft patches
  const BR2 = { smooth: true, specAt: 0.88, sky: '#9a8a60', sky2: '#cebe92', mid: '#5e5234', hor: '#18130a', gnd: '#3a3020', gnd2: '#463a28', spec: '#f6f0dc' };
  const brass = (n, p) => { const l = K.lumOf(n); let c = mix(envCol(n, BR2), l > 0.5 ? mix('#746644', '#b6a476', (l - 0.5) * 2) : mix('#30281a', '#746644', l * 2), 0.3);
    const t = noise3(p[0] * k * 0.5, p[1] * k * 0.5, p[2] * k * 0.5, 923); if (t > 0.62) c = mix(c, '#2a2212', (t - 0.62) * 1.1); return c; };
  band.quads.forEach(qd => { const ctr = W([Math.cos(qd.a) * Rc * u, Math.sin(qd.a) * Rc * u, 0]); if (V.dot(qd.n, V.sub(qd.p[0], ctr)) < 0) qd.n = V.mul(qd.n, -1);
    qd.col = brass(qd.n, qd.p[0]); if (Math.sin(qd.b) < -0.3 && Math.abs(Math.cos(qd.b)) > 0.7) qd.col = mix(qd.col, '#1a140a', 0.45); });
  // the coin's place: the band's outer surface point (v = PI/2) whose normal faces up-and-toward-us most
  const want = V.norm([-0.15, -0.55, 0.82]); let tC = 0, best = -9; for (let i = 0; i < 360; i++) { const t = i / 360 * Math.PI * 2, n = V.norm(V.sub(bandP(t, Math.PI / 2), W([Math.cos(t) * Rc * u, Math.sin(t) * Rc * u, 0]))); const d = V.dot(n, want); if (d > best) { best = d; tC = t; } }
  const cN = V.norm(V.sub(bandP(tC, Math.PI / 2), W([Math.cos(tC) * Rc * u, Math.sin(tC) * Rc * u, 0]))), cAx = V.norm(W([0, 0, 1])), cTg = V.norm(V.cross(cN, cAx));
  const cBase = V.add(bandP(tC, Math.PI / 2), V.mul(cN, 0.0004 * u)), cR = 0.0096 * u, cT = 0.0013 * u, cFace = V.add(cBase, V.mul(cN, cT));
  const onFace = (x, y, h = 0) => V.add(cFace, V.add(V.add(V.mul(cAx, x * cR), V.mul(cTg, y * cR)), V.mul(cN, h)));
  const cz = cFace[2];
  const visQ = band.quads.filter(qd => qd.n[2] > -0.01);
  inkUnder(f, O, visQ, 5);
  fills(f, O, visQ);
  // polished brass: a hard light streak where the outer face mirrors the key (for each angle round the ring, the point
  // across the band whose normal reflects the key best), and a dark reflection band beside it, toward the band's edge
  { const H = V.norm(V.add(K.L3, [0, 0, 1])), hiP = [], dkP = []; let g = '';
    const smo = A => A.map((_, i) => { let x = 0, y = 0, c = 0; for (let j = Math.max(0, i - 6); j <= Math.min(A.length - 1, i + 6); j++) { x += A[j][0]; y += A[j][1]; c++; } return [x / c, y / c]; });
    const flushR = () => { if (hiP.length > 4) g += `<path d="${SO.sm(smo(dkP), false)}" stroke="#1a1408" stroke-width="${SO.w(4)}" fill="none" stroke-linecap="round" opacity="0.55"/><path d="${SO.sm(smo(hiP), false)}" stroke="#fff6dc" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round" opacity="0.9"/>`; hiP.length = 0; dkP.length = 0; };
    for (let i = 0; i <= 240; i++) { const tt = i / 240 * Math.PI * 2; let bv = 0, bd = -9; for (let v = 0.2; v < Math.PI - 0.2; v += 0.04) { const n = band.nrm(tt, v), ctr = W([Math.cos(tt) * Rc * u, Math.sin(tt) * Rc * u, 0]), nn = V.dot(n, V.sub(bandP(tt, v), ctr)) < 0 ? V.mul(n, -1) : n; if (nn[2] < 0.1) continue; const d2 = V.dot(nn, H); if (d2 > bd) { bd = d2; bv = v; } }
      const pc = P(bandP(tt, bv)), onCoin = Math.hypot(pc[0] - P(cFace)[0], pc[1] - P(cFace)[1]) < cR * 1.05;
      if (bd > 0.5 && !onCoin) { hiP.push(pc); dkP.push(P(bandP(tt, Math.min(Math.PI - 0.1, bv + 0.55)))); } else flushR(); }
    flushR(); f.raw(g); }
  // ---- the coin: its edge wall (a short cylinder, milled, worn), then the face
  const GOLD = { smooth: true, specAt: 0.9, sky: '#c8a85c', sky2: '#ecd896', mid: '#7a5c24', hor: '#241808', gnd: '#4a3414', gnd2: '#5a4220', spec: '#fff8e0' };
  const gold = (n, p) => { const l = K.lumOf(n); let c = mix(envCol(n, GOLD), l > 0.5 ? mix('#8a6a2c', '#d8b868', (l - 0.5) * 2) : mix('#3a2a10', '#8a6a2c', l * 2), 0.4); const t = noise3(p[0] * k, p[1] * k, p[2] * k, 925); if (t > 0.6) c = mix(c, '#3a2810', (t - 0.6) * 1.0); return c; };
  const edge = psurf((a, h) => V.add(cBase, V.add(V.add(V.mul(cAx, Math.cos(a) * cR), V.mul(cTg, Math.sin(a) * cR)), V.mul(cN, h * cT))), 0, Math.PI * 2, 0, 1, 120, 2, () => '#000');
  edge.quads.forEach(qd => { const rad = V.add(V.mul(cAx, Math.cos(qd.a)), V.mul(cTg, Math.sin(qd.a))); if (V.dot(qd.n, rad) < 0) qd.n = V.mul(qd.n, -1); const mill = Math.sin(qd.a * 90) > 0.2 ? 0.86 : 1; qd.col = mix(gold(qd.n, qd.p[0]), '#2a1c08', (1 - mill) * 1.5); });
  const faceRing = Array.from({ length: 90 }, (_, i) => { const a = i / 90 * Math.PI * 2; return P(onFace(Math.cos(a), Math.sin(a))); });
  // the solder fillet: dull grey lumps squeezed out round the coin's back rim where it meets the band, on both overhangs
  const solder = () => { let g = ''; for (const side of [1, -1]) for (let i = 0; i < 6; i++) { const a = side * (0.25 + i * 0.1) + (side < 0 ? Math.PI : 0) + Math.PI / 2, x = Math.cos(a) * 0.62, y = Math.sin(a) * 0.62;
      const c = P(V.add(cBase, V.add(V.mul(cAx, x * cR * 0.55), V.mul(cTg, y * cR))));
      const sh = blob(rn, c, SO.w(3.4 + rn() * 2.6), 0.6, rn() * 3, 8, 0.4); g += `<path d="${SO.sm(sh)}" fill="#6e6e68" stroke="#1a1a16" stroke-width="${SO.w(1.2)}"/><path d="${SO.sm(sh.map(([x2, y2]) => [c[0] + (x2 - c[0]) * 0.5 - SO.w(0.8), c[1] + (y2 - c[1]) * 0.45 - SO.w(1)]))}" fill="#b4b4aa" opacity="0.8"/>`; }
    return g; };
  mesh(f, O, edge.quads, { ink: 4 });
  { let g = ''; for (let i = 0; i < 110; i++) { const an = i / 110 * Math.PI * 2, rad = V.add(V.mul(cAx, Math.cos(an)), V.mul(cTg, Math.sin(an))); if (rad[2] < 0.05 || hash3(i, 3, 1, 927) < 0.22) continue;
      const p0 = P(V.add(cBase, V.add(V.mul(rad, cR * 1.002), V.mul(cN, cT * 0.12)))), p1 = P(V.add(cBase, V.add(V.mul(rad, cR * 1.002), V.mul(cN, cT * 0.88))));
      g += `<path d="M${f1(p0[0])} ${f1(p0[1])} L${f1(p1[0])} ${f1(p1[1])}" stroke="#2a1c08" stroke-width="${SO.w(0.9)}" opacity="${f1(0.35 + 0.45 * hash3(i, 4, 1, 927))}"/>`; } f.raw(g); }
  const fid = `rl9cf${f.o.seed}`, fb = K.E.bbox(faceRing);
  f.defs.push(`<linearGradient id="${fid}" gradientUnits="userSpaceOnUse" x1="${f1(fb[0])}" y1="${f1(fb[1])}" x2="${f1(fb[2])}" y2="${f1(fb[3])}"><stop offset="0" stop-color="${gold(V.norm(V.add(cN, [-0.3, -0.3, 0.2])), cFace)}"/><stop offset="0.5" stop-color="${gold(cN, cFace)}"/><stop offset="1" stop-color="${gold(V.norm(V.add(cN, [0.3, 0.3, -0.1])), cFace)}"/></linearGradient>`);
  f.raw(`<path d="${SO.pd(faceRing)}" fill="url(#${fid})" stroke="${INK}" stroke-width="${SO.w(4.5)}"/>`);
  // the face: a raised rim (worn: lit on its lower-right inner slope, the upper-left catching the key on its outer
  // crown), and the bust in low relief (lit upper-left edges, a dark lower-right edge); rubbed flat on the high
  // points, a darker field
  { const rr = (k2) => Array.from({ length: 90 }, (_, i) => { const a = i / 90 * Math.PI * 2; return P(onFace(Math.cos(a) * k2, Math.sin(a) * k2)); });
    f.raw(`<g ${SO.clipTo(f, SO.pd(rr(0.8)))}><path d="${SO.pd(rr(0.8))}" fill="#3a2a10" opacity="0.22"/></g>`);
    // the rim's inner edge: dark on the far (upper-left) side where its wall is shaded, pale on the near side
    const inner = rr(0.81); f.raw(`<path d="${SO.sm(inner.slice(50, 85), false)}" stroke="#3a2a0e" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.7"/><path d="${SO.sm(inner.slice(5, 40), false)}" stroke="#fff0c0" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.6"/>`);
    // the device in the coin's own axes (x along cAx, y along cTg), stood upright on screen
    const cand = [[cAx, 1], [V.mul(cAx, -1), 1], [cTg, 1], [V.mul(cTg, -1), 1]], dn = cand.reduce((a, b) => b[0][1] > a[0][1] ? b : a)[0], rt = V.norm(V.cross(cN, dn));
    const F2 = (x, y) => P(V.add(cFace, V.add(V.mul(rt, x * cR), V.mul(dn, y * cR))));
    // a worn bust in profile facing left (no eye: only the silhouette in low relief): crown of the head, brow, nose,
    // lips, chin, neck down to a truncated bust
    const bust = [[0.08, -0.6], [-0.12, -0.56], [-0.26, -0.42], [-0.3, -0.26], [-0.38, -0.12], [-0.32, -0.08], [-0.34, 0.0], [-0.3, 0.04], [-0.3, 0.1], [-0.22, 0.16], [-0.2, 0.3], [-0.3, 0.42], [-0.36, 0.56], [0.36, 0.56], [0.32, 0.4], [0.18, 0.3], [0.26, 0.14], [0.34, -0.06], [0.32, -0.32], [0.24, -0.5]];
    const lp = crPath(bust.map(([x, y]) => F2(x, y)), 4), sh = (dx, dy) => SO.sm(lp.map(([x, y]) => [x + dx, y + dy]));
    f.raw(`<path d="${sh(SO.w(1.4), SO.w(1.6))}" fill="#2e200a" opacity="0.6"/><path d="${sh(-SO.w(0.9), -SO.w(1))}" fill="#fff2c8" opacity="0.5"/><path d="${sh(0, 0)}" fill="#c4a050"/>`);
    // the hair: a few worn locks at the back of the head, a fillet ribbon tied at the nape (varied, never a row)
    f.raw(`<path d="${SO.sm([F2(0.02, -0.5), F2(0.16, -0.36), F2(0.2, -0.16)], false)}" stroke="#8a6a2a" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.7"/><path d="${SO.sm([F2(-0.1, -0.44), F2(0.06, -0.3), F2(0.1, -0.08)], false)}" stroke="#8a6a2a" stroke-width="${SO.w(1.3)}" fill="none" opacity="0.6"/><path d="${SO.sm([F2(-0.24, -0.3), F2(0.04, -0.22), F2(0.3, -0.2), F2(0.42, -0.1)], false)}" stroke="#f0d88e" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.75"/>`);
    // the cheek and the shoulder rubbed bright (the high points)
    f.raw(`<path d="${SO.sm([F2(-0.16, -0.2), F2(-0.06, 0.02), F2(-0.12, 0.2)], false)}" stroke="#fff0c0" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round" opacity="0.55"/><path d="${SO.sm([F2(-0.2, 0.46), F2(0.06, 0.4), F2(0.28, 0.46)], false)}" stroke="#fff0c0" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.5"/>`);
    // wear: the high points rubbed bright, a hard spec on the rim toward the key
    f.raw(`<path d="${SO.sm(rr(0.93).slice(52, 74), false)}" stroke="#fffae6" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.9"/>`); }
  // the solder fillet: a dull grey lumpy bead squeezed out under the coin's rim where it sits on the band, on the near
  // side where the band runs out from under it: one continuous bead, thickest over the band's middle, its outer edge
  // lumpy (never a row of dots), lit along its top, a dark lower edge against the brass
  { const run = []; for (let i = 0; i <= 80; i++) { const a2 = i / 80 * Math.PI * 2, c2 = Math.cos(a2) * cR, s2 = Math.sin(a2); if (Math.abs(c2) > hw * u * 1.05) continue; const p3 = V.add(cBase, V.add(V.mul(cAx, c2 * 1.01), V.mul(cTg, s2 * cR * 1.01))); run.push({ a2, p3, c2 }); }
    const near = run.filter(r => r.p3[2] < cz + 1e9), side = near.filter(r => V.dot(V.sub(r.p3, cBase), [0, 1, 0]) > 0).sort((x, y) => Math.cos(x.a2) - Math.cos(y.a2));
    if (side.length > 3) { const inner = side.map(r => P(r.p3)), outerP = side.map((r, i) => { const t = r.c2 / (hw * u), w = (0.0008 + 0.0009 * (1 - t * t) + 0.00025 * Math.sin(i * 1.7 + 0.4)) * u, p3 = V.add(r.p3, V.add(V.mul(cTg, Math.sign(Math.sin(r.a2)) * w * 0.7), V.mul(cN, -w * 0.5))); return P(p3); });
      const pts = [...inner, ...outerP.reverse()], SOL = SO.mat('#5c5c56', 'matte', { lit: '#9c9c92', shade: '#24241f' });
      K.organic(f, pts, SOL, { depth: SO.w(2.5), hatch: 0, ink: 2.4 }); } }
  return { noFx: true };
} });


// ---- GRAVE-DIRT LOCKET (Rare: a hero at Death's Door deals 50% more damage). An open pewter locket packed with black
// earth. Look change: turned steeply, the lid hinged open, the earth heaped and spilling over the edge, so it is never a
// ring round a dark centre.
// 3D (rule 7): a cast pewter locket, an oval 3.7 cm long and 3.1 cm wide, in two halves 0.6 cm deep, each a shallow dome
// with a flat lip 1.1 mm wide; a three-knuckle hinge at the left end, a small clasp tab at the right end through which
// an elongated wire bail is looped, a stub of two chain links hanging from it. The case half lies open-side up; the lid stands open on its hinge at 96 degrees, its rim nearly upright,
// turned so its domed back faces us (its concave inside only a dark sliver at its far edge). The case is packed with
// grave earth heaped 0.7 cm above the lip (a lumpy mound covered in clods and crumbs of different size, a few grit grains,
// its top lit) that has spilled over the lip at the front right and runs down the outside wall to a ragged edge, clods
// clinging to it. Pewter by reflection (a dull, soft grey: mixed with a matte ramp), dark tarnish in soft patches, worn
// pale on the lip's edges; an engraved line round the case below the lip, worn away in places. Pose {yaw 26, tilt 28,
// roll 10}: seen from above so the case is a steep ellipse filled by the earth's mound (lit, never a dark centre), the
// lid at the left.
// Anchors: everything in the case's frame (x along the oval, z across, y up from the lip plane); the lid turned about
// the hinge axis (x = -a, y = 0, along z); the mound inside the lip (its edge at 0.95 of the lip's radius, its rim
// height at the lip); the spill from the mound's edge over the lip and down the outer wall, just right of the measured
// front; the clasp at the right end. Layers: lid (outer and inner faces, depth-sorted) > case outer wall (ink, facets) >
// engraved line > lip > the spill (one surface with the mound) > earth mound (ink, facets, grain) > clods on the mound >
// hinge knuckles > clasp, bail and chain link (depth-sorted) > clods on the spill. The lid's back is dulled pewter
// (lower value, wear scratches), never a mirror.
def('rl_grave_dirt_locket', { size: 0.05, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(931), pose = { yaw: 26, tilt: 28, roll: 10 }, W = p => V.rot(p, pose), O = q(0.0, 0.02), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -y * u, z * u]), k = 1 / (0.002 * u);
  const a = 0.0185, b = 0.0155, d = 0.006, lip = 0.0011, aH = 96 * Math.PI / 180;
  const PEW = { smooth: true, specAt: 0.9, sky: '#8a9296', sky2: '#bcc4c8', mid: '#545c60', hor: '#16191c', gnd: '#30363a', gnd2: '#3c4246', spec: '#f4f8fa' };
  const pew = (n, p, o = {}) => { const l = K.lumOf(n); let c = mix(envCol(n, PEW), l > 0.5 ? mix('#6a7276', '#a8b0b4', (l - 0.5) * 2) : mix('#24292c', '#6a7276', l * 2), 0.45);
    const t = noise3(p[0] * k * 0.4, p[1] * k * 0.4, p[2] * k * 0.4, 933); if (t > 0.6 && !o.noT) c = mix(c, '#1c1e1e', (t - 0.6) * 1.3); if (o.dk) c = mix(c, '#141616', o.dk); if (o.dull) c = mix(c, '#4e5458', o.dull); return c; };
  // a half: dome (phi 0 at its crown, PI/2 at its lip), sgn -1 for the case (dome down), +1 for the lid (dome up, closed)
  const dome = (sgn, rk = 1) => (th, ph) => [a * rk * Math.sin(ph) * Math.cos(th), sgn * d * rk * Math.cos(ph), b * rk * Math.sin(ph) * Math.sin(th)];
  const hinge = [-a, 0, 0], rotH = ([x, y, z]) => { const dx = x - hinge[0], dy = y - hinge[1], c = Math.cos(aH), s = Math.sin(aH); return [hinge[0] + dx * c - dy * s, hinge[1] + dx * s + dy * c, z]; };
  const Lv = v => L(v[0], v[1], v[2]);
  // ---- the lid: its domed back and its concave inside (offset by the wall's thickness), turned about the hinge
  const lidO = psurf((th, ph) => Lv(rotH(dome(1)(th, ph))), 0, Math.PI * 2, 0, Math.PI / 2, 200, 50, () => '#000');
  const lidI = psurf((th, ph) => Lv(rotH(dome(1, 0.9)(th, ph))), 0, Math.PI * 2, 0, Math.PI / 2, 120, 24, () => '#000');
  const lidC = Lv(rotH([0, 0, 0]));
  lidO.quads.forEach(qd => { const cp = Lv(rotH([0, -0.004, 0])); if (V.dot(qd.n, V.sub(qd.p[0], cp)) < 0) qd.n = V.mul(qd.n, -1); qd.col = pew(qd.n, qd.p[0], { noT: true, dull: 0.38 }); });
  lidI.quads.forEach(qd => { const cp = Lv(rotH([0, -0.004, 0])); if (V.dot(qd.n, V.sub(qd.p[0], cp)) > 0) qd.n = V.mul(qd.n, -1); qd.col = pew(qd.n, qd.p[0], { dk: 0.12 }); qd.z += 0.5; });
  // the lid's lip (flat ring between the two faces)
  const lidL = psurf((th, t) => Lv(rotH([a * (1 - 0.1 * t) * Math.cos(th), 0, b * (1 - 0.1 * t) * Math.sin(th)])), 0, Math.PI * 2, 0, 1, 120, 2, () => '#000');
  const lidN = V.norm(V.sub(Lv(rotH([0, 1, 0])), Lv(rotH([0, 0, 0])))); lidL.quads.forEach(qd => { qd.n = V.dot(lidN, [0, 0, 1]) >= 0 ? lidN : V.mul(lidN, -1); qd.col = mix(pew(qd.n, qd.p[0]), '#c8d0d4', 0.35); });
  mesh(f, O, [...lidO.quads, ...lidI.quads, ...lidL.quads], { ink: 4.5, cull: -0.05, blur: SO.w(1.4) });
  // fine wear scratches on the lid's back (dull pewter, not a mirror): short strokes of different length and angle,
  // each a dark cut with a pale burr, laid on the dome
  { const lidD = lidO.quads.filter(qd => qd.n[2] > 0).map(qd => SO.pd(qd.p.map(P))).join(' '); let g = '';
    const onLid = (x, z) => { const rr = Math.min(0.97, (x / a) ** 2 + (z / b) ** 2); return P(Lv(rotH([x, d * Math.sqrt(1 - rr) + 0.0001, z]))); };
    for (let i = 0; i < 14; i++) { const x0 = (rn() - 0.5) * 1.5 * a, z0 = (rn() - 0.5) * 1.5 * b, an = rn() * Math.PI, ln = 0.002 + rn() * rn() * 0.009, p0 = onLid(x0, z0), p1 = onLid(x0 + Math.cos(an) * ln, z0 + Math.sin(an) * ln);
      g += `<path d="M${f1(p0[0] + SO.w(0.7))} ${f1(p0[1] + SO.w(0.8))} L${f1(p1[0] + SO.w(0.7))} ${f1(p1[1] + SO.w(0.8))}" stroke="#c4ccd0" stroke-width="${SO.w(0.8)}" opacity="0.5"/><path d="M${f1(p0[0])} ${f1(p0[1])} L${f1(p1[0])} ${f1(p1[1])}" stroke="#1e2224" stroke-width="${SO.w(0.9)}" opacity="${f1(0.4 + 0.3 * rn())}"/>`; }
    f.raw(`<g ${SO.clipTo(f, lidD)}>${g}</g>`); }
  // ---- the case: its outer wall (dome down), the engraved line, the lip
  const caseO = psurf((th, ph) => Lv(dome(-1)(th, ph)), 0, Math.PI * 2, 0, Math.PI / 2, 200, 40, () => '#000');
  caseO.quads.forEach(qd => { if (V.dot(qd.n, V.sub(qd.p[0], L(0, 0.002, 0))) < 0) qd.n = V.mul(qd.n, -1); qd.col = pew(qd.n, qd.p[0]); });
  mesh(f, O, caseO.quads, { ink: 5, blur: SO.w(1) });
  // the engraved line round the case 1.6 mm below the lip: a dark cut with a lit lower lip, worn away in places
  { let g = ''; const ph0 = Math.acos(0.0016 / d * 0 + 0.27); let run = [];
    const flush = () => { if (run.length > 3) g += `<path d="${SO.sm(run.map(r => r[1]), false)}" stroke="#d4dade" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.55"/><path d="${SO.sm(run.map(r => r[0]), false)}" stroke="#14181a" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.8"/>`; run = []; };
    for (let i = 0; i <= 140; i++) { const th = i / 140 * Math.PI * 2, p3 = Lv(dome(-1)(th, Math.PI / 2 - ph0)), n = V.norm(V.sub(p3, L(0, 0.002, 0))); if (n[2] < 0.15 || noise2(th * 3, 0.5, 935) > 0.68) { flush(); continue; }
      run.push([P(Lv(dome(-1, 1.004)(th, Math.PI / 2 - ph0))), P(Lv(dome(-1, 1.004)(th, Math.PI / 2 - ph0 - 0.05)))]); } flush(); f.raw(g); }
  // the lip: a flat pale ring, worn bright on its outer edge toward the key
  const lipQ = psurf((th, t) => L(a * (1 - lip / a * t) * Math.cos(th), 0.0001, b * (1 - lip / b * t) * Math.sin(th)), 0, Math.PI * 2, 0, 1, 160, 2, () => '#000');
  const upN = V.norm(V.sub(L(0, 1, 0), L(0, 0, 0))); lipQ.quads.forEach(qd => { qd.n = upN; qd.col = mix(pew(upN, qd.p[0]), '#d0d8dc', 0.3); });
  fills(f, O, lipQ.quads);
  { const pts = Array.from({ length: 50 }, (_, i) => { const th = Math.PI * 0.6 + i / 49 * Math.PI * 0.75; return P(L(a * Math.cos(th), 0.0002, b * Math.sin(th))); }); f.raw(`<path d="${SO.sm(pts, false)}" stroke="#eef2f4" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.8"/>`); }
  // ---- the earth: a lumpy mound inside the lip, heaped 7 mm, its edge at the lip's height
  // the spill's angle: just right of the case's front (the lip point whose outward normal faces us most, measured)
  let thF = 0, bz = -9; for (let i = 0; i < 360; i++) { const th = i / 360 * Math.PI * 2, n = W([Math.cos(th) * b, 0, Math.sin(th) * a]); if (V.norm(n)[2] > bz) { bz = V.norm(n)[2]; thF = th; } }
  const thS = thF - 0.45, dA = (x, y) => Math.atan2(Math.sin(x - y), Math.cos(x - y));
  const yH = (th, r) => { const sp = Math.exp(-Math.pow(dA(th, thS) / 0.6, 2)); return 0.0068 * Math.pow(Math.max(0, 1 - r * r), 0.75) * (1 + 0.15 * sp) + 0.0005 + 0.0018 * (noise2(Math.cos(th) * r * 4 + 3, Math.sin(th) * r * 4, 937) - 0.5) + 0.0009 * (noise2(Math.cos(th) * r * 11, Math.sin(th) * r * 11, 938) - 0.5); };
  const GRAVE = [[0, '#050403'], [0.35, '#120d09'], [0.6, '#221a14'], [0.8, '#362c24'], [0.95, '#52463a']];
  const heap = psurf((th, r) => L(a * 0.95 * r * Math.cos(th), yH(th, r), b * 0.95 * r * Math.sin(th)), 0, Math.PI * 2, 0, 1, 140, 40, () => '#000');
  // the spill: the same earth carried on past the mound's edge in the spill sector, over the lip and down the outer wall
  // to a ragged lower edge (one surface with the mound, so no seam): r 0.9-1 the mound, 1-1.1 over the lip, then down
  const rMax = th => { const e = Math.max(0, 1 - Math.pow(dA(th, thS) / 0.42, 2)); return 1.0 + e * (0.12 + 0.3 * Math.pow(e, 0.7) * (0.6 + 0.8 * noise2(th * 9, 2, 941))); };
  const drapeP = (th, tt) => { const r = 0.9 + (rMax(th) - 0.9) * tt; if (r <= 1) return L(a * 0.95 * r * Math.cos(th), yH(th, r), b * 0.95 * r * Math.sin(th));
    if (r <= 1.1) { const w = (r - 1) / 0.1, k2 = 0.95 + 0.11 * w; return L(a * k2 * Math.cos(th), yH(th, 1) * (1 - w) + 0.0013 * Math.sin(Math.PI * w) + 0.0004, b * k2 * Math.sin(th)); }
    return Lv(dome(-1, 1.06)(th, Math.PI / 2 - (r - 1.1) * 3.6)); };
  const drape = psurf(drapeP, thS - 0.42, thS + 0.42, 0, 1, 70, 30, () => '#000');
  drape.quads.forEach(qd => { const out = V.sub(qd.p[0], L(0, -0.004, 0)); if (V.dot(qd.n, out) < 0) qd.n = V.mul(qd.n, -1); const l = K.lumOf(qd.n), g2 = noise3(qd.p[0][0] * k * 1.5, qd.p[0][1] * k * 1.5, qd.p[0][2] * k * 1.5, 939); qd.col = mix(ramp(GRAVE, 0.05 + 0.9 * l), g2 > 0.5 ? '#4a3c2e' : '#060403', Math.abs(g2 - 0.5) * 0.4); });
  mesh(f, O, drape.quads, { ink: 3.2, cull: -0.3, blur: SO.w(1.2) });
  heap.quads.forEach(qd => { if (V.dot(qd.n, upN) < 0) qd.n = V.mul(qd.n, -1); const l = K.lumOf(qd.n), g2 = noise3(qd.p[0][0] * k * 1.5, qd.p[0][1] * k * 1.5, qd.p[0][2] * k * 1.5, 939); let c = ramp(GRAVE, 0.05 + 0.9 * l); c = mix(c, g2 > 0.5 ? '#4a3c2e' : '#060403', Math.abs(g2 - 0.5) * 0.4); qd.col = c; });
  mesh(f, O, heap.quads, { ink: 3.5, cull: -0.2, blur: SO.w(1.2) });
  // earth grain: crumbs and grit as ragged flecks, dark humus bits and pale clay and grit grains (never cells, F34)
  { let g = ''; for (const qd of heap.quads) { if (qd.n[2] < 0.1) continue; const pts = qd.p.map(P); let A2 = 0; for (let i = 0; i < 4; i++) { const p1 = pts[i], p2 = pts[(i + 1) % 4]; A2 += p1[0] * p2[1] - p2[0] * p1[1]; } A2 = Math.abs(A2) / 2;
      const ne = A2 * 0.006, cnt = Math.floor(ne) + (rn() < ne - Math.floor(ne) ? 1 : 0), l = K.lumOf(qd.n);
      for (let m = 0; m < cnt; m++) { const u1 = rn(), v1 = rn(), c = [0, 1].map(j => pts[0][j] * (1 - u1) * (1 - v1) + pts[1][j] * u1 * (1 - v1) + pts[2][j] * u1 * v1 + pts[3][j] * (1 - u1) * v1), kd = rn(), s2 = SO.w(0.9 + rn() * rn() * 3);
        const col = kd < 0.45 ? '#0a0604' : kd < 0.8 ? (l > 0.5 ? '#8a745a' : '#4a3a2a') : (l > 0.5 ? '#a8a49a' : '#5a5650'); g += `<path d="${SO.pd(blob(rn, c, s2, 0.6, rn() * 3, 5, 0.6))}" fill="${col}" opacity="${f1(0.6 + 0.35 * rn())}"/>`; } } f.raw(g); }
  // the mound's crumb: many clods of different size scattered over it (larger on the crown, smaller toward the lip and
  // along the silhouette, so its outline is lumpy), drawn far to near, each a raised matte lump lit upper left (F29)
  { const pts = []; for (let i = 0; i < 46; i++) { const th = rn() * Math.PI * 2, r = Math.sqrt(rn()) * 0.93, p3 = L(a * 0.95 * r * Math.cos(th), yH(th, r) + 0.0004, b * 0.95 * r * Math.sin(th)), c = P(p3);
      pts.push({ z: p3[2], c: [c[0], c[1], (0.0005 + 0.0016 * rn() * rn()) * (1.3 - 0.5 * r) * u] }); }
    clods(f, rn, pts.sort((x, y) => x.z - y.z).map(x => x.c), { mid: '#221a14', lit: '#5a5046', dark: '#040302', crumb: 0.25, inkW: 0.9 }); }
  // ---- the hinge: three knuckles along the hinge axis at the left, butted end to end on one pin (one cylinder, its two
  // joints thin dark seams with a lit lip, its ends closed and a little rounded where the pin is peened over)
  { const S = scene(), hl = line3([[-a - 0.0001, 0, -0.0074], [-a - 0.0001, 0, 0.0074]], W, u, 2);
    const T = tube3d(f, S, O, s => hl.at(s), (s) => 0.0011 * u * Math.pow(Math.sin(Math.PI * (0.01 + 0.98 * s)), 0.08), (n, s, ph, p) => pew(n, p), { ns: 40, np: 20, ref: () => W([1, 0, 0]), noInk: true }); tubeInk(f, T, 2.2); S.flush();
    let g = ''; for (const s0 of [0.34, 0.67]) { const i = Math.round(s0 * T.NS), pts = Array.from({ length: 11 }, (_, j) => T.P(T.pt(i, Math.PI * 0.5 + j / 10 * Math.PI, 0.0001 * u)));
      g += `<path d="${SO.sm(pts.map(([x, y]) => [x + SO.w(1), y + SO.w(0.6)]), false)}" stroke="#d4dade" stroke-width="${SO.w(1)}" fill="none" opacity="0.6"/><path d="${SO.sm(pts, false)}" stroke="#101214" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.85"/>`; } f.raw(g); }
  // ---- the clasp tab at the right end (a small flat lug with a lit edge)
  {
    const t0 = [a + 0.0002, 0.0003, -0.0022], t1 = [a + 0.0028, 0.0003, -0.0015], t2 = [a + 0.0028, 0.0003, 0.0015], t3 = [a + 0.0002, 0.0003, 0.0022];
    const tab = [t0, t1, t2, t3].map(p => P(L(...p))); f.raw(`<path d="${SO.sm(tab)}" fill="#7a8286" stroke="${INK}" stroke-width="${SO.w(2.2)}"/><path d="${SO.sm([tab[1], tab[2]], false)}" stroke="#dfe4e6" stroke-width="${SO.w(1.2)}" fill="none"/>`);
    // the bail: an elongated wire loop through the tab, seen steeply (its plane nearly along our view, so a narrow
    // oval, never a round ring), and a short broken stub of chain from it: two oval links lying off it on the table
    const S = scene(), cm = (n, s2, ph, p) => { const l = K.lumOf(n); return l > 0.8 ? '#dfe4e6' : pew(n, p, { noT: true }); };
    const link = (c3, d3, steep, hl2, hw2) => { const cc = L(...c3), dd = V.norm(V.sub(L(...V.add(c3, d3)), cc)), side = V.norm(V.cross(dd, [0, 0, 1])), pn = V.norm(V.add(side, V.mul([0, 0, 1], steep)));
      link3(f, S, O, cc, dd, pn, hl2 * u, hw2 * u, 0.00055 * u, cm, { ink: 2, np: 12, ns: 40, oneInk: true }); };
    link([a + 0.0038, 0.0004, 0], [1, 0.1, 0.1], 0.35, 0.0028, 0.0011);
    link([a + 0.0062, -0.0032, 0.0012], [0.25, -1, 0.3], 2.5, 0.0026, 0.0015);
    S.flush(); }
  // clods clinging along the spill's ragged lower edge and lodged on it
  { const cl = []; for (let i = 0; i < 9; i++) { const th = thS - 0.32 + 0.64 * rn(), tt = 0.55 + 0.45 * rn(), p3 = drapeP(th, tt), c = P(p3); cl.push([c[0], c[1], (0.0007 + 0.0013 * rn()) * u]); }
    clods(f, rn, cl, { mid: '#1e1610', lit: '#4e4236', dark: '#040302', crumb: 0.3, inkW: 1 }); }
  return { noFx: true };
} });


// ---- COFFIN NAIL (Uncommon: the first heal off Death's Door each fight gives 2 Might). A long iron coffin nail, bent,
// grave dirt on it. Look change: still through a split piece of rotten coffin board, so it reads apart from the Church
// Nail (a lone bent nail) and the weapon icon (a straight nail beside a plank).
// 3D (rule 7): a broken-off piece of elm coffin board 11.5 cm long, 6.4 cm wide and 1.4 cm thick: its left end snapped
// across the grain and rotten (a ragged edge, its torn wall rough with fibres, a soft dark punky patch on the top pitted
// with flecks), its right end sawn; driving the nail split it, so a crack runs from the nail hole along the grain out
// through the right end, opened into a V (1.5 cm at the end) whose torn inner walls show. The wood is
// weathered grey-brown elm with wavy grain lines of different weight, rot toward the broken end and along the far edge,
// a few worm holes. A hand-forged square nail 12 cm long and 7 mm thick passes through the board at the crack's head near its near
// edge: 2.4 cm of rusted point, drawn out sharp, stand out below the board, the rest was half pulled when the lid was prised off and
// stands up from the top, bent over 64 degrees about 4.5 cm up, to a domed rose head (five hammered facets, wider than
// the church nail's square head). Rust in crusty patches with ink-grain flakes (F34), bare iron on the bend's outer
// arris; grave dirt caked on the point, smeared round the shank's foot and packed in the crack, a few clods on the board.
// Pose {yaw -32, tilt 40, roll 10}: the board on a falling diagonal seen from above, its near wall showing its
// thickness, the nail rising from it to the upper left.
// Anchors: the board in its own frame (x along the grain, z across, y up, top at y 0); the crack from the nail hole
// (xn, zn) to the right end; the nail's centre line through the hole (below, inside, above the board); the head on the
// line's end, square to it; dirt on the board's top round the hole, along the crack and on the point.
// Layers: the point below the board (and its clods) > board (ink underlay; top, walls, crack walls depth-sorted) >
// grain, worm holes, rot (clipped to the top) > dirt smear in the crack and round the hole, clods > the shank above
// the board (depth-sorted slices, rust flakes) > head (facets, rust flakes, lit ridges) > two clods at the shank's foot.
def('rl_coffin_nail', { size: 0.15, Yc: 0.04, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(941), pose = { yaw: -32, tilt: 40, roll: 10 }, W = p => V.rot(p, pose), O = q(0.0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  const Wm = (x, y, z) => W([x * u, -y * u, z * u]), k = 1 / (0.01 * u), T = 0.014;
  const xn = 0.012, zn = 0.016, xR = 0.06, xL = -0.055, zN = 0.032, zF = -0.032;
  // ---- the board's outline (x, z): far edge, the sawn right end with the crack's notch, near edge, the broken left end
  const gap = 0.0075, crack = []; for (let i = 0; i <= 10; i++) { const t = i / 10; crack.push([xn + (xR - xn) * t, zn + 0.0016 * Math.sin(t * 7) + 0.0008 * (noise2(t * 9, 1, 943) - 0.5)]); }
  const brk = []; for (let i = 0; i <= 16; i++) { const t = i / 16, z = zN + (zF - zN) * t; brk.push([xL + 0.016 * (noise2(z * 70, 2, 944) - 0.5) + 0.01 * Math.sin(t * Math.PI * 2.6 + 0.4) + 0.006 * (hash3(i, 1, 1, 948) - 0.5), z]); }
  const out = [[xL + 0.004, zF], [xR - 0.002, zF - 0.0004], [xR, zF + 0.01],
    ...crack.slice().reverse().map(([x, z], i) => [x, z - gap * (x - xn) / (xR - xn) * 0.9]),
    ...crack.map(([x, z]) => [x, z + gap * (x - xn) / (xR - xn) * 1.1]),
    [xR + 0.0008, zN - 0.002], [xR - 0.004, zN], ...brk];
  // the top surface: a little cupped and warped, softened and sunk where it is rotten
  const rot = (x, z) => clamp(0.75 * Math.exp(-(x - xL) / 0.03) + 0.5 * (noise2(x * 40, z * 40, 945) - 0.45) + 0.35 * Math.exp(-Math.pow((z - zF) / 0.006, 2)) * (noise2(x * 60, 3, 946)));
  const topY = (x, z) => 0.0007 * Math.sin(z * 60 + 0.4) - 0.0012 * rot(x, z) * rot(x, z);
  const inside = (x, z) => { let c = false; for (let i = 0, j = out.length - 1; i < out.length; j = i++) { const [xi, zi] = out[i], [xj, zj] = out[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const ELM = [[0.1, '#100c0a'], [0.3, '#26201c'], [0.5, '#3c3630'], [0.7, '#585048'], [0.88, '#726a60']];
  const elm = (n, p, x, z, o = {}) => { const l = K.lumOf(n); let c = ramp(ELM, l); const rt = o.rot ?? 0; c = mix(c, l > 0.5 ? '#3a2a1e' : '#140e08', rt * 0.75); return mix(c, '#7a7e80', 0.1); };
  const quads = [], NX = 120, NZ = 70;
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const xa = xL - 0.008 + (xR + 0.004 - xL + 0.008) * i / NX, xb = xL - 0.008 + (xR + 0.004 - xL + 0.008) * (i + 1) / NX, za = zF - 0.002 + (zN - zF + 0.004) * j / NZ, zb = zF - 0.002 + (zN - zF + 0.004) * (j + 1) / NZ;
    if (!inside((xa + xb) / 2, (za + zb) / 2)) continue;
    const pp = [[xa, za], [xb, za], [xb, zb], [xa, zb]].map(([x, z]) => Wm(x, topY(x, z), z)); let n = V.norm(V.cross(V.sub(pp[1], pp[0]), V.sub(pp[3], pp[0]))); const upv = W([0, -1, 0]); if (V.dot(n, upv) < 0) n = V.mul(n, -1);
    const xm = (xa + xb) / 2, zm = (za + zb) / 2; quads.push({ p: pp, n, z: pp[0][2], col: elm(n, pp[0], xm, zm, { rot: rot(xm, zm) }), kind: 'top' }); }
  // the walls: down from each outline edge (the broken end ragged and crumbly, the crack's walls torn and fibrous)
  const nOut = out.length, ctr = Wm((xL + xR) / 2, -T / 2, 0);
  for (let i = 0; i < nOut; i++) { const a = out[i], b = out[(i + 1) % nOut], isBrk = i >= nOut - brk.length - 1, isCrack = i >= 3 && i < 3 + 2 * crack.length - 1;
    const NS2 = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.002)), NV2 = 10;
    for (let s2 = 0; s2 < NS2; s2++) for (let v2 = 0; v2 < NV2; v2++) { const A = [a[0] + (b[0] - a[0]) * s2 / NS2, a[1] + (b[1] - a[1]) * s2 / NS2], B = [a[0] + (b[0] - a[0]) * (s2 + 1) / NS2, a[1] + (b[1] - a[1]) * (s2 + 1) / NS2];
      const ya = -T * v2 / NV2, yb = -T * (v2 + 1) / NV2, jag = (z, y) => isBrk ? 0.003 * (noise2(z * 120, y * 90, 947) - 0.5) : 0;
      const pp = [[A, ya], [B, ya], [B, yb], [A, yb]].map(([[x, z], y]) => Wm(x + jag(z, y), y + (y === 0 ? topY(x, z) : 0), z));
      let n = V.norm(V.cross(V.sub(pp[2], pp[0]), V.sub(pp[3], pp[1]))); const mid = V.mul(pp.reduce((s3, p3) => V.add(s3, p3), [0, 0, 0]), 0.25);
      if (isCrack) { const cz = (A[1] + B[1]) / 2, cc = crack.reduce((bb, c2) => Math.abs(c2[0] - A[0]) < Math.abs(bb[0] - A[0]) ? c2 : bb, crack[0]); const toward = Wm(A[0], -T / 2, cc[1]); if (V.dot(n, V.sub(toward, mid)) < 0) n = V.mul(n, -1); }
      else if (V.dot(n, V.sub(mid, ctr)) < 0) n = V.mul(n, -1);
      let c = elm(n, mid, A[0], A[1], { rot: isBrk ? 0.7 : rot(A[0], A[1]) * 0.6 });
      if (isCrack) { const fb = noise2(A[0] * 300, ya * 200, 948); c = mix(mix(c, '#080604', 0.6 + 0.35 * (v2 / NV2)), fb > 0.5 ? '#6a5a46' : '#050403', Math.abs(fb - 0.5) * 0.5); }
      else if (isBrk) { const fb = noise2(A[1] * 200, ya * 140, 949); c = mix(c, fb > 0.55 ? '#6a5844' : '#120c08', Math.min(0.5, Math.abs(fb - 0.5) * 1.2)); }
      else { const gl = noise2(ya * 900 + 3 * noise2(A[0] * 30, ya * 60, 950), A[0] * 8, 951); if (gl > 0.62) c = mix(c, '#14100c', 0.3 + (gl - 0.62)); }
      quads.push({ p: pp, n, z: mid[2], col: c }); } }
  // ---- the nail: one centre line (metres, board frame): the point below the board, through the hole, up and bent over
  const cl = [[xn + 0.006, -T - 0.024, zn + 0.004], [xn + 0.0035, -T - 0.01, zn + 0.0022], [xn + 0.0012, -T / 2, zn + 0.0008], [xn, 0.0, zn], [xn - 0.0022, 0.016, zn - 0.0006], [xn - 0.0044, 0.032, zn - 0.0012], [xn - 0.0062, 0.043, zn - 0.0016], [xn - 0.011, 0.052, zn - 0.002], [xn - 0.02, 0.0575, zn - 0.0022], [xn - 0.034, 0.0615, zn - 0.0024], [xn - 0.047, 0.064, zn - 0.0025]];
  const A3 = arcOf(crPath(cl.map(([x, y, z]) => Wm(x, y, z)), 12)), sBot = (() => { let s = 0; for (let i = 0; i <= 400; i++) { const p = A3.at(i / 400); if (p[1] <= Wm(xn, 0, zn)[1] + 1e-6 && i > 10) { s = i / 400; break; } } return s; })();
  const sIn = (() => { let best = 0, bd = 1e9; for (let i = 0; i <= 400; i++) { const d2 = Math.hypot(...V.sub(A3.at(i / 400), Wm(xn + 0.0012, -T, zn + 0.0008))); if (d2 < bd) { bd = d2; best = i / 400; } } return best; })();
  const half = s => (s < 0.26 ? 0.00005 + 0.0033 * Math.pow(s / 0.26, 0.85) : 0.0034 + 0.0007 * (s - 0.26)) * u;
  const ph0 = 0.35, sq = ph => { const c = Math.abs(Math.cos(ph - ph0)), s2 = Math.abs(Math.sin(ph - ph0)); return 1 / Math.pow(Math.pow(c, 8) + Math.pow(s2, 8), 1 / 8); };
  const nrad = (s, ph) => half(s) * sq(ph) * (1 + 0.06 * (noise2(s * 30, Math.floor((ph - ph0) / (Math.PI / 2) + 8) * 2.3, 952) - 0.5));
  const io = { k, rust: 0.45, seed: 953, dark: 0.08, rustLift: 0.75, rustHi: '#c07848', ragged: 0.5, lift: 0.35 };
  const dirtAt = (s, p) => (s < sIn + 0.02 ? 0.7 : s < sBot + 0.1 ? 0.75 * (1 - (s - sBot) / 0.1) : 0) * (noise3(p[0] * k * 3, p[1] * k * 3, p[2] * k * 3, 955) > 0.42 ? 1 : 0);
  const ncol = (n, s, ph, p) => { let c = ironCol(n, p, io); const l = K.lumOf(n); if (s > 0.62 && s < 0.78 && l > 0.68) c = mix(c, '#b4bcc2', 0.6);
    const dd = dirtAt(s, p); if (dd > 0) c = mix(c, l > 0.6 ? '#4a3c2e' : l > 0.35 ? '#241a12' : '#0c0806', dd); return c; };
  const ro = { ...io, rng: rn, flakes: 0.1, cluster: true, edgePits: true };
  const flake = (pts2, n, p, s) => s > sBot + 0.06 ? rustFlakes(pts2, n, p, ro) : '';
  // 1. the point below the board (drawn first: the board hides what lies behind it)
  { const S = scene(); tube3d(f, S, O, s => A3.at(s * sIn), (s, ph) => nrad(s * sIn, ph), (n, s, ph, p) => ncol(n, s * sIn, ph, p), { ns: 50, np: 24, ref: () => W([0, 0, 1]), ink: 4.2, flake: (a2, n, p, s) => '' }); S.flush();
    // dirt caked on the point: a few clods clinging
    const cl2 = []; for (let i = 0; i < 4; i++) { const s = 0.15 + rn() * 0.6, c = P(A3.at(s * sIn)); cl2.push([c[0] + (rn() - 0.5) * SO.w(6), c[1] + (rn() - 0.5) * SO.w(6), (0.0009 + 0.0011 * rn()) * u]); } clods(f, rn, cl2, { mid: '#2a2018', lit: '#5a4c3e', dark: '#060403' }); }
  // 2. the board
  const vis = quads.filter(qd => qd.n[2] > -0.02); let g = '';
  for (const qd of vis) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(11)}" stroke-linejoin="round"/>`;
  for (const qd of vis.sort((a, b) => a.z - b.z)) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`;
  f.raw(g);
  // grain on the top: long wavy lines along x of different weight and spacing, some breaking off; worm holes (a few
  // small ragged dark holes with a lit lower lip, scattered); rot as soft dark crumbly patches; clipped to the top
  { const topD = vis.filter(qd => qd.kind === 'top').map(qd => SO.pd(qd.p.map(P))).join(' '); let gg = '';
    for (let z = zF + 0.001, idx = 0; z < zN; idx++) { z += 0.0016 + rn() * 0.0034; const w = 0.6 + rn() * rn() * 2.6, op = 0.25 + rn() * 0.45, xa = xL - 0.004 + (rn() < 0.3 ? rn() * 0.03 : 0), xb = xR + 0.002 - (rn() < 0.3 ? rn() * 0.03 : 0);
      const pts = []; for (let x = xa; x <= xb; x += 0.003) { const zz = z + 0.0016 * Math.sin(x * 70 + idx * 1.3) + 0.0008 * (noise2(x * 50, idx, 956) - 0.5); pts.push(P(Wm(x, topY(x, zz) + 0.0001, zz))); }
      gg += `<path d="${SO.sm(pts, false)}" stroke="${rn() < 0.78 ? '#14100c' : '#a89c86'}" stroke-width="${SO.w(w)}" fill="none" opacity="${f1(op * 100) / 100}" stroke-linecap="round"/>`; }
    for (let i = 0; i < 7; i++) { const x = xL + 0.008 + rn() * 0.08, z = zF + 0.006 + rn() * 0.05; if (!inside(x, z) || Math.hypot(x - xn, z - zn) < 0.01) continue; const c = P(Wm(x, topY(x, z), z)), sh = blob(rn, c, SO.w(2 + rn() * 1.6), 0.6, rn() * 3, 7, 0.4);
      gg += `<path d="${SO.pd(sh.map(([a2, b2]) => [a2 + SO.w(0.8), b2 + SO.w(1)]))}" fill="#9a8a70" opacity="0.6"/><path d="${SO.pd(sh)}" fill="#0a0705"/>`; }
    // rot: soft punky patches toward the broken end and along the far edge, pitted with dark flecks and a few pale
    // fibrous flecks (ink grain, never cells), the grain lines lost in them
    let rg = '';
    for (let i = 0; i < 260; i++) { const x = xL - 0.006 + rn() * 0.05, z = zF + rn() * (zN - zF); if (!inside(x, z)) continue; const rv = rot(x, z); if (rn() > rv * 1.3) continue;
      const c = P(Wm(x, topY(x, z) + 0.0001, z)), sz = SO.w(1 + rn() * rn() * 3.4), dark = rn() < 0.7;
      rg += `<path d="${SO.pd(blob(rn, c, sz, 0.55, rn() * 3, 6, 0.6))}" fill="${dark ? (rn() < 0.5 ? '#0c0806' : '#2a1c12') : '#8a7a62'}" opacity="${f1(0.55 + 0.4 * rn())}"/>`; }
    f.raw(`<g ${SO.clipTo(f, topD)}>${gg}<g filter="url(#${blurF(f, SO.w(5), 'rt')})"><path d="${SO.sm(Array.from({ length: 14 }, (_, i) => { const a2 = i / 14 * Math.PI * 2; return P(Wm(xL + 0.012 + Math.cos(a2) * 0.016 * (0.8 + 0.4 * noise2(i, 1, 949)), 0, -0.004 + Math.sin(a2) * 0.026)); }))}" fill="#1a120a" opacity="0.45"/></g>${rg}</g>`); }
  // the split's top edges: the far lip catches the key (a pale torn line), the near lip a dark edge over the gap
  { const lipF = crack.map(([x, z]) => P(Wm(x, topY(x, z) + 0.0002, z - gap * (x - xn) / (xR - xn) * 0.9))), lipN = crack.map(([x, z]) => P(Wm(x, topY(x, z) + 0.0002, z + gap * (x - xn) / (xR - xn) * 1.1)));
    f.raw(`<path d="${SO.sm(lipN, false)}" stroke="#a8987c" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${SO.sm(lipF, false)}" stroke="#0a0806" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round" opacity="0.8"/>`); }
  // dirt packed in the crack's mouth (a continuous earthy smear swelling and thinning along it, broken in places) and
  // lying on the board round the hole: a smear round the hole and clods of different size, never a row
  { const cp = crack.map(([x, z]) => P(Wm(x, 0.0003, z))); let sm = '';
    for (let i = 0; i < cp.length - 1; i++) { const dv = noise2(i * 0.8, 3, 958); if (dv < 0.3) continue; const w = (0.0016 + 0.0026 * dv) * u * (1 - i / cp.length * 0.4); sm += `<path d="M${f1(cp[i][0])} ${f1(cp[i][1])} L${f1(cp[i + 1][0])} ${f1(cp[i + 1][1])}" stroke="#1e1610" stroke-width="${f1(w)}" stroke-linecap="round"/>`; }
    const hole = P(Wm(xn, 0.0003, zn)), sh = blob(rn, hole, 0.009 * u, 0.55, -0.4, 11, 0.5);
    f.raw(`<g filter="url(#${blurF(f, SO.w(0.8), 'ds')})"><path d="${SO.sm(sh)}" fill="#22190f" opacity="0.85"/>${sm}</g>`);
    const cl2 = []; for (const [t2, sz] of [[0.12, 1.6], [0.33, 1.1], [0.47, 1.9], [0.71, 1.2]]) { const c0 = crack[Math.floor(t2 * 10)], c = P(Wm(c0[0], 0.0005, c0[1])); cl2.push([c[0] + (rn() - 0.5) * SO.w(4), c[1], sz * 0.001 * u]); }
    for (const [a2, r, sz] of [[0.4, 0.012, 2.2], [2.3, 0.009, 1.5], [3.6, 0.016, 1.2], [5.1, 0.011, 1.8], [1.4, 0.02, 1.0]]) { const x = xn + Math.cos(a2) * r * 1.3, z = zn + Math.sin(a2) * r * 0.7; if (!inside(x, z)) continue; const c = P(Wm(x, topY(x, z) + 0.0005, z)); cl2.push([c[0], c[1], sz * 0.001 * u]); }
    clods(f, rn, cl2, { mid: '#2a2018', lit: '#5a4c3e', dark: '#060403', crumb: 0.3 }); }
  // 3. the shank above the board and the head
  { const S = scene(), s0 = sBot - 0.01; tube3d(f, S, O, s => A3.at(s0 + (1 - s0) * s), (s, ph) => nrad(s0 + (1 - s0) * s, ph), (n, s, ph, p) => ncol(n, s0 + (1 - s0) * s, ph, p), { ns: 220, np: 40, ref: () => W([0, 0, 1]), ink: 5, flake: (a2, n, p, s) => flake(a2, n, p, s0 + (1 - s0) * s) });
    // the rose head: a low dome of hammered facets, square to the line's end
    const e0 = A3.at(0.995), e1 = A3.at(1), Tn = V.norm(V.sub(e1, e0)), N1 = V.norm(V.cross(Tn, [0, 0, 1])), N2 = V.cross(Tn, N1), hr = 0.0086 * u, hh = 0.0036 * u, hc = V.add(e1, V.mul(Tn, -0.001 * u));
    const fac = a2 => { const k5 = 5, i = Math.floor(((a2 / (Math.PI * 2)) * k5 % k5 + k5) % k5), am = (i + 0.5) / k5 * Math.PI * 2; return am; };
    const hp = psurf((a2, r2) => { const am = fac(a2 + 0.3), fl = Math.cos(a2 + 0.3 - am), rr = hr * r2 * (0.9 + 0.1 * (hash3(Math.floor(a2 * 5 / 6.283), 1, 1, 957))), h = hh * (1 - Math.pow(r2 * fl, 1.6)) + 0.0004 * u; return V.add(hc, V.add(V.add(V.mul(N1, Math.cos(a2) * rr), V.mul(N2, Math.sin(a2) * rr)), V.mul(Tn, h))); }, 0, Math.PI * 2, 0, 1, 60, 14, () => '#000');
    const hside = psurf((a2, t) => V.add(hc, V.add(V.add(V.mul(N1, Math.cos(a2) * hr * (0.9 + 0.1 * hash3(Math.floor(a2 * 5 / 6.283), 1, 1, 957))), V.mul(N2, Math.sin(a2) * hr * (0.9 + 0.1 * hash3(Math.floor(a2 * 5 / 6.283), 1, 1, 957)))), V.mul(Tn, 0.0004 * u * (1 - t) - 0.0012 * u * t))), 0, Math.PI * 2, 0, 1, 60, 2, () => '#000');
    const hq = [...hp.quads, ...hside.quads]; hq.forEach(qd => { if (V.dot(qd.n, V.sub(qd.p[0], V.add(hc, V.mul(Tn, -0.004 * u)))) < 0) qd.n = V.mul(qd.n, -1); qd.col = ironCol(qd.n, qd.p[0], { ...io, rust: 0.35, lift: 0.4 }); });
    S.add(Math.max(...hq.map(x => x.z)) + 1, () => { mesh(f, O, hq, { ink: 5 }); let fl = ''; for (const qd of hq) if (qd.n[2] > 0.2) fl += rustFlakes(qd.p.map(P), qd.n, qd.p[0], { ...ro, rust: 0.35, flakes: 0.06 }); f.raw(fl);
      // the facets' ridges: a pale line where each facet meets the next on the lit side
      let rg = ''; for (let i = 0; i < 5; i++) { const a2 = (i / 5) * Math.PI * 2 - 0.3, pa = P(V.add(hc, V.add(V.add(V.mul(N1, Math.cos(a2) * hr * 0.95), V.mul(N2, Math.sin(a2) * hr * 0.95)), V.mul(Tn, 0.0005 * u)))), pb = P(V.add(hc, V.mul(Tn, hh + 0.0004 * u))), nn = V.norm(V.add(V.mul(V.add(V.mul(N1, Math.cos(a2)), V.mul(N2, Math.sin(a2))), 0.6), Tn));
        if (K.lumOf(nn) > 0.6 && nn[2] > 0) rg += `<path d="M${f1(pa[0])} ${f1(pa[1])} L${f1(pb[0])} ${f1(pb[1])}" stroke="#c8ced2" stroke-width="${SO.w(1.6)}" stroke-linecap="round" opacity="0.7"/>`; } f.raw(rg); });
    S.flush(); }
  // dirt round the shank's foot: two clods lodged against it on the near side, each its own size
  { const fp = P(A3.at(sBot + 0.01)), cl2 = [[fp[0] - 0.0028 * u, fp[1] + 0.0012 * u, 0.0016 * u], [fp[0] + 0.0026 * u, fp[1] + 0.0018 * u, 0.0011 * u]]; clods(f, rn, cl2, { mid: '#2a2018', lit: '#5a4c3e', dark: '#060403', crumb: 0 }); }
  return { noFx: true };
} });


// ---- LAST RITES OIL (Uncommon: the first time any hero reaches Death's Door, the others shed 10 stress). A small glass
// oil flask on a chain, a cross scratched in the stopper. Set apart from the Lead Ampoule (one grey lead flask hung on a
// cord): clear glass with the golden oil seen through it, lying on its side, a pewter stopper, a chain of links.
// 3D (rule 7): a blown-glass ampulla 6.5 cm long: a round belly 3 cm across, a sloping shoulder into a long narrow
// neck 0.8 cm across with a flared lip; pale glass with a faint green cast, 1.5 mm thick, see-through (the panel and the
// oil show through it), darker where its thickness is seen edge-on, hard white catch-lights on the side toward the key (a short thick window streak inside
// the belly's upper-left edge, a long one down the neck), the clear wall lit pale along the belly's upper-left edge. Holy oil fills the belly, lying level (gravity, in the world) though the flask lies tilted: golden, darker where it is
// deep, the key's light gathering low in it, a pale meniscus line where its level meets the glass. A small turned pewter
// stopper sits in the lip (a short cap with a flat top 1.4 cm across), a cross scratched into its top by hand (two strokes
// to each arm, the metal burred pale beside the cut), laid on the top ellipse's axes (so its arms stay square on screen), the long arm upright. A plain wire collar
// round the neck under the lip holds a chain of heavy oval links (8 links' worth, 1.7 mm wire) (alternate links turned a quarter) that runs down off
// the neck and lies on the table in a loose curve, to the right and back. The flask lies with its belly on the table,
// the neck raised to the upper right (its axis 32 degrees up from the table, turned 8 degrees toward us, so the stopper's top is a narrow ellipse foreshortened along the neck). Camera a little
// above (tilt 24, yaw -10).
// Anchors: the flask in its own axis frame (D along the axis, E1/E2 across), placed so the belly's lowest point is on the
// table; the oil as the part of the inner volume below a world level; the stopper on the lip; the collar under the lip;
// the chain from the collar's point nearest the table and us, down to the table and along a measured curve on it, each
// link centred on the curve at one pitch from the last, alternate links flat and upright. Layers: back inner wall > oil
// (inner-wall facets below the level) > light gathered in the oil > meniscus > front glass (one tinted fill through a
// density mask) > catch-lights > glass outline (just outside the faces) > collar > stopper > scratched cross > chain links
// (depth-sorted, one ink underlay each).
def('rl_last_rites_oil', { size: 0.1, Yc: 0.03, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(951), pose = { yaw: -10, tilt: 24, roll: 0 }, W = p => V.rot(p, pose), O = q(0.0, 0.02), P = p => [O[0] + p[0], O[1] + p[1]];
  const Cw = p => W([p[0] * u, -p[1] * u, p[2] * u]);   // world metres (y up) -> camera px
  const el = 32 * Math.PI / 180, az = 8 * Math.PI / 180, D = [Math.cos(el) * Math.cos(az), Math.sin(el), -Math.cos(el) * Math.sin(az) * -1];
  const E1 = V.norm(V.cross(D, [0, 0, 1])), E2 = V.norm(V.cross(D, E1));
  const rOut = curve([[0, 0.003], [0.002, 0.0098], [0.006, 0.0138], [0.013, 0.0152], [0.02, 0.0142], [0.027, 0.0108], [0.033, 0.0066], [0.038, 0.0046], [0.05, 0.004], [0.058, 0.0039], [0.0615, 0.0044], [0.0632, 0.0062], [0.0645, 0.0064], [0.0652, 0.0054]]);
  const rIn = y => Math.max(0.0008, rOut(y) - 0.0015);
  // the base point B: the belly's lowest world point sits on the table (y 0), the flask a little left of centre
  let B = [-0.022, 0, 0]; { let mn = 1e9; for (let y = 0; y <= 0.062; y += 0.001) for (let a = 0; a < Math.PI * 2; a += 0.05) { const p = V.add(V.mul(D, y), V.add(V.mul(E1, Math.cos(a) * rOut(y)), V.mul(E2, Math.sin(a) * rOut(y)))); mn = Math.min(mn, p[1]); } B[1] = -mn; }
  const Wf = (x, y, z) => V.add(B, V.add(V.mul(D, y), V.add(V.mul(E1, x), V.mul(E2, z))));
  const L = (x, y, z) => Cw(Wf(x, y, z));
  // ---- the oil: inner volume below the world level hO
  const hO = B[1] + 0.0135;
  const backI = lathe3(L, rIn, 0.0015, 0.06, 140, 60, (n) => mix('#4a5a50', '#9aaea2', clamp(K.lumOf(n) * 0.85)), { inner: true });
  const Pq = qd => SO.pd(qd.p.map(P));
  f.raw(`<g opacity="0.55">${backI.quads.filter(qd => qd.n[2] > 0).map(qd => `<path d="${Pq(qd)}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}"/>`).join('')}</g>`);
  // the oil: every inner-wall quad (front and back) whose world height is under hO, in amber (deeper = darker)
  const inAll = lathe3(L, rIn, 0.0015, 0.06, 160, 70, () => '#000');
  const wy = (a, y) => Wf(Math.cos(a) * rIn(y), y, Math.sin(a) * rIn(y))[1];
  const oilQ = inAll.quads.filter(qd => wy(qd.a, qd.b) < hO);
  const oc = qd => { const dpt = clamp((hO - wy(qd.a, qd.b)) / 0.018), l = K.lumOf(qd.n); return mix(mix('#d6b24e', '#5e400e', Math.pow(dpt, 0.8) * 0.85), '#f2dc8a', clamp(l - 0.55) * 0.5); };
  const oid = `rl9oc${f.o.seed}`; f.defs.push(`<clipPath id="${oid}">${oilQ.map(qd => `<path d="${Pq(qd)}"/>`).join('')}</clipPath>`);
  f.raw(`<g opacity="0.9">${oilQ.sort((x, y) => x.z - y.z).map(qd => { const c = oc(qd); return `<path d="${Pq(qd)}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.2)}"/>`; }).join('')}</g>`);
  // the light through the oil: the key enters the upper left and gathers low on the far side as a soft bright pool
  // (a caustic, inside the oil only), and the oil is darkest in its deep lower left
  { const bb = K.E.bbox(oilQ.flatMap(qd => qd.p.map(P))), cx = bb[0] + (bb[2] - bb[0]) * 0.62, cy = bb[1] + (bb[3] - bb[1]) * 0.72, bl = blurF(f, SO.w(14), 'oc');
    f.raw(`<g clip-path="url(#${oid})"><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1((bb[2] - bb[0]) * 0.26)}" ry="${f1((bb[3] - bb[1]) * 0.2)}" fill="#fff0a8" opacity="0.55" filter="url(#${bl})"/><ellipse cx="${f1(bb[0] + (bb[2] - bb[0]) * 0.2)}" cy="${f1(bb[1] + (bb[3] - bb[1]) * 0.75)}" rx="${f1((bb[2] - bb[0]) * 0.22)}" ry="${f1((bb[3] - bb[1]) * 0.3)}" fill="#3a2406" opacity="0.22" filter="url(#${bl})"/></g>`); }
  // the oil's level surface seen through the glass: the meniscus line where the level meets the front inner wall, pale
  { const pts = []; for (let i = 0; i <= 200; i++) { const a = i / 200 * Math.PI * 2; let lo = 0.0015, hi = 0.035; const f0 = y => wy(a, y) - hO; if (f0(lo) * f0(hi) > 0) continue; for (let it = 0; it < 30; it++) { const m = (lo + hi) / 2; if (f0(lo) * f0(m) <= 0) hi = m; else lo = m; } const y = (lo + hi) / 2, p3 = L(Math.cos(a) * rIn(y), y, Math.sin(a) * rIn(y)); pts.push({ p: P(p3), z: p3[2], a }); }
    const front = pts.filter(x => x.z > L(0, 0.02, 0)[2]).sort((x, y) => x.a - y.a);
    if (front.length > 3) f.raw(`<path d="${SO.sm(front.map(x => x.p), false)}" stroke="#fff0b8" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.85"/>`); }
  // ---- the front glass: one tinted fill through a density mask (dense where seen edge-on), a faint sheen
  const front = lathe3(L, rOut, 0.0, 0.0652, 160, 80, () => '#000');
  const frQ = front.quads.filter(qd => qd.n[2] > 0);
  const gm = `rl9gm${f.o.seed}`, sil0 = convexHull(front.quads.flatMap(qd => qd.p.map(P)));
  f.defs.push(`<mask id="${gm}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000">${frQ.map(qd => { const e = 1 - Math.abs(qd.n[2]), v = Math.round(255 * clamp(0.1 + Math.pow(e, 1.8) * 0.85)), c = `rgb(${v},${v},${v})`; return `<path d="${Pq(qd)}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.2)}"/>`; }).join('')}</mask>`);
  const bbF = K.E.bbox(frQ.flatMap(qd => qd.p.map(P))), rectF = `x="${f1(bbF[0] - 4)}" y="${f1(bbF[1] - 4)}" width="${f1(bbF[2] - bbF[0] + 8)}" height="${f1(bbF[3] - bbF[1] + 8)}"`;
  f.raw(`<rect ${rectF} fill="#1e3a30" mask="url(#${gm})"/><g opacity="0.08">${frQ.map(qd => `<path d="${Pq(qd)}" fill="#d4ece0" stroke="#d4ece0" stroke-width="${SO.w(1.2)}"/>`).join('')}</g>`);
  // catch-lights: where the key reflects off the curved glass (a tall streak on the belly toward the key, broken, a
  // short one on the shoulder, one on the neck), a dark reflection band beside the big one
  { const nAt = (a, y) => { const e = 1e-4, p0 = L(Math.cos(a) * rOut(y), y, Math.sin(a) * rOut(y)), pa = L(Math.cos(a + 0.01) * rOut(y), y, Math.sin(a + 0.01) * rOut(y)), py = L(Math.cos(a) * rOut(y + e), y + e, Math.sin(a) * rOut(y + e)); let n = V.norm(V.cross(V.sub(pa, p0), V.sub(py, p0))); if (V.dot(n, V.sub(p0, L(0, y, 0))) < 0) n = V.mul(n, -1); return n; };
    const surf = (a, y) => L(Math.cos(a) * rOut(y) * 1.002, y, Math.sin(a) * rOut(y) * 1.002);
    specStreak(f, O, surf, nAt, 0.027, 0.035, 3, { min: 0.8, col: '#ffffff', op: 0.75 });
    specStreak(f, O, surf, nAt, 0.04, 0.06, 3.4, { min: 0.6, col: '#ffffff', op: 0.95 }); }
  // the clear glass edge round the belly's upper left (the wall seen edge-on, lit pale just inside the outline) and a hard
  // window catch-light on the belly toward the key
  { const edge = [], hl2 = []; for (let i = 0; i <= 30; i++) { const y = 0.003 + 0.026 * i / 30; let best = null, bs = -1e9; for (let a2 = 0; a2 < Math.PI * 2; a2 += 0.03) { const p3 = L(Math.cos(a2) * rOut(y) * 0.985, y, Math.sin(a2) * rOut(y) * 0.985), sc = -p3[1] - p3[0] * 0.4; if (sc > bs) { bs = sc; best = p3; } } edge.push(P(best)); }
    f.raw(`<path d="${SO.sm(edge, false)}" stroke="#e8f4ec" stroke-width="${SO.w(3)}" fill="none" stroke-linecap="round" opacity="0.85"/>`);
    const nAt2 = (a2, y) => { const e = 1e-4, p0 = L(Math.cos(a2) * rOut(y), y, Math.sin(a2) * rOut(y)), pa = L(Math.cos(a2 + 0.01) * rOut(y), y, Math.sin(a2 + 0.01) * rOut(y)), py = L(Math.cos(a2) * rOut(y + e), y + e, Math.sin(a2) * rOut(y + e)); let n = V.norm(V.cross(V.sub(pa, p0), V.sub(py, p0))); if (V.dot(n, V.sub(p0, L(0, y, 0))) < 0) n = V.mul(n, -1); return n; };
    // the window catch-light: a short, thick curved streak just inside the lit edge on the belly's upper left
    const c0 = P(L(0, 0.014, 0)), hlP = edge.slice(6, 17).map(([x, y]) => [x + (c0[0] - x) * 0.2, y + (c0[1] - y) * 0.2]);
    f.raw(`<path d="${SO.sm(hlP, false)}" stroke="#ffffff" stroke-width="${SO.w(4.4)}" fill="none" stroke-linecap="round"/>`); }
  outlineOf(f, frQ.map(qd => qd.p.map(P)), SO.w(4.6));
  // ---- the collar: a plain wire ring round the neck under the lip (front half seen), and its loop
  const PEW = { smooth: true, specAt: 0.9, sky: '#8a9296', sky2: '#bcc4c8', mid: '#545c60', hor: '#16191c', gnd: '#30363a', gnd2: '#3c4246', spec: '#f4f8fa' };
  const pew = (n, p) => { const l = K.lumOf(n); let c = mix(envCol(n, PEW), l > 0.5 ? mix('#6a7276', '#aab2b6', (l - 0.5) * 2) : mix('#24292c', '#6a7276', l * 2), 0.42); const t = noise3(p[0] * 0.08, p[1] * 0.08, p[2] * 0.08, 953); if (t > 0.62) c = mix(c, '#1c1e1e', (t - 0.62) * 1.2); return c; };
  const S = scene(), yC = 0.0596, rC = rOut(yC) + 0.0008;
  const ring = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; ring.push(Wf(Math.cos(a) * rC, yC, Math.sin(a) * rC)); }
  const rl = arcOf(crPath(ring.map(Cw), 3));
  tube3d(f, S, O, s => rl.at(s), () => 0.00075 * u, (n, s, ph, p) => pew(n, p), { ns: 90, np: 12, ref: () => Cw(D).map((v, i) => v - Cw([0, 0, 0])[i]), ink: 2.2, back: 2 });
  // the collar's loop: where the twisted ends stand off the neck on its lower side (toward the table and us)
  let aLoop = 0, bz = -1e9; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, p = Wf(Math.cos(a) * rC, yC, Math.sin(a) * rC), sc = -p[1] * 0.6 + Cw(p)[2] / u * 0.8; if (sc > bz) { bz = sc; aLoop = a; } }
  const lc = Wf(Math.cos(aLoop) * (rC + 0.0032), yC, Math.sin(aLoop) * (rC + 0.0032));
  // ---- the stopper: a turned pewter cap over the lip (skirt), a flat top and a little knob
  const sProf = curve([[0.0645, 0.0058], [0.0655, 0.0068], [0.0668, 0.0072], [0.0684, 0.0072], [0.0689, 0.0068], [0.06905, 0.0058], [0.0691, 0.0001]]);
  const stop = lathe3(L, (y) => sProf(y), 0.0645, 0.0691, 120, 40, (n, a, y) => pew(n, L(Math.cos(a) * sProf(y), y, Math.sin(a) * sProf(y))));
  S.add(L(0, 0.069, 0)[2] + 0.01, () => {
    mesh(f, O, stop.quads, { ink: 4, blur: SO.w(0.6) });
    // the flat top's lit rim (toward the key) and the scratched cross on the top (in the top's own axes E1/E2):
    // each arm two hand strokes, a thin dark cut with a pale burr beside it
    const topAt = (x, z) => P(L(x, 0.0691, z));
    // the arm directions in the top's plane (x, z) whose screen images are nearest upright and level (measured)
    // the cross is laid on the face's two principal directions (the top ellipse's long and short axes: the only pair
    // that stay square to each other on screen, so it never reads as an X): the long arm along the ellipse's long axis,
    // its head at the end higher on screen, the crossbar on the short axis nearer the head
    let up = [1, 0], bu = -9; for (let i = 0; i < 360; i++) { const g2 = i / 360 * Math.PI * 2, d2 = [Math.cos(g2), Math.sin(g2)], a2 = topAt(0, 0), b2 = topAt(d2[0] * 0.004, d2[1] * 0.004), v = Math.hypot(b2[0] - a2[0], b2[1] - a2[1]) * 1000 - (b2[1] - a2[1]) * 1e-3; if (v > bu) { bu = v; up = d2; } }
    { const a2 = topAt(0, 0), b2 = topAt(up[0] * 0.004, up[1] * 0.004); if (b2[1] > a2[1]) up = [-up[0], -up[1]]; }
    const sd = [-up[1], up[0]], A2 = (t2, w2) => [up[0] * t2 + sd[0] * w2, up[1] * t2 + sd[1] * w2];
    const strokes = [[A2(-0.0054, 0.0002), A2(0.0052, -0.0002)], [A2(-0.0051, -0.0003), A2(0.0049, 0.0003)], [A2(0.0022, -0.0045), A2(0.0024, 0.0045)], [A2(0.0026, -0.0042), A2(0.002, 0.0043)]];
    let g = ''; for (const [p0, p1] of strokes) { const a = topAt(...p0), b2 = topAt(...p1), m = [(a[0] + b2[0]) / 2 + (rn() - 0.5) * SO.w(1.5), (a[1] + b2[1]) / 2 + (rn() - 0.5) * SO.w(1.5)];
      g += `<path d="M${f1(a[0] + SO.w(0.9))} ${f1(a[1] + SO.w(1))} Q${f1(m[0] + SO.w(0.9))} ${f1(m[1] + SO.w(1))} ${f1(b2[0] + SO.w(0.9))} ${f1(b2[1] + SO.w(1))}" stroke="#e8eef0" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.75" stroke-linecap="round"/><path d="M${f1(a[0])} ${f1(a[1])} Q${f1(m[0])} ${f1(m[1])} ${f1(b2[0])} ${f1(b2[1])}" stroke="#121618" stroke-width="${SO.w(1.5)}" fill="none" stroke-linecap="round"/>`; }
    f.raw(g); });
  S.flush();
  // ---- the chain: from the collar's loop down to the table, then along a loose curve on the table (world metres)
  const wr = 0.00085, hl = 0.0044, hw = 0.0027, pitch = 2 * (hl - wr) * 0.98;
  const tbl = wr + 0.0001, ctrl = [lc, V.add(lc, [0.002, -0.007, -0.006]), [lc[0] + 0.006, tbl + 0.001, lc[2] - 0.015], [lc[0] + 0.013, tbl, lc[2] - 0.02], [lc[0] + 0.02, tbl, lc[2] - 0.023], [lc[0] + 0.025, tbl, lc[2] - 0.03], [lc[0] + 0.022, tbl, lc[2] - 0.039]];
  const path = arcOf(crPath(ctrl, 16)), nL = Math.floor(path.L / pitch);
  const S2 = scene(), cmet = (n, s, ph, p) => { const l = K.lumOf(n); return l > 0.8 ? mix(pew(n, p), '#eef2f4', (l - 0.8) * 3) : pew(n, p); };
  for (let i = 0; i < nL; i++) { const s = (i + 0.5) * pitch / path.L, c = path.at(s), d = V.norm(V.sub(path.at(Math.min(1, s + 0.01)), path.at(Math.max(0, s - 0.01)))), up = [0, 1, 0];
    const side = V.norm(V.cross(d, up)), flatN = V.norm(V.cross(side, d)), pn = i % 2 ? side : flatN;
    const cc = Cw(c), dd = V.norm(V.sub(Cw(V.add(c, d)), Cw(c))), pp = V.norm(V.sub(Cw(V.add(c, pn)), Cw(c)));
    link3(f, S2, O, cc, dd, pp, hl * u, hw * u, wr * u, cmet, { ink: 2.2, np: 14, ns: 44, oneInk: true }); }
  S2.flush();
  return { noFx: true };
} });


// ---- WAYFARER'S LANTERN HOOK (Common: scouting costs no light once a layer). An iron lantern hook on a short length of
// staff. Set apart from the Butcher's Hook (a black S-hook through meat): a wooden staff leads, its iron crook rising
// from a riveted ferrule and curling over into a hook with a scrolled tip.
// 3D (rule 7): an 11 cm length of ash staff 2.5 cm thick, snapped off a longer pole (its lower end broken across in a
// ragged splintered edge, never a sawn disc of end-grain rings), worn smooth and darkened by hands toward the top, in
// soft-edged cel bands with its grain running along it in fine streaks of different length and tone. An iron ferrule 3
// cm long caps its top (a sleeve 1.5 mm thick, its lower edge lit, two domed nails through it into the wood, each its own
// size), closed by a low forged boss from which a square iron bar (8 mm, drawn out to 5 mm) rises 3.6 cm, bends over in a
// round crook 3.8 cm across and comes down to a short drop finished in a small outward scroll (the lantern's bail hangs
// in the crook). Old wrought iron (F30): a soft, broken tone, hard light only on the arrises facing the key, rust in
// crusty patches with ink-grain flakes (F34), the inside of the crook rubbed bright by the bail. Pose {yaw 24, tilt -14,
// roll -36}: the staff on a rising diagonal, the crook opening to the right.
// Anchors: everything on the staff's axis frame (y up its length, 0 at the ferrule's top); the broken end's edge height
// by angle round the staff; the ferrule on the staff's top 3 cm; the nails on its surface at measured angles; the bar's
// centre line from the boss on the axis; the scroll at the bar's end. Layers: staff (lathe facets) > grain streaks
// (clipped to the staff) > ferrule (lathe) and its rust flakes > the ferrule's lit lower edge > nails > bar (slices,
// rust flakes, the bright wear inside the crook) > lit arrises along the bar.
def('rl_wayfarers_lantern_hook', { size: 0.17, Yc: 0.07, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(961), pose = { yaw: 24, tilt: -14, roll: -36 }, W = p => V.rot(p, pose), O = q(0.0, 0.07), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -(y + 0.03) * u, z * u]), k = 1 / (0.01 * u), lineH = pts => line3(pts.map(([x, y, z]) => [x, y + 0.03, z]), W, u, 10);
  const Rs = 0.0125, y0 = -0.112;
  // ---- the staff: ash in soft-edged cel bands (as the passed turned props: the rope pin), the grain along it (noise
  // stretched along its length), darker and polished toward the top
  const ASH = [[0, '#22180e'], [0.3, '#4a3a26'], [0.5, '#746044'], [0.7, '#9c8662'], [0.88, '#bca67e'], [1, '#ccb890']];
  const yEnd = a => y0 + 0.009 * noise2(Math.cos(a) * 2.2 + 4, Math.sin(a) * 2.2, 964) + 0.006 * Math.pow(Math.abs(Math.sin(a * 1.5 + 0.4)), 3);
  const rs = (y, a) => Rs * (1 + 0.025 * Math.sin(a * 2 + 1) + 0.02 * noise2(y * 60, a, 963)) * Math.sqrt(clamp((y - yEnd(a)) / 0.0016));
  const staffCol = (n, a, y, p) => { const l = K.lumOf(n), l0 = l * 0.95, kq = l0 * 5, lq = (Math.floor(kq) + sstep(sstep(sstep(kq - Math.floor(kq))))) / 5, gr = noise2(a * 7, y * 30, 965), gr2 = noise2(a * 19, y * 9, 966); let c = ramp(ASH, lq * 0.8 + l0 * 0.2);
    c = mix(c, gr > 0.5 ? '#c4b494' : '#1e160c', Math.abs(gr - 0.5) * 0.6); if (gr2 > 0.74) c = mix(c, '#1e160c', (gr2 - 0.74) * 1.6);
    const hand = clamp((y + 0.06) / 0.04); c = mix(c, l > 0.7 ? '#a08a64' : '#2e2216', hand * 0.3);
    // the broken end: torn fibres, pale splinter faces and dark gaps
    if (y < yEnd(a) + 0.0016) { const fb = noise2(a * 30, y * 400, 968); c = mix(c, fb > 0.5 ? '#bca884' : '#140e08', 0.35 + Math.abs(fb - 0.5) * 0.8); }
    return c; };
  const staff = lathe3(L, (y, a) => rs(y, a), y0, -0.0285, 200, 160, (n, a, y) => staffCol(n, a, y, null));
  mesh(f, O, staff.quads, { ink: 5.5 });
  // grain streaks: fine lines along the staff of different length and tone, on the side toward us (never a comb: their
  // angles round the staff and their lengths vary)
  { let g = ''; const hull = SO.pd(convexHull(staff.quads.filter(qd => qd.n[2] > 0).flatMap(qd => qd.p.map(P))));
    for (let i = 0; i < 34; i++) { const a = Math.PI * (0.1 + 0.8 * rn()), ya = y0 + 0.003 + rn() * 0.075, len = 0.008 + rn() * rn() * 0.05, pts = [];
      for (let j = 0; j <= 10; j++) { const y = Math.min(-0.03, ya + len * j / 10), aa = a + 0.012 * Math.sin(j * 0.5 + i); pts.push(P(L(Math.cos(aa) * (rs(y, aa) + 0.0001), y, Math.sin(aa) * (rs(y, aa) + 0.0001)))); }
      const nC = W([Math.cos(a), 0, Math.sin(a)]); if (nC[2] < 0.2) continue;
      g += `<path d="${SO.sm(pts, false)}" stroke="${rn() < 0.65 ? '#1e140a' : '#cbbb9a'}" stroke-width="${SO.w(0.6 + rn() * rn() * 1.6)}" fill="none" stroke-linecap="round" opacity="${f1(0.25 + rn() * 0.35)}"/>`; }
    f.raw(`<g ${SO.clipTo(f, hull)}>${g}</g>`); }
  // ---- the ferrule: an iron sleeve over the staff's top 3 cm, a lit top edge, closed by a low boss
  const io = { k, rust: 0.3, seed: 967, dark: 0.15, rustLift: 0.4, ragged: 0.4, lift: 0.35 }, ro = { ...io, rng: rn, flakes: 0.12, cluster: true, edgePits: true };
  const fProf = curve([[-0.032, Rs + 0.0003], [-0.0312, Rs + 0.0016], [-0.016, Rs + 0.0017], [-0.003, Rs + 0.0016], [-0.0012, Rs + 0.0012], [0.0, Rs * 0.75], [0.0022, Rs * 0.52], [0.0038, 0.0055], [0.0046, 0.0046]]);
  const fer = lathe3(L, (y) => fProf(y), -0.032, 0.0046, 140, 70, (n, a, y) => ironCol(n, L(Math.cos(a) * fProf(y), y, Math.sin(a) * fProf(y)), io));
  mesh(f, O, fer.quads, { ink: 5 });
  { let fl = ''; for (const qd of fer.quads) if (qd.n[2] > 0.15) fl += rustFlakes(qd.p.map(P), qd.n, qd.p[0], ro); f.raw(fl); }
  // the ferrule's lower edge (a lit lip toward the key where the sleeve ends on the wood)
  { const pts = Array.from({ length: 40 }, (_, i) => { const a = Math.PI * 0.3 + i / 39 * Math.PI * 0.9; return P(L(Math.cos(a) * (Rs + 0.0018), -0.0316, Math.sin(a) * (Rs + 0.0018))); }); f.raw(`<path d="${SO.sm(pts, false)}" stroke="#a8b0b6" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.7"/>`); }
  // the nails: two domed heads through the sleeve into the wood, each on the surface at its own angle and height
  for (const [a, y, r] of [[1.75, -0.012, 0.0024], [1.05, -0.024, 0.0019]]) { const nC = W([Math.cos(a), 0, Math.sin(a)]); if (nC[2] < 0.25) continue;
    const c = P(L(Math.cos(a) * (Rs + 0.0019), y, Math.sin(a) * (Rs + 0.0019))), rr = r * u, e = 0.5 + 0.5 * nC[2], id = `rl9nh${f.o.seed}_${(f._rl9nh = (f._rl9nh || 0) + 1)}`;
    f.defs.push(`<radialGradient id="${id}" cx="0.34" cy="0.3" r="0.85"><stop offset="0" stop-color="#c8ced2"/><stop offset="0.45" stop-color="#5a5e62"/><stop offset="1" stop-color="#1e2022"/></radialGradient>`);
    f.raw(`<ellipse cx="${f1(c[0] + rr * 0.25)}" cy="${f1(c[1] + rr * 0.3)}" rx="${f1(rr * e)}" ry="${f1(rr)}" fill="#3a2214" opacity="0.6"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rr * e)}" ry="${f1(rr)}" fill="url(#${id})" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`);
    let fl = ''; for (let i = 0; i < 3; i++) { const cc = [c[0] + (rn() - 0.5) * rr, c[1] + (rn() - 0.5) * rr]; fl += `<path d="${SO.pd(blob(rn, cc, rr * 0.25, 0.6, rn() * 3, 6))}" fill="${rn() < 0.5 ? '#5a3018' : '#8a5030'}" opacity="0.85"/>`; } f.raw(fl); }
  // ---- the bar: up from the boss, round the crook, down to the drop, out into the scroll (square, drawn out thinner)
  const cr = 0.019, cx = cr, cyc = 0.042, path = [[0, 0.003, 0], [0.0, 0.02, 0], [0.0005, 0.032, 0]];
  for (let i = 0; i <= 14; i++) { const th = Math.PI - i / 14 * (Math.PI + 0.25); path.push([cx + Math.cos(th) * cr, cyc + Math.sin(th) * cr, 0]); }
  path.push([cx + cr * 1.0, cyc - cr * 0.75, 0], [cx + cr * 1.08, cyc - cr * 1.1, 0]);
  for (let i = 1; i <= 8; i++) { const th = Math.PI - i / 8 * Math.PI * 1.35, sr = 0.0034; path.push([cx + cr * 1.08 + sr + Math.cos(th) * sr, cyc - cr * 1.1 + Math.sin(th) * sr * 0.95 - 0.0006 * i / 8, 0.0004 * i / 8]); }
  const BL = lineH(path), half = s => (0.0042 - 0.0018 * Math.pow(s, 0.8)) * u, ph0 = 0.2;
  const sq = ph => { const c = Math.abs(Math.cos(ph - ph0)), s2 = Math.abs(Math.sin(ph - ph0)); return 1 / Math.pow(Math.pow(c, 7) + Math.pow(s2, 7), 1 / 7); };
  const S = scene();
  tube3d(f, S, O, s => BL.at(s), (s, ph) => half(s) * sq(ph) * (1 + 0.05 * (noise2(s * 25, Math.floor((ph - ph0) / 1.5708 + 8), 969) - 0.5)), (n, s, ph, p) => { let c = ironCol(n, p, io); const l = K.lumOf(n); if (s > 0.3 && s < 0.62 && ph > 2.4 && ph < 4.2 && l > 0.45) c = mix(c, '#aab2b8', 0.5); return c; }, { ns: 260, np: 40, ref: () => W([0, 0, 1]), ink: 5, flake: (pts2, n, p) => rustFlakes(pts2, n, p, ro) });
  S.flush();
  // the arrises that face the key: a hard pale line, broken where rust covers them (along the bar's lit edge)
  { let g = '', run = []; const out = () => { if (run.length > 4) g += `<path d="${SO.sm(run, false)}" stroke="#e4e8ea" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.8"/>`; run = []; };
    for (let i = 2; i < 120; i++) { const s = i / 120, p0 = BL.at(s), p1 = BL.at(Math.min(1, s + 0.004)), T = V.norm(V.sub(p1, p0)), N1 = V.norm(V.cross(T, W([0, 0, 1]))), N2 = V.cross(T, N1);
      let best = null, bl = 0; for (let c = 0; c < 4; c++) { const ph = ph0 + Math.PI / 4 + c * Math.PI / 2, nn = V.add(V.mul(N1, Math.cos(ph)), V.mul(N2, Math.sin(ph))), l = K.lumOf(nn); if (l > bl && nn[2] > 0.1) { bl = l; best = V.add(p0, V.mul(nn, half(s) * 1.35)); } }
      if (best && bl > 0.72 && rustAt(best, [0, 0, 1], io) < 0.05) run.push(P(best)); else out(); } out(); f.raw(g); }
  return { noFx: true };
} });


// ---- CARTOGRAPHER'S NEEDLE (Common: elite rooms show on the map from the start). A brass compass needle on a pin, a
// scrap of map stuck to it. No compass-rose glyph and no ring round a centre: the needle is a long lozenge balanced on
// its pin, the map a torn scrap with a coastline, a river and a few hill marks.
// 3D (rule 7): a torn scrap of parchment map 4.2 x 3.1 cm lying on the table, its edges ragged (the near left corner
// torn away), its far right corner curling up a little, a fold crease across it; inked with a coastline (the sea side
// hatched with short strokes of different length over a faint wash, so the paper keeps one value and reads flat), a
// river wandering inland, four hill marks each its own size and slant, and a dashed road that breaks irregularly. A
// polished steel pin (1.5 mm) is pushed through the scrap into the table, the paper pressed into a dimple round it (a
// pale torn lip in front of its foot, a dark gap at the hole), and stands 2.2 cm tall, its shadow on the map. On its
// point balances a compass needle 7.6 cm long and 1.3 cm wide at its waist: a diamond whose halves each have two facets
// meeting in a raised ridge, the north half blued steel, the south half brass. Each facet is a gradient from the cap to
// its tip (brass bright by the cap and darker toward the point; the blued steel's lit facet lifted well above the panel,
// its shade facet dark with a darker reflection band at its edge), a hard streak along each ridge and a short hard
// specular on the brass by the cap. A small domed brass pivot cap on a collar rides on the pin's point. The needle lies
// level, swung 42 degrees so it crosses the sheet on a falling diagonal, both tips out over the table; its faint shadow
// lies on the map. Camera well above (tilt 46), turned 20 degrees.
// Anchors: the map's surface (s, t) -> world height field (flat, the dimple at the hole, the curl at its far right
// corner); every ink line laid in (s, t) and mapped through the surface; the pin from the dimple's floor straight up;
// the cap on the pin's tip, the needle centred under the cap, level; the shadows laid on the map. Layers: map (ink
// underlay, facets, clipped to the torn outline) > ink work and crease > pin shadow > dimple and hole > needle shadow >
// pin and the torn lip over its foot > needle (edge walls, facets, reflection bands, ridge streaks, specular, waist and
// outline) > cap.
def('rl_cartographers_needle', { size: 0.075, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(971), pose = { yaw: 20, tilt: 46, roll: 0 }, W = p => V.rot(p, pose), O = q(0.0, 0.02), P = p => [O[0] + p[0], O[1] + p[1]];
  const Cw = p => W([p[0] * u, -p[1] * u, p[2] * u]);
  const MW = 0.042, MH = 0.031, hs = 0.46, ht = 0.5;
  // ---- the map: a height field over (s, t) in [0, 1]^2 (s along x, t along z), a ragged outline, the far right curl
  const curl = (s, t) => { const d = Math.max(0, (s - 0.62) / 0.38 + (0.38 - t) / 0.38 - 0.55); return 0.0034 * d * d * 1.6; };
  // the puncture: the paper pressed down into a small dimple round the pin and cockled in two short ridges either side
  const dip = (s, t) => { const ds = (s - hs) * MW, dt = (t - ht) * MH, r = Math.hypot(ds, dt), an = Math.atan2(dt, ds); return -0.0011 * Math.exp(-Math.pow(r / 0.0026, 2)) + 0.00045 * Math.exp(-Math.pow(r / 0.006, 2)) * Math.pow(Math.abs(Math.cos(an - 0.5)), 6); };
  const mapP = (s, t) => [(s - 0.5) * MW + 0.003, 0.0004 * Math.sin(s * 7 + t * 3) + curl(s, t) + dip(s, t), (t - 0.5) * MH + 0.004];
  // the torn outline in (s, t): each edge wanders (paper torn by hand) with fine fibrous jags, the far right corner
  // curled, the near left corner torn away
  const tear = (i, n, sd, amp) => amp * ((noise2(i / n * 5, 1, sd) - 0.5) * 1.6 + (noise2(i / n * 23, 2, sd) - 0.5) * 0.7 + (hash3(i, 3, 1, sd) - 0.5) * 0.35);
  const ol = [], NE = 40;
  for (let i = 0; i < NE; i++) ol.push([0.03 + 0.94 * i / NE, 0.04 + tear(i, NE, 973, 0.05)]);
  for (let i = 0; i < NE; i++) ol.push([0.97 + tear(i, NE, 974, 0.035), 0.04 + 0.92 * i / NE]);
  for (let i = 0; i < NE; i++) { const s = 0.97 - 0.94 * i / NE; ol.push([s, 0.96 + tear(i, NE, 975, 0.05) - (s < 0.2 ? (0.2 - s) * 0.9 : 0)]); }
  for (let i = 0; i < NE; i++) { const t = 0.96 - 0.92 * i / NE; ol.push([0.03 + tear(i, NE, 976, 0.04) + (t > 0.78 ? (t - 0.78) * 0.9 : 0), t]); }
  const inMap = (s, t) => { let c = false; for (let i = 0, j = ol.length - 1; i < ol.length; j = i++) { const [si, ti] = ol[i], [sj, tj] = ol[j]; if ((ti > t) !== (tj > t) && s < (sj - si) * (t - ti) / (tj - ti) + si) c = !c; } return c; };
  const NX = 110, NT = 80, quads = [], up = V.norm(V.sub(Cw([0, 1, 0]), Cw([0, 0, 0])));
  const PARCH = [[0, '#34302a'], [0.35, '#6e6658'], [0.6, '#a49c86'], [0.8, '#c4bca4'], [0.95, '#dcd6c2']];
  const olD = SO.pd(ol.map(([s, t]) => P(Cw(mapP(s, t)))));
  for (let i = 0; i < NX; i++) for (let j = 0; j < NT; j++) { const s0 = i / NX, s1 = (i + 1) / NX, t0 = j / NT, t1 = (j + 1) / NT;
    let any = false; for (const [s, t] of [[s0, t0], [s1, t0], [s1, t1], [s0, t1], [(s0 + s1) / 2, (t0 + t1) / 2]]) if (inMap(s, t)) { any = true; break; } if (!any) continue;
    const pp = [[s0, t0], [s1, t0], [s1, t1], [s0, t1]].map(([s, t]) => Cw(mapP(s, t))); let n = V.norm(V.cross(V.sub(pp[1], pp[0]), V.sub(pp[3], pp[0]))); if (V.dot(n, up) < 0) n = V.mul(n, -1);
    const sm = (s0 + s1) / 2, tm = (t0 + t1) / 2, l = K.lumOf(n), edge = Math.min(sm, 1 - sm, tm, 1 - tm);
    let c = ramp(PARCH, 0.3 + 0.62 * l); const st = noise2(sm * 5, tm * 5, 978); c = mix(c, '#7a6440', clamp((st - 0.6) * 2.5) * 0.35); c = mix(c, '#5a4a34', clamp(1 - edge / 0.12) * 0.35);
    const gr = noise2(sm * 60, tm * 60, 979); c = mix(c, gr > 0.5 ? '#f0e4c4' : '#7a6440', Math.abs(gr - 0.5) * 0.18);
    quads.push({ p: pp, n, z: pp[0][2], col: c, s: sm, t: tm }); }
  f.raw(`<path d="${olD}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(8.4)}" stroke-linejoin="round"/>`);
  f.raw(`<g ${SO.clipTo(f, olD)}>`);
  mesh(f, O, quads, { noInk: true, blur: SO.w(0.6) }); f.raw('</g>');
  // ---- ink work on the map (laid in (s, t), mapped through the surface), clipped to the map
  const M = (s, t) => P(Cw(V.add(mapP(s, t), [0, 0.00008, 0])));
  { const clip = olD; let g = '';
    const inkL = (pts, w, col = '#2a1c10', op = 0.85) => `<path d="${SO.sm(pts.map(([s, t]) => M(s, t)), false)}" stroke="${col}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
    // the coastline: a wandering line from the left edge across to the bottom right; the sea below it, hatched along the
    // shore with short strokes of different length and spacing
    const coast = crPath([[0.02, 0.5], [0.12, 0.56], [0.2, 0.5], [0.3, 0.6], [0.36, 0.7], [0.46, 0.66], [0.55, 0.78], [0.64, 0.74], [0.72, 0.86], [0.82, 0.88], [0.92, 0.98]], 6);
    g += inkL(coast, 3.4);
    for (let i = 2; i < coast.length - 2; i += 2) { if (rn() < 0.22) continue; const [s, t] = coast[i], [s2, t2] = coast[i + 1], dx = s2 - s, dt = t2 - t, l = Math.hypot(dx, dt) || 1, nx = -dt / l, nt = dx / l, off = 0.014 + rn() * 0.01, len = 0.018 + rn() * 0.03;
      g += inkL([[s + nx * off, t + nt * off], [s + nx * off + dx / l * len, t + nt * off + dt / l * len]], 1 + rn() * 0.6, '#3a2a18', 0.55 + rn() * 0.3); }
    // the sea: a faint grey-green wash below the coast (the paper keeps one value, so it reads flat)
    { const sea = [...coast, [0.98, 1.02], [-0.02, 1.02], [-0.02, coast[0][1]]]; g += `<path d="${SO.sm(sea.map(([s2, t2]) => M(s2, t2)))}" fill="#4a5a52" opacity="0.12"/>`; }
    // a river from the coast inland, thinning
    g += inkL(crPath([[0.46, 0.66], [0.44, 0.56], [0.5, 0.46], [0.47, 0.36], [0.55, 0.26], [0.6, 0.16]], 6), 1.6, '#2a1c10', 0.75);
    // hill marks: each a little peak with its shaded side hatched, of its own size and slant
    for (const [s, t, sz, sl] of [[0.18, 0.28, 0.05, 0.1], [0.27, 0.2, 0.038, -0.15], [0.74, 0.36, 0.045, 0.2], [0.82, 0.5, 0.032, -0.05]]) {
      g += inkL([[s - sz * 0.6, t + sz * 0.3], [s + sl * sz, t - sz * 0.45], [s + sz * 0.55, t + sz * 0.28]], 1.6);
      g += inkL([[s + sl * sz + sz * 0.08, t - sz * 0.28], [s + sz * 0.3, t + sz * 0.2]], 1, '#3a2a18', 0.6); }
    // a road: dashes along a curve, each its own length and gap (broken irregularly, never an even row)
    { const rd = arcOf(crPath([[0.06, 0.2], [0.2, 0.4], [0.34, 0.38], [0.5, 0.46]], 8)); let x = 0.02; while (x < 0.96) { const ln = 0.03 + rn() * 0.05; g += inkL([rd.at(x), rd.at(Math.min(1, x + ln * 0.5)), rd.at(Math.min(1, x + ln))], 1.2, '#4a3420', 0.7); x += ln + 0.025 + rn() * 0.05; } }
    // the fold crease: a pale ridge line with a soft shadow beside it
    g += inkL([[0.6, 0.02], [0.58, 0.5], [0.61, 0.98]], 2.4, '#f4e8c8', 0.55) + inkL([[0.605, 0.02], [0.588, 0.5], [0.617, 0.98]], 1.6, '#5a4428', 0.35);
    f.raw(`<g ${SO.clipTo(f, clip)}>${g}</g>`); }
  // ---- the pin: pushed through the scrap at its dimple and on into the table, standing 2.2 cm; the needle on its point
  const hole = mapP(hs, ht), tip = V.add([hole[0], 0, hole[2]], [0, 0.022, 0]);
  // the pin's shadow on the map: from its foot away from the key (down and right), thinning and fading
  { const a0 = M(hs, ht), a1 = M(hs + 0.3, ht + 0.22); f.raw(`<g ${SO.clipTo(f, olD)}><path d="M${f1(a0[0])} ${f1(a0[1])} L${f1(a1[0])} ${f1(a1[1])}" stroke="#2a1c0e" stroke-width="${SO.w(3)}" stroke-linecap="round" opacity="0.4" filter="url(#${blurF(f, SO.w(1.2), 'ps')})"/></g>`); }
  // the dimple round the hole: its far wall (upper left) in shade, its near wall catching the key, the hole's dark gap
  const hc = M(hs, ht), hr0 = 0.0012 * u;
  { const bl = blurF(f, SO.w(1.6), 'dm'); f.raw(`<g ${SO.clipTo(f, olD)}><ellipse cx="${f1(hc[0] - hr0 * 0.7)}" cy="${f1(hc[1] - hr0 * 0.45)}" rx="${f1(hr0 * 2.6)}" ry="${f1(hr0 * 1.3)}" fill="#3a2c18" opacity="0.5" filter="url(#${bl})"/><ellipse cx="${f1(hc[0] + hr0 * 1.2)}" cy="${f1(hc[1] + hr0 * 0.7)}" rx="${f1(hr0 * 2)}" ry="${f1(hr0 * 0.9)}" fill="#fff4d8" opacity="0.4" filter="url(#${bl})"/></g>`);
    f.raw(`<path d="${SO.pd(blob(rn, hc, hr0 * 1.1, 0.55, 0.2, 9, 0.3))}" fill="#14100a"/>`); }
  // the needle: a long diamond in its own frame (x along it, y across), level at the cap's height, swung psi; each
  // half two facets meeting in a ridge along its length (the ridge 0.8 mm proud of the edges)
  const psi = -42 * Math.PI / 180, nC = V.add(tip, [0, -0.0008, 0]), E1 = [Math.cos(psi), 0, -Math.sin(psi)], E2 = [Math.sin(psi), 0, Math.cos(psi)], NN = [0, 1, 0];
  const Lc = 0.038, Wd = 0.0064, th = 0.0006, hr = 0.0022;
  const N3 = (x, y, h = 0) => V.add(nC, V.add(V.mul(E1, x), V.add(V.mul(E2, y), V.mul(NN, h))));
  const Wn = ([a, b, c]) => Cw(V.add(nC, V.add(V.mul(E1, a / u), V.add(V.mul(E2, -b / u), V.mul(NN, c / u)))));
  const poly = [[-Lc, 0], [0, -Wd], [Lc, 0], [0, Wd]].map(([x, y]) => [x * u, y * u]);
  // the needle's shadow on the map (projected straight down and pushed away from the key), clipped to the map
  { const sh = [[-Lc, 0], [0, -Wd], [Lc, 0], [0, Wd]].map(([x, y]) => { const w3 = N3(x, -y); return P(Cw([w3[0] + 0.007, 0.0002, w3[2] + 0.005])); });
    f.raw(`<g ${SO.clipTo(f, olD)}><path d="${SO.pd(sh)}" fill="#2a1c0e" opacity="0.22" filter="url(#${blurF(f, SO.w(2.4), 'ns')})"/></g>`); }
  // the pin: polished steel, a thin rod from the dimple's floor tapering to its point under the cap
  { const S = scene(), pl = arcOf([Cw(V.add(hole, [0, -0.0004, 0])), Cw(V.add(hole, [0, 0.012, 0])), Cw(tip)]);
    const T = tube3d(f, S, O, s => pl.at(s), (s) => 0.00075 * u * (s < 0.86 ? 1 : 1 - (s - 0.86) / 0.14 * 0.75), (n, s, ph, p) => mix(envCol(n, STEEL), K.lumOf(n) > 0.6 ? '#c8d0d6' : '#2a3036', 0.35), { ns: 40, np: 20, ref: () => W([0, 0, 1]), noInk: true }); tubeInk(f, T, 2.4); S.flush();
    // the torn paper lip pushed down round the shank, in front of its foot: a pale ragged rim with a dark edge under it
    const lip = Array.from({ length: 11 }, (_, i) => { const an = Math.PI * 0.08 + i / 10 * Math.PI * 0.84, rr = hr0 * (1.25 + 0.25 * (hash3(i, 2, 1, 981) - 0.5)); return [hc[0] + Math.cos(an) * rr, hc[1] + Math.sin(an) * rr * 0.55]; });
    const lipIn = lip.map(([x, y]) => [hc[0] + (x - hc[0]) * 0.55, hc[1] + (y - hc[1]) * 0.55 - hr0 * 0.15]);
    f.raw(`<path d="${SO.sm([...lip, ...lipIn.reverse()])}" fill="#d8caa4" stroke="#2a1e10" stroke-width="${SO.w(1)}"/>`); }
  // the plate's edge walls (its thickness), then the four facets of the top
  const BLUE = { smooth: true, specAt: 0.9, sky: '#5a6a88', sky2: '#8e9cc0', mid: '#283044', hor: '#0c0e16', gnd: '#1a1e2c', gnd2: '#222838', spec: '#e8f0ff' };
  plate3d(f, O, poly, th * u, 0.0001 * u, Wn, (n, kd, fc) => { const north = fc.i === 0 || fc.i === 3; return mix(envCol(n, north ? BLUE : BRASS), '#0c0a06', kd === 'wall' ? 0.35 : 0.1); }, { ink: 4 });
  { const z0 = th * 0.5, ridgeA = N3(-Lc, 0, z0), ridgeB = N3(Lc, 0, z0), mid = N3(0, 0, z0 + hr), wL = N3(0, -Wd, z0), wR = N3(0, Wd, z0);
    const facets = [[ridgeA, mid, wL, 'n'], [ridgeA, wR, mid, 'n'], [ridgeB, wL, mid, 's'], [ridgeB, mid, wR, 's']];
    let g = '';
    for (const [p0, p1, p2, half] of facets) { let n = V.norm(V.cross(V.sub(Cw(p1), Cw(p0)), V.sub(Cw(p2), Cw(p0)))); if (n[1] > 0) n = V.mul(n, -1);
      const l = K.lumOf(n), lit = l > 0.5, pts = [p0, p1, p2].map(pp => P(Cw(pp))), gA = P(Cw(mid)), gB = P(Cw(p0)), gid = `rl9nf${f.o.seed}_${(f._rl9nf = (f._rl9nf || 0) + 1)}`;
      // each facet a gradient from the cap out to its tip: brass bright by the cap and darker toward the point (its
      // shade facet toward the alms-dish shade); blued steel lifted well above the panel on its lit facet (cool, pre-
      // compensated for the warm grade), its shade facet dark with a darker reflection band toward the edge
      const stops = half === 's' ? (lit ? [['#e8cc84', 0], ['#b8913e', 0.45], ['#7a5a1e', 1]] : [['#5e4618', 0], ['#3a2a0c', 0.6], ['#241806', 1]])
        : (lit ? [['#9aacd0', 0], ['#7486ac', 0.5], ['#56668a', 1]] : [['#2a3246', 0], ['#181e2c', 0.6], ['#10141e', 1]]);
      f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(gA[0])}" y1="${f1(gA[1])}" x2="${f1(gB[0])}" y2="${f1(gB[1])}">${stops.map(([c2, o2]) => `<stop offset="${o2}" stop-color="${c2}"/>`).join('')}</linearGradient>`);
      g += `<path d="${SO.pd(pts)}" fill="url(#${gid})" stroke="url(#${gid})" stroke-width="${SO.w(0.8)}" stroke-linejoin="round"/>`;
      // the shade facet: a dark reflection band along its outer edge (from the tip to the waist corner)
      if (!lit) { const eo = [p1 === mid ? p2 : p1, p0].map(pp => P(Cw(pp))), cc = P(Cw(V.mul(V.add(V.add(p0, p1), p2), 1 / 3))), ei = eo.map(([x, y]) => [x + (cc[0] - x) * 0.28, y + (cc[1] - y) * 0.28]);
        g += `<path d="${SO.pd([...eo, ...ei.reverse()])}" fill="#060708" opacity="0.45"/>`; } }
    // the ridges: a hard bright streak along each half's ridge (the lit facet meeting the shade), from near the cap
    // toward the tip, and a short hard specular on the brass by the cap
    { const rs = (pa, k0, k1) => [P(Cw(V.add(V.mul(pa, k0), V.mul(mid, 1 - k0)))), P(Cw(V.add(V.mul(pa, k1), V.mul(mid, 1 - k1))))];
      const [a0, a1] = rs(ridgeA, 0.12, 0.88), [b0, b1] = rs(ridgeB, 0.1, 0.85), [c0, c1] = rs(ridgeB, 0.14, 0.34);
      g += `<path d="M${f1(a0[0])} ${f1(a0[1])} L${f1(a1[0])} ${f1(a1[1])}" stroke="#e4ecfa" stroke-width="${SO.w(2.2)}" stroke-linecap="round"/>`;
      g += `<path d="M${f1(b0[0])} ${f1(b0[1])} L${f1(b1[0])} ${f1(b1[1])}" stroke="#fff4d4" stroke-width="${SO.w(1.6)}" stroke-linecap="round" opacity="0.85"/>`;
      g += `<path d="M${f1(c0[0])} ${f1(c0[1])} L${f1(c1[0])} ${f1(c1[1])}" stroke="#ffffff" stroke-width="${SO.w(4)}" stroke-linecap="round"/>`; }
    // the waist line where the blued half meets the brass, and the outline of the top
    g += `<path d="${SO.pd([wL, mid, wR].map(pp => P(Cw(pp))), false)}" stroke="#14120c" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.8"/>`;
    g += `<path d="${SO.pd([ridgeA, wL, ridgeB, wR].map(pp => P(Cw(pp))))}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/>`;
    f.raw(g); }
  // the pivot cap: a small domed brass cap on a short collar at the needle's centre, riding on the pin's point; lit on
  // its upper left with a hard spec, no ring
  { const cp = curve([[0, 0.0022], [0.0006, 0.0022], [0.0009, 0.0019], [0.0016, 0.0017], [0.0024, 0.0012], [0.003, 0.0006], [0.0033, 0.0001]]);
    const Lk = (x, y, z) => Cw(V.add(nC, [x, y + th * 0.5 + hr, z])), cap = lathe3(Lk, (y) => cp(y), 0, 0.0033, 60, 20, (n) => { const l = K.lumOf(n); return l > 0.9 ? '#fff6dc' : mix(envCol(n, BRASS), l > 0.5 ? '#c4b07a' : '#4a3e22', 0.4); });
    mesh(f, O, cap.quads, { ink: 2 }); }
  return { noFx: true };
} });
