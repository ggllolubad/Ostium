// Batch 10 relics: Pry-Bar Tip, Bounty Ribbon, Moneylender's Scale, Hair Shirt, Weeping Icon, Gambler's Teeth and
// Martyr's Chain (general relics: a thief's broken bar, a hunter's bounty token, a lender's balance, a penitent's shirt,
// a weeping saint, a gambler's stake of teeth and a martyr's broken fetter). Built as the batch-1 to batch-8 examples
// are: each object made real in 3D (camera space px: x right, y down, z toward the camera), lit by the key light (upper
// left, toward us) and projected; polished metal coloured by what it reflects (K.envCol); old iron in a soft, broken
// tone with rust drawn as ink-grain flakes (F34); cloth, hair, wax, wood and bone shaded by their real normals with
// their own grain. Every relic is turned off straight-on.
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
const blurF = (f, sd, tag = 'b') => { const id = `rl10${tag}${f.o.seed}_${(f._rl10b = (f._rl10b || 0) + 1)}`; f.defs.push(`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`); return id; };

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
  for (const qd of vis.sort((a, b) => a.z - b.z)) { const d = SO.pd(qd.p.map(P)); g += `<path d="${d}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.3)}" stroke-linejoin="round"/>`; }
  // o.blur: soften the facets (px) inside the silhouette (clipped to the facets' union), never the ink
  if (o.blur) { const id = `rl10mc${f.o.seed}_${(f._rl10mc = (f._rl10mc || 0) + 1)}`, fid = blurF(f, o.blur, 'mb'); f.defs.push(`<clipPath id="${id}">${vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`); g = `<g clip-path="url(#${id})"><g filter="url(#${fid})">${g}</g></g>`; }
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
  const cid = `rl10gc${f.o.seed}_${(f._rl10g = (f._rl10g || 0) + 1)}`, fid = cid + 'f', fid2 = cid + 'g', bb = K.E.bbox(qs.flatMap(qd => qd.p.map(P)));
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


// a chain link (from the batch-7 file): an oval of round wire about centre c (camera px), long axis d and the link's
// plane normal pn (unit camera vectors), half-length hl, half-width hw, wire radius wr (px), drawn into scene S
function link3(f, S, O, c, d, pn, hl, hw, wr, col, o = {}) {
  const e = V.norm(V.cross(pn, d)), st = hl - hw;
  // the centre line: a stadium (two straights, two half circles), s 0..1 round it
  const per = 4 * st + 2 * Math.PI * hw, C = s => { let x = ((s % 1) + 1) % 1 * per;
    if (x < 2 * st) return V.add(c, V.add(V.mul(d, -st + x), V.mul(e, hw))); x -= 2 * st;
    if (x < Math.PI * hw) { const a = x / hw; return V.add(c, V.add(V.mul(d, st + Math.sin(a) * hw), V.mul(e, Math.cos(a) * hw))); } x -= Math.PI * hw;
    if (x < 2 * st) return V.add(c, V.add(V.mul(d, st - x), V.mul(e, -hw))); x -= 2 * st;
    const a = x / hw; return V.add(c, V.add(V.mul(d, -st - Math.sin(a) * hw), V.mul(e, -Math.cos(a) * hw))); };
  return tube3d(f, S, O, C, (s) => wr * (o.rad ? o.rad(s) : 1), col, { ns: o.ns || 48, np: o.np || 14, ref: () => pn, ink: o.ink || 2.6, back: o.back ?? (o.ink ? 0.5 : 2), flake: o.flake });
}


// texPlate (from the batch-4 file): // a forged iron plate with holes, textured: plate3d for the solid (walls, bevels), its front face covered by a grid of
// small quads coloured per point by col(n, p3) (n: the front's normal tipped by the hammering), clipped to the front;
// holes cut through everything by a mask, each showing its inner wall (the far wall seen through it) and a lit lower
// lip. outer, holes: local px outlines (x right, y UP), outer counter-clockwise. o.bevel(n, p) colours the bevels.
function texPlate(f, O, W, outer, holes, th, bev, col, o = {}) {
  const mid = `rl10pm${f.o.seed}_${(f._rl10pm = (f._rl10pm || 0) + 1)}`, P = p => [O[0] + p[0], O[1] + p[1]], zf = th / 2;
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

// a hard spec line along a polished or worn crown, drawn per facet inside tube3d's flake hook (so it keeps the facet's
// depth): where a facet faces the key's half-vector closely, the segment along its middle in the tube's direction
const HV = V.norm(V.add(K.L3, [0, 0, 1]));
function specSeg(pts2, n, thr = 0.94, col = '#eef1f3', w = 1.8) { const h = V.dot(V.norm(n), HV); if (h < thr || n[2] < 0.1) return '';
  const a = [(pts2[0][0] + pts2[3][0]) / 2, (pts2[0][1] + pts2[3][1]) / 2], b = [(pts2[1][0] + pts2[2][0]) / 2, (pts2[1][1] + pts2[2][1]) / 2], k = clamp((h - thr) / (1 - thr));
  return `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${mix('#9aa2a8', col, k)}" stroke-width="${SO.w(w * (0.6 + 0.6 * k))}" stroke-linecap="round"/>`; }
// ---- helpers for this batch
// a fracture face: the section of a tube at slice i, pushed out along -T (or +T) by a rough, crystalline relief; drawn as
// fan quads from its centre (camera px about O). Returns quads (normals facing out of the break).
function breakFace(tb, i, sgn, rough, seed, NP = 36, NR = 8) {
  const F = tb.FR[i], out = V.mul(F.T, sgn), cen = F.c, q = [];
  const h = (ph, r) => rough * (0.35 * (noise2(Math.cos(ph) * 2.2 + 5, Math.sin(ph) * 2.2 + r * 2.1, seed) - 0.5) + 0.6 * (noise2(Math.cos(ph) * 5 + 9, Math.sin(ph) * 5 + r * 4, seed + 1) - 0.5) + 0.25 * (1 - r));
  const pt = (ph, r) => { const e = V.sub(tb.pt(i, ph), cen); return V.add(V.add(cen, V.mul(e, r)), V.mul(out, h(ph, r))); };
  for (let a = 0; a < NP; a++) for (let b = 0; b < NR; b++) { const p0 = a / NP * Math.PI * 2, p1 = (a + 1) / NP * Math.PI * 2, r0 = b / NR, r1 = (b + 1) / NR;
    const p = [pt(p0, r1), pt(p1, r1), pt(p1, r0 + 1e-3), pt(p0, r0 + 1e-3)];
    let n = V.norm(V.cross(V.sub(p[2], p[0]), V.sub(p[3], p[1]))); if (V.dot(n, out) < 0) n = V.mul(n, -1);
    q.push({ p, n, z: p.reduce((s, x) => s + x[2], 0) / 4, r: (r0 + r1) / 2 }); }
  return q;
}

// ---- PRY-BAR TIP (Uncommon: hidden caches open without tools). Broken claw end of an iron pry bar, bent and scarred.
// Kept apart from the Rusted Gate Key (a long thin key, orange with rust), the Church Nail (a bent square spike with a
// head) and the Butcher's Hook (a thin black S): a SHORT, THICK hexagonal stub (1.9 cm across the flats) snapped off
// 5 cm below a tight gooseneck, the bend ending in a broad flat claw split by a V slot into two tines (the nail
// puller), the tines worn back to bright steel; the snapped end a pale grey crystalline break.
// 3D (rule 7): local metres, x right, y up, z toward the camera before the pose. The hex bar (apothem 9.5 mm, corners a
// little rounded) runs 5 cm along +x from the break at x -0.03, bends up through a 2.4 cm radius gooseneck turned 140
// degrees (so it curls up and back over the bar), flattening as it goes into a blade 8.4 mm thick; the claw is a flat
// forged plate 7.5 mm thick (bevelled edges) continuing the bend's end direction for 4.5 cm, flaring from 1.6 cm wide at
// its root to 3.2 cm, split from its end by a V slot 2.2 cm deep (the apex on its centre line) into two tines with
// slanted chisel tips; its root starts 2 mm back inside the bend's last slice, its root bevel dark with forge scale. The
// claw's flat faces lie across the bend; the pose (pitch -51, yaw 15, roll -22) turns its outer face (normal
// (0.64, 0.77, 0) local) and the break (normal -x) toward the camera while the bend still shows as a curve. Old black
// forged iron (F30): soft broken tone, each hex face a patchwork of hammer blows (each tips the normal its own way),
// hard light only on the lit arrises; rust patches with ink-grain flakes (F34) over the bar and bend, a few on the
// claw's root; six scars, long thin scrapes laid in the tube's own (s, ph) coordinates so they wrap the bar (bright bare
// steel with a fine dark edge on the upper left, tapered, each its own length and angle); the claw's face crowned a
// little across its width with four shallow hammer bruises, worn to bright steel (K.envCol) toward the tines and along
// its outer edges. The break: a pale fine-grained grey face, rough, a darker shear lip.
// Anchors: the bar and bend on the centre line C(s) and its section frame (N in the bend plane, B across it); the claw
// plate's origin on the bend's end point and its axes the bend's end tangent (x), the bend axis (y) and the outer
// normal (z); the break on slice 0. Layers: bar and bend slices (depth-sorted, ink underlay per slice, rust flakes) >
// scrapes > claw plate (walls, bevels, textured front; it is nearer the camera than the bar) > break face > arris
// highlights along the bar.
def('rl_pry_bar_tip', { size: 0.12, Yc: 0.04, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { pitch: -51, yaw: 15, roll: -22 }, W = p => V.rot(p, pose), O = q(0.0, 0.04), rng = K.rngOf(1001), P = p => [O[0] + p[0], O[1] + p[1]];
  const k = 1 / (0.009 * u), S = scene();
  // the centre line (metres): straight, then the gooseneck arc
  const R = 0.024, TURN = 140 * Math.PI / 180, x0 = -0.03, xb = 0.02, ctl = [];
  for (let i = 0; i <= 10; i++) ctl.push([x0 + (xb - x0) * i / 10, 0, 0]);
  for (let i = 1; i <= 30; i++) { const a = -Math.PI / 2 + TURN * i / 30; ctl.push([xb + R * Math.cos(a), R + R * Math.sin(a), 0]); }
  const aE = -Math.PI / 2 + TURN, dE = [-Math.sin(aE), Math.cos(aE), 0], nF = [Math.cos(aE), Math.sin(aE), 0], pE = ctl[ctl.length - 1];
  ctl.push([pE[0] + dE[0] * 0.004, pE[1] + dE[1] * 0.004, 0]);
  const cx = 0.012, cy = 0.03, M = (x, y, z) => W([(x - cx) * u, -(y - cy) * u, z * u]), A = arcOf(ctl.map(([x, y, z]) => M(x, y, z)));
  const Lb = xb - x0, La = R * TURN, Lt = Lb + La + 0.004, sB = Lb / Lt, sC = 1;
  // section: a hex (apothem a) flattening through the bend into a blade (half-thickness bt along N, half-width bw along B)
  const hex = ph => { const m = ((ph + Math.PI / 6) % (Math.PI / 3) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6; return 1 / Math.cos(m) * 0.93 + 0.07; };
  const fl = s => sstep(clamp((s - sB - 0.12) / (1 - sB - 0.12)));
  // the claw: the blade widens to 3.2 cm and thins to a chisel edge over its last 30% (a squarish section, rounded corners)
  const bwAt = s => 0.0088, btAt = s => 0.0042;
  const rad = (s, ph) => { const t = fl(s), rh = 0.0095 * hex(ph), bt = btAt(s), bw = bwAt(s), ex = s > sC ? 2 + 2 * clamp((s - sC) / 0.05) : 2, re = 1 / Math.pow(Math.pow(Math.abs(Math.cos(ph)) / bt, ex) + Math.pow(Math.abs(Math.sin(ph)) / bw, ex), 1 / ex);
    const dent = 1 - 0.05 * Math.pow(noise2(s * 40, Math.cos(ph) * 2 + Math.sin(ph), 5), 3);
    return (rh * (1 - t) + re * t) * dent * u; };
  const io = { k, rust: 0.32, seed: 1003, dark: 0.42, rustLift: 0.22, rustHi: '#7a4a30', stain: 0.04, ragged: 0.12, rustBias: (pp, nn) => -0.3 * Math.max(0, K.lumOf(nn) - 0.7) };
  const ro = Object.assign({ rng, flakes: 0.16, flakeSize: 1.1, cluster: 2, edgePits: true, lifting: true }, io);
  // hammer facets (as the Church Nail): each hex face a patchwork of flat blows, each tipping the normal its own way, so
  // the tone steps crisply along the face instead of lying as one flat strip
  const facet = (n, s, ph) => { const fi = Math.floor((ph + Math.PI / 6) / (Math.PI / 3) + 12), ci = Math.floor(s * 26 + fi * 0.37 + 0.7 * noise2(s * 8, fi, 13)); return V.norm(V.add(n, [0.34 * (hash3(ci, fi, 1, 5) - 0.5), 0.34 * (hash3(ci, fi, 2, 5) - 0.5), 0.2 * (hash3(ci, fi, 3, 5) - 0.5)])); };
  const col = (n, s, ph, p) => { let c = ironCol(s < sC ? facet(n, s, ph) : n, p, io);
    // the claw worn back to bright steel toward its tines and along its edges
    const w = clamp((s - sC - 0.02) / ((1 - sC) * 0.5)) * clamp(0.3 + 1.1 * (noise3(p[0] * k * 1.2, p[1] * k * 1.2, p[2] * k * 1.2, 9) - 0.3));
    return w > 0 ? mix(c, envCol(n, STEEL), Math.min(0.85, w)) : c; };
  const tb = tube3d(f, S, O, A.at, rad, col, { ns: 480, np: 84, ref: () => W([0, 0, 1]), ink: 5.5, relief: 1, flake: (pts2, n, p) => rustFlakes(pts2, n, p, ro) });
  S.flush();
  // gouges on the outside of the bend and on the bar: [s, ph, length (s units), angle, width]
  const GOUGES = [];
  for (let i = 0; i < 40 && GOUGES.length < 6; i++) { const s0 = 0.08 + rng() * (sC - 0.12), ph0 = rng() * Math.PI * 2, ii = Math.round(s0 * tb.NS); if (tb.nrm(ii, ph0)[2] > 0.45) GOUGES.push([s0, ph0, 0.05 + rng() * 0.09, (rng() - 0.5) * 1.2, 0.7 + rng() * 0.8]); }
  // each scar a long thin scrape along the surface (no wiggle): bare steel scraped bright, a fine dark edge on its
  // upper-left side where the groove falls into shadow; tapered at both ends, each its own length and angle
  { let g = ''; for (const [s0, ph0, ln, ang, wd] of GOUGES) { const A2 = [], B2 = [], D2 = [], sl = Math.tan(clamp(ang, -0.7, 0.7)) * 9;
      for (let j = 0; j <= 12; j++) { const t = j / 12, s = s0 + ln * t, ph = ph0 + sl * ln * t, i = Math.round(clamp(s) * tb.NS), n = tb.nrm(i, ph); if (n[2] < 0.25) continue;
        const hw = 0.022 * Math.pow(Math.sin(Math.PI * t), 0.6) * wd; A2.push(tb.P(tb.pt(i, ph - hw, -0.2))); B2.push(tb.P(tb.pt(i, ph + hw, -0.2))); D2.push(tb.P(tb.pt(i, ph - hw * 1.6, -0.2))); }
      if (A2.length > 5) g += `<path d="${SO.sm(D2, false)}" stroke="#0a0808" stroke-width="${SO.w(0.9)}" fill="none" stroke-linecap="round" opacity="0.7"/><path d="${SO.pd([...A2, ...B2.reverse()])}" fill="#b4bcc2" stroke="#b4bcc2" stroke-width="${SO.w(0.5)}" opacity="0.8"/>`; }
    f.raw(g); }
  // ---- the claw: a forged plate from the bend's end. Plate frame: x along the bend's end tangent, y along the bend axis
  // (local z), z the outer normal; its origin a little back inside the bend's last slice so the two join
  const pC = [pE[0] - dE[0] * 0.002, pE[1] - dE[1] * 0.002, 0], O2 = P(M(...pC));
  const Wp = ([a, b, c]) => { const v = [dE[0] * a + nF[0] * c, dE[1] * a + nF[1] * c, -b]; return W([v[0], -v[1], v[2]]); };
  const cl = [[-0.004, -0.0082], [0.006, -0.0112], [0.018, -0.0142], [0.034, -0.0158], [0.0425, -0.0152], [0.0445, -0.0118], [0.0432, -0.0056], [0.021, -0.0003], [0.021, 0.0003], [0.0424, 0.0058], [0.0446, 0.0112], [0.0418, 0.0151], [0.033, 0.0157], [0.018, 0.0141], [0.006, 0.0111], [-0.004, 0.0082]];
  const ux = Wp([1, 0, 0]), uy = Wp([0, -1, 0]);
  const clawCol = (n, c3) => { const a = V.dot(c3, ux) / u, b = V.dot(c3, uy) / u, p = V.add(c3, M(...pC)); let c = ironCol(n, p, Object.assign({}, io, { rust: 0.24, seed: 1005, dark: 0.42 }));
    const w = clamp((a - 0.02) / 0.02) * clamp(0.3 + 1.1 * (noise3(p[0] * k * 1.2, p[1] * k * 1.2, p[2] * k * 1.2, 9) - 0.3)) + 0.5 * clamp((Math.abs(b) - 0.011) / 0.004) * clamp((a - 0.01) / 0.02);
    return w > 0 ? mix(c, envCol(n, STEEL), Math.min(0.85, w)) : c; };
  // hammer bruises on the claw's face: shallow dents tip the face's normal (each its own size), so the tone breaks in soft patches
  const bow = (x, y) => { let dx = 0, dy = -0.5 * (y / u) / 0.015; for (const [bx, by, br, bs] of [[0.012, 0.006, 0.004, 0.5], [0.028, -0.009, 0.003, 0.6], [0.036, 0.011, 0.0025, 0.5], [0.004, -0.004, 0.0035, 0.4]]) { const ex = x / u - bx, ey = y / u - by, e = Math.exp(-(ex * ex + ey * ey) / (br * br)); dx += bs * ex / br * e; dy += bs * ey / br * e; } return [dx, -dy]; };
  texPlate(f, O2, Wp, cl.map(([x, y]) => [x * u, y * u]), [], 0.0075 * u, 0.0016 * u, clawCol, { bevel: (n, p) => { const a = V.dot(p, ux) / u; if (a < 0.004) return ironCol(n, V.add(p, M(...pC)), Object.assign({}, io, { rust: 0.5, seed: 1005, dark: 0.5 })); return a > 0.03 ? mix(wornEdge(n, V.add(p, M(...pC)), (n2, p2) => clawCol(n2, p), k), '#e6eaee', K.lumOf(n) > 0.6 ? 0.5 : 0) : wornEdge(n, V.add(p, M(...pC)), (n2) => clawCol(n2, p), k); }, grid: SO.w(2.2), hammer: 0.12, bow,
    flake: (qp, n, c3) => V.dot(c3, ux) / u < 0.026 ? rustFlakes(qp, n, V.add(c3, M(...pC)), Object.assign({}, ro, { rust: 0.24, seed: 1005 })) : '' });
  // ---- the break: a pale crystalline face on slice 0 (it faces the camera), a dark shear lip round it
  { const bq = breakFace(tb, 0, -1, 0.0018 * u, 1009), vis = bq.filter(x => x.n[2] > -0.05);
    if (vis.length > bq.length * 0.4) {
      inkUnder(f, O, vis, 3.5);
      for (const qd of vis) { const l = K.lumOf(qd.n), pp = qd.p[0], gn = noise3(pp[0] * 0.5, pp[1] * 0.5, pp[2] * 0.5, 17);
        qd.col = mix(mix('#50545a', '#c8ccd0', clamp(l * 1.2 - 0.15)), gn > 0.5 ? '#eceef0' : '#2a2c30', Math.abs(gn - 0.5) * 0.7);
        if (qd.r > 0.8) qd.col = mix(qd.col, '#2a2c2e', 0.5); }
      fills(f, O, vis);
      ashGrain(f, O, vis, rng, 0.06, { dark: 0.45, size: 0.6 });
      f.raw(`<path d="${SO.pd(Array.from({ length: 48 }, (_, j) => tb.P(tb.pt(0, j / 48 * Math.PI * 2))))}" fill="none" stroke="${INK}" stroke-width="${SO.w(3.4)}" stroke-linejoin="round"/>`); } }
  // the arrises along the straight bar that face the key: a hard pale line, broken where rust covers it
  { let g = ''; for (let c = 0; c < 6; c++) { const ph = c * Math.PI / 3 + Math.PI / 6; let run = [];
      const out = () => { if (run.length > 1 && Math.hypot(run[0][0] - run[run.length - 1][0], run[0][1] - run[run.length - 1][1]) > SO.w(24)) g += `<path d="${SO.sm(run, false)}" stroke="#b8bec4" stroke-width="${SO.w(4)}" fill="none" stroke-linecap="round" opacity="0.3"/><path d="${SO.sm(run, false)}" stroke="#eef0f2" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.85"/>`; run = []; };
      for (let i = 6; i < Math.round(tb.NS * (sB + 0.1)); i++) { const n = tb.nrm(i, ph), p = tb.pt(i, ph, -0.4);
        const lit = K.lumOf(n) > 0.62 && n[2] > 0.12, bare = rustAt(p, n, io) < -0.02; if (lit && bare) run.push(tb.P(p)); else out(); } out(); }
    f.raw(g); }
  return { noFx: true };
} });
// ---- MARTYR'S CHAIN (Rare: hits deal 3 more; heroes cannot be healed in fights). Short heavy chain, a broken shackle at
// one end. The broken shackle leads the read: a hinged iron manacle whose lock has snapped, one half swung open.
// 3D (rule 7): world metres, x right, y down, z toward the camera before the camera's tilt; the chain and manacle lie on
// a floor (the x-z plane at y 0) and the camera looks down on them (tilt 56, roll -4). Three hand-forged links, each its
// own size and wear: the middle one smaller (5 cm) and worn thin (11 mm iron), the outer two 14-15 mm iron, 5.7 and
// 6.2 cm long, lying along a gentle curve from the
// far left down to the hinge, each threaded through the next: link centres a link's inner length apart along the curve,
// each link's long axis the curve's tangent, their planes alternating flat and leaning 58 degrees (never on edge: an
// edge-on link reads as a pill), each with 8-20 degrees of its own turn, so no two links show the same shape (F32).
// The links are worn to bare iron on the inner faces of their ends, where they bear on each other, and rust gathers
// in those inner bends. The last link loops
// round the manacle's hinge knuckle. The manacle: two half-bands of flat iron (2.7 cm tall, 9 mm thick, 4 cm radius,
// a rounded-square section), hinged at the knuckle (a short round barrel 1.6 cm across and 3 cm tall, its ends flat
// with rounded edges): the fixed half curves round to the lock, where its hasp lug snapped off (a jagged pale
// crystalline break); the other half is swung open 78 degrees about the hinge toward the camera (a wide gap), its lock tab a flat
// lug with a rectangular slot (never a round hole: eye rule). Old iron (F30): a soft broken tone, smooth on the round
// links; rust gathered in soft-edged patches (a brown stain round each) in the links' inner bends, on the band's inner
// face and toward the hinge and the break, its grain drawn as sparse ink flakes (pits, raised and lifting scale: F34); hard spec lines only on bare iron, broken by the rust and by noise; the bands' lit edges catch a
// line of light.
// Anchors: the links from the curve's points and tangents; the knuckle at the curve's end point; the manacle halves from
// the knuckle (their arcs start at it); the break on the fixed half's last slice; the slotted lug on the open half's
// first slice. Layers: every link slice, both halves, the knuckle and the lug in one depth-sorted scene (ink underlay per
// slice), so the links pass through each other and over and under the band where they really are; the break face drawn
// at its own depth in the same scene.
def('rl_martyrs_chain', { size: 0.2, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { tilt: 56, yaw: 0, roll: -4 }, W = p => V.rot(p, pose), O = q(0.0, 0.05), rng = K.rngOf(1201), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = (x, y, z) => W([x * u, y * u, z * u]), Md = v => W(v);
  const k = 1 / (0.012 * u), S = scene();
  const io = { k, rust: 0.16, seed: 1203, rustLift: 0.26, rustHi: '#7e4c30', stain: 0.09, ragged: 0.05, dark: 0.34 };
  const ro = Object.assign({ rng, flakes: 0.07, flakeSize: 1.6, cluster: 2, edgePits: true, lifting: true }, io);
  // the curve the chain lies along (floor plane, metres): from far left to the knuckle at the near right
  const KN = [0.012, -0.012, 0.022];
  const curve0 = [[-0.05, -0.006, -0.11], [-0.047, -0.006, -0.07], [-0.036, -0.006, -0.032], [-0.014, -0.006, 0.004], [KN[0] - 0.008, -0.006, KN[2] - 0.001]];
  const cA = arcOf(crPath(curve0, 12));
  // links from the knuckle end back: [half-length, half-width, wire radius, own turn (deg), squash]
  // [half-length, half-width, wire radius, own turn, squash]: the middle link smaller and worn thin, the far one the biggest
  const LK = [[0.0285, 0.019, 0.0071, 12, 1.0], [0.0248, 0.0168, 0.0056, -17, 0.92], [0.031, 0.02, 0.0074, 8, 1.0]];
  let sPos = cA.L, links = [];
  LK.forEach(([hl, hw, wr, turn, sq], i) => {
    // this link's centre: half its inner length back from where the previous link's end (or the knuckle) holds it
    const inner = hl - wr, sC = (sPos - inner * 0.98) / cA.L, c = cA.at(sC), a = cA.at(Math.max(0, sC - 0.02)), b = cA.at(Math.min(1, sC + 0.02)), d = V.norm(V.sub(b, a));
    sPos = sC * cA.L - inner * 0.98;
    const up = [0, -1, 0], side = V.norm(V.cross(d, up)), ang = (i % 2 ? 58 : 0) + turn, ar = ang * Math.PI / 180;
    const pn = V.norm(V.add(V.mul(up, Math.cos(ar)), V.mul(side, Math.sin(ar))));
    // a flat link rests on the floor (its wire's underside on y 0); a standing one is raised by its half-width
    const lift = Math.abs(Math.cos(ar)) * wr + Math.abs(Math.sin(ar)) * hw;
    links.push({ c: [c[0], -lift, c[2]], d, pn, hl, hw: hw * sq, wr, i });
  });
  for (const L of links) {
    const c3 = M(...L.c), d3 = V.norm(Md(L.d)), p3 = V.norm(Md(L.pn));
    // wear: thin and bright where the link bears on its neighbours (the inner face of each end)
    const endness = p => clamp((Math.abs(V.dot(V.sub(p, c3), d3)) / (L.hl * u) - 0.55) / 0.4);
    // rust gathers where the links bear and hold damp: the inner faces of the ends (soft-edged, a brown stain round it)
    const lio = Object.assign({}, io, { seed: 1203 + L.i * 7, rustBias: (pp, nn) => 0.55 * clamp((Math.abs(V.dot(V.sub(pp, c3), d3)) / (L.hl * u) - 0.45) / 0.45) * clamp(0.3 - V.dot(nn, V.norm(V.sub(pp, c3))) * 1.2) });
    const col = (n, s, ph, p) => { let c = ironCol(n, p, lio); const inw = -V.dot(n, V.norm(V.sub(p, c3)));
      const w = clamp((endness(p) - 0.6) / 0.4) * clamp(inw * 2 - 0.8) * 0.5; return w > 0 ? mix(c, ironCol(n, p, { k, rust: 0, bare: true, seed: 1209 }), w) : c; };
    link3(f, S, O, c3, d3, p3, L.hl * u, L.hw * u, L.wr * u, col, { ns: 180, np: 48, ink: 3.2, back: 2.5, rad: s => 1 + 0.03 * Math.sin(s * 12.6 + L.i), flake: (pts2, n, p) => rustFlakes(pts2, n, p, Object.assign({}, ro, lio)) + (rustAt(p, n, io) < -0.03 && noise3(p[0] * k * 2.5, p[1] * k * 2.5, p[2] * k * 2.5, 1251) > 0.42 ? specSeg(pts2, n, 0.975, '#d4d8dc', 2.2) : '') });
  }
  // ---- the manacle: flat band halves about the knuckle. Band frame: axis 'up' (y), the ring in the floor plane
  const Rm = 0.04, hh = 0.0135, ht = 0.0045, cen = [KN[0] + Rm, -hh, KN[2] + 0.004];
  const band = (t0, t1, open, seed, endBreak) => {
    // the half's arc round cen from angle t0 to t1 (t = PI is the knuckle side), then swung open about the knuckle
    const KP = [cen[0] - Rm, cen[1], cen[2]], ca = Math.cos(open), sa = Math.sin(open);
    const pt = t => { const x = cen[0] + Rm * Math.cos(t) - KP[0], z = cen[2] + Rm * Math.sin(t) - KP[2]; return [KP[0] + x * ca - z * sa, cen[1], KP[2] + x * sa + z * ca]; };
    const C = s => M(...pt(t0 + (t1 - t0) * s));
    const rad = (s, ph) => { const a = Math.abs(Math.cos(ph)), b = Math.abs(Math.sin(ph)), e = 1 / Math.pow(Math.pow(a / ht, 5) + Math.pow(b / hh, 5), 1 / 5); return e * u * (1 + 0.05 * (noise2(s * 9, ph, seed) - 0.5)); };
    const bio = Object.assign({}, io, { seed, rustBias: (pp, nn) => 0.3 * clamp(-V.dot(nn, V.norm(V.sub(pp, M(...cen)))) * 1.5) + 0.25 * Math.max(0, 1 - Math.min(Math.abs(V.dot(V.sub(pp, C(0)), V.sub(pp, C(0)))), Math.abs(V.dot(V.sub(pp, C(1)), V.sub(pp, C(1))))) / Math.pow(0.02 * u, 2)) });
    const col = (n, s, ph, p) => ironCol(n, p, bio);
    return tube3d(f, S, O, C, rad, col, { ns: 150, np: 48, ref: () => Md([0, -1, 0]), ink: 5.2, flake: (pts2, n, p) => rustFlakes(pts2, n, p, Object.assign({}, ro, bio)) + (rustAt(p, n, bio) < 0 && Math.abs(V.dot(V.norm(n), Md([0, -1, 0]))) > 0.3 && Math.abs(V.dot(V.norm(n), Md([0, -1, 0]))) < 0.85 ? specSeg(pts2, n, 0.86, '#e8ecee', 2.2) : '') });
  };
  const fixedH = band(Math.PI + 0.12, 2 * Math.PI - 0.05, 0, 1211);
  const openH = band(0.24, Math.PI - 0.12, 78 * Math.PI / 180, 1213);
  // the knuckle: a short round boss on the hinge, its axis vertical (y), between the two halves' ends
  { const KP = M(cen[0] - Rm, cen[1], cen[2]), ax = Md([0, -1, 0]);
    tube3d(f, S, O, s => V.add(KP, V.mul(ax, (s - 0.5) * 0.03 * u)), s => 0.0078 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s - 0.5) * 2, 14)), 0.14) * u, (n, s, ph, p) => ironCol(n, p, Object.assign({}, io, { seed: 1215 })), { ns: 60, np: 40, ref: () => Md([1, 0, 0]), ink: 5 }); }
  // the open half's lock tab: a flat lug off its free end with a rectangular slot (never round). Plate frame at the end
  // slice: x along the band's tangent, y along its axis (up), z its outward normal; drawn at its own depth
  { const F = openH.FR[0], tx = V.mul(F.T, -1), ay = V.norm(Md([0, -1, 0])), nz = V.cross(tx, ay), at = F.c;
    const Wl = ([a, b, c]) => V.add(V.add(V.mul(tx, a), V.mul(ay, -b)), V.mul(nz, c)), O3 = P(at);
    const lug = [[-0.004, -0.0098], [0.012, -0.0094], [0.0152, -0.0062], [0.0158, 0.0058], [0.0124, 0.0096], [-0.004, 0.0098]].map(([x, y]) => [x * u, y * u]);
    const slot = [[0.0045, -0.0052], [0.0102, -0.005], [0.0104, 0.0049], [0.0047, 0.0051]].map(([x, y]) => [x * u, y * u]);
    S.add(at[2] + 0.004 * u, () => texPlate(f, O3, Wl, lug, [slot], 0.0042 * u, 0.0012 * u, (n, p) => ironCol(n, V.add(p, at), Object.assign({}, io, { seed: 1219 })), { holeCW: false, grid: SO.w(2), bevel: (n, p) => wornEdge(n, V.add(p, at), (n2, p2) => ironCol(n2, p2, Object.assign({}, io, { seed: 1219 })), k) })); }
  // the break: the fixed half's lock end snapped (a pale crystalline face at its own depth)
  { const i = fixedH.NS, bq = breakFace(fixedH, i, 1, 0.0016 * u, 1217), vis = bq.filter(x => x.n[2] > -0.05);
    if (vis.length > bq.length * 0.3) S.add(fixedH.FR[i].c[2] + 0.02 * u, () => {
      inkUnder(f, O, vis, 3.2);
      for (const qd of vis) { const l = K.lumOf(qd.n), pp = qd.p[0], gn = noise3(pp[0] * 0.5, pp[1] * 0.5, pp[2] * 0.5, 19);
        qd.col = mix(mix('#50545a', '#c8ccd0', clamp(l * 1.2 - 0.15)), gn > 0.5 ? '#eceef0' : '#2a2c30', Math.abs(gn - 0.5) * 0.7); if (qd.r > 0.8) qd.col = mix(qd.col, '#2a2c2e', 0.5); }
      fills(f, O, vis); ashGrain(f, O, vis, rng, 0.06, { dark: 0.45, size: 0.6 }); }); }
  S.flush();
  return { noFx: true };
} });
// ---- MONEYLENDER'S SCALE (Uncommon: gold from fights doubled; merchants +50%; Fenn melts only half). Small brass
// balance, one pan weighed down with coins. Brass (never gold: the BRASS palette, lit kept below #c8a868, measured in the
// graded master at #b19a67); only the coins are gold-toned. The pans hang below the eye line, seen nearly edge-on, so
// each is a thin ellipse (never a ring: eye rule).
// 3D (rule 7): local metres, y up from the foot, x right, z toward the camera before the pose (yaw 30, tilt 15, roll -2:
// turned a third off straight-on, looking down a little). A turned brass stand: a round moulded foot 5.6 cm across,
// a stout baluster pillar (1.5 cm thick, 2.7 cm at its knop; thick enough to survive at 22 px) rising to 11.4 cm, a boss at its top holding the pivot. The beam (12.6 cm, a flat bar tapering to
// each end, swelling at the pivot, each end with a small eye ring) pivots on the boss and is tipped 17 degrees, its
// right end down (the coin side); a pointer rises from the pivot square to the beam. From each end's eye three brass
// wires run down to three ears on a pan's rim (120 degrees apart), each drawn as one heavy continuous stroke (F1). The
// beam is 1.2 cm deep at the pivot. Brass shows mostly reflection (little matte), so the column carries a hard spec
// streak down its lit left side and a dark reflected band on its right. Each pan a
// shallow spun dish 6.2 cm across and 7 mm deep with a rolled rim, hanging level 7 cm under its eye. The right pan holds
// seven gold coins: one lying flat at the back left, a stack of six (each skewed and turned its own way) rising above
// the rim; each with a milled edge and a worn struck cross; the left pan is empty.
// Brass by reflection (K.envCol with the cleared BRASS palette) mixed with a matte ramp, tarnish in soft patches; the
// coins by reflection with a GOLD palette pre-compensated for the warm grade.
// Anchors: the pillar's top boss gives the pivot; the beam from the pivot along its tipped direction; each pan's centre
// hangs straight down from its beam eye (rule 2); wires from the eye to the pan's ears; coins on the pan's inner floor
// (their heights from the floor and the coins under them). Layers: back wires > stand > beam, pointer and eyes > for each
// pan: its far wall and inner floor > tarnish blots and the rim's soft shadow on the floor > coins > its near wall
// (redrawn over the coins) > rim light > front wires.
def('rl_moneylenders_scale', { size: 0.16, Yc: 0.065, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 30, tilt: 15, roll: -2 }, W = p => V.rot(p, pose), O = q(0.0, 0.065), rng = K.rngOf(1301), P = p => [O[0] + p[0], O[1] + p[1]];
  const Y0 = 0.07, M = (x, y, z) => W([x * u, -(y - Y0) * u, z * u]), k = 1 / (0.01 * u);
  const tarn = p => noise3(p[0] * k * 0.6, p[1] * k * 0.6, p[2] * k * 0.6, 1303);
  const brass = (n, p, o = {}) => { const l = K.lumOf(n); let c = mix(envCol(n, BRASS), l > 0.5 ? mix('#7c6c44', '#b0a070', (l - 0.5) * 2) : mix('#3a2e1c', '#7c6c44', l * 2), o.matte ?? 0.35); const t = tarn(p); if (t > 0.6) c = mix(c, '#2a2212', (t - 0.6) * 1.1); return o.dim ? mix(c, '#14100a', o.dim) : c; };
  const GOLD = { smooth: true, specAt: 0.9, sky: '#c8a656', sky2: '#eed894', mid: '#8a6a26', hor: '#2a1a06', gnd: '#5c4416', gnd2: '#6e521e', spec: '#fff6d6' };
  // ---- the stand
  const rS = curve([[0, 0.028], [0.003, 0.028], [0.0045, 0.026], [0.006, 0.0245], [0.0085, 0.02], [0.011, 0.0145], [0.0135, 0.0112], [0.017, 0.0105], [0.026, 0.0135], [0.034, 0.0118], [0.042, 0.0082], [0.06, 0.0076], [0.09, 0.0072], [0.103, 0.0078], [0.105, 0.0105], [0.11, 0.011], [0.113, 0.0085], [0.1145, 0.0001]]);
  const LS = (x, y, z) => M(x, y, z);
  const stand = lathe3(LS, y => Math.max(0.0001, rS(y)), 0, 0.1145, 120, 110, (n, a, y) => brass(n, LS(Math.cos(a) * rS(y), y, Math.sin(a) * rS(y)), { matte: 0.26 }));
  // ---- the beam: pivot on the boss, tipped (right end down)
  const piv = [0, 0.109, 0.0], tip = 17 * Math.PI / 180, bd = [Math.cos(tip), -Math.sin(tip), 0], HB = 0.063;
  const bAt = t => [piv[0] + bd[0] * HB * t, piv[1] + bd[1] * HB * t, piv[2]];
  const eyeL = bAt(-1.02), eyeR = bAt(1.02);
  // pans hang straight down from the eyes (rule 2): pan centre (its floor's lowest point) a fixed drop below each eye
  const DROP = 0.07, panC = e => [e[0], e[1] - DROP, e[2]];
  const PR = 0.031, PD = 0.0072, TH = 0.0011;
  const prof = y => PR * Math.pow(clamp(y / PD), 0.55);   // the dish's outer wall: radius at height y above its lowest point
  const ears = [0.35, 0.35 + 2.094, 0.35 + 4.189];
  const wiresOf = (e, pc) => ears.map(a => { const r = PR + 0.0012, p0 = [pc[0] + Math.cos(a) * r, pc[1] + PD + 0.0012, pc[2] + Math.sin(a) * r]; return { a, p0, e }; });
  // each wire one continuous stroke (ink under, brass over, a lit line on its upper-left side), never segmented (F1)
  const wire = (S, w) => { const a = P(M(...w.p0)), b = P(M(...w.e)), d = `M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}`;
    S.add(0, () => f.raw(`<path d="${d}" stroke="${INK}" stroke-width="${SO.w(4.6)}" stroke-linecap="round"/><path d="${d}" stroke="#8a7848" stroke-width="${SO.w(2.4)}" stroke-linecap="round"/><path d="${d}" stroke="#d8c898" stroke-width="${SO.w(0.9)}" stroke-linecap="round" transform="translate(${f1(-SO.w(0.3))},0)" opacity="0.8"/>`)); };
  const zOf = p => M(...p)[2];
  const allW = [];
  for (const e of [eyeL, eyeR]) for (const w of wiresOf(e, panC(e))) allW.push(w);
  // back wires (their ears on the far side of the pans) first
  { const S = scene(); for (const w of allW) if (zOf(w.p0) < zOf(w.e)) wire(S, w); S.flush(); }
  mesh(f, O, stand.quads, { ink: 5 });
  // the column's hard spec streak on its lit (left) side: at each height, the point whose normal is closest to the key's
  // half-vector, a little inside the outline (the dark reflected band on the right comes from K.envCol)
  { const run = []; let g = ''; for (let y = 0.014; y <= 0.104; y += 0.0012) { let best = null; for (let a = 0; a < Math.PI * 2; a += 0.03) { const n = V.norm(V.sub(LS(Math.cos(a), y, Math.sin(a)), LS(0, y, 0))), h = V.dot(n, HV); if (!best || h > best.h) best = { h, a }; }
      run.push(P(LS(Math.cos(best.a - 0.25) * rS(y) * 0.98, y, Math.sin(best.a - 0.25) * rS(y) * 0.98))); }
    g += `<path d="${SO.sm(run, false)}" stroke="#bca674" stroke-width="${SO.w(9)}" fill="none" stroke-linecap="round" opacity="0.45"/><path d="${SO.sm(run, false)}" stroke="#f6eed6" stroke-width="${SO.w(3.6)}" fill="none" stroke-linecap="round" opacity="0.95"/>`; f.raw(g); }
  // the beam: a flat bar (wider than thick), tapering to the ends, a swelling at the pivot; the pointer above it; eyes
  { const S = scene();
    const Cb = s => M(...bAt(-1.02 + 2.04 * s)), bh = s => { const t = Math.abs(s - 0.5) * 2; return (0.0034 - 0.0014 * t) * 1.8 + 0.0022 * Math.exp(-Math.pow((s - 0.5) / 0.04, 2)); };
    const rb = (s, ph) => { const a = Math.abs(Math.cos(ph)), b = Math.abs(Math.sin(ph)), H = bh(s), T = 0.0024 + 0.0016 * Math.exp(-Math.pow((s - 0.5) / 0.05, 2)); return u / Math.pow(Math.pow(a / H, 4) + Math.pow(b / T, 4), 1 / 4); };
    tube3d(f, S, O, Cb, rb, (n, s, ph, p) => brass(n, p, { matte: 0.26 }), { ns: 140, np: 28, ref: () => M(0, 0, 1).map((v, i) => v - M(0, 0, 0)[i]), ink: 3.6, flake: (pts2, n) => specSeg(pts2, n, 0.97, '#f4ecd4', 1.8) });
    // the pointer: a slim tapering blade up from the pivot, square to the beam
    const pd = [-bd[1], bd[0], 0], Cp = s => M(piv[0] + pd[0] * 0.032 * s, piv[1] + pd[1] * 0.032 * s, 0);
    tube3d(f, S, O, Cp, (s, ph) => { const a = Math.abs(Math.cos(ph)), b = Math.abs(Math.sin(ph)), H = (0.0016 - 0.0012 * s) , T = 0.0008; return u / Math.pow(Math.pow(a / Math.max(0.0002, H), 3) + Math.pow(b / T, 3), 1 / 3); }, (n, s, ph, p) => brass(n, p), { ns: 40, np: 16, ref: () => V.sub(M(0, 0, 1), M(0, 0, 0)), ink: 3 });
    // the pivot pin's head on the boss face nearest us, and the eyes at the beam's ends (small rings)
    for (const e of [eyeL, eyeR]) link3(f, S, O, M(e[0], e[1] - 0.0022, e[2]), V.norm(V.sub(M(0, 1, 0), M(0, 0, 0))), V.norm(V.sub(M(0, 0, 1), M(0, 0, 0))), 0.0032 * u, 0.0026 * u, 0.0007 * u, (n, s, ph, p) => brass(n, p), { ns: 40, np: 10, ink: 1.8 });
    S.flush(); }
  // ---- the pans (left empty, right with coins). Each pan: outer wall, inner floor, coins, near wall redrawn
  const pan = (e, coins) => {
    const pc = panC(e), Lp = (x, y, z) => M(pc[0] + x, pc[1] + y, pc[2] + z);
    const rimR = y => y < PD ? prof(y) : PR + 0.0011 * Math.sin(Math.PI * clamp((y - PD) / 0.0016));
    const outer = lathe3(Lp, y => Math.max(0.0002, rimR(y)), 0, PD + 0.0016, 140, 24, (n, a, y) => brass(n, Lp(Math.cos(a) * rimR(y), y, Math.sin(a) * rimR(y)), { matte: 0.3 }));
    const inner = lathe3(Lp, y => Math.max(0.0002, prof(Math.max(0, y - TH)) - TH), TH, PD + 0.0006, 140, 18, (n, a, y) => brass(n, Lp(Math.cos(a) * prof(y), y, Math.sin(a) * prof(y)), { dim: 0.18, matte: 0.45 }), { inner: true });
    inkUnder(f, O, outer.quads, 4.4);
    const cz = Lp(0, PD, 0)[2];
    fills(f, O, outer.quads.filter(qd => qd.z < cz));
    fills(f, O, inner.quads);
    // tarnish in the dish: soft dark blots on its inner face (clipped to it), and a soft shadow under the rim's far side
    { const vis = inner.quads.filter(qd => qd.n[2] > 0), cid = `rl10pn${f.o.seed}_${(f._rl10pn = (f._rl10pn || 0) + 1)}`; f.defs.push(`<clipPath id="${cid}">${vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`);
      let g = ''; for (let m = 0; m < 9; m++) { const a = rng() * Math.PI * 2, r = PR * Math.sqrt(rng()) * 0.85, c = P(Lp(Math.cos(a) * r, prof(r) + 0.0004, Math.sin(a) * r)), rr = SO.w(5 + rng() * 9); g += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rr)}" ry="${f1(rr * 0.35)}" fill="#2a2010" opacity="${f1(0.18 + rng() * 0.2)}"/>`; }
      const far = Array.from({ length: 30 }, (_, i2) => { const a = Math.PI + i2 / 29 * Math.PI; return P(Lp(Math.cos(a) * PR * 0.97, PD * 0.9, Math.sin(a) * PR * 0.97)); });
      g += `<path d="${SO.sm(far, false)}" stroke="#2a2010" stroke-width="${SO.w(7)}" fill="none" opacity="0.35" filter="url(#${blurF(f, SO.w(2.5), 'pf')})"/>`;
      f.raw(`<g clip-path="url(#${cid})"><g filter="url(#${blurF(f, SO.w(1.5), 'pt')})">${g}</g></g>`); }
    if (coins) coins(Lp);
    fills(f, O, outer.quads.filter(qd => qd.z >= cz));
    // the rolled rim's lit crown: a hard line along its near lit arc
    { let run = [], g = ''; for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 2, p = Lp(Math.cos(a) * (PR + 0.0009), PD + 0.0011, Math.sin(a) * (PR + 0.0009)), n = V.norm(V.sub(Lp(Math.cos(a), PD + 1, Math.sin(a)), Lp(0, PD, 0)));
        const lit = K.lumOf(V.add(n, V.mul(V.norm(V.sub(Lp(0, 1, 0), Lp(0, 0, 0))), 1.2))) > 0.7 && p[2] > cz;
        if (lit) run.push(P(p)); else { if (run.length > 2) g += `<path d="${SO.sm(run, false)}" stroke="#f0e6c6" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.9"/>`; run = []; } }
      if (run.length > 2) g += `<path d="${SO.sm(run, false)}" stroke="#f0e6c6" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.9"/>`; f.raw(g); }
  };
  // a coin: a thin disc (radius cr, thickness ct) in the pan's frame at c, its face normal nrm (local, y up), turned by spin
  const coin = (Lp, c, nrm, spin, cr, ct, seed) => {
    const nz = V.norm(nrm), ax1 = V.norm(V.cross(Math.abs(nz[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], nz)), ax2 = V.cross(nz, ax1);
    const e1 = V.add(V.mul(ax1, Math.cos(spin)), V.mul(ax2, Math.sin(spin))), e2 = V.cross(nz, e1);
    const Lc = (x, y, z) => Lp(...[0, 1, 2].map(i => c[i] + e1[i] * x + nz[i] * y + e2[i] * z));
    const edgeR = y => cr * (1 - 0.06 * Math.pow(Math.abs(y / ct * 2 - 1), 4));
    const rim = lathe3(Lc, y => edgeR(y), 0, ct, 90, 4, (n, a, y) => { const mill = 0.5 + 0.5 * Math.cos(a * 60); return mix(envCol(n, GOLD), '#3a2808', 0.25 + 0.25 * mill); });
    // the face: a fan from the centre, its relief a worn raised rim and a struck cross (raised, low), shaded by its normal
    const fq = []; const hgt = (r, a) => 0.00012 * Math.exp(-Math.pow((r - 0.86) / 0.06, 2)) + 0.0001 * (Math.exp(-Math.pow(Math.sin(a + seed) * r / 0.09, 2)) + Math.exp(-Math.pow(Math.cos(a + seed) * r / 0.09, 2))) * (r < 0.62 ? 1 : 0) + 0.00004 * (noise2(r * 5, a * 2, seed) - 0.5);
    const Fp = (r, a) => Lc(Math.cos(a) * r * cr * 0.97, ct + hgt(r, a), Math.sin(a) * r * cr * 0.97);
    const face = psurf((r, a) => Fp(r, a), 0.001, 1, 0, Math.PI * 2, 14, 72, () => '#000');
    const up = V.norm(V.sub(Lc(0, 1, 0), Lc(0, 0, 0)));
    face.quads.forEach(qd => { if (V.dot(qd.n, up) < 0) qd.n = V.mul(qd.n, -1); const l = K.lumOf(qd.n); qd.col = mix(envCol(qd.n, GOLD), l > 0.5 ? '#c8a04c' : '#6a4c18', 0.35); if (qd.a > 0.93) qd.col = mix(qd.col, '#4a3410', 0.3); });
    const vis = face.quads.filter(qd => qd.n[2] > -0.01);
    inkUnder(f, O, [...rim.quads, ...face.quads], 2.4);
    fills(f, O, rim.quads); if (V.dot(up, [0, 0, 1]) > -0.05) fills(f, O, face.quads);
  };
  pan(eyeL, null);
  pan(eyeR, Lp => {
    const fl = TH + 0.0003, cr = 0.0112, ct = 0.0021;
    // one lying flat at the back left, the stack of six (each skewed and turned)
    coin(Lp, [-0.013, fl + 0.0014, -0.008], [0.08, 1, 0.03], 0.4, cr, ct, 1);
    coin(Lp, [0.003, fl, 0.0], [0.02, 1, -0.03], 0.1, cr, ct, 2);
    coin(Lp, [0.0048, fl + ct * 1.02, 0.0014], [-0.04, 1, 0.02], 0.9, cr * 0.98, ct, 3);
    coin(Lp, [0.0026, fl + ct * 2.04, 0.0026], [0.05, 1, 0.05], 1.7, cr, ct, 4);
    coin(Lp, [0.0052, fl + ct * 3.06, 0.0008], [-0.03, 1, -0.04], 2.6, cr * 0.97, ct, 6);
    coin(Lp, [0.0035, fl + ct * 4.1, 0.0034], [0.09, 1, 0.06], 0.5, cr, ct, 7);
    coin(Lp, [0.0042, fl + ct * 5.14, 0.0016], [-0.06, 1, 0.03], 1.2, cr * 0.98, ct, 8);
  });
  // front wires (their ears on the near side) last
  { const S = scene(); for (const w of allW) if (zOf(w.p0) >= zOf(w.e)) wire(S, w); S.flush(); }
  return { noFx: true };
} });
// ---- HAIR SHIRT (Uncommon: every hero starts fights with 2 Might and 5 stress; no stress shed at camps). Folded shirt
// of coarse brown horsehair. Read at 22 px as a FOLDED GARMENT, not a brown blob: the shirt folded as clothes are, its
// skirt folded under and both sleeves folded across the chest so they cross, the V neck at the top between two sloping
// shoulders; the neck and the cuffs bound in pale linen tape, the landmarks that carry the read.
// 3D (rule 7): local metres, x right, y up, z toward the camera before the pose (yaw 12, tilt 52, roll -7: seen from
// above and turned a little). The folded body: a stack of three cloth layers 13 x 12 cm, 2 cm high in all (the top
// layer, the folded-in body, the skirt folded under), each a flat slab 6.6 mm thick with near-vertical sides, a tight
// fold radius and nearly square corners, each its own outline (the lower layers a little larger and pushed forward, so
// each shows its own lip under the one above); the top flat, barely sagging. The V neck in the top layer:
// 5 cm across at the back, 3.6 cm deep; inside it the back layer shows, darker and lower; one linen tape runs round it
// (down the V's edges, round its point and along the back neck). Two sleeves, each a flattened tube (4.2 cm wide at the
// shoulder narrowing to 2.8 cm at the cuff, 9 mm thick), starting tucked at its shoulder (narrow and thin, as if from
// under the top layer) and lying across the chest to the opposite lower corner, the right one lying over the left where
// they cross; each ends in a linen cuff 1/6 of its length with one seam line round it and a dark slit opening at its end.
// Horsehair cloth: a dark brown coarse weave (tone broken along the weft and in blotches, a fine grain), stiff hairs
// standing out of it everywhere, each its own length, angle, curl and tone (never even or parallel: F32), longer at the
// silhouette and off the sleeves' edges.
// Anchors: the pad from its outline (a radial function about its centre) and its top height field topY(x, z); the neck
// and both sleeves laid on topY (each sleeve's height from the surface it rests on: the left sleeve on the pad, the right
// sleeve on the pad and on the left sleeve where it crosses); the hairs on the visible facets and the measured
// silhouette. Layers: skirt layer > body layer > top layer (each ink underlay and fills) > grain > collar hollow >
// collar tape > hairs and edge hairs (all layers) > left
// sleeve (fills, grain, cuff seam, cuff opening, its hairs) > right sleeve (the same).
def('rl_hair_shirt', { size: 0.15, Yc: 0.03, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 12, tilt: 52, roll: -7 }, W = p => V.rot(p, pose), O = q(0.0, 0.03), rng = K.rngOf(1401), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = (x, y, z) => W([x * u, -y * u, z * u]), k = 1 / (0.006 * u), T = 0.02;
  // the outline (x, z): fold along the front, sides, shoulders sloping to the neck at the back; smoothed, radial about 0
  const OL = Array.from({ length: 96 }, (_, i2) => { const a2 = i2 / 96 * Math.PI * 2, c = Math.cos(a2), s2 = Math.sin(a2), e = 2 / 34; return [0.064 * Math.sign(c) * Math.pow(Math.abs(c), e) * (1 + 0.003 * Math.sin(i2 * 1.7)), 0.058 * Math.sign(s2) * Math.pow(Math.abs(s2), e) * (1 + 0.003 * Math.cos(i2 * 2.3))]; });
  const OLs = crPath([...OL, OL[0], OL[1], OL[2]], 6).slice(0, OL.length * 6 + 1);
  const Rof = ph => { let best = null; for (const p of OLs) { const a = Math.atan2(p[1], p[0]), d = Math.abs(Math.atan2(Math.sin(a - ph), Math.cos(a - ph))); if (!best || d < best.d) best = { d, r: Math.hypot(p[0], p[1]) }; } return best.r; };
  const RT0 = Array.from({ length: 360 }, (_, i) => Rof(i / 360 * Math.PI * 2)), RT = Array.from({ length: 361 }, (_, i) => { let a = 0; for (let j = -1; j <= 1; j++) a += RT0[((i + j) % 360 + 360) % 360]; return a / 3; }), Rph = ph => { const t = (((ph / (Math.PI * 2)) % 1) + 1) % 1 * 360, i = Math.floor(t); return RT[i] + (RT[Math.min(360, i + 1)] - RT[i]) * (t - i); };
  const ridge = (x, z, x0, z0, dx, dz, w, h, L) => { const t = (x - x0) * dx + (z - z0) * dz, d = -(x - x0) * dz + (z - z0) * dx; return h * Math.exp(-d * d / (w * w)) * Math.exp(-Math.pow(t / L, 4)); };
  const D = (x, z) => -0.0004 * (Math.pow(x / 0.065, 2) + Math.pow(z / 0.06, 2)) + 0.0009 * (noise2(x * 35, z * 35, 1405) - 0.5);
  const edge = r => Math.pow(Math.max(0, 1 - Math.pow(r, 160)), 0.035);
  // top height above the floor (y 0 is the pad's mid-plane; its top at 0, its bottom edge at -T)
  const topY = (x, z) => { const ph = Math.atan2(z, x), r = Math.hypot(x, z) / Rph(ph); return T * edge(Math.min(1, r)) + D(x, z) * edge(Math.min(1, r)) - T; };
  // the folded stack: three layers of cloth (top layer, the folded-in body, the skirt folded under), each a flat slab with
  // straight sides and a tight fold radius, each its own outline (a little larger or offset, so its lip shows below the
  // one above), drawn bottom to top
  const LAY = [{ y0: -0.0132, th: 0.0068, sx: 1.025, sz: 1.04, dx: 0.0012, dz: 0.0026, sd: 3 }, { y0: -0.0066, th: 0.0066, sx: 1.012, sz: 1.018, dx: -0.0009, dz: 0.0012, sd: 2 }, { y0: 0, th: 0.0066, sx: 1, sz: 1, dx: 0, dz: 0, sd: 1 }];
  const layF = L => (t, ph) => { const r = 1 - Math.pow(1 - t, 2.2), R = Rph(ph) * (1 + 0.002 * Math.sin(ph * 3 + L.sd)), x = Math.cos(ph) * R * r * L.sx + L.dx, z = Math.sin(ph) * R * r * L.sz + L.dz;
    return [x, L.y0 + L.th * edge(r) - L.th + (L.y0 === 0 ? D(x, z) * edge(r) : 0.0002 * (noise2(x * 40, z * 40, 1400 + L.sd) - 0.5) * edge(r)), z]; };
  const layers = LAY.map(L => psurf((t, ph) => M(...layF(L)(t, ph)), 0.0005, 1, 0, Math.PI * 2, 46, 220, () => '#000'));
  const pad = layers[2];
  const HAIR = [[0, '#0e0804'], [0.3, '#261a10'], [0.55, '#40301e'], [0.78, '#64492e'], [1, '#8a6c4a']];
  const cloth = (n, p, o = {}) => { const l = K.lumOf(n), wv = noise3(p[0] * k * 0.3, p[1] * k * 4, p[2] * k * 0.3, 1409), bl = noise3(p[0] * k * 0.35, p[1] * k * 0.35, p[2] * k * 0.35, 1410);
    let c = ramp(HAIR, clamp(l * 0.95 + (wv - 0.5) * 0.22 + (bl - 0.5) * 0.16 + (o.lift || 0))); return o.dim ? mix(c, '#0c0804', o.dim) : c; };
  const upV = V.norm(V.sub(M(0, 1, 0), M(0, 0, 0)));
  layers.forEach((ly, li) => { ly.quads.forEach(qd => { if (V.dot(qd.n, upV) < -0.2) qd.n = V.mul(qd.n, -1); const m = V.mul(qd.p.reduce((a, b) => V.add(a, b), [0, 0, 0]), 0.25); qd.col = cloth(qd.n, m, { dim: li < 2 ? 0.1 + (1 - li) * 0.06 : 0 }); }); mesh(f, O, ly.quads, { ink: 5, blur: SO.w(0.8) }); });
  const visB = pad.quads.filter(x => x.n[2] > 0);
  grainOn(f, visB, P, { freq: 0.5, amt: 0.22, amtL: 0.08, seed: 1411 });
  // ---- the collar: a U opening cut into the top layer at the back edge (the back layer shows in it, lower and darker);
  // the top edge stays straight across behind it
  const nb = -0.051, nw = 0.022, nd = 0.022;
  const U = Array.from({ length: 17 }, (_, i2) => { const a2 = Math.PI + i2 / 16 * Math.PI; return [Math.cos(a2) * nw, nb - Math.sin(a2) * nd]; });
  { const hol = [...U, [nw, nb - 0.0035], [-nw, nb - 0.0035]];
    const hp = hol.map(([x, z]) => P(M(x, topY(x, z) - 0.0012, z))), d2 = SO.sm(hp);
    f.raw(`<path d="${d2}" fill="#140c06"/><g ${SO.clipTo(f, d2)}><path d="${SO.sm(hp.map(([x, y]) => [x + SO.w(5), y + SO.w(8)]))}" fill="#34220f"/></g><path d="${d2}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.4)}" stroke-linejoin="round"/>`); }
  // linen tape: a flat pale band along a path on the surface (heights from hAt), its own shading
  const LIN = [[0, '#3a3226'], [0.4, '#7a6c56'], [0.7, '#b0a080'], [1, '#d6c8a4']];
  const tapeCol = seed => (n, s, ph, p) => { const l = K.lumOf(n), w = noise3(p[0] * k, p[1] * k * 3, p[2] * k, seed); return mix(ramp(LIN, clamp(l * 0.95)), w > 0.5 ? '#e8dcbc' : '#4a3e2c', Math.abs(w - 0.5) * 0.35); };
  const flatRad = (th, wd, seed) => (s, ph) => { const a = Math.abs(Math.cos(ph)), b = Math.abs(Math.sin(ph)); return u / Math.pow(Math.pow(a / wd(s), 2.6) + Math.pow(b / th(s), 2.6), 1 / 2.6) * (1 + 0.05 * (noise2(s * 14, ph * 2, seed) - 0.5)); };
  const along = (pts3, n = 8) => arcOf(crPath(pts3, n));
  const tape = (pts2, lift, seed) => { const S2 = scene(), cl = along(pts2.map(([x, z]) => [x, topY(x, z) + lift, z]));
    tube3d(f, S2, O, s => M(...cl.at(s)), flatRad(() => 0.0008, () => 0.003, seed), tapeCol(seed), { ns: 160, np: 18, ref: () => upV, ink: 2.4 }); S2.flush(); };
  // the collar's binding: one linen tape round the U, ending at the back edge each side
  tape([[-nw - 0.0012, nb - 0.004], ...U.slice(1, -1).map(([x, z]) => [x * 1.06, z + (z - nb) * 0.06]), [nw + 0.0012, nb - 0.004]], 0.0007, 1413);
  // ---- the hairs: stiff short strokes out of the cloth on visible facets (pad and sleeves), longer along the silhouette
  const cols = ['#0e0804', '#2a1a0c', '#5a3c20', '#8a6640', '#b08a5c'];
  const hairAt = (c, dir, L) => { const a = Math.atan2(dir[1], dir[0]) + (rng() - 0.5) * 1.6, ln = L * (0.4 + rng() * rng() * 1.4), cu = (rng() - 0.5) * 0.9;
      const b = [c[0] + Math.cos(a) * ln, c[1] + Math.sin(a) * ln], m = [c[0] + Math.cos(a + cu) * ln * 0.5, c[1] + Math.sin(a + cu) * ln * 0.5], ci = Math.floor(rng() * rng() * cols.length * 1.3) % cols.length;
      return `<path d="M${f1(c[0])} ${f1(c[1])} Q${f1(m[0])} ${f1(m[1])} ${f1(b[0])} ${f1(b[1])}" stroke="${cols[cols.length - 1 - ci]}" stroke-width="${SO.w(0.55 + rng() * 0.6)}" fill="none" stroke-linecap="round" opacity="${f1(0.55 + rng() * 0.4)}"/>`; };
  { let g = '';
    for (const qd of visB) { if (qd.n[2] < 0.15) continue; const pts = qd.p.map(P); let Ar = 0; for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4]; Ar += a[0] * b[1] - b[0] * a[1]; } Ar = Math.abs(Ar) / 2;
      const ne = Ar * 0.009, cnt = Math.floor(ne) + (rng() < ne % 1 ? 1 : 0);
      for (let m = 0; m < cnt; m++) { const u1 = rng(), v1 = rng(), c = [0, 1].map(j => pts[0][j] * (1 - u1) * (1 - v1) + pts[1][j] * u1 * (1 - v1) + pts[2][j] * u1 * v1 + pts[3][j] * (1 - u1) * v1); g += hairAt(c, [rng() - 0.5, rng() - 0.5], SO.w(rng() < 0.3 ? 9 : 5)); } }
    for (const qd of layers.flatMap(x => x.quads)) { if (qd.n[2] < 0 || qd.n[2] > 0.3 || rng() > 0.55) continue; const pts = qd.p.map(P), c = [(pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2], d2 = Math.hypot(qd.n[0], qd.n[1]) || 1;
      for (let m = 0; m < 2; m++) g += hairAt([c[0] + (rng() - 0.5) * SO.w(3), c[1] + (rng() - 0.5) * SO.w(3)], [qd.n[0] / d2, qd.n[1] / d2], SO.w(7)); }
    f.raw(g); }
  // ---- the sleeves, each from its shoulder across the chest; the right one crossing over the left
  const sleeve = (pts2, liftAt, seed, cuffS = 0.82) => { const S2 = scene(), cl = along(pts2.map(([x, z], i) => [x, topY(x, z) + liftAt(i / (pts2.length - 1)), z]), 10);
    const Th = s => (0.0044 + (s > cuffS ? 0.0005 : 0)) * (0.35 + 0.65 * sstep(clamp(s / 0.07))), Wd = s => (0.021 - 0.007 * s) * (s > cuffS ? 1.03 : 1) * (0.55 + 0.45 * sstep(clamp(s / 0.09)));
    const tb = tube3d(f, S2, O, s => M(...cl.at(s)), (s, ph) => { const a = Math.cos(ph), b = Math.sin(ph); return u / Math.sqrt(Math.pow(a / Wd(s), 2) + Math.pow(b / Th(s), 2)) * (1 + 0.05 * (noise2(s * 14, ph * 2, seed) - 0.5)); }, (n, s, ph, p) => cloth(n, p, { lift: s > cuffS ? -0.05 : 0.01 }), { ns: 150, np: 40, ref: () => upV, ink: 4.6 });
    S2.flush();
    // the cloth's grain over the sleeve (fine specks), and the cuff's seam: one stitched line round its visible face
    { const qs = []; for (let i = 0; i < tb.NS; i += 3) for (let jj = 0; jj < 40; jj += 2) { const a0 = jj / 40 * Math.PI * 2, a1 = (jj + 2) / 40 * Math.PI * 2; if (tb.nrm(i, (a0 + a1) / 2)[2] < 0.05) continue; qs.push({ p: [tb.pt(i, a0), tb.pt(Math.min(tb.NS, i + 3), a0), tb.pt(Math.min(tb.NS, i + 3), a1), tb.pt(i, a1)] }); }
      grainOn(f, qs, P, { freq: 0.5, amt: 0.3, amtL: 0.1, seed: seed + 9 });
      const iS = Math.round(cuffS * tb.NS), seam = []; for (let jj = 0; jj <= 60; jj++) { const ph = jj / 60 * Math.PI * 2; if (tb.nrm(iS, ph)[2] > 0.05) seam.push(tb.P(tb.pt(iS, ph, 0.2))); else if (seam.length > 2) break; }
      if (seam.length > 2) f.raw(`<path d="${SO.sm(seam, false)}" stroke="#1a120a" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(seam, false)}" stroke="#e2d6b4" stroke-width="${SO.w(0.9)}" fill="none" transform="translate(${f1(SO.w(1.1))},${f1(SO.w(1.5))})" opacity="0.6"/>`); }
    // the cuff's opening: the end section, dark inside a pale rim (a flat slit, never round)
    { const ring = Array.from({ length: 40 }, (_, j) => tb.P(tb.pt(tb.NS, j / 40 * Math.PI * 2, -0.0012 * u))), F = tb.FR[tb.NS];
      if (F.T[2] > -0.2) f.raw(`<path d="${SO.sm(ring)}" fill="#120a04" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }
    // its hairs: stiff strokes on its visible top, longer off its edges (drawn now, so the sleeve over it covers them)
    { let g = ''; for (let m = 0; m < 1600; m++) { const ii = Math.floor(rng() * tb.NS), ph = rng() * Math.PI * 2, n = tb.nrm(ii, ph); if (n[2] < 0.1) continue;
        const c = tb.P(tb.pt(ii, ph)), edgeH = n[2] < 0.35; g += hairAt(c, edgeH ? [n[0], n[1]] : [rng() - 0.5, rng() - 0.5], SO.w(edgeH ? 7 : 5)); }
      f.raw(g); }
    sleeveQ.push(tb); return cl; };
  const sleeveQ = [];
  const slL = sleeve([[-0.053, -0.047], [-0.036, -0.026], [-0.014, -0.002], [0.008, 0.02], [0.024, 0.036], [0.031, 0.044]], t => 0.0026 + 0.001 * sstep(clamp(t / 0.1)), 1421);
  const slR = sleeve([[0.053, -0.047], [0.036, -0.026], [0.014, -0.002], [-0.008, 0.02], [-0.024, 0.036], [-0.031, 0.044]], t => 0.0026 + 0.001 * sstep(clamp(t / 0.1)) + 0.0068 * Math.exp(-Math.pow((t - 0.48) / 0.2, 2)), 1431);

  return { noFx: true };
} });
// ---- GAMBLER'S TEETH (Rare: +1 vigour every round; every foe has 2 Might). A handful of human teeth tied in a cloth,
// two of them GOLD (the original look line, restored 2026-12-17: a gambler's gold teeth are wealth, so gold is earned):
// two molars capped in gold. The cloth is shown untied and
// fallen open, so the teeth show; they lie in a loose heap at all angles, roots every way (never in a row: no grin).
// 3D (rule 7): local metres, x right, y up, z toward the camera before the pose (yaw -18, tilt 50, roll 4). A faded
// indigo linen cloth (a small kerchief, about 6.2 cm square) lies open, its middle sagged into a shallow hollow and three of its corners
// still lifted where the knot held them (a soft bowl with a wavy rim), the hem fraying in a few loose threads (no
// border stripes: they made the cloth read as a big handkerchief). In the
// hollow six teeth (life size, 1.8-2.1 cm long) lie on their sides, spread a little apart, no more than two touching:
// a bare molar (a hairline crack), a premolar, an incisor and a canine, and two molars capped in gold (one lifted on
// the others, one in the middle), each showing its crown profile, waisted neck and splayed roots. One corner of
// the cloth (the one that lands topmost on screen) lies flat, so the lifted corners never pair up as ears.
// Teeth: pale ivory enamel crowns (each with a hard catch-light on its lit edge) over darker yellow-brown roots, a dark
// line at the neck (the two-tone is the read); shaded as organic forms (organic(): bands that
// hug the outline) so they read round; each crown 25-30% wider than its waisted neck; roots in bone colours, tapering to
// blunt points, the molars' two thin roots splayed with a gap. The gold caps are shaped to the crown and cover it to
// the neck: each swells from a narrow neck (half-width 0.37) to a wider crown (0.62), three low rounded
// cusps standing out of its chewing end so they break the silhouette, a dark notch between cusps, rounded corners,
// the lower edge bowing just above the neck. The two differ: the second (the middle tooth) is turned so its chewing
// face shows as an oval beyond the cusp line (cusp mounds with catch-lights round a dark central fissure). Each is
// shaded as polished gold on a lying cylinder, laid across the cap: the side toward the key mirrors a pale sky with a
// hard white spec line, a hard dark horizon band runs down the middle, the far side carries the warm ground; the neck
// edge darkens where it turns away; each cusp has a soft lit crest. A saturated warm yellow, unlike the ivory crowns.
// Anchors: each tooth's outline (its own local a along the tooth, b across) laid on the cloth's surface at its centre,
// heights from the cloth's height field; caps in each tooth's own (b, a) coordinates; the soft contact shadow under each
// tooth. Layers: cloth (ink underlay, fills, grain) > frayed threads > per tooth, far to near in pile order: contact
// shadow > root-coloured body (organic, inked) > enamel crown (clipped above the neck) > catch-light > gold cap (ink
// underlay, reflection cells clipped to the cap, ink) > neck line.
def('rl_gamblers_teeth', { size: 0.12, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: -18, tilt: 50, roll: 4 }, W = p => V.rot(p, pose), O = q(0.0, 0.02), rng = K.rngOf(1501), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = (x, y, z) => W([x * u, -y * u, z * u]), k = 1 / (0.004 * u);
  // ---- the cloth: a square (corners at the diamond's points) as a height field, a bowl with lifted corners
  const HS = 0.031, cr = 0.25 * Math.PI;
  const clothXZ = (a, b) => [ (a * Math.cos(cr) - b * Math.sin(cr)) * HS * 1.0, (a * Math.sin(cr) + b * Math.cos(cr)) * HS * 0.92 ];
  let flatC = null;   // the corner laid flat (sign pair), chosen below as the one that lands topmost on screen
  const hY = (a, b) => { const r2 = Math.max(Math.abs(a), Math.abs(b)), cn = Math.pow(Math.abs(a * b), 1.5) * (flatC && Math.sign(a) === flatC[0] && Math.sign(b) === flatC[1] ? 0.05 : 1);
    return 0.008 * r2 * r2 * (flatC && Math.sign(a) === flatC[0] && Math.sign(b) === flatC[1] ? 0.3 : 1) + 0.016 * cn + 0.002 * (noise2(a * 3, b * 3, 1503) - 0.5) + 0.0014 * Math.sin(a * 7 + b * 3) * r2 + 0.0016 * Math.sin((a - b) * 9) * Math.pow(r2, 3); };
  const CL = (a, b) => { const [x, z] = clothXZ(a, b); return M(x, hY(a, b), z); };
  flatC = [[-1, -1], [1, -1], [-1, 1], [1, 1]].reduce((m, c) => (CL(...c)[1] < CL(...m)[1] ? c : m));
  const cs = psurf(CL, -1, 1, -1, 1, 90, 90, () => '#000');
  const upV = V.norm(V.sub(M(0, 1, 0), M(0, 0, 0)));
  const IND = [[0, '#0e121a'], [0.3, '#1e2634'], [0.55, '#2e3a4e'], [0.78, '#46566e'], [1, '#64768e']];
  const clothCol = (n, a, b, p) => { const l = K.lumOf(n), wv = noise3(p[0] * k * 0.5, p[1] * k * 0.5, p[2] * k * 0.5, 1505), fade = noise2(a * 1.5, b * 1.5, 1506);
    let c = ramp(IND, clamp(l * 0.95 + (wv - 0.5) * 0.12)); c = mix(c, '#8a8a80', clamp((fade - 0.55) * 1.2) * 0.4);
    // the woven border: two pale stripes near the hem (in the cloth's own coordinates, so they follow its folds)
    const r2 = Math.max(Math.abs(a), Math.abs(b));
    if (r2 > 0.97) c = mix(c, '#141a22', 0.35); return c; };
  cs.quads.forEach(qd => { if (V.dot(qd.n, upV) < 0) qd.n = V.mul(qd.n, -1); qd.col = clothCol(qd.n, qd.a, qd.b, qd.p[0]); });
  mesh(f, O, cs.quads, { ink: 5, blur: SO.w(0.7) });
  grainOn(f, cs.quads.filter(x => x.n[2] > 0), P, { freq: 0.7, amt: 0.3, amtL: 0.12, seed: 1507 });
  // the hem's frayed threads: short pale-blue strands off the edge, uneven
  { let g = ''; for (let i = 0; i < 70; i++) { const side = Math.floor(rng() * 4), t = rng() * 2 - 1, ab = [[t, -1], [1, t], [t, 1], [-1, t]][side], p0 = P(CL(...ab)), p1 = P(CL(ab[0] * 1.04, ab[1] * 1.04)), d = [p1[0] - p0[0], p1[1] - p0[1]], l = Math.hypot(...d) || 1, L = SO.w(2 + rng() * 5);
      g += `<path d="M${f1(p0[0])} ${f1(p0[1])} q${f1(d[0] / l * L * 0.5 + (rng() - 0.5) * SO.w(2))} ${f1(d[1] / l * L * 0.5)} ${f1(d[0] / l * L)} ${f1(d[1] / l * L)}" stroke="${rng() < 0.5 ? '#5a6a7e' : '#2a3442'}" stroke-width="${SO.w(0.8)}" fill="none" stroke-linecap="round" opacity="0.8"/>`; }
    f.raw(g); }
  // the cloth's surface height at a world (x, z): invert the diamond map
  const yAt = (x, z) => { const xx = x / HS, zz = z / (HS * 0.92), a = xx * Math.cos(cr) + zz * Math.sin(cr), b = -xx * Math.sin(cr) + zz * Math.cos(cr); return hY(clamp(a, -1, 1), clamp(b, -1, 1)); };
  // (the cord is left out: at icon size every cord tried read as a stick)
  if (false) { const S = scene(), cp = [[-0.034, 0, -0.004], [-0.032, 0, 0.014], [-0.022, 0, 0.03], [-0.004, 0, 0.036], [0.014, 0, 0.034], [0.024, 0, 0.026]].map(([x, , z]) => [x, yAt(x, z) + 0.0016, z]);
    const cl = arcOf(crPath(cp, 10)), rp = ropeOf(cl.L, 0.0011 * u, u, { deep: '#1a120a', lo: '#3e2e1a', mid: '#6a5432', hi: '#9a8458' }, { seed: 1509, lay: 1.6 });
    tube3d(f, S, O, s => M(...cl.at(s)), (s, ph) => rp.rad(s, ph) * (s > 0.94 ? 1 - (s - 0.94) / 0.06 * 0.5 : 1), rp.col, { ns: 140, np: 16, ref: () => upV, ink: 2.8 }); S.flush();
    const e = P(M(...cl.at(1))), e0 = P(M(...cl.at(0.97))), d = [e[0] - e0[0], e[1] - e0[1]], l = Math.hypot(...d) || 1;
    f.raw(fibres(rng, Array.from({ length: 7 }, () => [e[0], e[1], d[0] / l, d[1] / l]), SO.w(9), ['#6a5432', '#3e2e1a', '#9a8458'], 1.1)); }
  // ---- the teeth: outlines in cm (a along the tooth from the crown's biting end, b across); neck at a = nk
  // outlines (b across, a along from the biting end): each crown 25-30% wider than its waisted neck, roots tapering to
  // blunt points; the molars' two thin roots splayed apart with a gap between them
  const TT = {
    molar: { nk: 0.74, o: [[-0.5, 0.62], [-0.53, 0.36], [-0.46, 0.08], [-0.32, -0.02], [-0.17, 0.06], [0.02, -0.03], [0.2, 0.06], [0.37, -0.01], [0.5, 0.16], [0.53, 0.42], [0.48, 0.64], [0.37, 0.8], [0.41, 1.1], [0.47, 1.45], [0.47, 1.72], [0.4, 1.77], [0.32, 1.5], [0.22, 1.16], [0.1, 1.0], [0.0, 0.98], [-0.11, 1.0], [-0.22, 1.16], [-0.34, 1.5], [-0.43, 1.78], [-0.5, 1.73], [-0.5, 1.45], [-0.43, 1.1], [-0.37, 0.8]] },
    premolar: { nk: 0.78, o: [[-0.36, 0.66], [-0.38, 0.4], [-0.28, 0.06], [-0.14, -0.03], [0.0, 0.08], [0.15, -0.02], [0.3, 0.08], [0.38, 0.4], [0.35, 0.68], [0.27, 0.86], [0.24, 1.2], [0.17, 1.6], [0.1, 1.9], [0.03, 1.98], [-0.05, 1.94], [-0.12, 1.6], [-0.19, 1.2], [-0.26, 0.86]] },
    incisor: { nk: 0.82, o: [[-0.34, 0.0], [0.34, 0.02], [0.37, 0.3], [0.33, 0.6], [0.22, 0.86], [0.19, 1.2], [0.13, 1.5], [0.06, 1.72], [-0.03, 1.74], [-0.1, 1.5], [-0.16, 1.2], [-0.21, 0.86], [-0.33, 0.6], [-0.36, 0.3]] },
    canine: { nk: 0.9, o: [[0.0, -0.02], [0.2, 0.16], [0.35, 0.42], [0.36, 0.68], [0.24, 0.95], [0.21, 1.4], [0.15, 1.8], [0.07, 2.02], [-0.03, 2.04], [-0.11, 1.8], [-0.16, 1.4], [-0.22, 0.95], [-0.35, 0.68], [-0.34, 0.4], [-0.17, 0.14]] },
  };
  // [type, centre x, z (m), angle (deg, the tooth's root direction on the cloth), scale, cap]
  // spread a little apart (no more than two touching), the tin-capped molar lying over the others, lifted
  const PILE = [['premolar', -0.013, -0.006, 300, 1.0, null], ['incisor', 0.011, -0.012, 200, 0.95, null], ['molar', 0.001, 0.013, 20, 1.0, null], ['canine', -0.018, 0.013, 135, 0.82, null],
    ['molar', 0.017, 0.005, 160, 1.0, 'gold'], ['molar', -0.003, -0.002, 172, 1.05, 'gold']];
  const ENAM = { deep: '#6e6650', sh: '#ada28a', mid: '#dcd2b8', lit: '#f6f0e0', refl: '#bcb29a', hatch: 0 };
  const ROOT = { deep: '#4a402c', sh: '#807052', mid: '#b0a07c', lit: '#ccc2a2', refl: '#988a6a', hatch: 0 };
  PILE.forEach(([ty, cx, cz, ang, sc, cap], idx) => {
    const T = TT[ty], ar = ang * Math.PI / 180, dA = [Math.cos(ar), Math.sin(ar)], dB = [-Math.sin(ar), Math.cos(ar)], L0 = T.o.reduce((m, p) => Math.max(m, p[1]), 0) / 2;
    const lift = 0.0032 + (cap ? 0.0035 : 0) + idx * 0.0003;   // later teeth lie a little higher (on the others)
    const toW = ([b, a], dy = 0) => { const x = cx + ((a - L0) * dA[0] + b * dB[0]) * 0.01 * sc, z = cz + ((a - L0) * dA[1] + b * dB[1]) * 0.01 * sc; return M(x, yAt(x, z) + lift + dy, z); };
    const ol = crPath([...T.o, T.o[0]], 4).map(p => P(toW(p)));
    // contact shadow on the cloth (down and to the right of the key)
    f.raw(`<path d="${SO.sm(ol.map(([x, y]) => [x + SO.w(5), y + SO.w(7)]))}" fill="#06080c" opacity="0.55" filter="url(#${blurF(f, SO.w(3), 'ts')})"/>`);
    // the root (whole tooth in root colour), then the crown clipped to the part above the neck, a dark neck line
    const d = K.organic(f, ol, ROOT, { depth: SO.w(16), ink: cap ? 2.8 : 4, hatch: 0 });
    const crownPoly = crPath([...T.o.filter(p => p[1] <= T.nk + 0.02), [T.o[0][0], T.nk + 0.05]], 4);
    const neckClip = [[-1, -0.5], [1, -0.5], [1, T.nk], [-1, T.nk]].map(p => P(toW(p)));
    f.raw(`<g ${SO.clipTo(f, SO.pd(neckClip))}>`); K.organic(f, ol, ENAM, { depth: SO.w(16), ink: 4, hatch: 0, noInk: true }); f.raw('</g>');
    if (!cap) { const cpts = crPath([...T.o.filter(p => p[1] <= T.nk), T.o[0]], 4).map(p => P(toW(p))), c2 = cpts.reduce((m, p) => [m[0] + p[0] / cpts.length, m[1] + p[1] / cpts.length], [0, 0]), run = [];
      for (const p of cpts) { const e = [p[0] - c2[0], p[1] - c2[1]], l = Math.hypot(...e) || 1; if ((e[0] * LS[0] + e[1] * LS[1]) / l > 0.6) run.push([p[0] - e[0] / l * SO.w(2.6), p[1] - e[1] / l * SO.w(2.6)]); }
      if (run.length > 2) f.raw(`<g ${SO.clipTo(f, d)}><path d="${SO.sm(run.slice(0, Math.max(3, Math.ceil(run.length * 0.6))), false)}" stroke="#ffffff" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round" opacity="0.85"/></g>`); }
    let capD = null, capBot = null;
    if (cap) { // the cap: a molar crown in gold, swelling from a narrow neck to a wider crown, three low rounded cusps
      // standing out of its chewing end (so they break the silhouette); the second cap is turned so more of its chewing
      // face shows: an oval occlusal face beyond the cusp line, its cusps as mounds round a dark central fissure
      const occ = idx === 5, nkC = T.nk - 0.02, cuC = [-0.3, 0.02, 0.32];
      const cusp = bb => cuC.reduce((m2, c) => m2 + 0.075 * Math.exp(-Math.pow((bb - c) / 0.12, 2)), 0);
      const hw = aa => 0.37 + 0.25 * sstep(clamp((nkC - aa) / (nkC - 0.14)));   // half-width: 0.37 at the neck, 0.62 at the crown
      const top = []; for (let k2 = 0; k2 <= 36; k2++) { const bb = -0.5 + k2 / 36; top.push([bb, -0.02 - cusp(bb) + 0.1 * Math.pow(Math.abs(bb) / 0.5, 4)]); }
      const ofs = occ ? bb => 0.3 * Math.sqrt(Math.max(0, 1 - Math.pow(bb / 0.52, 2))) : () => 0;   // the occlusal face's depth beyond the cusp line
      const topO = top.map(([bb, aa]) => [bb, aa - ofs(bb)]);
      const cornR = sg => Array.from({ length: 5 }, (_, k2) => { const th = Math.PI / 2 * (k2 + 1) / 6; return [sg * (0.52 + 0.1 * Math.sin(th)), 0.08 + 0.1 * (1 - Math.cos(th))]; });
      const side = sg => Array.from({ length: 12 }, (_, k2) => { const aa = 0.2 + (nkC - 0.2) * k2 / 11; return [sg * hw(aa), aa]; });
      const bot = []; for (let k2 = 0; k2 <= 16; k2++) { const t = k2 / 16, bb = 0.37 - 0.74 * t; bot.push([bb, nkC - 0.08 + 0.08 * (1 - Math.pow(bb / 0.37, 2))]); }
      const capL = [...topO, ...cornR(1), ...side(1), ...bot, ...side(-1).reverse(), ...cornR(-1).reverse()];
      const capO = crPath([...capL, capL[0]], 3).map(p => P(toW(p, 0.0005)));
      capD = SO.sm(capO);
      // the gold by reflection of a lying cylinder, laid across the cap (b, normalised by the local half-width): the side
      // toward the key mirrors the pale sky with a hard white spec line, a hard dark horizon band runs down the MIDDLE,
      // the far side carries the warm ground; the neck edge darkens where it turns away
      const sL = Math.sign(V.dot(V.sub(P(toW([0.4, 0.3])), P(toW([-0.4, 0.3]))).concat(0), [LS[0], LS[1], 0]) || 1);
      const GR = [[-1, '#5a360c'], [-0.62, '#a86e1e'], [-0.3, '#8a5614'], [-0.17, '#2a1604'], [0.05, '#2a1604'], [0.12, '#b8822a'], [0.45, '#ecc462'], [0.78, '#fbe6a4'], [1, '#d8aa48']];
      let cg = ''; const NB = 44, NA = 30, a0s = -0.3;
      for (let i = 0; i < NB; i++) for (let j = 0; j < NA; j++) { const b0 = -0.66 + 1.32 * i / NB, b1 = -0.66 + 1.32 * (i + 1) / NB, a0 = a0s + (nkC - a0s) * j / NA, a1 = a0s + (nkC - a0s) * (j + 1) / NA, bm = (b0 + b1) / 2, am = (a0 + a1) / 2;
        let c = ramp(GR, clamp(sL * bm / hw(Math.max(am, 0.14)) * 0.95, -1, 1)); if (am > nkC - 0.12) c = mix(c, '#3a2206', 0.25 * (am - nkC + 0.12) / 0.12);
        const qq = [[b0, a0], [b1, a0], [b1, a1], [b0, a1]].map(p => P(toW(p, 0.0005))); cg += `<path d="${SO.pd(qq)}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.2)}"/>`; }
      // each cusp a rounded lobe: shaded on its far flank, a soft lit crest on its near flank, a dark notch between lobes
      for (const c0 of cuC) { const lobe = Array.from({ length: 9 }, (_, k2) => { const bb = c0 - 0.13 + 0.26 * k2 / 8; return [bb, -0.02 - cusp(bb) + 0.035 - ofs(bb)]; });
        cg += `<path d="${SO.sm(lobe.map(p => P(toW(p, 0.0005))), false)}" stroke="#fbe4a0" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round" opacity="0.8"/>`; }
      for (const nb of [-0.14, 0.17]) { const nt = [[nb, -0.03 - ofs(nb)], [nb + 0.01, 0.06 - ofs(nb) * 0.5]].map(p => P(toW(p, 0.0005))); cg += `<path d="${SO.pd(nt, false)}" stroke="#2a1604" stroke-width="${SO.w(2.4)}" stroke-linecap="round" opacity="0.85"/>`; }
      if (occ) { // the occlusal face: a paler sky-lit oval beyond the cusp line, three cusp mounds, a dark Y fissure
        const face = [...top.map(([bb, aa]) => [bb, aa + 0.01]), ...topO.slice().reverse()], fd2 = SO.sm(face.map(p => P(toW(p, 0.0006))));
        let og = `<path d="${fd2}" fill="#f2cc6a"/><path d="${fd2}" fill="none" stroke="#8a5614" stroke-width="${SO.w(3)}" opacity="0.6"/>`;
        for (const c0 of cuC) { const m = [c0, -0.02 - cusp(c0) - ofs(c0) * 0.5], mp = P(toW(m, 0.0006)), ed = P(toW([c0 + 0.1, m[1]], 0.0006)), rr = Math.hypot(ed[0] - mp[0], ed[1] - mp[1]);
          og += `<ellipse cx="${f1(mp[0] - rr * 0.15)}" cy="${f1(mp[1] - rr * 0.15)}" rx="${f1(rr * 0.85)}" ry="${f1(rr * 0.6)}" fill="#fbe8a8" opacity="0.8"/><ellipse cx="${f1(mp[0] - rr * 0.3)}" cy="${f1(mp[1] - rr * 0.3)}" rx="${f1(rr * 0.25)}" ry="${f1(rr * 0.18)}" fill="#ffffff"/>`; }
        const fis = [[-0.42, -0.1 - ofs(-0.42) * 0.5], [-0.15, -0.1 - ofs(-0.15) * 0.55], [0.17, -0.1 - ofs(0.17) * 0.55], [0.42, -0.1 - ofs(0.42) * 0.5]].map(p => P(toW(p, 0.0006)));
        og += `<path d="${SO.sm(fis, false)}" stroke="#3a1e04" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/>`;
        cg += `<g ${SO.clipTo(f, fd2)}>${og}</g><path d="${SO.sm(top.map(p => P(toW([p[0], p[1] + 0.01], 0.0006))), false)}" stroke="#6a4210" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.7"/>`; }
      const st = [0.1, 0.22, 0.34, 0.46, nkC - 0.14].map(aa => P(toW([sL * hw(aa) * 0.62, aa], 0.0005)));
      cg += `<path d="${SO.sm(st, false)}" stroke="#ffffff" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round"/>`;
      f.raw(`<path d="${capD}" fill="#2a1804" stroke="${INK}" stroke-width="${SO.w(4)}" stroke-linejoin="round"/><g ${SO.clipTo(f, capD)}>${cg}</g><path d="${capD}" fill="none" stroke="${INK}" stroke-width="${SO.w(4)}" stroke-linejoin="round"/>`);
      capBot = bot; }
    const nl = (capBot ? capBot.map(([bb, aa]) => [bb * 1.02, aa + 0.015]) : [[-0.6, T.nk], [-0.2, T.nk + 0.05], [0.2, T.nk + 0.02], [0.6, T.nk]]).map(p => P(toW(p)));
    f.raw(`<g ${SO.clipTo(f, d)}><path d="${SO.sm(nl, false)}" stroke="${cap ? '#0e0c0a' : '#3a2a14'}" stroke-width="${SO.w(cap ? 3 : 2)}" fill="none" opacity="0.85"/>${cap ? `<path d="${SO.sm(nl.map(([x, y]) => [x, y - SO.w(2.2)]), false)}" stroke="#fff0b8" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.8"/>` : ''}</g>`);
    if (!cap && ty === 'molar') { const cr2 = [[0.1, 0.05], [0.06, 0.3], [0.12, 0.55]].map(p => P(toW(p))); f.raw(`<path d="${SO.sm(cr2, false)}" stroke="#3a2a14" stroke-width="${SO.w(1)}" fill="none" opacity="0.7"/>`); }
  });
  return { noFx: true };
} });
// ---- BOUNTY RIBBON (Uncommon: each elite won pays 30 more gold and 10 more Ostia). Look change: a BLACK ribbon and
// BROWN wax (red is for blood); only the notice scrap's rubric heading keeps a touch of red ink. Drawn as the token a
// bounty is paid against: a scrap torn from a bounty notice, sealed at its foot with brown wax, two black ribbon tails
// coming out from under the seal with swallowtail ends. The notice's text is illegible hand marks, never letters.
// 3D (rule 7): local metres, x right, y up, z toward the camera before the pose (yaw 14, tilt 54, roll -6: lying on a
// table, seen from above and turned). The scrap: parchment 6.2 x 7.4 cm (kept small so the ribbon and seal lead,
// apart from the Almanac Page), torn on every side (a ragged outline), its top
// edge notched where it was torn off the nail (a rust stain round the notch), its right top corner curling up 1 cm; its
// torn edge shows pale fibres. Its heading is one line of rubric (red-brown) hand marks; under it six lines of black
// hand marks (each line broken into words of their own lengths, each word one joined, slanting scribble whose rhythm and
// height wander; no letter shapes). The marks are laid in the paper's own coordinates, so they rise with the curl. The
// ribbon: two tails of black silk ribbon 1.8 cm wide, 6.4 and 6.8 cm long, each from under the seal, lying on the paper
// and then on the table past its foot, splaying apart, each with one soft twist (its face turning toward the light
// shows the satin's sheen; black elsewhere), cut in a swallowtail. The seal: a lump of brown wax 3.4 cm across pressed
// over the tails' roots and the paper's foot, its edge spread in uneven lobes, a rectangular signet impression (rounded
// corners; never round: eye rule) with a worn raised device in it, its far inside wall catching light (F29).
// Anchors: the paper's surface as a height field over its own (a, b) coordinates; the seal's centre at the paper's
// foot; the tails' centre lines from the seal's centre outward, their heights from the paper where they lie on it;
// the impression in the seal's top. Layers: paper (ink, fills, grain, torn-edge fibres) > hand marks > ribbon tails
// (ink underlay, fills) > seal (soft shadow, lobed body) > impression (floor, device, walls, lit far wall).
def('rl_bounty_ribbon', { size: 0.13, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 14, tilt: 54, roll: -6 }, W = p => V.rot(p, pose), O = q(0.0, 0.02), rng = K.rngOf(1601), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = (x, y, z) => W([x * u, -y * u, z * u]), k = 1 / (0.004 * u), upV = V.norm(V.sub(M(0, 1, 0), M(0, 0, 0)));
  // ---- the paper: (a, b) in metres, a right, b toward the camera; its ragged outline; a curl at the far right corner
  const PW = 0.031, PH = 0.037, pc = [0.0, -0.008];
  const ol = []; { const N = 72; for (let i = 0; i < N; i++) { const t = i / N, side = Math.floor(t * 4), f4 = t * 4 - side;
      const base = [[-1 + 2 * f4, -1], [1, -1 + 2 * f4], [1 - 2 * f4, 1], [-1, 1 - 2 * f4]][side], jag = 0.06 * (noise2(t * 40, 1, 1603) - 0.5) + 0.03 * (rng() - 0.5);
      let [a, b] = [base[0] * PW, base[1] * PH]; const nrm = [[0, -1], [1, 0], [0, 1], [-1, 0]][side]; a += nrm[0] * jag * PW; b += nrm[1] * jag * PH;
      if (side === 0 && Math.abs(base[0] + 0.15) < 0.12) b += 0.008 * (1 - Math.abs(base[0] + 0.15) / 0.12);   // the torn notch at the top
      ol.push([a + pc[0], b + pc[1]]); } }
  const curl = (a, b) => { const t = clamp(((a - pc[0]) / PW + (pc[1] - b) / PH - 1.1) / 0.9); return 0.011 * t * t; };
  const pY = (a, b) => 0.0004 + curl(a, b) + 0.0006 * (noise2(a * 60, b * 60, 1604) - 0.5);
  const PS = psurf((a, b) => M(a, pY(a, b), b), pc[0] - PW * 1.1, pc[0] + PW * 1.1, pc[1] - PH * 1.1, pc[1] + PH * 1.1, 50, 60, () => '#000');
  const PAR = [[0, '#3a2e1c'], [0.35, '#7a6646'], [0.6, '#a8926a'], [0.82, '#c8b48a'], [1, '#e0d0a6']];
  PS.quads.forEach(qd => { if (V.dot(qd.n, upV) < 0) qd.n = V.mul(qd.n, -1); const l = K.lumOf(qd.n), p = qd.p[0], st = noise3(p[0] * k * 0.4, p[1] * k * 0.4, p[2] * k * 0.4, 1605);
    let c = ramp(PAR, clamp(l * 0.95 + (st - 0.5) * 0.18)); const ed = Math.max(Math.abs((qd.a - pc[0]) / PW), Math.abs((qd.b - pc[1]) / PH)); if (ed > 0.85) c = mix(c, '#5a4428', (ed - 0.85) * 2.2);
    const rs = Math.hypot(qd.a - (pc[0] - 0.15 * PW), qd.b - (pc[1] - PH * 0.86)); if (rs < 0.009) c = mix(c, '#6a3c1c', (1 - rs / 0.009) * 0.55);   // rust stain at the nail notch
    qd.col = c; });
  const olP = ol.map(([a, b]) => P(M(a, pY(a, b), b))), olD = SO.sm(olP);
  f.raw(`<path d="${olD}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(5)}" stroke-linejoin="round"/>`);
  f.raw(`<g ${SO.clipTo(f, olD)}>`); fills(f, O, PS.quads); f.raw('</g>');
  f.raw(`<g ${SO.clipTo(f, olD)}>`); grainOn(f, PS.quads.filter(x => x.n[2] > 0), P, { freq: 0.6, amt: 0.12, amtL: 0.1, seed: 1607 }); f.raw('</g>');
  // the torn edge: a pale fibrous rim just inside the outline (torn paper shows its fibres light)
  f.raw(`<g ${SO.clipTo(f, olD)}><path d="${olD}" fill="none" stroke="#efe4c4" stroke-width="${SO.w(3)}" opacity="0.5"/></g><path d="${olD}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/>`);
  // ---- the hand marks: the rubric heading, then six lines of black marks, each broken into words of their own lengths
  { let g = ''; const line = (b0, a0, a1, col, wd, amp, seed, gapP) => { let a = a0; const r = K.rngOf(seed);
      while (a < a1) { const wl = 0.005 + r() * 0.013, e = Math.min(a1, a + wl), pts = [], fr = 0.0014 + r() * 0.0012, ph0 = r() * 6, sl = 0.25 + r() * 0.2; let tall = -1;
        for (let t = a; t <= e; t += 0.00022) { const cyc = (t - a) / fr * Math.PI * 2 + ph0, env = 0.3 + 0.9 * noise2(t * 700, b0 * 300, seed), wob = -amp * (0.55 * Math.sin(cyc) + 0.45 * Math.sin(cyc * 0.37 + ph0 * 2)) * env, bb = b0 + wob, aa = t + sl * wob * 0.6;
          pts.push(P(M(aa, pY(aa, bb) + 0.0002, bb))); }
        if (pts.length > 2) g += `<path d="${SO.sm(pts, false)}" stroke="${col}" stroke-width="${SO.w(wd * (0.8 + 0.4 * r()))}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(0.75 + 0.2 * r())}"/>`;
        a = e + 0.0018 + r() * gapP; } };
    line(pc[1] - PH * 0.62, pc[0] - PW * 0.62, pc[0] + PW * 0.5, '#7a2a1a', 3.2, 0.0011, 1611, 0.003);
    for (let i = 0; i < 6; i++) { const b0 = pc[1] - PH * 0.36 + i * PH * 0.15, a0 = pc[0] - PW * (0.72 - 0.04 * ((i * 7) % 3)), a1 = pc[0] + PW * (i === 5 ? 0.1 : 0.66 - 0.05 * ((i * 5) % 3));
      line(b0, a0, a1, '#1a120a', 1.6, 0.0007, 1620 + i, 0.002); }
    f.raw(`<g ${SO.clipTo(f, olD)}>${g}</g>`); }
  // ---- the ribbon tails: black silk strips from under the seal, splaying out over the paper's foot onto the table
  const sc = [pc[0] + 0.004, pc[1] + PH * 0.86];   // the seal's centre (on the paper's foot)
  const satin = (n, p) => { const l = K.lumOf(n), r = noise3(p[0] * k * 0.3, p[1] * k * 0.3, p[2] * k * 0.3, 1631);
    let c = mix('#060608', '#26282e', clamp(l * 1.2 - 0.35)); const h2 = Math.pow(clamp(V.dot(V.norm(n), HV)), 14); c = mix(c, '#6a7280', clamp(h2 * 0.9)); return mix(c, r > 0.5 ? '#2c2e34' : '#040406', Math.abs(r - 0.5) * 0.3); };
  const tail = (dir, len, tw, twS, seed) => { const RW = 0.009, tipD = 0.01;
    // centre line on the paper/table (y from the paper where it lies on it), a gentle bend; its twist angle th(s)
    const C0 = s => { const a = sc[0] + dir[0] * len * s + dir[1] * 0.006 * Math.sin(s * 3.1 + seed), b = sc[1] + dir[1] * len * s - dir[0] * 0.006 * Math.sin(s * 3.1 + seed); return [a, b]; };
    const yOn = (a, b) => { const inside = Math.abs(a - pc[0]) < PW * 0.98 && Math.abs(b - pc[1]) < PH * 0.98; return (inside ? pY(a, b) : 0) + 0.0008; };
    const th = s => tw * Math.exp(-Math.pow((s - twS) / 0.12, 2));
    const F = (s, w) => { const [a, b] = C0(s), [a2, b2] = C0(Math.min(1, s + 0.01)), [a1, b1] = C0(Math.max(0, s - 0.01)), d = V.norm([a2 - a1, 0, b2 - b1]), side = [-d[2], 0, d[0]];
      // the swallowtail: the end cut in a V (the tip of each half runs on past the middle)
      const notch = s > 1 - tipD / len ? 1 : 0, sCut = 1 - (tipD / len) * (1 - Math.abs(w));
      const ss = Math.min(s, sCut), [aa, bb] = C0(ss), t = th(ss), wv = w * RW, y0 = yOn(aa, bb);
      return M(aa + side[0] * wv * Math.cos(t), y0 + Math.abs(wv) * Math.sin(Math.abs(t)) + 0.0005 * Math.sin(ss * 11 + w * 1.5 + seed), bb + side[2] * wv * Math.cos(t)); };
    const qs = psurf(F, 0, 1, -1, 1, 120, 14, () => '#000').quads;
    qs.forEach(qd => { if (V.dot(qd.n, upV) < 0) qd.n = V.mul(qd.n, -1); qd.col = satin(qd.n, qd.p[0]); });
    mesh(f, O, qs, { ink: 3.4, cull: -2 }); };
  tail([-0.5, 0.87], 0.064, 1.25, 0.5, 1); tail([0.6, 0.8], 0.068, -1.1, 0.42, 2);
  // ---- the seal: brown wax lobes spread round a dome, the rectangular impression in its top
  const WAX = { deep: '#1e1008', sh: '#3e2412', mid: '#64401e', lit: '#94683a', refl: '#4e3018', hatch: 0.35 };
  const sR = 0.017, lob = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, r = sR * (0.86 + 0.14 * Math.sin(a * 3 + 0.7) + 0.08 * Math.sin(a * 7 + 2) + 0.05 * (rng() - 0.5)); return [sc[0] + Math.cos(a) * r, sc[1] + Math.sin(a) * r * 0.95]; });
  const lobP = lob.map(([a, b]) => P(M(a, 0.0035, b)));
  f.raw(`<path d="${SO.sm(lobP.map(([x, y]) => [x + SO.w(5), y + SO.w(7)]))}" fill="#08060a" opacity="0.5" filter="url(#${blurF(f, SO.w(3), 'ws')})"/>`);
  const sD = K.organic(f, lobP, WAX, { depth: SO.w(26), ink: 5, hatch: 0.4 });
  // the dome's lit crown and a raised rim round the impression; the impression: a rounded rectangle pressed in
  const imp = []; { const hw = 0.0078, hh = 0.0062, rr = 0.002; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), ex = Math.sign(ca) * Math.min(Math.abs(ca) * 1.6, 1), ey = Math.sign(sa) * Math.min(Math.abs(sa) * 1.6, 1);
    imp.push([sc[0] - 0.001 + (ex * (hw - rr) + ca * rr) * Math.cos(0.18) - (ey * (hh - rr) + sa * rr) * Math.sin(0.18), sc[1] + (ex * (hw - rr) + ca * rr) * Math.sin(0.18) + (ey * (hh - rr) + sa * rr) * Math.cos(0.18)]); } }
  const impP = imp.map(([a, b]) => P(M(a, 0.0062, b))), iD = SO.sm(impP), off = d0 => `transform="translate(${f1(-LS[0] * d0)},${f1(-LS[1] * d0)})"`;
  f.raw(`<g ${SO.clipTo(f, sD)}><path d="${SO.sm(impP.map(([x, y]) => [x - SO.w(3), y - SO.w(3)]))}" fill="none" stroke="#b4884e" stroke-width="${SO.w(3.5)}" opacity="0.55"/></g>`);
  f.raw(`<g ${SO.clipTo(f, iD)}><path d="${iD}" fill="#3a2210"/><path d="${iD}" ${off(-SO.w(4))} fill="#5a3a1c"/>`
    // the worn device: a raised lump inside (a beast's outline worn smooth: an irregular blob with a lit upper-left edge)
    + (() => { const dv = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, r = 0.0036 * (0.7 + 0.3 * Math.sin(a * 2 + 1) + 0.15 * Math.sin(a * 5)); return P(M(sc[0] - 0.001 + Math.cos(a) * r * 1.3, 0.0058, sc[1] + Math.sin(a) * r)); });
      return `<path d="${SO.sm(dv)}" fill="#7a522a"/><path d="${SO.sm(dv.slice(8, 15), false)}" stroke="#a87a48" stroke-width="${SO.w(1.6)}" fill="none"/><path d="${SO.sm(dv.slice(0, 7), false)}" stroke="#24140a" stroke-width="${SO.w(1.4)}" fill="none"/>`; })()
    + `<path d="${iD}" fill="none" stroke="#1a0c04" stroke-width="${SO.w(5)}" ${off(-SO.w(2))} opacity="0.75"/></g><path d="${iD}" fill="none" stroke="#1a0c04" stroke-width="${SO.w(1.8)}"/>`);
  // the wall of the impression on the far side catches the light (lower right inside edge, F29)
  f.raw(`<g ${SO.clipTo(f, iD)}><path d="${SO.sm(impP.slice(2, 14), false)}" stroke="#a87a48" stroke-width="${SO.w(2.2)}" fill="none" transform="translate(${f1(-SO.w(1.5))},${f1(-SO.w(1.5))})" opacity="0.8"/></g>`);
  return { noFx: true };
} });
// ---- WEEPING ICON (Uncommon: every hero heals 2 and gains 3 stress each round). Small painted wooden icon of a saint,
// a dark tear stain. Look change: holy, so a gold ground and halo are allowed. The saint is kept small and stylised as
// a painting (flat, icon-painter's shading), eyes closed and downcast (lids only: no open pair of eyes); the halo is
// painted gold on the panel with one incised outline (no glow: F36). The tear stain (1.2 mm wide where it leaves the
// lower lid) runs down the cheek along the face's curve and wanders partway down the mantle, narrowing and fading to a
// small bead where it stopped (F35).
// 3D (rule 7): local metres, x right, y up, z out of the painted face, before the pose (yaw 26, pitch -9, roll -4: a
// panel standing on its foot, leaning back a little, turned a quarter so its right edge shows its thickness). The
// panel: a board 9 x 12 cm and 1.6 cm thick with a round-arched top; its face a raised border 7.5 mm wide around a field
// sunk 2.5 mm (the kovcheg), the field's walls showing on the side away from the turn. The field is gilded (gold by
// reflection, rubbed through to red-brown bole in a few worn places, fine craquelure); on it the halo (a disc of
// paler gold behind the head, one incised ring), the saint's head (an oval face tilted 12 degrees, olive shadow and pale
// highlights in icon manner, brows, closed downcast lids, a long nose, a small mouth) and a dark blue mantle over the
// head and shoulders with a painted gold hem line. The border and the board's edges are old dark walnut, its grain
// running up the board, the edges worn pale. Varnish darkened toward the edges.
// Anchors: the panel's outline and the field (its outline inset by the border) in the panel's own plane; every painted
// mark laid in the field's plane (the sunk depth) through the pose; the stain from the eye's measured point down to the
// stain's stop. Layers: board (walls, bevels, front: the border) > field wall (the sunk step) > gold ground > halo >
// mantle > face > features > craquelure and wear > tear stain.
def('rl_weeping_icon', { size: 0.13, Yc: 0.06, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 26, pitch: -9, roll: -4 }, W = p => V.rot(p, pose), O = q(0.0, 0.06), rng = K.rngOf(1701), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = (x, y, z) => W([x * u, -y * u, z * u]), k = 1 / (0.005 * u);
  const HW = 0.045, HH = 0.06, AR = 0.015, TH = 0.016, BD = 0.0075, SK = 0.0025;
  const outline = (inset) => { const pts = [], hw = HW - inset; pts.push([-hw, -HH + inset], [hw, -HH + inset]); for (let i = 0; i <= 8; i++) pts.push([hw, -HH + inset + (AR + HH - inset) * i / 8]);
    for (let i = 1; i < 40; i++) { const a = i / 40 * Math.PI; pts.push([Math.cos(a) * hw, AR + Math.sin(a) * hw]); } for (let i = 0; i <= 8; i++) pts.push([-hw, AR - (AR + HH - inset) * i / 8]); return pts; };
  const outer = outline(0), field = outline(BD);
  // walnut: dark brown, grain running up the board (noise stretched along y), worn pale on edges facing the key
  const wood = (n, p) => { const l = K.lumOf(n), g = noise3(p[0] * k * 2.4, p[1] * k * 0.15, p[2] * k * 2.4, 1703), g2 = noise3(p[0] * k * 6, p[1] * k * 0.4, p[2] * k * 6, 1704);
    let c = ramp([[0, '#120a06'], [0.35, '#2e1c10'], [0.6, '#4e3220'], [0.85, '#74503a'], [1, '#8e6a50']], clamp(l * 0.95 + (g - 0.5) * 0.25 + (g2 - 0.5) * 0.12)); return c; };
  const O2 = P(M(0, 0, 0)), Wl = p => W(p);
  texPlate(f, O2, Wl, outer.map(([x, y]) => [x * u, y * u]), [], TH * u, 0.0016 * u, wood, { grid: SO.w(2.2), hammer: 0.05, bevel: (n, p) => { const c = wood(n, p); return K.lumOf(n) > 0.68 ? mix(c, '#a88a68', 0.45) : c; } });
  // ---- the sunk field: its wall (the step down from the border), then everything painted on it, clipped to it
  const zF = TH / 2, zS = zF - SK, FP = (x, y, z = zS) => P(M(x, y, z));
  const fTop = field.map(([x, y]) => FP(x, y, zF)), fBot = field.map(([x, y]) => FP(x, y, zS)), fD = SO.sm(fTop), bD = SO.sm(fBot);
  f.raw(`<g ${SO.clipTo(f, fD)}><path d="${fD}" fill="#1a1008"/><path d="${bD}" fill="#3a2414"/></g>`);
  const cl = SO.clipTo(f, bD);
  const GOLDL = { smooth: true, specAt: 0.93, sky: '#d0b05c', sky2: '#eed894', mid: '#a8863c', hor: '#4a3612', gnd: '#7a5c26', gnd2: '#8a6a2e', spec: '#fff2c8' };
  let g = '';
  // gold ground: burnished leaf (by reflection, the field's normal tipped a little by the gesso's waviness), a grid of cells
  { const nF = V.norm(W([0, 0, 1])), N = 64; for (let i = 0; i < N; i++) for (let j = 0; j < N * 1.4; j++) { const x0 = -HW + 2 * HW * i / N, x1 = -HW + 2 * HW * (i + 1) / N, y0 = -HH + (HH + AR + HW) * j / (N * 1.4), y1 = -HH + (HH + AR + HW) * (j + 1) / (N * 1.4);
      const nn = V.norm(V.add(nF, W([0.22 * (noise2(x0 * 22, y0 * 22, 1705) - 0.5), 0.22 * (noise2(x0 * 22, y0 * 22, 1706) - 0.5), 0]))), c0 = envCol(nn, GOLDL), m = mix(c0, '#8a6a2c', 0.3);
      const ed = Math.min(HW - Math.abs(x0), y0 + HH) / 0.02; g += `<path d="${SO.pd([FP(x0, y0), FP(x1, y0), FP(x1, y1), FP(x0, y1)])}" fill="${mix(m, '#2a1a08', clamp(0.45 - ed * 0.3))}" stroke="${mix(m, '#2a1a08', clamp(0.45 - ed * 0.3))}" stroke-width="${SO.w(0.6)}"/>`; } }
  // the painted figure, in the field's plane (x, y metres from the panel centre)
  const tilt = -12 * Math.PI / 180, hc = [-0.003, 0.016], R2 = ([x, y]) => [hc[0] + x * Math.cos(tilt) - y * Math.sin(tilt), hc[1] + x * Math.sin(tilt) + y * Math.cos(tilt)];
  const path = (pts, close = true) => SO.sm(pts.map(p => FP(...R2(p))), close);
  const ell = (cx, cy, rx, ry, n = 32) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  // halo: a paler gold disc behind the head, one incised ring (painted: no glow)
  g += `<path d="${path(ell(0, 0.002, 0.0205, 0.0205, 48))}" fill="#d2b264" opacity="0.55"/><path d="${path(ell(0, 0.002, 0.0205, 0.0205, 48))}" fill="none" stroke="#5a3e14" stroke-width="${SO.w(1.6)}"/>`;
  // mantle: dark blue over the head and down to the shoulders, filling the field's foot; a gold hem line along its edge
  const mantle = [[-0.0125, -0.014], [-0.013, -0.002], [-0.0115, 0.009], [-0.007, 0.0155], [0, 0.0172], [0.007, 0.0155], [0.0115, 0.009], [0.013, -0.002], [0.0135, -0.016], [0.022, -0.03], [0.04, -0.045], [0.05, -0.09], [-0.05, -0.09], [-0.04, -0.045], [-0.022, -0.03]];
  g += `<path d="${path(mantle)}" fill="#1e2a3e"/><path d="${path(mantle.map(([x, y]) => [x * 0.86 - 0.004, y * 0.96 + 0.001]))}" fill="#2e3e58" opacity="0.8"/><path d="${path([[0.004, -0.018], [0.012, -0.03], [0.026, -0.048], [0.03, -0.09]], false)}" stroke="#121a28" stroke-width="${SO.w(2.4)}" fill="none"/><path d="${path([[-0.008, -0.02], [-0.018, -0.036], [-0.026, -0.06]], false)}" stroke="#121a28" stroke-width="${SO.w(2)}" fill="none"/>`;
  const hem = [[-0.0098, -0.012], [-0.0105, -0.002], [-0.0092, 0.0075], [-0.0055, 0.0128], [0, 0.0142], [0.0055, 0.0128], [0.0092, 0.0075], [0.0105, -0.002], [0.011, -0.014]];
  g += `<path d="${path(hem, false)}" stroke="#b89448" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.9"/>`;
  // the face: an oval, olive shadow on its right (away from the key), ochre flesh, pale highlights on brow, nose and cheek
  const face = ell(0, -0.0005, 0.0068, 0.0094, 36);
  g += `<path d="${path(face)}" fill="#6a5636"/><path d="${path(face.map(([x, y]) => [x * 0.84 - 0.0011, y * 0.9 + 0.0004]))}" fill="#a07c50"/><path d="${path(face.map(([x, y]) => [x * 0.5 - 0.002, y * 0.6 + 0.001]))}" fill="#c09a68" opacity="0.8"/>`;
  g += `<path d="${path([[-0.0035, 0.0032], [-0.0005, 0.0034]], false)}" stroke="#e0c08e" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.8"/>`;
  // features: brows, closed lids curving down, the nose's long line and its base, the mouth (thin, dark brown)
  const ln = (pts, w, c = '#2a1608') => { g += `<path d="${path(pts, false)}" stroke="${c}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round"/>`; };
  ln([[-0.0052, 0.0038], [-0.0032, 0.0049], [-0.0012, 0.0042]], 1.3); ln([[0.0012, 0.0042], [0.0032, 0.0049], [0.0052, 0.0038]], 1.3);
  ln([[-0.0047, 0.0019], [-0.0031, 0.0011], [-0.0015, 0.0017]], 1.4); ln([[0.0015, 0.0017], [0.0031, 0.0011], [0.0047, 0.0019]], 1.4);
  ln([[-0.0002, 0.0036], [-0.0004, 0.001], [-0.0006, -0.0022], [0.0006, -0.0029]], 1.1, '#3a2010');
  ln([[-0.0016, -0.0056], [0.0, -0.0053], [0.0016, -0.0056]], 1.4, '#3a1a0e'); ln([[-0.0009, -0.0064], [0.0009, -0.0064]], 1.0, '#5a3020');
  // craquelure: a fine irregular crack net over the field (short joined runs, each its own way), and worn gold (bole)
  for (let c = 0; c < 34; c++) { let x = (rng() - 0.5) * 2 * HW * 0.9, y = -HH + rng() * (HH + AR + HW * 0.8), a = rng() * Math.PI * 2; const pts = [];
    for (let s2 = 0; s2 < 5; s2++) { pts.push(FP(x, y)); a += (rng() - 0.5) * 1.6; const L2 = 0.0012 + rng() * 0.0026; x += Math.cos(a) * L2; y += Math.sin(a) * L2; }
    g += `<path d="${SO.pd(pts, false)}" stroke="#1a0e06" stroke-width="${SO.w(0.5)}" fill="none" opacity="0.45"/>`; }
  for (const [x, y, r] of [[-0.035, -0.05, 0.0026], [0.032, 0.03, 0.002], [-0.03, 0.034, 0.0022]]) { const bl = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2, rr = r * (0.6 + 0.5 * rng()); return FP(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8); });
    g += `<path d="${SO.sm(bl)}" fill="#5a3622" opacity="0.7"/>`; }
  // the tear stain: from the saint's left eye (the viewer's right), down the cheek, over the mantle to the field's foot;
  // broadest at the eye, narrowing downward (F35), a darker edge and a thin wet line along its middle
  // the stain leaves the lower lid of the saint's left eye (the viewer's right), runs down the cheek following the face's
  // curve, wanders a little down the mantle and stops partway; broad where it leaves the lid, narrowing (F35) and
  // fading to a small bead where it stopped
  const eye = R2([0.0036, 0.0003]), st = [eye, R2([0.0046, -0.0024]), R2([0.0057, -0.0052]), R2([0.0061, -0.0085]), [eye[0] + 0.0042, eye[1] - 0.0145], [eye[0] + 0.0034, eye[1] - 0.021], [eye[0] + 0.0043, eye[1] - 0.028]];
  const sA = arcOf(crPath(st, 8)), wAt = s => 0.00062 * (1 - 0.6 * s) * (s < 0.04 ? 0.5 + 0.5 * s / 0.04 : 1);
  const side = sg => Array.from({ length: 60 }, (_, i) => { const s = i / 59, p = sA.at(s), p2 = sA.at(Math.min(1, s + 0.01)), p1 = sA.at(Math.max(0, s - 0.01)), dd = [p2[0] - p1[0], p2[1] - p1[1]], l = Math.hypot(...dd) || 1; return FP(p[0] - dd[1] / l * wAt(s) * sg, p[1] + dd[0] / l * wAt(s) * sg); });
  const stD = SO.sm([...side(1), ...side(-1).reverse()]), bd = sA.at(1), b0 = FP(bd[0], bd[1] - 0.0006);
  const gid = `rl10tg${f.o.seed}`, a0 = FP(...sA.at(0)); f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(a0[0])}" y1="${f1(a0[1])}" x2="${f1(b0[0])}" y2="${f1(b0[1])}"><stop offset="0" stop-color="#140a06" stop-opacity="0.92"/><stop offset="0.7" stop-color="#140a06" stop-opacity="0.6"/><stop offset="1" stop-color="#140a06" stop-opacity="0.45"/></linearGradient>`);
  g += `<path d="${stD}" fill="url(#${gid})"/><ellipse cx="${f1(b0[0])}" cy="${f1(b0[1])}" rx="${SO.w(1.9)}" ry="${SO.w(2.3)}" fill="#140a06" opacity="0.6"/>`;
  f.raw(`<g ${cl}>${g}</g>`);
  return { noFx: true };
} });
