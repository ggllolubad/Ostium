// Old relics, group 1 (the first eight of the 24 older icons, redrawn to the new set's bar): Bell Clapper, Saint's Finger,
// Drowned Lantern, Crown of Salt, Hooked Heart, Kraken's Beak, Tidestone and Reliquary of Bones. Each keeps the object of
// its old icon (assets/art/icons/<id>.png, old source art/party/scenes/icons_relics_redraw.js) and is redrawn fresh as the
// batch-1 to batch-10 examples are: made real in 3D (camera space px: x right, y down, z toward the camera), lit by the key
// light (upper left, toward us) and projected; polished metal coloured by what it reflects (K.envCol); old iron, flesh,
// chitin, salt, stone, wood and cloth shaded by their real normals with their own grain; rust and grime drawn as ink-grain
// flakes (F34). Every relic is turned off straight-on. Game ids are used as the def ids.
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
const blurF = (f, sd, tag = 'b') => { const id = `rlo1${tag}${f.o.seed}_${(f._rlo1b = (f._rlo1b || 0) + 1)}`; f.defs.push(`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`); return id; };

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
  if (o.blur) { const id = `rlo1mc${f.o.seed}_${(f._rlo1mc = (f._rlo1mc || 0) + 1)}`, fid = blurF(f, o.blur, 'mb'); f.defs.push(`<clipPath id="${id}">${vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`); g = `<g clip-path="url(#${id})"><g filter="url(#${fid})">${g}</g></g>`; }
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
  const cid = `rlo1gc${f.o.seed}_${(f._rlo1g = (f._rlo1g || 0) + 1)}`, fid = cid + 'f', fid2 = cid + 'g', bb = K.E.bbox(qs.flatMap(qd => qd.p.map(P)));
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
function outlineOf(f, polys, w) { const id = `rlo1ol${f.o.seed}_${(f._rlo1ol = (f._rlo1ol || 0) + 1)}`, d = polys.map(pp => SO.pd(pp)), bb = K.E.bbox(polys.flat());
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


// ---- shared bits for this group
// a world frame for a thing resting on a table: world metres (x right, y UP, z toward the camera) -> camera px about O,
// through the camera pose (yaw turns the table, tilt looks down on it, roll leans the picture)
const camOf = (u, pose) => { const W = p => V.rot(p, pose); return { W, Cw: p => W([p[0] * u, -p[1] * u, p[2] * u]), Dw: d => V.norm(W([d[0], -d[1], d[2]])) }; };
// the share of the screen that a set of screen polygons covers is not needed; a polyline's tangent at i
const tanAt = (pts, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; return V.norm(V.sub(b, a)); };
// a flat strap's section: thin (a) along the frame's N, wide (b) along B, its edges a little rounded
const strapRad = (a, b) => (s, ph) => { const c = Math.cos(ph), sn = Math.sin(ph); return a * b / Math.pow(Math.pow(Math.abs(b * c), 3) + Math.pow(Math.abs(a * sn), 3), 1 / 3); };
// leather: a dark tanned brown, matte, lit edges where it turns to the key, scuffs and creases as soft noise in 3D
const LEATHER = SO.mat('#2e1a0e', 'matte', { lit: '#5e3e28', shade: '#0e0602' });
function leatherCol(n, p, o = {}) { const l = K.lumOf(n), k = o.k || 0.05, m = o.m || LEATHER;
  let c = l > 0.5 ? mix(m.mid, m.lit, clamp((l - 0.5) / 0.4)) : mix(m.sh, m.mid, clamp(l / 0.5));
  const g = noise3(p[0] * k, p[1] * k, p[2] * k, o.seed || 3), sc = noise3(p[0] * k * 4, p[1] * k * 4, p[2] * k * 4, (o.seed || 3) + 5);
  c = mix(c, g > 0.5 ? '#a07a54' : '#100804', Math.abs(g - 0.5) * 0.35); if (sc > 0.72 && l > 0.45) c = mix(c, '#9a7454', (sc - 0.72) * 1.2);
  // the grain: fine pebbling (pores and raised specks) at hide scale
  if (!o.noPebble) { const pb = noise3(p[0] * k * 14, p[1] * k * 14, p[2] * k * 14, (o.seed || 3) + 9); c = mix(c, pb > 0.5 ? '#8a6446' : '#0c0602', Math.abs(pb - 0.5) * 0.7); }
  return c; }



// an overhand knot tied in a cord (from the batch-4 file): a trefoil pulled open along its axis ax (unit, camera), centred
// at c (px), size s (px): returns the centre line (px) from its entry to its exit
function overhand(c, ax, s, n = 90) {
  const a = V.norm(ax), b0 = V.norm(V.cross(a, [0, 0, 1])), b1 = V.cross(a, b0), out = [];
  for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2 + 0.55, x = Math.sin(t) + 2 * Math.sin(2 * t), y = Math.cos(t) - 2 * Math.cos(2 * t), z = -Math.sin(3 * t), st = (i / n - 0.5) * 6;
    out.push(V.add(c, V.add(V.add(V.mul(b0, x * s * 0.27), V.mul(b1, z * s * 0.34)), V.mul(a, y * s * 0.17 + st * s * 0.4)))); }
  return out; }
// a water drop (from the batch-6 file): dark rim, lighter middle, a hard catch-light upper left
function bead(f, c, rx, ry) { const pts = Array.from({ length: 24 }, (_, k) => { const a = k / 24 * Math.PI * 2; return [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry * (Math.sin(a) > 0 ? 1 : 0.92)]; });
  f.raw(`<path d="${SO.pd(pts)}" fill="#3c5662" stroke="${INK}" stroke-width="${SO.w(1.8)}"/><ellipse cx="${f1(c[0] + rx * 0.15)}" cy="${f1(c[1] + ry * 0.25)}" rx="${f1(rx * 0.6)}" ry="${f1(ry * 0.5)}" fill="#8cb4c2" opacity="0.8"/><ellipse cx="${f1(c[0] - rx * 0.35)}" cy="${f1(c[1] - ry * 0.4)}" rx="${f1(rx * 0.28)}" ry="${f1(ry * 0.2)}" fill="#ffffff"/>`); }
// a box (6 quads) about centre c with unit axes ex, ey, ez and half sizes; L3d maps a 3D point to camera px; returns
// quads { p, n, z } with outward normals in camera space (from the crown of salt)
function boxQ(L3d, c, ex, ey, ez, hx, hy, hz) { const cn = (a, b, d) => L3d(V.add(c, V.add(V.mul(ex, a * hx), V.add(V.mul(ey, b * hy), V.mul(ez, d * hz))))), C = L3d(c);
  const fs = [[[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]];
  return fs.map(f4 => { const p = f4.map(v => cn(...v)), m = V.mul(p.reduce((a, b) => V.add(a, b), [0, 0, 0]), 0.25); let n = V.norm(V.cross(V.sub(p[2], p[0]), V.sub(p[3], p[1]))); if (V.dot(n, V.sub(m, C)) < 0) n = V.mul(n, -1); return { p, n, z: m[2] }; }); }
// a flat quad (or triangle given as 4 points with the last repeated) with its normal turned away from the point `inside`
function quadQ(p, inside) { const m = V.mul(p.reduce((a, b) => V.add(a, b), [0, 0, 0]), 1 / p.length); let n = V.norm(V.cross(V.sub(p[2], p[0]), V.sub(p[p.length - 1], p[1]))); if (V.dot(n, V.sub(m, inside)) < 0) n = V.mul(n, -1); return { p, n, z: m[2] }; }

// ---- BELL CLAPPER (Common: the company has +1 vigour on the first round of each fight). An old forged iron bell clapper
// lying on its side, the cut leather baldric still threaded through its eye.
// 3D (rule 7): a clapper 18 cm long lying on a table: a flat forged eye (a ring of 1.6 cm iron, 5.5 cm across) lying flat,
// a round shank 1.8 to 2.2 cm thick rising from the eye to a pear-shaped ball 6.6 cm across (its broad end toward the
// tail), a flight (the tail beyond the ball, 4.4 cm) ending in a small knob; the ball rests on the table and the eye lies
// on it, so the shank climbs 10 degrees from the eye to the ball and the flight lifts off the table. Its axis runs from
// the eye (far left) to the ball (near right); camera yaw 0, tilt 30, the picture rolled 25 degrees. The ball's two
// strike faces (the sides it swings against the bell) are rubbed to bare bright iron, and the ball's surface is a patchwork of flat hammer facets: the one facing up toward us shows
// as an irregular worn patch along the ball's belly. A strip of the baldric (2.3 cm wide, 4.8 mm leather) is looped round
// the eye's far wire: its top layer runs from the table up over the wire and down into the hole, its under layer comes
// out from beneath the wire, and both tails come out on the same side of the eye (the strap folded over the wire, as a baldric is
// threaded), the under one emerging from beneath the wire and splaying a little from the top one, each cut square, its
// cut end dark raw leather; the leather creased across its width, the cut
// faces showing the paler flesh side.
// Anchors: the eye on the table (centre E0, wire radius on the table); the shank's axis from the eye's near wire to the
// ball's centre (height = the ball's radius); the strike patch on the ball by its axial position and normal; the strap's
// centre line through measured points on the eye's far wire (over it, down through the hole) and on the table plane.
// Layers: under-layer tail > eye ring and clapper body (depth-sorted slices, ink under each) > top-layer strap (over the
// wire, depth-sorted with the ring) > rust flakes per facet > strap edges and creases > cut-end faces and frayed fibres.
def('rl_bell_clapper', { size: 0.175, Yc: 0.08, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(1201), pose = { yaw: 0, tilt: 30, roll: 25 }, { Cw, Dw } = camOf(u, pose), O = q(0.004, 0.072), P = p => [O[0] + p[0], O[1] + p[1]];
  const k = 1 / (0.012 * u);
  const d = V.norm([0.6, 0, 0.8]), side = V.norm(V.cross([0, 1, 0], d));   // the axis direction on the table, and the table's other axis (to the left of travel... measured below)
  const wr = 0.0082, Re = 0.0195, E0 = V.add(V.mul(d, -0.075), [0, wr, 0]);
  const S0 = V.add(E0, V.mul(d, Re + 0.002)), Rb = 0.029, axL = 0.178;
  // the ball's centre is 0.105 along the axis and at height Rb: solve the axis's climb so it is
  const climb = Math.asin((Rb - S0[1]) / 0.105), A = V.norm(V.add(V.mul(d, Math.cos(climb)), [0, Math.sin(climb), 0]));
  const ax = x => V.add(S0, V.mul(A, x));
  const prof = curve([[0, 0.0098], [0.006, 0.0101], [0.011, 0.0086], [0.03, 0.0080], [0.06, 0.0086], [0.07, 0.0098], [0.08, 0.0135], [0.09, 0.0205], [0.1, 0.0262], [0.109, 0.0288], [0.117, 0.0284], [0.124, 0.025], [0.13, 0.018], [0.1345, 0.0105], [0.137, 0.0086], [0.15, 0.0078], [0.165, 0.0082], [0.17, 0.0102], [0.1745, 0.0097], [0.177, 0.006], [0.178, 0.001]]);
  const ham = (x, ph) => 1 + (x < 0.075 || x > 0.13 ? 0.06 * (noise2(x * 90, ph * 2.2, 5) - 0.5) : 0.02 * (noise2(x * 60, ph * 3, 6) - 0.5));
  const S = scene();
  // the strike faces: up-and-toward-us on the ball's belly (and the opposite one, hidden), irregular edges
  const strike = V.norm(V.add(Dw([0, 1, 0]), [0, 0, 0.35]));
  const strikeAt = (x, n, p) => { if (x < 0.088 || x > 0.126) return 0; const e = V.dot(n, strike) - 0.62 - 0.22 * (noise3(p[0] * k * 1.6, p[1] * k * 1.6, p[2] * k * 1.6, 21) - 0.5) - 0.7 * Math.pow((x - 0.107) / 0.022, 2); return clamp(e / 0.06); };
  // the worn iron's reflection: a dark room band (the hard horizon) under a cool sky on the faces that look up
  const BELLP = { smooth: true, specAt: 0.93, sky: '#6e7880', sky2: '#a6b0b8', mid: '#353a3e', hor: '#0c0e10', gnd: '#1e2124', gnd2: '#2a2d30', spec: '#eef2f4' };
  const io = (x) => ({ k, rust: 0.14, seed: 12, dark: 0.68, rustLift: 0.2, rustHi: '#7e4c2c', ragged: 0.35, rustBias: (pp, nn) => (x < 0.014 ? 0.2 : 0) + (x > 0.125 && x < 0.14 ? 0.22 : 0) + (x > 0.163 && x < 0.172 ? 0.16 : 0) + (x > 0.068 && x < 0.08 ? 0.18 : 0) - (x > 0.082 && x < 0.133 ? 0.3 : 0) - 0.1 * Math.max(0, K.lumOf(nn) - 0.55) * 3 });
  // hammer facets: each blow left one flat plane, so the tone steps crisply from facet to facet (patchwork cells along
  // the axis and round it, wobbled so they never form a grid)
  const facet = (n) => n, facet0 = (n, s, ph) => { const fi = Math.floor(ph / (Math.PI * 2) * 15 + 0.7 * noise2(s * 20, 3, 17)), ci = Math.floor(s * 64 + 0.8 * noise2(ph * 2, s * 9, 13)); return V.norm(V.add(n, [0.07 * (hash3(ci, fi, 1, 5) - 0.5), 0.07 * (hash3(ci, fi, 2, 5) - 0.5), 0.04 * (hash3(ci, fi, 3, 5) - 0.5)])); };
  // hammer facets on the ball: the forging left flat blows, so the ball's surface is a patchwork of planes; each surface
  // point belongs to its nearest blow centre (seeds jittered over the ball, in 3D), and takes that blow's tilt, so the
  // tone steps crisply at irregular polygon edges
  const rv = K.rngOf(1209), seeds = []; for (let i = 0; i < 18; i++) { const x = 0.08 + 0.054 * rv(), ph = rv() * Math.PI * 2, e = 0.0005, Ta = V.norm(V.sub(Cw(ax(x + e)), Cw(ax(x - e)))), Nn = V.norm(V.cross(Ta, Dw([0, 1, 0]))), Bn = V.cross(Ta, Nn), r0 = prof(x) * u;
    const rd = V.add(V.mul(Nn, Math.cos(ph)), V.mul(Bn, Math.sin(ph))); seeds.push({ p: V.add(Cw(ax(x)), V.mul(rd, r0)), n0: rd, t: [0.22 * (rv() - 0.5), 0.22 * (rv() - 0.5), 0.14 * (rv() - 0.5)] }); }
  const blow = (n, x, p) => { if (x < 0.082 || x > 0.133) return n; let best = null, bd = 1e9; for (const sd of seeds) { const dd = V.dot(V.sub(p, sd.p), V.sub(p, sd.p)); if (dd < bd) { bd = dd; best = sd; } } return V.norm(V.add(V.add(V.mul(n, 0.6), V.mul(best.n0, 0.4)), V.mul(best.t, 0.8))); };
  const bodyCol = (n0, s, ph, p) => { const x = s * axL, n = blow(n0, x, p); let c = ironCol(n, p, io(x)); if (rustAt(p, n, io(x)) < 0 && (x < 0.08 || x > 0.135)) c = mix(c, envCol(n, BELLP), 0.2); const st = strikeAt(x, n, p);
    // the ball: matte forged iron (a plain stepped gradient by its faceted normals, no mirror band), rust kept
    if (x > 0.08 && x < 0.135 && rustAt(p, n, io(x)) < -0.01) { const l0 = K.lumOf(n), l = l0 + ((Math.floor(l0 * 4) + 0.5) / 4 - l0) * 0.6; c = l > 0.5 ? mix('#3a3e42', '#72767a', (l - 0.5) * 2) : mix('#141618', '#3a3e42', l * 2); return c; }
    if (st > 0) { const l = K.lumOf(n); c = mix(c, l > 0.5 ? mix('#6a747c', '#b8c2ca', (l - 0.5) * 2) : mix('#2a3036', '#6a747c', l * 2), st); }
    return c; };
  const ro = { k, rust: 0.14, seed: 12, rng: rn, flakes: 0.09, cluster: true, edgePits: true, lifting: true };
  const flake = (pts2, n, p, s) => strikeAt(s * axL, n, p) > 0.2 ? '' : rustFlakes(pts2, n, p, Object.assign({}, ro, io(s * axL), { rng: rn, flakes: 0.09 }));
  const body = tube3d(f, S, O, s => Cw(ax(s * axL)), (s, ph) => prof(s * axL) * u * 1.14 * ham(s * axL, ph), bodyCol, { ns: 520, np: 170, ref: () => Dw([0, 1, 0]), ink: 5.5, flake });
  // the eye: a ring of round iron lying flat on the table, welded to the shank's collar at its near point
  const eyeC = t => Cw(V.add(E0, V.add(V.mul(d, Math.cos(t) * Re), V.mul(side, Math.sin(t) * Re))));
  const eye = tube3d(f, S, O, s => eyeC(s * Math.PI * 2), (s, ph) => wr * u * (1 + 0.05 * (noise2(s * 14, ph, 8) - 0.5)), (n, s, ph, p) => ironCol(n, p, { k, rust: 0.2, seed: 14, dark: 0.28, rustLift: 0.45, ragged: 0.35 }),
    { ns: 200, np: 48, ref: () => Dw([0, 1, 0]), ink: 5, flake: (pts2, n, p) => rustFlakes(pts2, n, p, Object.assign({}, ro, { seed: 14, rust: 0.2, rng: rn })) });
  // the baldric: the top layer from the table on the left, up over the eye's far wire (t = PI: the point farthest from
  // the shank), down into the hole; the under layer from beneath the wire out to the left. sL: the strap's run to the left
  const lt = 0.002, wd = 0.0085, farW = V.add(E0, V.mul(d, -Re)), out = V.norm(V.add(V.mul(d, -0.36), V.mul(side, -0.93)));
  const R3 = (a, b2, h) => V.add(farW, V.add(V.add(V.mul(d, a), V.mul(side, b2)), [0, h, 0]));   // a point by its run along the axis (a), across it (b2) and height
  const top3 = [R3(-0.034, -0.058, lt), R3(-0.03, -0.036, lt), R3(-0.021, -0.016, lt), R3(-0.0115, -0.002, lt + 0.0006), R3(-0.004, 0, 2 * wr + lt * 0.4), R3(0.002, 0, 2 * wr + lt + 0.0004), R3(0.0068, 0, wr + 0.0026), R3(0.0085, 0, 0.0012)];
  const und3 = [R3(0.001, -0.001, lt * 0.6), R3(-0.008, -0.003, lt * 0.6), R3(-0.007, -0.02, lt * 0.55), R3(-0.001, -0.038, lt * 0.5), R3(0.008, -0.052, lt * 0.5)];
  const strap = (pts3, seed, cut) => { const c = arcOf(crPath(pts3, 14)), C = s => Cw(c.at(s));
    return tube3d(f, S, O, C, (s, ph) => strapRad(lt * u, wd * u * (1 - 0.04 * (noise2(s * 9, 1, seed) - 0.5)))(s, ph), (n, s, ph, p) => { let c = leatherCol(n, p, { k: k * 3, seed, noPebble: true }); const cr = noise2(s * 26, 0.5, seed + 4), cr2 = noise2(s * 61 + Math.sin(ph) * 0.8, 1.5, seed + 5); if (cr > 0.62) c = mix(c, '#140a04', (cr - 0.62) * 1.4); if (cr2 > 0.7) c = mix(c, '#1a0e06', (cr2 - 0.7) * 1.6); if (cr2 < 0.25 && K.lumOf(n) > 0.5) c = mix(c, '#9a7454', (0.25 - cr2) * 1.6); return c; },
      { noInk: true, ns: 120, np: 40, ref: (s) => { const t = V.norm(V.sub(C(Math.min(1, s + 0.01)), C(Math.max(0, s - 0.01)))); return V.cross(Dw([0, 1, 0]), t); }, ink: 4.2, back: 2 }); };
  const T1 = strap(top3, 31), T2 = strap(und3, 37);
  for (const T of [T1, T2]) S.add(Math.min(...T.FR.map(F => F.c[2])) - 2, () => tubeInk(f, T, 3.6));
  S.flush();
  // the strap's burnished edges (a darker line just inside each long edge, where the cut edge was slicked) and two creases
  // across it where it bends over the wire
  for (const T of [T1, T2]) { let g = ''; for (const ph of [Math.PI / 2, Math.PI * 1.5]) { const pts = [], vis = []; for (let i = 2; i < T.NS - 2; i++) { const n = T.nrm(i, ph - 0.25); if (n[2] > 0.1) pts.push(T.P(T.pt(i, ph - 0.22, -0.3))); else if (pts.length) { vis.push(pts.splice(0)); } } if (pts.length) vis.push(pts);
      for (const r of vis) if (r.length > 3) g += `<path d="${SO.sm(r, false)}" stroke="#24140a" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.6"/>`; }
    f.raw(g); }
  { let g = ''; for (const sc of [0.72, 0.8]) { const i = Math.round(sc * T1.NS), a = T1.P(T1.pt(i, Math.PI * 0.62)), b2 = T1.P(T1.pt(i + 2, Math.PI * 1.38)), m = [(a[0] + b2[0]) / 2 + SO.w(2), (a[1] + b2[1]) / 2];
      g += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(m[0])} ${f1(m[1])} ${f1(b2[0])} ${f1(b2[1])}" stroke="#1e1008" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.55" stroke-linecap="round"/><path d="M${f1(a[0] + SO.w(1.6))} ${f1(a[1] + SO.w(1))} Q${f1(m[0] + SO.w(1.6))} ${f1(m[1] + SO.w(1))} ${f1(b2[0] + SO.w(1.6))} ${f1(b2[1] + SO.w(1))}" stroke="#a87c56" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.5" stroke-linecap="round"/>`; }
    f.raw(g); }
  // one hard highlight on the ball where it mirrors the key (a short crisp streak along the measured mirror points)
  { const H3 = V.norm(V.add(K.L3, [0, 0, 1])), pts = []; for (let i = Math.round(0.088 / axL * body.NS); i < Math.round(0.122 / axL * body.NS); i += 3) { let best = -2, bp = null; for (let j = 0; j < 120; j++) { const ph = j / 120 * Math.PI * 2, n = body.nrm(i, ph), d2 = V.dot(n, H3); if (d2 > best && n[2] > 0) { best = d2; bp = body.pt(i, ph, -0.5); } } if (best > 0.93) pts.push(body.P(bp)); }
    if (pts.length > 2) { let g = ''; for (let i = 0; i < pts.length - 1; i++) g += `<path d="M${f1(pts[i][0])} ${f1(pts[i][1])} L${f1(pts[i + 1][0])} ${f1(pts[i + 1][1])}" stroke="#f4f6f8" stroke-width="${f1(SO.w(1 + 4 * Math.sin(Math.PI * (i + 0.5) / (pts.length - 1))))}" stroke-linecap="round"/>`; f.raw(g); } }
  // the cut ends: the flesh side (paler, fibrous) on each end face, a slant cut on the top layer, square on the under one
  for (const [T, s0] of [[T1, 0], [T2, 1]]) { const i = s0 ? T.NS : 0, ring = Array.from({ length: 24 }, (_, j) => T.P(T.pt(i, j / 24 * Math.PI * 2))), dn = V.dot(T.FR[i].T, [0, 0, 1]) * (s0 ? 1 : -1);
    if (dn > 0.15) f.raw(`<path d="${SO.pd(ring)}" fill="#2e1a0c" stroke="${INK}" stroke-width="${SO.w(2.4)}" stroke-linejoin="round"/><path d="${SO.pd(ring.slice(0, 12), false)}" stroke="#5a3a22" stroke-width="${SO.w(1)}" fill="none"/>`); }
  // a few frayed fibres off the under layer's cut end
  { const T = T2, i = T.NS, b = [3, 6, 9, 15, 19].map(j => { const p = T.P(T.pt(i, j / 24 * Math.PI * 2)), t = T.FR[i].T; return [p[0], p[1], t[0], t[1]]; }); f.raw(fibres(rn, b, SO.w(9), ['#8a6440', '#b48a62', '#4a2e18'], 1.2)); }
  return { noFx: true };
} });

// ---- SAINT'S FINGER (Common: every hero begins each fight with 5 Block). A saint's dried finger, knuckled and long-nailed,
// a gold ring on it (gold is right: a holy relic), laid on a small velvet cushion with gilt tassels. Look change: the
// cushion is violet velvet instead of red (red is for blood, doom and rubric only), and the old dotted gold line round it
// (a row of identical marks, F9) becomes a continuous gilt cord along the seam.
// 3D (rule 7): a square cushion 6.8 cm across and 2.1 cm thick (a puffed superellipsoid, its corners pinched where the
// seams meet), a gilt cord round its seam, a gilt tassel hanging from each corner (the three the camera sees: a knob, a
// tapering bundle of threads splitting into a few loose strands at the end, each its own length). The finger, 6.6 cm and 1.2 cm thick,
// lies across the cushion's top from its cut base at the back left to its tip at the front right, sunk a little into the velvet (a soft dent and a shadow
// under it): three phalanges, its joints a little flexed (a slight curl, not a hump), the knuckles swollen
// with one deep fold each, the skin dried to a brown parchment over the bone, the base end cut obliquely: a ragged flattened face of dried flesh with a small pale bone end and a
// few short fibres lying on it; a yellowed nail
// seated on the back of the tip, its root under a fold of skin, curling over and a little past
// the tip with the fleshy pad below it. A plain gold ring on the first phalanx. Camera yaw 14, tilt 34.
// Anchors: the cushion from its surface function (the top height H(x, z) gives every point on its top); the finger's
// centre line laid on that top (each point raised by its radius less the dent); the ring round the finger's axis at the
// first phalanx; the nail on the last phalanx's back, its root on the measured skin; the cord on the cushion's seam;
// each tassel hung from the seam's measured corner.
// Layers: back tassel > cushion (ink, velvet, sheen at the turn) > seam cord > the dent's shadow > finger and ring
// (depth-sorted slices together, so the finger hides the ring's far half) > knuckle folds and lights > nail > front tassels.
def('rl_saints_finger', { size: 0.13, Yc: 0.03, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(1221), pose = { yaw: 14, tilt: 34, roll: 0 }, { Cw, Dw } = camOf(u, pose), O = q(0.0, 0.02), P = p => [O[0] + p[0], O[1] + p[1]];
  const k = 1 / (0.006 * u), cw = 0.034, ch = 0.0105, e2 = 0.28, e1 = 0.62;
  const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  const pinch = (x, z) => { const cx = Math.abs(x) / cw, cz = Math.abs(z) / cw; return 1 - 0.55 * Math.pow(Math.min(cx, cz), 4); };
  const cp = (a, b) => { const cb = spow(Math.cos(b), e1), x = cw * cb * spow(Math.cos(a), e2), z = cw * cb * spow(Math.sin(a), e2); return [x, ch + ch * spow(Math.sin(b), e1) * pinch(x, z), z]; };
  const H = (x, z) => { let best = ch; for (let b = 0; b <= Math.PI / 2 + 1e-6; b += Math.PI / 80) { const a = Math.atan2(spow(z, 1 / e2), spow(x, 1 / e2)); const p = cp(a, b); if (Math.hypot(p[0], p[2]) <= Math.hypot(x, z) + 1e-4) { best = p[1]; break; } } return best; };
  const cs = psurf((a, b) => Cw(cp(a, b)), 0, Math.PI * 2, -Math.PI / 2, Math.PI / 2, 140, 60, () => '#000');
  const C0 = Cw([0, ch, 0]); for (const qd of cs.quads) if (V.dot(qd.n, V.sub(qd.p[0], C0)) < 0) qd.n = V.mul(qd.n, -1);
  // violet velvet (pre-compensated bluer: the warm grade pulls it toward brown): the pile catches light where the surface
  // turns from us (a pale sheen at the cushion's rounded edge), soft and matte on the faces toward us
  const velvet = (n, p) => { const l = K.lumOf(n), g = noise3(p[0] * k * 2, p[1] * k * 2, p[2] * k * 2, 141);
    let c = l > 0.5 ? mix('#2e2052', '#5e4a92', clamp((l - 0.5) / 0.45)) : mix('#0c0618', '#2e2052', clamp(l / 0.5));
    const rim = Math.pow(1 - Math.abs(n[2]), 2.2); c = mix(c, '#a898d0', rim * 0.45 * clamp(l + 0.2));
    return mix(c, g > 0.5 ? '#8a78b8' : '#0e0818', Math.abs(g - 0.5) * 0.22); };
  for (const qd of cs.quads) qd.col = velvet(qd.n, qd.p[0]);
  // gilt (a holy thing): reflected gold
  const GOLD = { smooth: true, specAt: 0.93, sky: '#e8b444', sky2: '#fbd870', mid: '#b07a14', hor: '#3a1c02', gnd: '#7a4c0c', gnd2: '#8a5c16', spec: '#fffbe4' };
  const gilt = (n) => { const l = K.lumOf(n); return mix(envCol(n, GOLD), l > 0.5 ? mix('#b08020', '#f8d870', (l - 0.5) * 2) : mix('#3e2204', '#b08020', l * 2), 0.35); };
  // the seam and its corners
  const seam = t => cp(t, 0.0), corners = [0.25, 0.75, 1.25, 1.75].map(m => m * Math.PI).map(a => cp(a, 0));
  const tassel = (c3) => { const S1 = scene(), top = V.add(c3, [0, -0.001, 0]), bot = V.add(c3, [0.002, -0.013, 0.003]);
    const kn = psurf((a, b) => Cw(V.add(top, [0.0028 * Math.cos(b) * Math.cos(a), 0.0032 * Math.sin(b) - 0.003, 0.0028 * Math.cos(b) * Math.sin(a)])), 0, Math.PI * 2, -Math.PI / 2, Math.PI / 2, 18, 12, () => '#000');
    for (const qd of kn.quads) { if (V.dot(qd.n, V.sub(qd.p[0], Cw(V.add(top, [0, -0.003, 0])))) < 0) qd.n = V.mul(qd.n, -1); qd.col = gilt(qd.n); }
    const bl = arcOf(crPath([V.add(top, [0, -0.005, 0]), V.add(top, [0.0008, -0.009, 0.001]), bot], 8));
    const T = tube3d(f, S1, O, s => Cw(bl.at(s)), (s) => (0.0022 + 0.0012 * Math.sin(Math.PI * Math.min(1, s * 1.3))) * u, (n, s, ph, p) => { const g = Math.cos(ph * 9 + s * 2); return mix(gilt(n), g > 0.4 ? '#fff0a0' : '#5a3608', 0.25); }, { ns: 30, np: 24, ref: () => [0, 0, 1], noInk: true });
    tubeInk(f, T, 3); S1.flush(); mesh(f, O, kn.quads, { ink: 2.8 });
    // the loose strands at the bottom: a few threads, each its own length and angle
    const b0 = P(Cw(bot)); let g = ''; for (let m = 0; m < 5; m++) { const ang = Math.PI / 2 + (m - 2) * 0.28 + (rn() - 0.5) * 0.2, L2 = SO.w(10 + rn() * 10), x0 = b0[0] + (m - 2) * SO.w(2.4);
      g += `<path d="M${f1(x0)} ${f1(b0[1] - SO.w(3))} q${f1(Math.cos(ang) * L2 * 0.3)} ${f1(L2 * 0.5)} ${f1(Math.cos(ang) * L2)} ${f1(Math.sin(ang) * L2)}" stroke="${m % 2 ? '#d8a840' : '#8a5a14'}" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round"/>`; }
    f.raw(g); };
  const cz = c => Cw(c)[2], C00 = Cw([0, 0, 0])[2];
  corners.filter(c => cz(c) < C00).forEach(tassel);
  mesh(f, O, cs.quads, { ink: 5.2, blur: SO.w(1.2) });
  // the gilt cord along the seam (one continuous twisted cord, one ink)
  { const S1 = scene(), cl = arcOf(Array.from({ length: 241 }, (_, i) => Cw(seam(i / 240 * Math.PI * 2)))), R0 = 0.0016 * u;
    const T = tube3d(f, S1, O, s => cl.at(s), (s, ph) => R0 * (1 + 0.15 * Math.cos(2 * ph - s * 240)), (n, s, ph) => { const tw = Math.cos(2 * ph - s * 240); return mix(gilt(n), tw > 0.6 ? '#fff0a8' : tw < -0.6 ? '#4a2a04' : gilt(n), 0.4); }, { ns: 1500, np: 20, ref: () => Dw([0, 1, 0]), noInk: true });
    tubeInk(f, T, 2.6); S1.flush(); }
  // ---- the finger: its centre line on the cushion's top, from the cut base (back left) to the tip (front right)
  const fl = [[-0.027, -0.019], [-0.017, -0.01], [-0.007, -0.002], [0.003, 0.006], [0.012, 0.013], [0.02, 0.019], [0.025, 0.023]];
  const rf0 = curve([[0, 0.0058], [0.08, 0.006], [0.27, 0.0054], [0.37, 0.0082], [0.45, 0.0054], [0.6, 0.0052], [0.68, 0.0074], [0.75, 0.0051], [0.88, 0.0052], [0.95, 0.0046], [0.985, 0.0032], [1, 0.0012]]), rf = s => 1.42 * rf0(s) * (0.9 + 0.1 * sstep(clamp(s / 0.02)));
  const sink = 0.0028, fpts = fl.map(([x, z], i) => { const s = i / (fl.length - 1); return [x, H(x, z) + rf(s) - sink + 0.0018 * Math.exp(-Math.pow((s - 0.5) / 0.25, 2)) - (s > 0.8 ? 0.0008 * (s - 0.8) / 0.2 : 0), z]; });
  const fc = arcOf(crPath(fpts, 14));
  // the dent's shadow: a soft dark pool on the velvet along the finger
  { const sh = []; for (let i = 0; i <= 30; i++) { const p = fc.at(i / 30); sh.push(P(Cw([p[0] + 0.0018, H(p[0], p[2]) - 0.0005, p[2] + 0.002]))); }
    f.raw(`<g ${SO.clipTo(f, cs.quads.filter(qd => qd.n[2] > 0).map(qd => SO.pd(qd.p.map(P))).join(' '))}>`); f.raw(`<path d="${SO.sm(sh, false)}" stroke="#08040e" stroke-width="${SO.w(26)}" fill="none" stroke-linecap="round" opacity="0.55" filter="url(#${blurF(f, SO.w(4), 'dn')})"/></g>`); }
  const skin = (n, s, ph, p) => { const l = K.lumOf(n), g = noise3(p[0] * k * 1.5, p[1] * k * 1.5, p[2] * k * 1.5, 151), g2 = noise3(p[0] * k * 6, p[1] * k * 6, p[2] * k * 6, 152);
    let c = l > 0.55 ? mix('#a08458', '#ecdcb4', clamp((l - 0.55) / 0.38)) : mix('#2a1a0c', '#a08458', clamp(l / 0.55));
    const wr2 = noise2(s * 7, ph * 11, 155), wr3 = noise2(s * 16, ph * 23, 156); c = mix(c, wr2 > 0.5 ? '#f4e6c4' : '#3a2814', Math.abs(wr2 - 0.5) * 0.28); c = mix(c, wr3 > 0.6 ? '#3a2814' : c, clamp((wr3 - 0.6) * 3) * 0.3);
    c = mix(c, g > 0.5 ? '#c4aa80' : '#24180c', Math.abs(g - 0.5) * 0.35); c = mix(c, g2 > 0.5 ? '#d0b890' : '#1a1008', Math.abs(g2 - 0.5) * 0.28);
    for (const sj of [0.37, 0.68]) c = mix(c, '#2a1c10', 0.3 * Math.exp(-Math.pow((s - sj) / 0.025, 2)) * clamp(1 - l));
    return c; };
  const S = scene(), FT = tube3d(f, S, O, s => Cw(fc.at(s)), (s, ph) => rf(s) * u * (1 - 0.12 * Math.pow(Math.sin(ph), 2)) * (1 + 0.03 * (noise2(s * 30, ph * 2, 153) - 0.5)), skin, { ns: 260, np: 48, ref: () => Dw([0, 1, 0]), ink: 4.6, back: 4 });
  // the ring: in the finger's own depth-sorted scene, so the finger hides its far half
  { const S1 = S, s = 0.2, i = Math.round(s * FT.NS), F = FT.FR[i], r0 = rf(s) * u + 0.0012 * u;
    const ringC = t => V.add(F.c, V.add(V.mul(F.N, Math.cos(t) * r0 * (1 - 0.06)), V.mul(F.B, Math.sin(t) * r0)));
    const RT = tube3d(f, S1, O, t => ringC(t * Math.PI * 2), (t, ph) => strapRad(0.0012 * u, 0.0032 * u)(t, ph), (n) => gilt(n), { ns: 120, np: 24, ref: () => F.T, noInk: true });
    // ink only the ring's near half (the far half's ink peeked over the finger as a black lump)
    S1.add(F.c[2] + 0.5, () => { let g = ''; for (let i = 0; i < RT.NS; i++) { if (RT.FR[i].c[2] < F.c[2]) continue; for (let k2 = 0; k2 < RT.NP; k2++) { const a0 = k2 / RT.NP * Math.PI * 2, a1 = (k2 + 1) / RT.NP * Math.PI * 2; g += `<path d="${SO.pd([RT.pt(i, a0), RT.pt(i + 1, a0), RT.pt(i + 1, a1), RT.pt(i, a1)].map(RT.P))}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.4)}" stroke-linejoin="round"/>`; } } f.raw(`<g opacity="0.9">${g}</g>`); }); }
  S.flush();
  // the severed base: an oblique cut, its face tilted toward the camera: a ragged flattened face of dried dark flesh (its
  // rim jagged where the skin shrank and split), a small pale bone end off its centre, a few short dried fibres lying on
  // the face (inside its outline, never out into the air)
  { const F0 = FT.FR[0], vc = V.norm(V.sub([0, 0, 1], V.mul(F0.T, F0.T[2]))), rd = K.rngOf(1229), r0 = rf(0) * u;
    const face = Array.from({ length: 30 }, (_, j) => { const ph = j / 30 * Math.PI * 2, p = FT.pt(0, ph, -r0 * 0.04 * (0.4 + rd())), rad = V.norm(V.sub(p, F0.c)), k2 = V.dot(rad, vc); return FT.P(V.add(p, V.mul(F0.T, -k2 * r0 * 0.28))); });
    const fd = SO.pd(face), cc = face.reduce((a2, b2) => [a2[0] + b2[0] / face.length, a2[1] + b2[1] / face.length], [0, 0]);
    f.raw(`<path d="${fd}" fill="#8a4a2c" stroke="${INK}" stroke-width="${SO.w(3.2)}" stroke-linejoin="miter"/><g ${SO.clipTo(f, fd)}><path d="${fd}" fill="#4a2010" transform="translate(${f1(SO.w(5))},${f1(SO.w(5))})" opacity="0.7"/>`);
    let g = ''; for (let m = 0; m < 7; m++) { const a0 = rd() * Math.PI * 2, rr = r0 * (0.2 + 0.5 * rd()), x0 = cc[0] + Math.cos(a0) * rr, y0 = cc[1] + Math.sin(a0) * rr * 0.6, L2 = r0 * (0.25 + 0.3 * rd()), an = rd() * Math.PI;
      g += `<path d="M${f1(x0)} ${f1(y0)} q${f1(Math.cos(an) * L2 * 0.5)} ${f1(Math.sin(an) * L2 * 0.5 + SO.w(2))} ${f1(Math.cos(an) * L2)} ${f1(Math.sin(an) * L2)}" stroke="${rd() < 0.5 ? '#b06a44' : '#3a1608'}" stroke-width="${SO.w(1.4)}" fill="none" stroke-linecap="round"/>`; }
    const bo = blob(rd, [cc[0] + r0 * 0.05, cc[1] - r0 * 0.05], r0 * 0.4, 1.35, 0.2, 9, 0.4);
    f.raw(g + `<path d="${SO.sm(bo)}" fill="#d8c8a0" stroke="#3a2a14" stroke-width="${SO.w(1.2)}"/><path d="${SO.sm(bo.slice(4, 8), false)}" stroke="#fff4dc" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.8"/></g>`); }
  // the knuckles: each joint bulges (in the radius), its back catching a soft light, with ONE deep wrinkled fold wrapping
  // round its far side (dark, a lit lip below it), never paired marks
  { let g = ''; for (const sj of [0.37, 0.68]) { const i = Math.round((sj + 0.03) * FT.NS), pts = []; let pf = 0, bz = -2; for (let j = 0; j < 48; j++) { const ph = j / 48 * Math.PI * 2, nz = FT.nrm(i, ph)[2]; if (nz > bz) { bz = nz; pf = ph; } }
      for (let j = 0; j <= 16; j++) { const ph = pf - 1.0 + 1.6 * j / 16; if (FT.nrm(i, ph)[2] > 0.12) pts.push(FT.P(FT.pt(i, ph, 0.2))); }
      if (pts.length > 3) g += `<path d="${SO.sm(pts.map(([x, y]) => [x + SO.w(1.2), y + SO.w(1.4)]), false)}" stroke="#e8d4a8" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.6"/><path d="${SO.sm(pts, false)}" stroke="#1e1208" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
      const ib = Math.round(sj * FT.NS), hp = []; for (let j = 0; j <= 8; j++) { const ph = pf - 0.9 + 0.5 * j / 8; hp.push(FT.P(FT.pt(ib, ph, 0.1))); } g += `<path d="${SO.sm(hp, false)}" stroke="#fff4d8" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round" opacity="0.35" filter="url(#${blurF(f, SO.w(2), 'kn')})"/>`; }
    f.raw(g); }
  // the nail: a thin curved horn plate on the last phalanx's back, its root at s 0.86, running past the tip and curving down
  { const S1 = scene(), wu = Dw([0, 1, 0]), up = s => { const i = Math.round(s * FT.NS); let best = 0, bz = -9; for (let j = 0; j < 96; j++) { const ph = j / 96 * Math.PI * 2, n = FT.nrm(i, ph); const sc = V.dot(n, wu); if (sc > bz) { bz = sc; best = ph; } } return best; };
    const phT = up(0.9), sp = [0.8, 0.86, 0.91, 0.945].map(s0 => FT.pt(Math.round(s0 * FT.NS), phT, 0.0004 * u)), tipP = FT.pt(FT.NS - 1, phT, 0.0007 * u), d = V.norm(V.sub(tipP, sp[2])), radial = V.norm(V.sub(sp[2], FT.FR[Math.round(0.92 * FT.NS)].c));
    const rT = rf(0.96) * u, cT = FT.FR[Math.round(0.97 * FT.NS)].c, pts = [...sp, V.add(cT, V.add(V.mul(d, rT * 0.75), V.mul(radial, rT * 0.9))), V.add(cT, V.add(V.mul(d, rT * 1.02), V.mul(radial, rT * 0.62)))], nc = arcOf(crPath(pts, 10));
    const T = tube3d(f, S1, O, s => nc.at(s), (s, ph) => strapRad(0.0007 * u, 0.0046 * u * (1 - 0.12 * s) * (1 - 0.3 * Math.pow(clamp((s - 0.75) / 0.25), 2)) * (0.7 + 0.3 * sstep(clamp(s / 0.15))))(s, ph), (n, s, ph, p) => { const l = K.lumOf(n), g = Math.cos(ph * 14); let c = l > 0.5 ? mix('#9a8048', '#f0dea8', (l - 0.5) * 2) : mix('#2a200c', '#9a8048', l * 2); c = mix(c, g > 0.7 ? '#f0e0b0' : '#4a3a18', 0.12); const r3 = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1]; return V.dot(V.norm(r3), K.L3) > 0.86 ? mix(c, '#fffaf0', 0.7) : c; },
      { ns: 60, np: 28, ref: (s) => { const t = V.norm(V.sub(nc.at(Math.min(1, s + 0.02)), nc.at(Math.max(0, s - 0.02)))); return V.cross(radial, t); }, noInk: true });
    tubeInk(f, T, 2.4); S1.flush();
    // the nail's root runs in under the skin: a fold of dried skin (the cuticle) laps over its base
    { const i = Math.round(0.81 * FT.NS), cu = []; for (let j = 0; j <= 12; j++) { const ph = phT - 0.75 + 1.5 * j / 12; cu.push(FT.P(FT.pt(i, ph, 0.0008 * u))); }
      f.raw(`<path d="${SO.sm(cu, false)}" stroke="#a88a5e" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(cu.map(([x, y]) => [x + SO.w(1.5), y + SO.w(1.5)]), false)}" stroke="#3a2614" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${SO.sm(cu.map(([x, y]) => [x - SO.w(1), y - SO.w(1)]), false)}" stroke="#ecdcb4" stroke-width="${SO.w(1.2)}" fill="none" stroke-linecap="round" opacity="0.7"/>`); } }
  corners.filter(c => cz(c) >= C00).forEach(tassel);
  return { noFx: true };
} });

// ---- DROWNED LANTERN (Common: every hero begins each fight with 2 Ward). An iron ship's lantern pulled from the sea, half
// full of seawater, its cold flame still burning on the water inside; wrack over its cap, sea water dripping off its foot.
// Look change: set apart from the Wrecker's Lantern (a square storm lantern with green panes): a round globe lantern in a
// wire cage instead of the old square box, its light a cold sea-green flame (the drowned light: the only source of the
// glow, which stays inside the glass, F36) instead of lit green panes.
// 3D (rule 7): a lantern 11.5 cm tall: a turned iron foot (a shallow dish 6.8 cm across), a blown glass globe on it
// (6 cm across at its belly, necking in to 3.2 cm at the top), four curved iron cage wires from the foot's rim to the cap
// over the globe's belly and a wire hoop round the belly, a conical iron cap with a short chimney and a ring on top. The
// globe is filled to 40% of its height with seawater (level in the world: a pale meniscus where it meets the glass,
// green and darker as it deepens); on the water's surface a small cold flame burns (pale green-white core, sea-green
// edge), lighting the water and the glass round it from inside. A frond of bladderwrack (a midrib, two pairs of air
// bladders, a forked tip) lies over the cap and hangs down its right side past the globe's shoulder. Two drips run off the foot's lower rim, each broadest where it leaves the
// rim and narrowing to a hanging bead (F35). The iron is old and sea-rusted in crusty patches (ink-grain flakes gathered in them, F34). Camera tilt 14, the
// picture rolled 6 degrees (the lantern stands a little off upright).
// Anchors: everything on the lantern's axis (foot, globe, cap, chimney and ring as turned bodies); the cage wires on the
// globe's measured outer profile, offset out by their radius; the hoop on the belly's measured radius; the water as the
// part of the globe's inner volume below a world level; the flame on the water's surface at the axis; the wrack from the
// cap's measured top down its right side; the drips from points on the foot's measured lower rim.
// Layers: back cage wires > globe's far inner wall (below the water only, so the glass above is clear and dark) > water (inner-wall facets below the level) > flame, a small glow round it and
// its light in the water > meniscus > front glass (tinted, catch-lights, outline) > foot > front cage wires and hoop >
// cap, chimney, ring > wrack > drips.
def('rl_drowned_lantern', { size: 0.135, Yc: 0.06, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(1231), pose = { yaw: 0, tilt: 14, roll: 6 }, { Cw, Dw } = camOf(u, pose), O = q(0.0, 0.004), P = p => [O[0] + p[0], O[1] + p[1]];
  const k = 1 / (0.008 * u), L = (x, y, z) => Cw([x, y, z]);
  const io = { k: k * 0.45, rust: 0.3, seed: 41, dark: 0.3, lift: 0.4, rustLift: 0.35, ragged: 0.6, ragged: 0.4, rustHi: '#7a4a2c', rustBias: (p, n) => -0.06 * Math.max(0, K.lumOf(n) - 0.5) * 3 };
  const iron = (n, p) => { let c = ironCol(n, p, io); const st = noise3(p[0] * k * 0.7, p[1] * k * 0.7, p[2] * k * 0.7, 47); if (st > 0.55) c = mix(c, '#3a2a1a', (st - 0.55) * 1.2); return c; }, ro = Object.assign({}, io, { rng: rn, flakes: 0.06, flakeSize: 1.2, cluster: 2.5, edgePits: true });
  // profiles (radius by height, metres)
  const footP = curve([[0, 0.028], [0.003, 0.0335], [0.008, 0.0345], [0.011, 0.033], [0.0135, 0.026], [0.015, 0.0225]]);
  const gR = curve([[0.0145, 0.0205], [0.02, 0.026], [0.03, 0.0298], [0.04, 0.03], [0.052, 0.0272], [0.063, 0.021], [0.071, 0.0168], [0.076, 0.0162]]), gIn = y => gR(y) - 0.0014;
  const capP = curve([[0.0755, 0.0215], [0.078, 0.0225], [0.08, 0.0205], [0.09, 0.0125], [0.097, 0.0068], [0.098, 0.0064], [0.106, 0.0062], [0.107, 0.0072], [0.1085, 0.0068]]);
  const nOut = (rf, y0, y1) => (a, y) => { const e = 1e-4, p0 = L(Math.cos(a) * rf(y), y, Math.sin(a) * rf(y)), pa = L(Math.cos(a + 0.01) * rf(y), y, Math.sin(a + 0.01) * rf(y)), py = L(Math.cos(a) * rf(y + e), y + e, Math.sin(a) * rf(y + e)); let n = V.norm(V.cross(V.sub(pa, p0), V.sub(py, p0))); if (V.dot(n, V.sub(p0, L(0, y, 0))) < 0) n = V.mul(n, -1); return n; };
  // ---- the cage wires: four, from the foot's rim up over the globe's profile to the cap's skirt
  const wires = [0.95, 2.52, 4.09, 5.66].map(a => { const pts = []; for (let i = 0; i <= 30; i++) { const y = 0.012 + (0.077 - 0.012) * i / 30, r = (y < 0.0145 ? footP(Math.min(y, 0.011)) * 0.96 : gR(y)) + 0.0016; pts.push(L(Math.cos(a) * r, y, Math.sin(a) * r)); } return { a, c: arcOf(pts) }; });
  const zC = L(0, 0.04, 0)[2], wireT = (w, SS) => { const T = tube3d(f, SS, O, s => w.c.at(s), () => 0.0012 * u, (n, s, ph, p) => iron(n, p), { ns: 80, np: 14, ref: () => Dw([0, 1, 0]), noInk: true }); tubeInk(f, T, 2.4); return T; };
  { const S1 = scene(); wires.filter(w => Math.sin(w.a) < 0).forEach(w => wireT(w, S1)); S1.flush(); }
  // ---- the globe: far inner wall (dim, seen through), the water, the flame and its light, the front glass
  const backI = lathe3(L, gIn, 0.0155, 0.035, 120, 30, (n) => mix('#3a5450', '#8aa49c', clamp(K.lumOf(n) * 0.8)), { inner: true });
  const Pq = qd => SO.pd(qd.p.map(P));
  f.raw(`<g opacity="0.5">${backI.quads.filter(qd => qd.n[2] > 0 && qd.b < 0.033).map(qd => `<path d="${Pq(qd)}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}"/>`).join('')}</g>`);
  const hW = 0.033, inAll = lathe3(L, gIn, 0.0155, 0.075, 140, 60, () => '#000'), wq = inAll.quads.filter(qd => qd.b < hW);
  const wc = qd => { const dpt = clamp((hW - qd.b) / 0.018), l = K.lumOf(qd.n); return mix(mix('#6ab4a0', '#1a4a40', Math.pow(dpt, 0.8) * 0.8), '#c0e8d8', clamp(l - 0.5) * 0.5); };
  const wid = `rlo1wc${f.o.seed}`; f.defs.push(`<clipPath id="${wid}">${wq.map(qd => `<path d="${Pq(qd)}"/>`).join('')}</clipPath>`);
  f.raw(`<g opacity="0.92">${wq.sort((x, y) => x.z - y.z).map(qd => { const c = wc(qd); return `<path d="${Pq(qd)}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.2)}"/>`; }).join('')}</g>`);
  // the water's surface: a flat ellipse at the level (seen from a little above), paler, catching the flame's light
  const surf = Array.from({ length: 80 }, (_, i) => { const a = i / 80 * Math.PI * 2, r = gIn(hW) - 0.0002; return P(L(Math.cos(a) * r, hW, Math.sin(a) * r)); }), sD = SO.pd(surf);
  const fb = P(L(0, hW, 0.002)), gl = blurF(f, SO.w(14), 'fl');
  f.raw(`<path d="${sD}" fill="#5a9c8a" opacity="0.9"/><g ${SO.clipTo(f, sD)}><ellipse cx="${f1(fb[0])}" cy="${f1(fb[1])}" rx="${SO.w(46)}" ry="${SO.w(16)}" fill="#bfeedd" opacity="0.6" filter="url(#${gl})"/></g>`);
  // the light of the flame inside the globe only (clipped to the globe's outline): a soft cold glow round the flame
  const front = lathe3(L, gR, 0.0145, 0.076, 140, 60, () => '#000'), frQ = front.quads.filter(qd => qd.n[2] > 0), globeD = frQ.map(Pq).join(' ');
  f.raw(`<g ${SO.clipTo(f, globeD)}><ellipse cx="${f1(fb[0])}" cy="${f1(fb[1] - SO.w(22))}" rx="${SO.w(30)}" ry="${SO.w(40)}" fill="#a8eed4" opacity="0.45" filter="url(#${blurF(f, SO.w(12), 'fg')})"/></g><g clip-path="url(#${wid})"><ellipse cx="${f1(fb[0])}" cy="${f1(fb[1] + SO.w(14))}" rx="${SO.w(60)}" ry="${SO.w(36)}" fill="#c4f6e2" opacity="0.55" filter="url(#${blurF(f, SO.w(14), 'fw')})"/></g>`);
  // the cold flame on the water: a small teardrop, pale core, sea-green edge (no orange: it is the drowned light)
  { const h = SO.w(64), w = SO.w(26), lean = SO.w(4), tg = (kk, kh) => { const W2 = w * kk, H2 = h * kh; return [[fb[0] - W2 * 0.32, fb[1]], [fb[0] - W2 * 0.5, fb[1] - H2 * 0.22], [fb[0] - W2 * 0.44 + lean * 0.15, fb[1] - H2 * 0.48], [fb[0] - W2 * 0.2 + lean * 0.45, fb[1] - H2 * 0.74], [fb[0] + lean, fb[1] - H2], [fb[0] + W2 * 0.3 + lean * 0.4, fb[1] - H2 * 0.56], [fb[0] + W2 * 0.5, fb[1] - H2 * 0.24], [fb[0] + W2 * 0.34, fb[1] + H2 * 0.02], [fb[0], fb[1] + H2 * 0.06]]; };
    f.raw(`<path d="${SO.sm(tg(1, 1))}" fill="#3c9a80" stroke="#0e3a30" stroke-width="${SO.w(2.2)}" stroke-linejoin="round"/><path d="${SO.sm(tg(0.74, 0.8))}" fill="#86d8bc"/><path d="${SO.sm(tg(0.48, 0.56))}" fill="#d8fbec"/><path d="${SO.sm(tg(0.26, 0.3))}" fill="#ffffff"/>`);
    // its reflection broken on the water below it
    f.raw(`<g ${SO.clipTo(f, sD)}><path d="M${f1(fb[0] - SO.w(10))} ${f1(fb[1] + SO.w(6))} l${f1(SO.w(20))} 0 M${f1(fb[0] - SO.w(6))} ${f1(fb[1] + SO.w(11))} l${f1(SO.w(13))} 0" stroke="#e8fff6" stroke-width="${SO.w(2.2)}" stroke-linecap="round" opacity="0.7"/></g>`); }
  // the meniscus where the level meets the front glass
  f.raw(`<path d="${SO.sm(surf.slice(2, 39), false)}" stroke="#d8f4ea" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.8"/>`);
  // the front glass: a faint tint, denser where seen edge-on, catch-lights toward the key, the outline just outside it
  { const gm = `rlo1gm${f.o.seed}`; f.defs.push(`<mask id="${gm}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000">${frQ.map(qd => { const e = 1 - Math.abs(qd.n[2]), v = Math.round(255 * clamp(0.08 + Math.pow(e, 1.8) * 0.8)), c = `rgb(${v},${v},${v})`; return `<path d="${Pq(qd)}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.2)}"/>`; }).join('')}</mask>`);
    const bb = K.E.bbox(frQ.flatMap(qd => qd.p.map(P))); f.raw(`<rect x="${f1(bb[0] - 4)}" y="${f1(bb[1] - 4)}" width="${f1(bb[2] - bb[0] + 8)}" height="${f1(bb[3] - bb[1] + 8)}" fill="#0e1c1a" mask="url(#${gm})" opacity="0.85"/>`);
    const surfG = (a, y) => L(Math.cos(a) * gR(y) * 1.002, y, Math.sin(a) * gR(y) * 1.002);
    specStreak(f, O, surfG, nOut(gR), 0.036, 0.064, 4.2, { min: 0.72, col: '#ffffff', op: 0.9 }); specStreak(f, O, surfG, nOut(gR), 0.018, 0.03, 2.4, { min: 0.6, col: '#ffffff', op: 0.6 });
    outlineOf(f, frQ.map(qd => qd.p.map(P)), SO.w(4.4)); }
  // ---- the foot: a turned iron dish
  { const ft = lathe3(L, footP, 0, 0.015, 360, 60, (n, a, y) => iron(n, L(Math.cos(a) * footP(y), y, Math.sin(a) * footP(y))));
    const top = lathe3(L, (y) => 0, 0, 0, 2, 2, () => '#000'); mesh(f, O, ft.quads, { ink: 5 });
    let g = ''; for (const qd of ft.quads) if (qd.n[2] > 0.2) g += rustFlakes(qd.p.map(P), qd.n, qd.p[0], ro); f.raw(g); }
  // ---- the front cage wires and the belly hoop
  { const S1 = scene(); wires.filter(w => Math.sin(w.a) >= 0).forEach(w => wireT(w, S1));
    const yh = 0.042, rh = gR(yh) + 0.0018; const HT = tube3d(f, S1, O, s => L(Math.cos(s * Math.PI * 2) * rh, yh, Math.sin(s * Math.PI * 2) * rh), () => 0.0013 * u, (n, s, ph, p) => iron(n, p), { ns: 160, np: 14, ref: () => Dw([0, 1, 0]), noInk: true }); tubeInk(f, HT, 2.4);
    S1.flush(); }
  // ---- the cap, chimney and ring
  { const cp = lathe3(L, capP, 0.0755, 0.1085, 360, 90, (n, a, y) => iron(n, L(Math.cos(a) * capP(y), y, Math.sin(a) * capP(y))));
    mesh(f, O, cp.quads, { ink: 5 }); let g = ''; for (const qd of cp.quads) if (qd.n[2] > 0.2) g += rustFlakes(qd.p.map(P), qd.n, qd.p[0], ro); f.raw(g);
    // the chimney's dark mouth seen from a little above
    const mo = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * Math.PI * 2, r = 0.0052; return P(L(Math.cos(a) * r, 0.1085, Math.sin(a) * r)); }); f.raw(`<path d="${SO.pd(mo)}" fill="#0c0a08"/>`);
    // the ring: a torus standing on the chimney's top, its plane turned 30 degrees from us
    const S1 = scene(), rr = 0.0078, cy = 0.1085 + rr + 0.0004, e1 = [Math.cos(0.5), 0, Math.sin(0.5)];
    tube3d(f, S1, O, s => L(e1[0] * Math.cos(s * Math.PI * 2) * rr, cy + Math.sin(s * Math.PI * 2) * rr, e1[2] * Math.cos(s * Math.PI * 2) * rr), () => 0.0016 * u, (n, s, ph, p) => iron(n, p), { ns: 80, np: 16, ref: () => Dw([-e1[2], 0, e1[0]]), ink: 3, back: 2 }); S1.flush(); }
  // ---- the wrack: a frond lying over the cap and hanging down its right side past the globe's shoulder
  { const pts = [[-0.006, 0.101, 0.006], [0.004, 0.099, 0.008], [0.012, 0.093, 0.01], [0.02, 0.083, 0.014], [0.026, 0.07, 0.02], [0.028, 0.058, 0.024], [0.027, 0.048, 0.027]].map(p => P(L(...p)));
    // a flat frond laid along the centre line: its width swelling round two bladders, a midrib, the tip forked in two
    const cl = crPath(pts, 8), n = cl.length, L2 = [], R2 = [], w0 = SO.w(17), bl = t => Math.exp(-Math.pow((t - 0.42) / 0.06, 2)) + Math.exp(-Math.pow((t - 0.7) / 0.05, 2));
    for (let i = 0; i < n; i++) { const t = i / (n - 1), a = cl[Math.max(0, i - 1)], b = cl[Math.min(n - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, nn = [-d[1] / l, d[0] / l], w = w0 * (0.75 + 0.15 * Math.sin(t * 17)) * (1 + 1.0 * bl(t)) * (t > 0.86 ? 0.8 : 1);
      L2.push([cl[i][0] + nn[0] * w, cl[i][1] + nn[1] * w]); R2.push([cl[i][0] - nn[0] * w, cl[i][1] - nn[1] * w]); }
    const e = cl[n - 1], d = [e[0] - cl[n - 4][0], e[1] - cl[n - 4][1]], dl = Math.hypot(...d) || 1, ud = [d[0] / dl, d[1] / dl], nn = [-ud[1], ud[0]];
    const tA = [e[0] + ud[0] * w0 * 2.2 + nn[0] * w0 * 1.1, e[1] + ud[1] * w0 * 2.2 + nn[1] * w0 * 1.1], tB = [e[0] + ud[0] * w0 * 1.8 - nn[0] * w0 * 1.0, e[1] + ud[1] * w0 * 1.8 - nn[1] * w0 * 1.0], notch = [e[0] + ud[0] * w0 * 0.5, e[1] + ud[1] * w0 * 0.5];
    const outl = [...L2, tA, notch, tB, ...R2.slice().reverse()], od = SO.sm(outl);
    f.raw(`<path d="${od}" fill="#4a4a1e" stroke="${INK}" stroke-width="${SO.w(3.2)}" stroke-linejoin="round"/><g ${SO.clipTo(f, od)}><path d="${SO.sm(R2, false)}" stroke="#1e1e08" stroke-width="${SO.w(10)}" fill="none" opacity="0.55"/><path d="${SO.sm(L2, false)}" stroke="#8a8a46" stroke-width="${SO.w(5)}" fill="none" opacity="0.55"/></g><path d="${SO.sm(cl, false)}" stroke="#262408" stroke-width="${SO.w(2.4)}" fill="none" opacity="0.8"/>`);
    // the bladders: long swellings either side of the midrib, darker rim, a wet glint on each
    for (const t of [0.42, 0.7]) { const i = Math.round(t * (n - 1)), c = cl[i], a = cl[i - 2], b = cl[i + 2], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      for (const sd of [1, -1]) { const nn2 = [-(b[1] - a[1]), b[0] - a[0]], l2 = Math.hypot(...nn2) || 1, cc = [c[0] + nn2[0] / l2 * w0 * 0.85 * sd, c[1] + nn2[1] / l2 * w0 * 0.85 * sd];
        f.raw(`<ellipse cx="${f1(cc[0])}" cy="${f1(cc[1])}" rx="${f1(w0 * 1.5)}" ry="${f1(w0 * 0.62)}" transform="rotate(${f1(ang)} ${f1(cc[0])} ${f1(cc[1])})" fill="#565624" stroke="#24240a" stroke-width="${SO.w(1)}" opacity="0.9"/><ellipse cx="${f1(cc[0] - w0 * 0.3)}" cy="${f1(cc[1] - w0 * 0.15)}" rx="${f1(w0 * 0.8)}" ry="${f1(w0 * 0.14)}" transform="rotate(${f1(ang)} ${f1(cc[0])} ${f1(cc[1])})" fill="#c8c890" opacity="0.55"/>`); } } }
  // ---- drips off the foot's lower rim: broad where they leave it, narrowing to a hanging bead
  for (const [a, len] of [[1.2, 0.011], [2.0, 0.0065]]) { const r = footP(0.002), t = P(L(Math.cos(a) * r, 0.0015, Math.sin(a) * r)), w0 = 0.0024 * u, hgt = len * u;
    const dr = [[t[0] - w0, t[1] - SO.w(2)], [t[0] - w0 * 0.55, t[1] + hgt * 0.35], [t[0] - w0 * 0.3, t[1] + hgt * 0.62], [t[0] - w0 * 0.55, t[1] + hgt * 0.82], [t[0] - w0 * 0.45, t[1] + hgt * 0.98], [t[0], t[1] + hgt * 1.06], [t[0] + w0 * 0.45, t[1] + hgt * 0.98], [t[0] + w0 * 0.55, t[1] + hgt * 0.82], [t[0] + w0 * 0.3, t[1] + hgt * 0.62], [t[0] + w0 * 0.55, t[1] + hgt * 0.35], [t[0] + w0, t[1] - SO.w(2)]];
    f.raw(`<path d="${SO.sm(dr)}" fill="#3c5a56" stroke="${INK}" stroke-width="${SO.w(1.8)}"/><path d="${SO.sm(dr.slice(2, 9).map(([x, y]) => [x + (t[0] - x) * 0.35 + SO.w(0.6), y + SO.w(0.4)]), false)}" fill="none" stroke="#8cbab2" stroke-width="${SO.w(2)}" opacity="0.7"/><ellipse cx="${f1(t[0] - w0 * 0.28)}" cy="${f1(t[1] + hgt * 0.8)}" rx="${f1(w0 * 0.17)}" ry="${f1(w0 * 0.22)}" fill="#ffffff"/>`); }
  return { noFx: true };
} });

// ---- CROWN OF SALT (Uncommon: every hero sheds 3 stress at the start of each round). A circlet grown of coarse sea salt,
// its points cubic salt crystals, crusted and flecked, seen from a little above.
// 3D (rule 7): a ring band 13 cm across, 1.8 cm tall and 1.2 cm thick (a rounded-square section swept round a circle),
// its surface a lumpy salt crust (the radius and height swell and dip; small cubes of salt grown on it). Out of its top
// grow ten points of salt, each a crooked stack of two or three true cubic crystals (1.5 to 2.2 cm) fused one on another,
// each a little smaller, set off the last, tilted and turned its own way; each point its own size, girth, lean (out and sideways) and turn, so no two match and they never stand in an even row; each spire stands
// on the band's top (its foot at 80% of the band's height on the band's centre line); a few small cubes sit on the top
// at their feet and between them.
// The crown is tilted 36 degrees toward us (so the cube tops show broad) and turned 20 degrees. Salt: cool translucent white (pre-compensated for the
// warm grade), faces lit by their own normals: tops white, faces toward the key white, faces away a cool blue translucent shadow; some lit tops a faint shallow hopper hollow (each its own size and offset), some a chipped corner;
// the band a lumpy crust with grain, pits and a few crisp
// sparkle flecks where crystal faces catch the key.
// Anchors: the band's centre circle; each spire stood on the band's top at its own angle round the circle, its axis from
// the band's measured top normal tipped outward; the small cubes on the band's surface by angle and height.
// Layers: the band (one ink, slices depth-sorted, its crust grain and sparkle) > every cube, far to near, each with its own
// ink, face shading and hopper step on its lit top (the cubes all stand above the band on screen, so none hides behind it).
def('rl_salt_crown', { size: 0.17, Yc: 0.06, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(1241), pose = { yaw: 20, tilt: 36, roll: -4 }, Wp = p => V.rot(p, pose), O = q(0.0, 0.05), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => Wp([x * u, -y * u, z * u]), k = 1 / (0.006 * u);
  const R = 0.062, bh = 0.009, bt = 0.0085;
  const salt = (n, p, o = {}) => { const l = K.lumOf(n), g = noise3(p[0] * k, p[1] * k, p[2] * k, o.seed || 91), g2 = noise3(p[0] * k * 4, p[1] * k * 4, p[2] * k * 4, (o.seed || 91) + 3);
    // pre-compensated for the warm grade (measured: source #d6e3f3 grades to ~(235,235,228), #8da8ce to ~(150,165,180))
    let c = l > 0.74 ? mix('#e4eefa', '#ffffff', clamp((l - 0.74) / 0.12)) : l > 0.45 ? mix('#8da8ce', '#c8dcf4', (l - 0.45) / 0.29) : mix('#5e7aa4', '#8da8ce', clamp(l / 0.45));
    c = mix(c, g > 0.5 ? '#ffffff' : '#5a7088', Math.abs(g - 0.5) * (o.crust ? 0.5 : l > 0.74 ? 0.06 : 0.2)); c = mix(c, g2 > 0.5 ? '#ffffff' : '#6a7e94', Math.abs(g2 - 0.5) * 0.25); return c; };
  // ---- the band: a rounded-square section swept round the circle, lumpy; built as its back half and its front half
  // (each depth-sorted inside, one ink underlay each, F1), so the spires on the back half go between them
  const lump = (t, ph) => { const cx = Math.cos(t * Math.PI * 2), cz = Math.sin(t * Math.PI * 2), cy = Math.sin(ph), cr = Math.cos(ph); return 1 + 0.3 * (noise3(cx * 3 + cr * 0.5, cy * 0.8, cz * 3, 92) - 0.5) + 0.22 * (noise3(cx * 9 + cr, cy * 2, cz * 9, 93) - 0.5) + 0.14 * (noise3(cx * 26 + cr * 2, cy * 4, cz * 26, 94) - 0.5); };
  const zAt = s => L(R * Math.cos(s * Math.PI * 2), 0, R * Math.sin(s * Math.PI * 2))[2];
  let s0 = 0; { let bz = 1e9; for (let i = 0; i < 360; i++) { const z = zAt(i / 360); if (z < bz) { bz = z; s0 = i / 360; } } }   // the farthest point
  const half = (sa, sb) => { const S1 = scene(), T = tube3d(f, S1, O, s => { const t = sa + (sb - sa) * s; return L(R * Math.cos(t * Math.PI * 2), 0, R * Math.sin(t * Math.PI * 2)); }, (s, ph) => { const t = sa + (sb - sa) * s, c = Math.abs(Math.cos(ph)), sn = Math.abs(Math.sin(ph)), a = bt / 2 * u, b = bh * u; return a * b / Math.pow(Math.pow(b * c, 3.2) + Math.pow(a * sn, 3.2), 1 / 3.2) * lump(((t % 1) + 1) % 1, ph); },
      (n, s, ph, p) => salt(n, p, { crust: true, seed: 91 }), { ns: 360, np: 60, ref: () => Wp([0, -1, 0]), noInk: true }); return () => { tubeInk(f, T, 4.6); S1.flush();
      // the crust's grain: small irregular flecks over the visible faces (pale crystal glints and dark pits), scattered
      const rg = K.rngOf(sa * 1000 | 0); let g = ''; let nsp = 0; for (let m = 0; m < 900; m++) { const i = Math.floor(rg() * T.NS), ph = rg() * Math.PI * 2, n = T.nrm(i, ph); if (n[2] < 0.2) continue; const c = T.P(T.pt(i, ph, -0.2)), z = SO.w(0.8 + rg() * rg() * 3), l = K.lumOf(n), dk = rg() < 0.45;
        const sh = Array.from({ length: 5 }, (_, j) => { const a = j / 5 * Math.PI * 2 + rg(), rr = z * (0.5 + 0.7 * rg()); return [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr * 0.7]; });
        g += `<path d="${SO.pd(sh)}" fill="${dk ? (l > 0.5 ? '#7a90a8' : '#3a5068') : (l > 0.5 ? '#ffffff' : '#c4d0dc')}" opacity="${f1(0.5 + 0.4 * rg())}"/>`;
        // sparkle: a few crystal faces on the lit crust catching the key (a tiny hard white fleck, crisp)
        if (l > 0.42 && l < 0.7 && nsp < 4 && rg() < 0.05) { nsp++; const z2 = SO.w(5 + 2 * rg()); g += `<path d="M${f1(c[0] - z2)} ${f1(c[1])} L${f1(c[0] - z2 * 0.2)} ${f1(c[1] - z2 * 0.2)} L${f1(c[0])} ${f1(c[1] - z2)} L${f1(c[0] + z2 * 0.2)} ${f1(c[1] - z2 * 0.2)} L${f1(c[0] + z2)} ${f1(c[1])} L${f1(c[0] + z2 * 0.2)} ${f1(c[1] + z2 * 0.2)} L${f1(c[0])} ${f1(c[1] + z2)} L${f1(c[0] - z2 * 0.2)} ${f1(c[1] + z2 * 0.2)} Z" fill="#ffffff"/>`; } }
      f.raw(g); }; };
  const fullBand = half(s0, s0 + 1);
  const SB = scene(), SF = SB; let S = SB;
  // ---- a box of salt: centre c (metres, crown frame), axes ex, ey (up), ez, half sizes; drawn as one depth item
  const box = (c, ex, ey, ez, hx, hy, hz, seed) => { const cn = (a, b, d) => L(...V.add(c, V.add(V.mul(ex, a * hx), V.add(V.mul(ey, b * hy), V.mul(ez, d * hz)))));
    const faces = [[[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1], ex], [[-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1], V.mul(ex, -1)], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1], ey], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], V.mul(ey, -1)], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], ez], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1], V.mul(ez, -1)]];
    return faces.map(([a, b, cc, d, nn], fi) => { const p = [cn(...a), cn(...b), cn(...cc), cn(...d)]; return { p, n: V.norm(Wp([nn[0], -nn[1], nn[2]])), z: p.reduce((s, x) => s + x[2], 0) / 4, seed, top: fi === 2 }; }); };
  const drawBoxes = (bx, zItem, SS) => (SS || S).add(zItem, () => { const vis = bx.filter(qd => qd.n[2] > 0.01), Pq = qd => SO.pd(qd.p.map(P)); let g = '';
    for (const qd of vis) g += `<path d="${Pq(qd)}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(7)}" stroke-linejoin="round"/>`;
    for (const qd of vis.sort((a, b) => a.z - b.z)) { const c = salt(qd.n, qd.p[0], { seed: qd.seed }), d = Pq(qd), l = K.lumOf(qd.n);
      g += `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1)}" stroke-linejoin="round"/>`;
      // the face's grain: a soft darker corner (the face is not lit evenly: translucent salt darkens toward its foot), a
      // face's own ink (no hair lines across faces: they read as scratches)
      const pp = qd.p.map(P), gid = `rlo1sg${f.o.seed}_${(f._rlo1sg = (f._rlo1sg || 0) + 1)}`;
      f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(pp[2][0])}" y1="${f1(pp[2][1])}" x2="${f1(pp[0][0])}" y2="${f1(pp[0][1])}"><stop offset="0" stop-color="#ffffff" stop-opacity="${l > 0.6 ? 0.35 : 0.1}"/><stop offset="1" stop-color="#3a5a88" stop-opacity="0.22"/></linearGradient>`);
      if (!qd.top) g += `<path d="${d}" fill="url(#${gid})"/>`;
      const rr = K.rngOf(qd.seed * 7 + Math.round(qd.z) + 3), nst = 0;
      for (let m = 0; m < nst; m++) { const t = 0.3 + 0.5 * rr(), a = [pp[0][0] + (pp[3][0] - pp[0][0]) * t, pp[0][1] + (pp[3][1] - pp[0][1]) * t], b = [pp[1][0] + (pp[2][0] - pp[1][0]) * t, pp[1][1] + (pp[2][1] - pp[1][1]) * t], e0 = 0.1 + 0.3 * rr(), e1 = 0.6 + 0.35 * rr();
        g += `<path d="M${f1(a[0] + (b[0] - a[0]) * e0)} ${f1(a[1] + (b[1] - a[1]) * e0)} L${f1(a[0] + (b[0] - a[0]) * e1)} ${f1(a[1] + (b[1] - a[1]) * e1)}" stroke="${l > 0.6 ? '#ffffff' : '#2a343c'}" stroke-width="${SO.w(1)}" opacity="0.5"/>`; }
      // a hopper step on each lit top face: a square sunk in the face's middle (salt grows hollow-faced), its upper-left inner
      // wall in shade and its lower-right wall lit
      const rh = K.rngOf(qd.seed * 13 + 7), kind = rh();
      if (qd.top && l > 0.6 && kind < 0.4) { const cx2 = pp.reduce((a2, b2) => [a2[0] + b2[0] / 4, a2[1] + b2[1] / 4], [0, 0]), k3 = 0.25 + 0.3 * rh(), ox = (rh() - 0.5) * 0.3, ins = pp.map(([x, y], j) => [cx2[0] + (x - cx2[0]) * k3 + (pp[(j + 1) % 4][0] - x) * ox * k3, cx2[1] + (y - cx2[1]) * k3 + (pp[(j + 1) % 4][1] - y) * ox * k3]);
        g += `<path d="${SO.pd(ins)}" fill="#bfd0e6" opacity="${f1(0.25 + 0.25 * rh())}" filter="url(#${blurF(f, SO.w(1), 'hp')})"/>`; }
      // a hard sparkle on some mid-lit side faces (a crystal facet catching the key: a crisp four-point white glint near the
      // face's upper edge, set on mid tone so it reads)
      if (!qd.top && l > 0.42 && l < 0.75 && rh() < 0.3 && (f._rlo1spk = (f._rlo1spk || 0) + 1) <= 6) { const A = pp[0], B = pp[1], C = pp[2], tx = 0.3 + 0.4 * rh(), cx3 = A[0] + (B[0] - A[0]) * tx + (C[0] - B[0]) * 0.25, cy3 = A[1] + (B[1] - A[1]) * tx + (C[1] - B[1]) * 0.25, z2 = SO.w(5 + 2 * rh());
        g += `<path d="M${f1(cx3 - z2)} ${f1(cy3)} L${f1(cx3 - z2 * 0.18)} ${f1(cy3 - z2 * 0.18)} L${f1(cx3)} ${f1(cy3 - z2)} L${f1(cx3 + z2 * 0.18)} ${f1(cy3 - z2 * 0.18)} L${f1(cx3 + z2)} ${f1(cy3)} L${f1(cx3 + z2 * 0.18)} ${f1(cy3 + z2 * 0.18)} L${f1(cx3)} ${f1(cy3 + z2)} L${f1(cx3 - z2 * 0.18)} ${f1(cy3 + z2 * 0.18)} Z" fill="#ffffff"/>`; }
      // a chipped corner on some lit tops: a small facet broken off one corner (shadow-toned, inked), each its own size
      else if (qd.top && l > 0.6 && kind < 0.75) { const j = Math.floor(rh() * 4), A = pp[j], B = pp[(j + 1) % 4], D = pp[(j + 3) % 4], t1 = 0.18 + 0.2 * rh(), t2 = 0.15 + 0.2 * rh(), c1 = [A[0] + (B[0] - A[0]) * t1, A[1] + (B[1] - A[1]) * t1], c2 = [A[0] + (D[0] - A[0]) * t2, A[1] + (D[1] - A[1]) * t2];
        g += `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(c1[0])} ${f1(c1[1])} L${f1(c2[0])} ${f1(c2[1])} Z" fill="#9ab2d2" stroke="#2a3644" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`; }
      // a pale see-through edge along the lit top's two edges toward the key (light passing through the crystal's rim), and a
      // hard sparkle on some tops (a tiny crisp white fleck where a crystal face mirrors the key)
      if (qd.top && l > 0.6) { const ys2 = pp.map(p2 => p2[0] + p2[1]), i0 = ys2.indexOf(Math.min(...ys2)), a2 = pp[(i0 + 3) % 4], b2 = pp[i0], c2 = pp[(i0 + 1) % 4];
        g += `<path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b2[0])} ${f1(b2[1])} L${f1(c2[0])} ${f1(c2[1])}" stroke="#f4fbff" stroke-width="${SO.w(2.6)}" fill="none" stroke-linejoin="round" opacity="0.85"/>`;
        if (false) { const sx = b2[0] + (pp[(i0 + 2) % 4][0] - b2[0]) * (0.2 + 0.2 * rr()), sy = b2[1] + (pp[(i0 + 2) % 4][1] - b2[1]) * (0.2 + 0.2 * rr()), z2 = SO.w(2.2 + 1.5 * rr());
          g += `<path d="M${f1(sx - z2)} ${f1(sy)} L${f1(sx)} ${f1(sy - z2 * 0.6)} L${f1(sx + z2 * 0.8)} ${f1(sy + z2 * 0.1)} L${f1(sx)} ${f1(sy + z2 * 0.5)} Z" fill="#ffffff"/>`; } }
      g += `<path d="${d}" fill="none" stroke="#2a3644" stroke-width="${SO.w(1.6)}" stroke-linejoin="round" opacity="0.8"/>`; }
    // the arrises: a hard white line along each REAL edge shared by a lit face and a darker visible neighbour (found by
    // their common corners), so every light follows an edge and none crosses a face
    const key = p => p.map(v => Math.round(v * 10)).join(',');
    for (let i = 0; i < 0; i++) for (let j = 0; j < vis.length; j++) { if (i === j) continue; const A = vis[i], B = vis[j], la = K.lumOf(A.n), lb = K.lumOf(B.n); if (la < 0.66 || la - lb < 0.12) continue;
      const kb = new Set(B.p.map(key)), sh = []; const seen2 = new Set(); for (const p of A.p) { const kk = key(p); if (kb.has(kk) && !seen2.has(kk)) { seen2.add(kk); sh.push(p); } }
      if (sh.length === 2) { const a2 = P(sh[0]), b2 = P(sh[1]); g += `<path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="#ffffff" stroke-width="${SO.w(1.8)}" stroke-linecap="round" opacity="0.85"/>`; } }
    f.raw(g); });
  // ---- the points: [angle round the ring (deg), height class, girth, outward lean, sideways lean, turn]; each a crooked
  // stack of two or three true salt cubes fused one on another, each a little smaller, set off the last and tilted and
  // turned its own way (never a tower, never a pyramid cap)
  const sp = [[-84, 0.062, 0.0125, 4, -4, 12], [-44, 0.048, 0.011, 7, 8, -20], [-4, 0.056, 0.012, 5, -9, 33], [36, 0.04, 0.0102, 8, 6, 5], [76, 0.053, 0.0115, 4, -6, -28], [118, 0.044, 0.0105, 7, 11, 18], [160, 0.058, 0.0118, 5, -3, -8], [205, 0.042, 0.0105, 8, -10, 40], [250, 0.05, 0.011, 6, 7, -15], [292, 0.038, 0.0098, 9, -5, 24]];
  for (const [deg, H, g0, lo, ls, tw] of sp) { const a = (deg + 90) * Math.PI / 180, rad = [Math.cos(a), 0, Math.sin(a)], tg = [-Math.sin(a), 0, Math.cos(a)];
    const SS = zAt(((a / (Math.PI * 2)) % 1 + 1) % 1) < L(0, 0, 0)[2] ? SB : SF;
    let ey = V.norm(V.add(V.add([0, 1, 0], V.mul(rad, Math.tan(lo * Math.PI / 180))), V.mul(tg, Math.tan(ls * Math.PI / 180))));
    const base = V.add(V.mul(rad, R), [0, bh * 0.8, 0]); let c = base, bx = [], hTot = 0, i = 0;
    const nB = H > 0.048 ? 3 : 2, sizes = Array.from({ length: nB }, (_, j) => g0 * 1.5 * Math.pow(0.8, j) * (0.9 + 0.2 * rn()));
    for (const w of sizes) { const hh = w * (0.92 + 0.16 * rn()), twr = (tw + 31 * i + 30 * (rn() - 0.5)) * Math.PI / 180;
      const ay = V.norm(V.add(ey, [(rn() - 0.5) * 0.6, 0, (rn() - 0.5) * 0.6])), ex0 = V.norm(V.sub(rad, V.mul(ay, V.dot(rad, ay)))), ez0 = V.cross(ex0, ay), ex = V.add(V.mul(ex0, Math.cos(twr)), V.mul(ez0, Math.sin(twr))), ez = V.cross(ex, ay);
      const cc = V.add(c, V.mul(ay, hh / 2)); bx = bx.concat(box(cc, ex, ay, ez, w / 2, hh / 2, w / 2, 100 + Math.round(deg) + i));
      c = V.add(V.add(c, V.mul(ay, hh * 0.88)), V.add(V.mul(ex, (rn() - 0.5) * w * 0.4), V.mul(ez, (rn() - 0.5) * w * 0.4))); i++; }
    drawBoxes(bx, L(...V.add(base, V.mul(ey, H * 0.3)))[2], SS);
    // small cubes at its foot, each its own size and turn
    const nc = 1 + Math.floor(rn() * 2.2); for (let m = 0; m < nc; m++) { const off = (rn() - 0.5) * 0.022, s3 = 0.0025 + rn() * 0.003, c3 = V.add(V.add(V.mul(rad, R + (rn() - 0.5) * bt * 0.5), V.mul(tg, off)), [0, bh * 0.85 + s3 * 0.8, 0]), tw2 = rn() * Math.PI;
      const ex2 = [Math.cos(tw2), 0, Math.sin(tw2)], ez2 = V.cross(ex2, [0, 1, 0]), ey2 = V.norm([0.2 * (rn() - 0.5), 1, 0.2 * (rn() - 0.5)]);
      drawBoxes(box(c3, ex2, ey2, ez2, s3, s3 * (0.8 + 0.5 * rn()), s3, 300 + m + Math.round(deg)), L(...c3)[2] + 1, SS); } }
  // small cubes grown on the band's top between the spires (none in rows)
  for (let m = 0; m < 7; m++) { const a = rn() * Math.PI * 2, rad = [Math.cos(a), 0, Math.sin(a)], s3 = 0.0018 + rn() * 0.0022, c3 = V.add(V.mul(rad, R + (rn() - 0.5) * bt * 0.5), [0, bh * 0.85 + s3 * 0.8, 0]), tw2 = rn() * Math.PI;
    const SS = L(...c3)[2] < L(0, 0, 0)[2] ? SB : SF, ex2 = [Math.cos(tw2), 0, Math.sin(tw2)], ez2 = V.cross(ex2, [0, 1, 0]); drawBoxes(box(c3, ex2, [0, 1, 0], ez2, s3, s3, s3, 400 + m), L(...c3)[2] + 1, SS); }
  fullBand(); SB.flush();
  return { noFx: true };
} });

// ---- HOOKED HEART (Uncommon: every hero heals 1 at the start of each round). A real heart, its cut vessels at the top,
// run through by an iron fish hook on a length of line, the barbed point standing out of its side.
// 3D (rule 7): a heart 11 cm from apex to base, 8 cm across, 6 cm deep (a star-shaped solid about its centre: an egg
// whose lower end draws to a blunt apex, the left ventricle's bulge on its left, the groove between the ventricles
// running down its front from the base to the apex with pale fat bedded in it (an inked groove line from base to apex,
// a clump of creamy cel-banded fat lumps of different sizes in its upper end, where the
// groove meets the base), the right atrium's ear a soft lobe on the
// right of the base). Its long axis is leaned 28 degrees (apex down-left), turned 25 degrees so its left side swings away.
// From the base rise the great vessels (pale, thick-walled): the aorta up and over in an arch to the right and down
// behind the heart, two short branch stubs off its crown (one larger, leaning apart), and the pulmonary trunk in front of it rising up-left; each
// cut flat with its cut face turned up (seen as a thin ellipse with a dark-red slit of lumen, never a round hole facing us). The hook (iron, 5 mm wire, 13 cm) hangs
// from its line: its eye above the heart's upper right, the shank running down-left into the heart's right shoulder,
// the bend inside the heart, the barbed point coming out through the front of the left ventricle and curving back up toward
// the eye (as a fish hook's point does), the barb on its inner side pointing back down the point, a
// smear of blood on the point. The line (dark tarred cord) is tied to the eye with a clinch knot and runs up and off to
// a cut, frayed end. Wet muscle: deep red-brown, darker in the grooves, sharp small wet highlights on the swells. Red is
// blood and flesh here (house rule), never a glow.
// Anchors: the heart's surface from its radius function about the centre (an inside test with the same function finds
// where the hook goes in and comes out); the vessels' roots inside the base; the hook's centre line from the eye through
// the measured entry point to the measured exit point; the blood smear from the exit point along the point.
// Layers: aorta and its branch stubs with their cut faces (behind) > heart (ink, muscle, groove fat,
// wet highlights) > pulmonary trunk (in front) and its cut face > hook outside the heart (the shank above the entry, the point beyond the exit; each run
// depth-sorted) > the wounds round the entry and exit (over the wire's roots) and the
// blood run from the exit > line and knot. The muscle is cel-banded (five soft bands) with hatching in its core shadow.
def('rl_hooked_heart', { size: 0.17, Yc: 0.085, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(1251), pose = { yaw: 25, tilt: 8, roll: 28 }, Wp = p => V.rot(p, pose), O = q(0.0, 0.075), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => Wp([x * u, -y * u, z * u]);   // heart frame metres (y up along the long axis, apex at -y) -> camera px
  const Dh = d => V.norm(Wp([d[0], -d[1], d[2]]));
  // the heart's radius along a unit direction d (heart frame) about its centre
  const Rof = (d) => { const [dx, dy, dz] = d, tp = Math.max(0, -dy), a = 0.04 * (1 - 0.42 * Math.pow(tp, 1.25)) * (1 + 0.17 * Math.max(0, -dx) * (1 - Math.abs(dy))), b = dy < 0 ? 0.064 : 0.05, c = 0.03 * (1 - 0.4 * Math.pow(tp, 1.25));
    let r = 1 / Math.sqrt((dx / a) ** 2 + (dy / b) ** 2 + (dz / c) ** 2);
    // the interventricular groove down the front: a shallow dip along a line drifting left as it goes down
    const ph = Math.atan2(dx, dz), pg = 0.12 - 0.35 * dy; if (dz > 0 && dy < 0.75) r *= 1 - 0.11 * Math.exp(-Math.pow((ph - pg) / 0.13, 2)) * clamp((0.75 - dy) / 0.3) * clamp((dy + 0.97) / 0.15);
    // the right atrium's ear: a soft lobe on the right of the base
    r *= 1 + 0.22 * Math.exp(-(Math.pow(dx - 0.72, 2) + Math.pow(dy - 0.5, 2) + Math.pow(dz - 0.25, 2)) / 0.05);
    r *= 1 + 0.03 * (noise3(dx * 2.5, dy * 2.5, dz * 2.5, 61) - 0.5) + 0.012 * (noise3(dx * 7, dy * 7, dz * 7, 62) - 0.5);
    return r; };
  const dirOf = (a, b) => [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)];
  const hs = psurf((a, b) => { const d = dirOf(a, b); return L(...V.mul(d, Rof(d))); }, 0, Math.PI * 2, -Math.PI / 2, Math.PI / 2, 320, 200, () => '#000');
  for (const qd of hs.quads) if (V.dot(qd.n, V.sub(qd.p[0], L(0, 0, 0))) < 0) qd.n = V.mul(qd.n, -1);
  const inside = p => { const l = Math.hypot(...p); return l < Rof(V.mul(p, 1 / (l || 1))); };
  const k = 1 / (0.012 * u);
  // cel bands: the light stepped into five bands, blended half back toward the smooth value so the steps stay soft-edged
  const mix2 = (a, b, t) => a + (b - a) * t;
  const muscle = (n, p, grooveK) => { const l0 = K.lumOf(n), lq = Math.floor(l0 * 4) / 4, l = mix2(l0, lq + 0.1, 0.9), g = noise3(p[0] * k * 1.4, p[1] * k * 1.4, p[2] * k * 1.4, 63), g2 = noise3(p[0] * k * 5, p[1] * k * 5, p[2] * k * 5, 64);
    let c = l > 0.55 ? mix('#4c120e', '#94382e', clamp((l - 0.55) / 0.38)) : mix('#140404', '#4c120e', clamp(l / 0.55));
    c = mix(c, g > 0.5 ? '#b46050' : '#1a0604', Math.abs(g - 0.5) * 0.35); c = mix(c, g2 > 0.5 ? '#c07868' : '#140404', Math.abs(g2 - 0.5) * 0.25);
    if (grooveK > 0) c = mix(c, '#2a0806', grooveK * 0.5);
    const r3 = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1], sv = V.dot(V.norm(r3), K.L3); if (sv > 0.86) c = mix(c, '#c88a7c', 0.35);
    return c; };
  const groove = (a, b) => { const d = dirOf(a, b), ph = Math.atan2(d[0], d[2]), pg = 0.12 - 0.35 * d[1]; return d[2] > 0 && d[1] < 0.75 && d[1] > -0.95 ? Math.exp(-Math.pow((ph - pg) / 0.1, 2)) : 0; };
  for (const qd of hs.quads) qd.col = muscle(qd.n, qd.p[0], groove(qd.a, qd.b));
  const S = scene();
  // ---- the vessels: tubes rooted inside the base, cut obliquely (a flat cut face turned up and away)
  const vessel = (pts, r0, colF, seed, dz = 0) => { const c = arcOf(crPath(pts, 12)), S1 = scene(); const T = tube3d(f, S1, O, s => L(...c.at(s)), (s, ph) => r0 * u * (1 + 0.1 * Math.pow(clamp(1 - s / 0.3), 2) - 0.06 * s + 0.05 * (noise2(s * 6, ph, seed) - 0.5)), colF, { ns: 160, np: 80, ref: () => Dh([0, 0, 1]), ink: 4.6, back: 4 }); return { T, S1, c, r0 }; };
  const artery = (n, s, ph, p) => { const l = K.lumOf(n), g = noise3(p[0] * k * 2, p[1] * k * 2, p[2] * k * 2, 66); const lq2 = l + ((Math.floor(l * 4) + 0.5) / 4 - l) * 0.8; let c = lq2 > 0.55 ? mix('#8a4a3c', '#e8b8a4', clamp((lq2 - 0.55) / 0.35)) : mix('#2a0a08', '#8a4a3c', clamp(lq2 / 0.55)); c = mix(c, g > 0.5 ? '#d8a898' : '#3a1410', Math.abs(g - 0.5) * 0.2); return mix(c, '#4c120e', clamp(1 - s / 0.3) * 0.5); };
  const vein = (n, s, ph, p) => { const l = K.lumOf(n); return l > 0.55 ? mix('#4a1820', '#8a4048', clamp((l - 0.55) / 0.38)) : mix('#14060a', '#4a1820', clamp(l / 0.55)); };
  // a vessel's cut face: the end ring of its tube, flat; the wall's cut edge pale, the lumen a dark-red opening inside it
  const cutFace = (V2, lum) => { const T = V2.T, i = T.NS, ring = Array.from({ length: 40 }, (_, j) => T.P(T.pt(i, j / 40 * Math.PI * 2))), inner = Array.from({ length: 40 }, (_, j) => T.P(T.pt(i, j / 40 * Math.PI * 2, -0.5 * V2.r0 * u)));
    f.raw(`<path d="${SO.pd(ring)}" fill="${lum}" stroke="${INK}" stroke-width="${SO.w(3.4)}" stroke-linejoin="round"/><path d="${SO.pd(inner)}" fill="#3a0c0a" stroke="#6a2a22" stroke-width="${SO.w(3)}"/><path d="${SO.pd(inner)}" fill="none" stroke="#140202" stroke-width="${SO.w(1.2)}"/><path d="${SO.sm(inner.slice(22, 36), false)}" stroke="#a8584a" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.8"/>`); };
  // the aorta: up from the base, over in an arch to the right and down behind the heart (its end hidden behind it); two
  // short branch stubs off the arch's crown, each cut flat (cut faces turned up: thin ellipses); the pulmonary trunk in front
  const ao = vessel([[0.0, 0.022, -0.004], [0.002, 0.048, -0.006], [0.007, 0.064, -0.01], [0.017, 0.071, -0.016], [0.026, 0.065, -0.022], [0.03, 0.05, -0.03], [0.03, 0.034, -0.034]], 0.0094, artery, 71);
  const br = [[0.34, -0.35, 0.017, 0.0036], [0.55, 0.3, 0.0105, 0.0026]].map(([sb, lean, ln, r0], j) => { const c0 = ao.c.at(sb), up = V.norm([lean, 1, -0.2]); return vessel([V.add(c0, V.mul(up, -0.003)), V.add(c0, V.mul(up, ln * 0.5)), V.add(c0, V.mul(up, ln))], r0, artery, 74 + j); });
  const pt = vessel([[-0.009, 0.038, 0.004], [-0.012, 0.052, 0.006], [-0.018, 0.063, 0.004]], 0.0092, artery, 73);
  ao.S1.flush(); br.forEach(b2 => { b2.S1.flush(); cutFace(b2, '#c49888'); });
  mesh(f, O, hs.quads, { ink: 5.5, blur: SO.w(0.6) });
  { const dk = hs.quads.filter(qd => qd.n[2] > 0 && K.lumOf(qd.n) < 0.4); if (dk.length) f.raw(`<g ${SO.clipTo(f, dk.map(qd => SO.pd(qd.p.map(P))).join(' '))}><rect x="-2000" y="-2000" width="4000" height="4000" fill="${SO.defs(f).hatch}" opacity="0.45"/></g>`); }
  // crisp wet highlights along the swells: for each height the point that mirrors the key best, joined into a tapering
  // white stroke where the mirror is strong (one along the left ventricle's bulge, one on the atrial ear)
  { const H3 = V.norm(V.add(K.L3, [0, 0, 1])); for (const [b0, b1, a0, a1, w0] of [[-0.75, 0.45, 2.2, 4.4, 5], [0.25, 0.75, -0.6, 0.9, 3]]) { const pts = [], ws = [];
      for (let i = 0; i <= 30; i++) { const b = b0 + (b1 - b0) * i / 30; let best = -2, bp = null; for (let a = a0; a < a1; a += 0.02) { const d = dirOf(a, b), p3 = L(...V.mul(d, Rof(d))), e = 0.004, d2 = dirOf(a + e, b), d3 = dirOf(a, b + e), n = V.norm(V.cross(V.sub(L(...V.mul(d2, Rof(d2))), p3), V.sub(L(...V.mul(d3, Rof(d3))), p3))), nn = V.dot(n, V.sub(p3, L(0, 0, 0))) < 0 ? V.mul(n, -1) : n, sc = V.dot(nn, H3); if (nn[2] > 0.2 && sc > best) { best = sc; bp = p3; } }
        if (bp && best > 0.9) { pts.push(P(bp)); ws.push(clamp((best - 0.9) / 0.06)); } }
      let g = ''; for (let i = 0; i < pts.length - 1; i++) g += `<path d="M${f1(pts[i][0])} ${f1(pts[i][1])} L${f1(pts[i + 1][0])} ${f1(pts[i + 1][1])}" stroke="#fdf0ea" stroke-width="${f1(SO.w(Math.max(0.6, w0 * Math.sin(Math.PI * (i + 0.5) / pts.length) * (ws[i] + ws[i + 1]) / 2)))}" stroke-linecap="round" opacity="0.9"/>`; f.raw(g); } }
  // the pale fat bedded in the groove between the ventricles (soft, under the wet surface; no vessel line: it read as a seam)
  { const pts = [], fat = []; for (let i = 0; i <= 40; i++) { const dy = 0.7 - 1.62 * i / 40, pg = 0.12 - 0.35 * dy + 0.04 * Math.sin(i * 0.12), d = V.norm([Math.sin(pg) * Math.sqrt(1 - dy * dy), dy, Math.cos(pg) * Math.sqrt(1 - dy * dy)]), p3 = L(...V.mul(d, Rof(d) * 1.004)); if (p3[2] > -0.02 * u) pts.push(P(p3)); }
    const w = i => (1 - i / pts.length) * 0.8 + 0.2;
    // the fat is thick at the base of the groove and thins out down it: a gradient along the run
    const fg = `rlo1fg${f.o.seed}`, pa = pts[0], pb = pts[pts.length - 1];
    f.defs.push(`<linearGradient id="${fg}" gradientUnits="userSpaceOnUse" x1="${f1(pa[0])}" y1="${f1(pa[1])}" x2="${f1(pb[0])}" y2="${f1(pb[1])}"><stop offset="0" stop-color="#d2b480" stop-opacity="0.85"/><stop offset="0.6" stop-color="#b89060" stop-opacity="0.45"/><stop offset="1" stop-color="#a07850" stop-opacity="0.2"/></linearGradient>`);
    // the groove: a shallow inked line from the base to the apex (dark, a lit lip on its lower side), and in it small creamy
    // lumps of fat, each its own size, cel-banded (shade, body, lit top), thick near the base and fewer toward the apex
    f.raw(`<path d="${SO.sm(pts, false)}" stroke="#1a0404" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round" opacity="0.85"/><path d="${SO.sm(pts.map(([x, y]) => [x + SO.w(1.6), y + SO.w(1.6)]), false)}" stroke="#a04a3a" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.6"/>`);
        const rf2 = K.rngOf(1257); let g = ''; for (const [tt, off, rs] of [[0.0, -0.4, 11], [0.05, 0.6, 8], [0.1, -0.2, 9.5], [0.17, 0.5, 6], [0.24, -0.3, 5]]) { const i = Math.min(pts.length - 1, Math.floor(pts.length * tt)), c = [pts[i][0] + off * SO.w(7), pts[i][1] + (rf2() - 0.5) * SO.w(3)], r0 = SO.w(rs), bl = blob(rf2, c, r0, 0.6 + 0.2 * rf2(), rf2() * 3, 10, 0.45);
      g += `<path d="${SO.sm(bl)}" fill="#8a6c44" stroke="#3a1c0c" stroke-width="${SO.w(1)}"/><path d="${SO.sm(bl.map(([x, y]) => [c[0] + (x - c[0]) * 0.8 - r0 * 0.08, c[1] + (y - c[1]) * 0.75 - r0 * 0.1]))}" fill="#c0a874"/><path d="${SO.sm(bl.map(([x, y]) => [c[0] + (x - c[0]) * 0.5 - r0 * 0.2, c[1] + (y - c[1]) * 0.45 - r0 * 0.25]))}" fill="#dccca0"/>`; }
    f.raw(g);
    // the right atrium's ear: a soft crease where its lobe folds against the ventricle (its lower-left edge)
    { const e0 = V.norm([0.72, 0.5, 0.25]), t1 = V.norm(V.cross(e0, [0, 0, 1])), t2 = V.cross(e0, t1), cr = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * (0.55 + 0.9 * i / 20), d = V.norm(V.add(e0, V.add(V.mul(t1, Math.cos(a) * 0.28), V.mul(t2, Math.sin(a) * 0.28)))), p3 = L(...V.mul(d, Rof(d) * 1.002)); if (p3[2] > 0) cr.push(P(p3)); }
      if (cr.length > 3) f.raw(`<path d="${SO.sm(cr, false)}" stroke="#1a0404" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${SO.sm(cr.map(([x, y]) => [x + SO.w(1.4), y + SO.w(1.6)]), false)}" stroke="#a84a3c" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.6"/>`); } }
  pt.S1.flush(); cutFace(pt, '#c49888');
  // ---- the hook: eye, shank, bend, point and barb as one centre line (heart frame metres); only the runs outside the heart
  // are drawn (the bend is inside), each run depth-sorted
  const hookPts = [[0.05, 0.118, 0.004], [0.044, 0.084, 0.004], [0.036, 0.05, 0.004], [0.028, 0.02, 0.004], [0.018, -0.004, 0.008], [0.004, -0.02, 0.014], [-0.012, -0.024, 0.022], [-0.023, -0.014, 0.03], [-0.024, -0.001, 0.037], [-0.017, 0.01, 0.042]];
  const hk = arcOf(crPath(hookPts, 16)), wr = 0.0025;
  const ironH = { smooth: true, specAt: 0.9, sky: '#8a949c', sky2: '#d0d8de', mid: '#4a5258', hor: '#0c0e10', gnd: '#2e3236', gnd2: '#3a3e42', spec: '#ffffff' };
  const sIn = [], NSm = 400; for (let i = 0; i <= NSm; i++) sIn.push(inside(hk.at(i / NSm)));
  const runs = []; { let st0 = null; for (let i = 0; i <= NSm; i++) { if (!sIn[i] && st0 === null) st0 = i; if ((sIn[i] || i === NSm) && st0 !== null) { runs.push([st0 / NSm, i / NSm]); st0 = null; } } }
  const tipS = 1, hookCol = (n, s, ph, p) => { let c = mix(envCol(n, ironH), K.lumOf(n) > 0.5 ? '#6a7278' : '#22262a', 0.2); return c; };
  const HS = scene();
  for (const [s0r, s1] of runs) { const isPoint = s1 > 0.97, s0 = isPoint ? s0r - 0.015 : s0r;
    tube3d(f, HS, O, s => L(...hk.at(s0 + (s1 - s0) * s)), (s) => { const sg = s0 + (s1 - s0) * s; return wr * u * (sg > 0.9 ? Math.max(0.05, (1 - sg) / 0.1) : 1); },
      (n, s, ph, p) => { const sg = s0 + (s1 - s0) * s; let c = hookCol(n, s, ph, p); if (isPoint) { const l = K.lumOf(n); c = mix(l > 0.5 ? mix('#6a7278', '#dce2e6', (l - 0.5) * 2) : mix('#2a2e32', '#6a7278', l * 2), c, 0.25); } if (isPoint) c = mix(c, K.lumOf(n) > 0.6 ? '#8a2a1e' : '#3a0806', 0.8 * clamp((s0 + 0.03 - sg) / 0.02) * clamp((noise2(ph * 2, sg * 40, 5) - 0.2) * 3)); return c; }, { ns: 90, np: 24, ref: () => Dh([0, 0, 1]), ink: isPoint ? 2.2 : 3.4, back: 3 }); }
  // the barb: a small sharp spur off the point's inner side, pointing back along the shank
  { const s = 0.955, c0 = hk.at(s), t = V.norm(V.sub(hk.at(s + 0.01), hk.at(s - 0.01))), inw = V.norm(V.sub(hk.at(0.6), c0)), side = V.norm(V.sub(inw, V.mul(t, V.dot(inw, t))));
    const tip = V.add(c0, V.add(V.mul(t, -0.009), V.mul(side, 0.0058))), base1 = V.add(c0, V.mul(t, 0.003)), base2 = V.add(c0, V.mul(t, -0.0034));
    HS.add(L(...c0)[2] + 1, () => f.raw(`<path d="${SO.pd([base1, tip, base2].map(p => P(L(...p))))}" fill="#8a9298" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><path d="${SO.pd([base1, tip].map(p => P(L(...p))), false)}" stroke="#e8eef2" stroke-width="${SO.w(1.2)}" opacity="0.8"/>`)); }
  HS.flush();
  // the wounds: where the shank goes in and where the point comes out, a torn pucker of muscle round the wire (a ragged
  // raised lip, lit on its upper left, a dark wet hollow inside it) drawn over the wire's root, so the iron comes out of
  // the flesh; from the exit a smear of blood runs down the heart, broad at the wound and narrowing to a bead (F35)
  { const rw = K.rngOf(1259); for (const [s0, s1] of runs) for (const sx of [s0, s1]) { if (sx <= 0.001 || sx >= 0.999) continue; const c = P(L(...hk.at(sx))), r0 = SO.w(11), lip = blob(rw, c, r0, 0.72, 0.3, 11, 0.45), hole = blob(rw, [c[0] + SO.w(0.6), c[1] + SO.w(0.5)], r0 * 0.5, 0.7, 0.3, 8, 0.35);
      f.raw(`<path d="${SO.sm(lip)}" fill="#5a1812" stroke="#1a0404" stroke-width="${SO.w(1.6)}"/><path d="${SO.sm(lip.slice(5, 11), false)}" stroke="#c06a5a" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${SO.sm(hole)}" fill="#1e0302"/>`);
      if (sx === runs[runs.length - 1][0]) { const hgt = SO.w(46), w0 = SO.w(7), t = [c[0] + SO.w(2), c[1] + r0 * 0.4];
        const dr = [[t[0] - w0, t[1]], [t[0] - w0 * 0.6, t[1] + hgt * 0.35], [t[0] - w0 * 0.3, t[1] + hgt * 0.7], [t[0] - w0 * 0.5, t[1] + hgt * 0.9], [t[0], t[1] + hgt], [t[0] + w0 * 0.5, t[1] + hgt * 0.9], [t[0] + w0 * 0.32, t[1] + hgt * 0.68], [t[0] + w0 * 0.55, t[1] + hgt * 0.3], [t[0] + w0, t[1]]];
        f.raw(`<path d="${SO.sm(dr)}" fill="#3a0604" stroke="#140202" stroke-width="${SO.w(1.2)}"/><path d="${SO.sm(dr.slice(1, 5).map(([x, y]) => [x + SO.w(1.6), y]), false)}" stroke="#a83a2c" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.8"/><ellipse cx="${f1(t[0] - SO.w(1))}" cy="${f1(t[1] + hgt * 0.86)}" rx="${SO.w(1.4)}" ry="${SO.w(1.8)}" fill="#f4d4cc"/>`); } } }
  // ---- the eye of the hook (a small turned-up ring at the shank's top) and the line tied to it, up and off to a cut end
  { const top = hk.at(0), t = V.norm(V.sub(hk.at(0.01), top)), ec = V.add(top, V.mul(t, -0.0045)), S3 = scene(), n0 = V.norm(V.cross(t, [0, 0, 1]));
    tube3d(f, S3, O, s => L(...V.add(ec, V.add(V.mul(t, Math.cos(s * Math.PI * 2) * 0.0042), V.mul(n0, Math.sin(s * Math.PI * 2) * 0.0042)))), () => wr * u * 0.95, hookCol, { ns: 60, np: 16, ref: () => Dh(V.cross(t, n0)), ink: 2.4, back: 2 });
    const lineP = [V.add(ec, V.mul(t, -0.003)), V.add(ec, [0.004, 0.011, 0.002]), V.add(ec, [0.003, 0.022, 0.0]), V.add(ec, [-0.002, 0.032, -0.002])], lc = arcOf(crPath(lineP, 10));
    const Tl = tube3d(f, S3, O, s => L(...lc.at(s)), () => 0.0009 * u, (n) => { const l = K.lumOf(n); return l > 0.6 ? mix('#3a3228', '#8a7c66', (l - 0.6) * 2.5) : mix('#0e0c0a', '#3a3228', l / 0.6); }, { ns: 60, np: 14, ref: () => [0, 0, 1], ink: 2.4, back: 2 });
    // the clinch knot: a few tight turns of the line round itself just above the eye (a short lumpy coil, not rings)
    const kc = lc.at(0.12), kt = V.norm(V.sub(lc.at(0.2), lc.at(0.05))), kn0 = V.norm(V.cross(kt, [0, 0, 1])), kb = V.cross(kt, kn0);
    tube3d(f, S3, O, s => { const a = s * Math.PI * 2 * 3.2; return L(...V.add(kc, V.add(V.mul(kt, (s - 0.5) * 0.007), V.add(V.mul(kn0, Math.cos(a) * 0.0016), V.mul(kb, Math.sin(a) * 0.0016))))); }, () => 0.00085 * u, (n) => { const l = K.lumOf(n); return l > 0.6 ? mix('#3a3228', '#9a8c74', (l - 0.6) * 2.5) : mix('#0e0c0a', '#3a3228', l / 0.6); }, { ns: 120, np: 12, ref: () => [0, 0, 1], ink: 2, back: 2 });
    S3.flush();
    const i = Tl.NS, tt = Tl.FR[i].T, b = Array.from({ length: 5 }, (_, j) => { const p = Tl.P(Tl.pt(i - 1, j / 5 * Math.PI * 2)); return [p[0], p[1], tt[0], tt[1]]; }); f.raw(fibres(rn, b, SO.w(7), ['#6a5e4c', '#2a241c'], 0.9)); }
  return { noFx: true };
} });

// ---- KRAKEN'S BEAK (Common: every hero begins each fight with 1 Might). The beak of a great squid, kept to the old icon's
// read: a dark crescent (the upper mandible) whose hook tip curls back under it to sit just below and in
// front of the lower jaw's point (the jaws closed at the tip, the gape only a narrow V opening toward the back, the lower's
// back wing tucked behind the upper's), thick at the crest and tapering round the front to a hook whose tip curls in
// under it (pointing down and back, as a parrot's), and inside its curve the lower mandible, a wedge whose point turns up just behind the hook's tip.
// The two jaws are separate: a dark gape between their cutting edges, opening into a V toward the back; the back edges are shallow arcs. Look change:
// the old icon's rag of grey-pink flesh at the back is dropped (it read as a sock heel or a cut end); each jaw's back edge
// is a thin trailing edge of translucent amber instead.
// 3D (rule 7): a beak 6.5 cm long seen square from its left side (the old icon's view). Each jaw is a solid horn shell whose side face
// is a height field over its profile outline: its height grows from the thin edge to a rounded ridge along the jaw's
// middle (the square root of the distance from the edge, so the edges roll over and the ridge is broad), thick at the
// hooked point and crest, thinning toward the back wings; the normals come from that surface, so the light rolls across
// the form. Chitin: glossy dark grey-brown, coloured by reflection (a pale sky band along the upper-left curve, a dark
// horizon band, a hard white specular where the surface mirrors the key), cel-stepped, hatched in the core shadow;
// the hook and the lower point darkest (near-black), toward the back it thins and turns amber (the same shading, an amber material, light passing through at the edges).
// Anchors: both jaws in one profile frame (the lower's point turned up-left inside the hook's curve, just above the curled-in tip); the gape between the two measured cutting edges; the V where those edges part at the back.
// Layers: gape > lower jaw (surface quads, hatching, ink) > upper jaw (the same) > cutting-edge ink > amber trailing edges.
def('rl_kraken_beak', { size: 0.1, Yc: 0.045, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 0, tilt: 0, roll: 0 }, Wp = p => V.rot(p, pose), O = q(0.003, 0.046), P = p => [O[0] + p[0], O[1] + p[1]];
  const L3 = (x, y, z) => Wp([x * 0.01 * u, -y * 0.01 * u, z * 0.01 * u]), Lc = (x, y, z = 0) => P(L3(x, y, z));
  const ringCm = (pts, sharp) => { const n = pts.length, out = []; for (let j = 0; j < sharp.length; j++) { const a = sharp[j], b = sharp[(j + 1) % sharp.length], run = []; for (let i = a; ; i = (i + 1) % n) { run.push(pts[i]); if (i === b) break; }
      out.push(...(run.length > 2 ? crPath(run, 10) : run).slice(0, -1)); } return out; };
  // profiles (cm, x right, y up): the upper crescent (back top corner, over the crest, down the front to the stubby hook,
  // back up the cutting edge to the back bottom corner, then the concave trailing edge); the lower wedge
  // the profile is the OLD icon's own outline (its path data in art/party/scenes/icons_relics_redraw.js, 128 px icon
  // units, y down), sampled and converted to cm: the upper's crescent hooking down to its long sharp tip, the lower's
  // wedge; the hook's last part curled back toward the lower point; the old flesh rag's straight
  // cut at the back becomes a thin pointed wing on each jaw, fading to see-through amber with its ink fading too
  const bez = (segs) => { const out = []; let p0 = segs[0]; for (const [c1, c2, p3] of segs.slice(1)) { for (let i = 1; i <= 14; i++) { const t = i / 14, mt = 1 - t; out.push([mt * mt * mt * p0[0] + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t * t * t * p3[0], mt * mt * mt * p0[1] + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t * t * t * p3[1]]); } p0 = p3; } return out; };
  const toCm = pts => pts.map(([X, Y]) => [(X - 64) / 12, (64 - Y) / 12]);
  const UPpx = bez([[98, 28], [[76, 16], [46, 22], [34, 44]], [[26, 60], [25, 80], [31, 91]], [[35, 98], [44, 100], [53, 94]], [[46, 93], [41, 86], [41, 78]], [[42, 67], [51, 61], [62, 60]], [[76, 59], [88, 57], [98, 58]], [[104, 60], [110, 64], [116, 64]], [[112, 52], [106, 36], [98, 28]]]);
  const LOpx = bez([[98, 73], [[86, 67], [72, 64], [62, 66]], [[54, 68], [49, 73], [47, 82]], [[60, 94], [80, 98], [94, 93]], [[102, 89], [108, 76], [111, 60]], [[106, 66], [102, 71], [98, 73]]]);
  const UP = toCm(UPpx), LO = toCm(LOpx);
  const inPoly = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
  const dEdge = (pt, poly) => { let m = 1e9; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ab = [b[0] - a[0], b[1] - a[1]], t = clamp(((pt[0] - a[0]) * ab[0] + (pt[1] - a[1]) * ab[1]) / (ab[0] * ab[0] + ab[1] * ab[1] || 1)), dx = a[0] + ab[0] * t - pt[0], dy = a[1] + ab[1] * t - pt[1]; m = Math.min(m, dx * dx + dy * dy); } return Math.sqrt(m); };
  // glossy chitin and amber horn, by reflection and light, stepped into cel bands
  const CH = { smooth: true, specAt: 1.1, sky: '#4e4036', sky2: '#76665a', mid: '#3a2a20', hor: '#120a06', gnd: '#24180e', gnd2: '#2c1e12', spec: '#ffffff' };
  const AM = { smooth: true, specAt: 1.1, sky: '#c08a48', sky2: '#f0c47c', mid: '#6a3e14', hor: '#1a0c04', gnd: '#3a2008', gnd2: '#4a2a0e', spec: '#fff4e0' };
  const horn = (n, amb) => { const l0 = K.lumOf(n), l = l0 + ((Math.floor(l0 * 4) + 0.5) / 4 - l0) * 0.9;
    const dk = l > 0.55 ? mix('#2a2018', '#5a4a3e', clamp((l - 0.55) / 0.4)) : mix('#080504', '#2a2018', clamp(l / 0.55)), am = l > 0.55 ? mix('#7a4816', '#d89c50', clamp((l - 0.55) / 0.4)) : mix('#1e0e04', '#7a4816', clamp(l / 0.55));
    return mix(mix(dk, envCol(n, CH), 0.25), mix(am, envCol(n, AM), 0.2), amb); };
  // a jaw: a height field over its outline, gridded, drawn as quads clipped to the outline, hatched in its core shadow
  const jaw = (poly, T0, ampAt, tag) => { const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), NX = 220, NY = 220;
    const hAt = (x, y) => { if (!inPoly([x, y], poly)) return 0; const T = T0(x, y); return T * Math.sqrt(clamp(dEdge([x, y], poly) / 1.1)); };
    const G = []; for (let i = 0; i <= NX; i++) { G.push([]); for (let j = 0; j <= NY; j++) { const x = x0 + (x1 - x0) * i / NX, y = y0 + (y1 - y0) * j / NY; G[i].push([x, y, hAt(x, y), inPoly([x, y], poly)]); } }
    const qs = []; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const c4 = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]]; if (!c4.some(c => c[3])) continue;
      const p = c4.map(([x, y, h]) => L3(x, y, h)); let n = V.norm(V.cross(V.sub(p[2], p[0]), V.sub(p[3], p[1]))); if (n[2] < 0) n = V.mul(n, -1);
      const cx = (c4[0][0] + c4[2][0]) / 2, cy = (c4[0][1] + c4[2][1]) / 2; qs.push({ p, n, col: mix(horn(n, ampAt(cx, cy, hAt(cx, cy))), '#0a0604', clamp((1.6 - cx) / 2.8) * 0.45), z: 0 }); }
    const od = SO.sm(poly.map(([x, y]) => Lc(x, y, 0))), Pq = qd => SO.pd(qd.p.map(P));
    f.raw(`<g ${SO.clipTo(f, od)}><g filter="url(#${blurF(f, SO.w(2.6), 'bj')})">${qs.map(qd => `<path d="${Pq(qd)}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1)}"/>`).join('')}</g>`);
    // hatching in the core shadow: explicit diagonal ink strokes clipped to the shadow band (the turning zone, mid-dark,
    // where dark strokes show), each stroke its own length
    const dk = qs.filter(qd => K.lumOf(qd.n) < 0.52); if (dk.length) { const bb = K.E.bbox(dk.flatMap(qd => qd.p.map(P))), rh = K.rngOf(tag === 'u' ? 1291 : 1293); let hg = '';
      for (let x = bb[0] - (bb[3] - bb[1]); x < bb[2]; x += SO.w(6.5)) { const y0 = bb[1] + rh() * SO.w(10), y1 = bb[3] - rh() * SO.w(10); hg += `<path d="M${f1(x)} ${f1(y1)} L${f1(x + (y1 - y0) * 0.7)} ${f1(y0)}" stroke="#000" stroke-width="${SO.w(1.5)}" opacity="0.7"/>`; }
      f.raw(`<g ${SO.clipTo(f, dk.map(Pq).join(' '))}>${hg}</g>`); }
    f.raw(`</g><path d="${od}" fill="none" stroke="${INK}" stroke-width="${SO.w(5.5)}" stroke-linejoin="round"/>`); return od; };
  // no gape fill: between the jaws the panel shows through, as in the old icon (a dark fill there read as a helmet's face)
  // amber: by how far back (the wings) and how thin (near the edges at the back)
  const amb = (x, y, h, xa) => clamp(sstep(clamp((x - xa) / 1.8)) * 0.85 + sstep(clamp((x - xa + 0.8) / 1.2)) * clamp(0.35 - h) * 0.6);
  // the back wings fade: a mask over each jaw from full at x 2.2 cm to 45% at the wing's tip (thin horn, the panel showing
  // through)
  { const a2 = Lc(2.3, 0), b2 = Lc(4.4, 0), mid = `rlo1bf${f.o.seed}`; f.defs.push(`<linearGradient id="${mid}g" gradientUnits="userSpaceOnUse" x1="${f1(a2[0])}" y1="${f1(a2[1])}" x2="${f1(b2[0])}" y2="${f1(b2[1])}"><stop offset="0" stop-color="#fff"/><stop offset="0.6" stop-color="#9a9a9a"/><stop offset="1" stop-color="#3a3a3a"/></linearGradient>`);
    f.defs.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="url(#${mid}g)"/></mask>`);
    f.raw(`<g mask="url(#${mid})">`);
    jaw(LO, (x) => 0.7 - 0.5 * sstep(clamp((x - 0.0) / 3.8)), (x, y, h) => amb(x, y, h, 1.6), 'l');
    jaw(UP, (x, y) => 1.0 - 0.75 * sstep(clamp((x - 0.4) / 3.8)), (x, y, h) => amb(x, y, h, 2.0), 'u');
    f.raw('</g>'); }
  // the cutting edges inked: the upper's inner edge from the hook tip back, the lower's top edge
  for (const e of [toCm(bez([[53, 94], [[46, 93], [41, 86], [41, 78]], [[42, 67], [51, 61], [62, 60]], [[76, 59], [88, 57], [98, 58]]])), toCm(bez([[98, 73], [[86, 67], [72, 64], [62, 66]], [[54, 68], [49, 73], [47, 82]]]))])
    f.raw(`<path d="${SO.sm(e.map(([x, y]) => Lc(x, y, 0)), false)}" stroke="${INK}" stroke-width="${SO.w(4.4)}" fill="none" stroke-linecap="round"/>`);
  // one hard white highlight along the upper-left crest (inset from the outline), tapering at both ends
  { const cr = toCm(bez([[86, 22], [[72, 17], [50, 22], [40, 36]], [[34, 46], [31, 56], [31, 66]]])), sp = cr.map(([x, y]) => { const r = Math.hypot(x - 0.3, y - 0.2), k2 = (r - 0.32) / r; return Lc(0.3 + (x - 0.3) * k2, 0.2 + (y - 0.2) * k2, 0.6); });
    let g = ''; for (let i = 0; i < sp.length - 1; i++) { const t = (i + 0.5) / (sp.length - 1); g += `<path d="M${f1(sp[i][0])} ${f1(sp[i][1])} L${f1(sp[i + 1][0])} ${f1(sp[i + 1][1])}" stroke="#fffaf2" stroke-width="${f1(SO.w(Math.max(0.6, 4.6 * Math.pow(Math.sin(Math.PI * t), 0.7))))}" stroke-linecap="round"/>`; } f.raw(g); }
  return { noFx: true };
} });

// ---- TIDESTONE (Common: every hero begins each fight with 2 Focus). A sea-worn holed stone (a hag stone), wet, grey-green,
// a hemp cord knotted through its hole. Look change: the old icon's carved wave is dropped (no glyphs) and the stone is no
// longer a round ball with a dark hole (it read as a bomb, and a round hole in a round stone is an eye): a flat, uneven
// beach pebble with the hole worn through near one end, seen at an angle so its inner wall shows, the cord across it; the
// sea's mark is a pale quartz vein through the stone instead. Its barnacles were on the underside, which a raised camera
// cannot see (F18), so they are gone.
// 3D (rule 7): a flattened pebble 8.4 cm long, 6 cm wide, 2.8 cm thick (a superellipsoid, its outline an uneven bean,
// its faces worn in shallow swells) lying on the table; a hole 1.5 cm across worn through it near its right end, square
// to its faces, flared at both mouths. Two quartz veins run through the stone as thin slabs (planes, so on the surface
// they follow its curve and wrap over its edge), one broad and one thin, nearly parallel. Wet: a dark wet tone, a sharp
// sheen where the swells face the key, a bead of water at the bottom edge. A hemp cord (4 mm) runs from an overhand knot
// beside the stone's right end, over its top face into the hole, down through it, under the stone and back round its
// edge into the knot; two tails with frayed ends lie on the table. Camera yaw -22, tilt 34.
// Anchors: the stone's surface from its own function (the top height H(x, z) gives every point on the top face); the
// hole's mouth measured on that surface; the veins as planes through the stone; the cord's path through measured points
// (the top face beside the hole, the hole's axis, under the stone, round its edge) and the knot at its end.
// Layers: strand B (under the stone and round its edge) > stone (ink, surface, veins, pits, sheen) > hole (dark mouth,
// far inner wall, lit near lip) > pits > water beads > strand A (its run in the hole clipped to the mouth, then over the top) >
// knot > tails. Each rope one ink underlay (F1).
def('rl_tidestone', { size: 0.14, Yc: 0.03, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(1271), pose = { yaw: -22, tilt: 34, roll: 0 }, { Cw, Dw } = camOf(u, pose), O = q(0.0, 0.024), P = p => [O[0] + p[0], O[1] + p[1]];
  const k = 1 / (0.01 * u), ht = 0.014, ep = 0.62;
  const Rx = 0.042, Rz = 0.03, Ra = a => { const c = Math.cos(a), s = Math.sin(a); return (1 / Math.hypot(c / Rx, s / Rz)) * (1 + 0.07 * Math.sin(2 * a + 0.6) + 0.06 * Math.sin(3 * a + 1.9) + 0.025 * Math.sin(5 * a + 0.4) - 0.05 * Math.pow(Math.max(0, Math.sin(a - 0.3)), 6) + 0.06 * Math.cos(a - 3.0)); };
  const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  const bump = (x, z) => 0.0012 * (noise2(x * 60, z * 60, 41) - 0.5) + 0.0006 * (noise2(x * 140, z * 140, 42) - 0.5);
  const sp = (a, b) => { const cb = spow(Math.cos(b), ep), R = Ra(a), x = R * cb * Math.cos(a), z = R * cb * Math.sin(a); return [x, ht + (ht + bump(x, z) * Math.cos(b)) * spow(Math.sin(b), ep), z]; };
  const L = (x, y, z) => Cw([x, y, z]);
  // the top surface's height at (x, z) (for anything laid on it)
  const H = (x, z) => { const a = Math.atan2(z, x), t = clamp(Math.hypot(x, z) / Ra(a), 0, 0.999), cb = Math.pow(t, 1 / ep), sb = Math.sqrt(Math.max(0, 1 - cb * cb)); return ht + (ht + bump(x, z) * cb) * Math.pow(sb, ep); };
  const st = psurf((a, b) => L(...sp(a, b)), 0, Math.PI * 2, -Math.PI / 2, Math.PI / 2, 300, 140, () => '#000');
  const C0 = L(0, ht, 0); for (const qd of st.quads) if (V.dot(qd.n, V.sub(qd.p[0], C0)) < 0) qd.n = V.mul(qd.n, -1);
  // quartz veins: slabs through the stone (plane normal vn, offsets c, half-widths w), their edges wobbling
  const vn = V.norm([0.35, 0.12, 0.93]), veins = [[0.009, 0.002], [-0.014, 0.0009]];
  const veinAt = p => { let v = 0; for (const [c, w] of veins) { const d = Math.abs(V.dot(p, vn) - c - 0.0012 * (noise2(p[0] * 120, p[2] * 120, 47) - 0.5)) - w * (0.75 + 0.5 * noise2(p[0] * 50, p[2] * 50, 48)); v = Math.max(v, clamp(-d / 0.0005)); } return v; };
  const wet = { sky: '#a8b8b2', hor: '#1a221e' };
  // cel bands: the light stepped into five bands, blended part way back so the steps stay soft-edged
  const stoneCol = (n, p) => { const l0 = K.lumOf(n), l = l0 + ((Math.floor(l0 * 5) + 0.5) / 5 - l0) * 0.65, g = noise3(p[0] * k * 1.3, p[1] * k * 1.3, p[2] * k * 1.3, 51), g2 = noise3(p[0] * k * 6, p[1] * k * 6, p[2] * k * 6, 52);
    let c = l > 0.55 ? mix('#3a4a44', '#7a8e84', clamp((l - 0.55) / 0.38)) : mix('#0c1210', '#3a4a44', clamp(l / 0.55));
    c = mix(c, g > 0.5 ? '#a0ae9e' : '#1a2420', Math.abs(g - 0.5) * 0.45); c = mix(c, g2 > 0.5 ? '#b4bcb0' : '#060a08', Math.abs(g2 - 0.5) * 0.35);
    const g3 = noise3(p[0] * k * 14, p[1] * k * 14, p[2] * k * 14, 53); if (g3 > 0.68) c = mix(c, '#040605', (g3 - 0.68) * 1.6);
    // the wet sheen: a sharp mirror of the window where the swells face the key
    const r3 = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1], sv = V.dot(V.norm(r3), K.L3); if (sv > 0.8) c = mix(c, '#b8c6c0', clamp((sv - 0.8) / 0.08) * 0.5); if (sv > 0.935) c = mix(c, '#f4f8f6', clamp((sv - 0.935) / 0.012) * 0.9);
    return c; };
  for (const qd of st.quads) { const pw = [qd.p[0], qd.p[2]].map(pp => pp); const m3 = sp(qd.a, qd.b), vv = veinAt(m3); let c = stoneCol(qd.n, qd.p[0]);
    if (vv > 0) { const l = K.lumOf(qd.n); c = mix(c, l > 0.5 ? mix('#c8ccc0', '#f2f2e8', (l - 0.5) * 2) : mix('#5a605a', '#c8ccc0', l * 2), vv * 0.92); } qd.col = c; }
  // the hole: near the right end, its axis the stone's up; flared mouths
  const hx = 0.021, hz = -0.003, rH = y => 0.0062 + 0.0026 * Math.pow(Math.abs(y - ht) / ht, 2.2);
  const mouth = Array.from({ length: 64 }, (_, i) => { const a = i / 64 * Math.PI * 2, rr = rH(2 * ht) * (1 + 0.06 * Math.sin(3 * a + 1)), x = hx + Math.cos(a) * rr, z = hz + Math.sin(a) * rr; return [x, H(x, z) - 0.0002, z]; });
  // ---- the cord: one strand from the knot over the top into the hole, through, under the stone and round its edge back
  // into the knot; its two tails out of the knot onto the table
  const rr0 = 0.0026, Kc = [0.075, rr0 * 2.2, 0.016];
  const yT = (x, z) => H(x, z) + rr0 * 0.95;
  // strand A: out of the hole's top mouth over the top face to the right, round the far side of the loop, down to the knot;
  // strand B: out from under the stone's right edge (it came up through the hole from below), round the near side to the
  // knot. Together they make the wearing loop, laid on the table to the right of the stone.
  const pathA = [[hx, ht * 0.25, hz], [hx + 0.0008, ht * 1.2, hz], [hx + 0.0055, yT(hx + 0.0055, hz) - 0.0016, hz - 0.0005], [0.033, yT(0.033, -0.004), -0.004], [0.041, yT(0.04, -0.006) - 0.0015, -0.007], [0.05, rr0 * 1.6, -0.01], [0.062, rr0, -0.016], [0.078, rr0, -0.016], [0.088, rr0, -0.006], [0.087, rr0, 0.006], [Kc[0] + 0.006, Kc[1], Kc[2] - 0.003]];
  const pathB = [[hx, ht * 0.4, hz], [hx + 0.001, -rr0 * 0.1, hz + 0.001], [0.034, rr0 * 0.5, 0.004], [0.044, rr0 * 1.05, 0.012], [0.054, rr0, 0.022], [0.064, rr0, 0.026], [Kc[0] - 0.005, Kc[1], Kc[2] + 0.004]];
  // each rope its own depth-sorted scene, one ink underlay for the whole rope (per-slice ink on a rope lying nearly flat
  // to the screen nicks the next slice's fill: F1)
  const rope = (c, s0, s1, seed, ns, o = {}) => { const R = ropeOf(c.L * u, rr0 * u, u, HEMP, { seed, lay: 1.7 }), S1 = scene();
    const T = tube3d(f, S1, O, s => Cw(c.at(s0 + (s1 - s0) * s)), (s, ph) => R.rad(s0 + (s1 - s0) * s, ph) * (o.taper ? o.taper(s) : 1), (n, s, ph, p) => R.col(n, s0 + (s1 - s0) * s, ph, p), { ns: ns * 2, np: 30, ref: () => Dw([0, 1, 0]), noInk: true });
    if (o.clip) f.raw(`<g ${SO.clipTo(f, o.clip)}>`); tubeInk(f, T, 3.4); S1.flush(); if (o.clip) f.raw('</g>'); return T; };
  const cA = arcOf(crPath(pathA, 12)), cB = arcOf(crPath(pathB, 12));
  // where strand A comes up out of the hole's mouth (its centre line crosses the top surface)
  let sA = 0; for (let i = 0; i <= 400; i++) { const p = cA.at(i / 400); if (p[1] > H(p[0], p[2]) - rr0 * 0.6) { sA = i / 400; break; } }
  rope(cB, 0, 1, 8, 160);
  // the stone
  mesh(f, O, st.quads, { ink: 5.5, blur: SO.w(0.5) });
  // sea-worn pits: ragged pocks of different sizes and shapes (a dark hollow, its upper-left wall in shade, a lit lower-right
  // lip), scattered over the top face, none round and none in a row
  { const rp = K.rngOf(1277); let g = ''; const ps = [[-0.027, 0.006, 0.0022], [0.006, 0.016, 0.0014], [-0.013, -0.018, 0.0011], [-0.004, 0.003, 0.0007], [-0.031, -0.012, 0.0009], [0.012, -0.017, 0.001]];
    for (const [x, z, r0] of ps) { const c = P(L(x, H(x, z), z)), sh = blob(rp, c, r0 * u, 0.55 + 0.25 * rp(), rp() * 3, 8, 0.6);
      g += `<path d="${SO.sm(sh)}" fill="#c0ccc4" opacity="0.5" transform="translate(${f1(SO.w(1.2))},${f1(SO.w(1.4))})"/><path d="${SO.sm(sh)}" fill="#060908"/><path d="${SO.sm(sh)}" fill="#2a3430" transform="translate(${f1(r0 * u * 0.3)},${f1(r0 * u * 0.35)}) scale(1)" opacity="0.7"/>`; }
    f.raw(g); }
  // a bead of water on the stone's lower front edge (it is wet from the sea), and a smaller one beside it
  { const p3 = L(-0.012, ht * 0.62, 0.0285), p4 = L(0.004, ht * 0.5, 0.0295); bead(f, P(p3), SO.w(9), SO.w(10.5)); bead(f, P(p4), SO.w(5.5), SO.w(6.5)); }
  // the hole: the dark mouth, the far inner wall seen through it (an inner lathe about the hole's axis, darkening with
  // depth), the near rim's rounded lip lit, a dark crescent under the far rim
  const mp = mouth.map(p => P(L(...p))), md = SO.pd(mp);
  const inner = lathe3((x, y, z) => L(hx + x, y, hz + z), (y) => rH(y), 0.0004, 2 * ht - 0.0004, 90, 30, (n, a, y) => { const l = K.lumOf(n), dd = clamp((2 * ht - y) / (1.4 * ht)); return mix(l > 0.5 ? mix('#55665e', '#9aaca0', (l - 0.5) * 2) : mix('#1c2622', '#55665e', l * 2), '#050807', Math.pow(dd, 0.8)); }, { inner: true });
  f.raw(`<path d="${md}" fill="#050807"/><g ${SO.clipTo(f, md)}>`); fills(f, O, inner.quads.filter(qd => qd.n[2] > 0)); f.raw(`</g>`);
  { const ys = mp.map(p => p[1]), iTop = ys.indexOf(Math.min(...ys)), iBot = ys.indexOf(Math.max(...ys)), arc = (i0, n) => Array.from({ length: n }, (_, j) => mp[(i0 + j + mp.length) % mp.length]);
    f.raw(`<path d="${SO.sm(arc(iBot - 14, 29), false)}" stroke="#b4c4ba" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${md}" fill="none" stroke="#0a0e0c" stroke-width="${SO.w(1.8)}"/>`); }
  // strand A: its run inside the hole seen only through the mouth, then out over the top face
  rope(cA, 0, sA, 7, 40, { clip: md }); rope(cA, sA, 1, 7, 220);
  // the knot: an overhand lump where the two ends are tied (a trefoil drawn tight round the joint), two short tails out
  { const ax = V.norm(Dw([1, 0.1, 0.5])), c = Cw(Kc), kn = overhand(c, ax, 0.0056 * u, 120), A = arcOf(kn), R = ropeOf(A.L, rr0 * u * 1.02, u, HEMP, { seed: 9, lay: 1.7 }), S1 = scene();
    const T = tube3d(f, S1, O, A.at, (s, ph) => R.rad(s, ph), (n, s, ph, p) => R.col(n, s, ph, p), { ns: 200, np: 22, ref: () => [0, 0, 1], ink: 3.2, back: 12 }); S1.flush(); }
  const tail1 = [[Kc[0] + 0.003, Kc[1], Kc[2] + 0.002], [0.084, rr0, 0.024], [0.088, rr0, 0.033]];
  const tail2 = [[Kc[0] + 0.004, Kc[1], Kc[2] - 0.001], [0.088, rr0, 0.017], [0.097, rr0, 0.019]];
  const T1 = rope(arcOf(crPath(tail1, 12)), 0, 1, 11, 50, { taper: s => 1 - 0.15 * sstep(clamp((s - 0.7) / 0.3)) }), T2 = rope(arcOf(crPath(tail2, 12)), 0, 1, 13, 50, { taper: s => 1 - 0.15 * sstep(clamp((s - 0.7) / 0.3)) });
  // frayed ends on the tails
  for (const T of [T1, T2]) { const i = T.NS, t = T.FR[i].T, b = Array.from({ length: 7 }, (_, j) => { const p = T.P(T.pt(i - 1, j / 7 * Math.PI * 2, -0.5)); return [p[0], p[1], t[0], t[1]]; }); f.raw(fibres(rn, b, SO.w(10), ['#a68c58', '#e2cc94', '#6a5432'], 1.2)); }
  return { noFx: true };
} });

// ---- RELIQUARY OF BONES (Common: every hero begins each fight with 3 Thorns). A small gilt house-shaped shrine (a chasse)
// on ball feet, a rock-crystal window in its front with a saint's skull behind it, a ridge roll along its roof, a cross
// on the ridge. Gold is right here: it is a holy thing (house rule). Look change: the window moves from the gable end to
// the long front wall and the box is made long and low (a casket under a roof), because a gable with an arched opening
// and a face in it read as a dog kennel; the old row of identical cresting spikes on the ridge (F9) becomes a plain ridge
// roll with a knop at each end.
// 3D (rule 7): a box 9 cm long, 4.2 cm deep and 3.8 cm to the eaves, standing on four ball feet (1.3 cm), under a pitched
// roof whose ridge runs along its length (2.6 cm above the eaves), the roof plates 4 mm thick overhanging the long walls by
// 4 mm and flush with the gable ends (so the gables close under it); in the middle of the front wall a round-arched window (2.7 by 2.2 cm, set high in the wall with a sill under it, so it is never a door) of clear rock crystal in a moulded
// frame; one long lozenge-cut green stone set near the right end of the front roof slope;
// behind the window a skull (yellowed bone) sits in the dark inside, its face to the window (a skull's sockets are real
// eyes: allowed); the right gable end has a plain sunk panel. The cross stands on the ridge's middle. Camera yaw
// -24 (the front turned a little left, the right gable end seen), tilt 22, so the front roof slope shows.
// Gilding by reflection (K.envCol: sky gold on faces that look up, a dark horizon band, warm ground below, a hard spec),
// the roof slope lightest, the front wall middle, the gable end darkest, hard lights on the ridge, eave and
// corners; rubbed thin on the arrises and corners where hands held it (the dark copper under the gilt shows), grime in the
// recesses.
// Anchors: every face from the box's measured corners; the window arch and the panel laid in their walls' own axes;
// the skull centred behind the window on the inside of the front wall; the cross on the ridge's middle; the feet under the
// four bottom corners; the ridge roll and its knops along the measured ridge line.
// Layers: feet > plinth > walls (ink, gilt, reflection bands, corner lights, panel, mouldings) > window (dark inside, skull, crystal tint, one soft sheen and a small glint in the pane's corner,
// frame, sill) > roof plates (depth-sorted, ink; the front slope's border and cabochons) > ridge roll (one ink) > knops > cross.
def('rl_reliquary', { size: 0.12, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(1281), pose = { yaw: -24, tilt: 22, roll: 0 }, { Cw, Dw } = camOf(u, pose), O = q(0.0, 0.004), P = p => [O[0] + p[0], O[1] + p[1]];
  const GOLD = { smooth: true, specAt: 0.965, sky: '#e0aa38', sky2: '#f2c858', mid: '#b07a14', hor: '#4a2604', gnd: '#8a5810', gnd2: '#9a6818', spec: '#fff6d0' };
  const k = 1 / (0.006 * u);
  const gilt = (n, p, o = {}) => { const l0 = K.lumOf(n), l = o.cel ? l0 + ((Math.floor(l0 * 4) + 0.5) / 4 - l0) * 0.8 : l0; if (o.cel) n = V.norm(V.add(n, V.mul(K.L3, (l - l0) * 1.2))); let c = mix(envCol(n, GOLD), l > 0.5 ? mix('#b08020', '#f8d870', (l - 0.5) * 2) : mix('#3e2204', '#b08020', l * 2), 0.25);
    const g = noise3(p[0] * k * 5, p[1] * k * 5, p[2] * k * 5, 131); 
    if (o.grime) c = mix(c, '#1e1206', o.grime); return c; };
  const hw = 0.045, hd = 0.021, y0 = 0.012, y1 = 0.05, yr = 0.076, ov = 0.004, th = 0.004, inside = [0, 0.03, 0];
  const W = (x, y, z) => Cw([x, y, z]), Ci = W(...inside);
  // ---- feet: gilt balls under the corners
  for (const [x, z] of [[-hw + 0.006, -hd + 0.006], [hw - 0.006, -hd + 0.006], [-hw + 0.006, hd - 0.006], [hw - 0.006, hd - 0.006]].sort((a, b) => W(a[0], 0, a[1])[2] - W(b[0], 0, b[1])[2])) {
    const c3 = [x, 0.0065, z], sp = psurf((a, b) => W(c3[0] + 0.0065 * Math.cos(b) * Math.cos(a), c3[1] + 0.0065 * Math.sin(b), c3[2] + 0.0065 * Math.cos(b) * Math.sin(a)), 0, Math.PI * 2, -Math.PI / 2, Math.PI / 2, 72, 40, () => '#000');
    for (const qd of sp.quads) { if (V.dot(qd.n, V.sub(qd.p[0], W(...c3))) < 0) qd.n = V.mul(qd.n, -1); qd.col = gilt(qd.n, qd.p[0], { cel: true }); } mesh(f, O, sp.quads, { ink: 3.6 }); }
  // ---- the walls: a plinth band at the foot, the box, the gable triangles
  const wallQ = [], add = (pts) => wallQ.push(quadQ(pts.map(p => W(...p)), Ci));
  add([[-hw, y0, hd], [hw, y0, hd], [hw, y1, hd], [-hw, y1, hd]]); add([[hw, y0, hd], [hw, y0, -hd], [hw, y1, -hd], [hw, yr, 0], [hw, y1, hd]]); add([[-hw, y0, -hd], [-hw, y0, hd], [-hw, y1, hd], [-hw, yr, 0], [-hw, y1, -hd]]); add([[hw, y0, -hd], [-hw, y0, -hd], [-hw, y1, -hd], [hw, y1, -hd]]);
  const plinth = boxQ(p => W(...p), [0, y0 + 0.0025, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], hw + 0.0025, 0.0028, hd + 0.0025);
  for (const qd of plinth) qd.col = gilt(qd.n, qd.p[0]); mesh(f, O, plinth, { ink: 4.4 });
  const visW = wallQ.filter(qd => qd.n[2] > 0); for (const qd of visW) qd.col = gilt(qd.n, qd.p[0], { grime: 0.12 });
  mesh(f, O, visW, { ink: 5 });
  // polished gilt mirrors the room (as the water clock's copper): each flat face gets its reflection as hard-edged bands
  // across it (stops from the face's top edge to its bottom edge): the front wall a warm upper half, a hard dark horizon band
  // below its middle, the lit floor at its foot; the gable end (turned from the key) the same, darker
  const bandFill = (pts, top, bot, stops, tag) => { const gid = `rlo1wb${f.o.seed}_${tag}`; f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(top[0])}" y1="${f1(top[1])}" x2="${f1(bot[0])}" y2="${f1(bot[1])}">${stops.map(([o2, c2]) => `<stop offset="${o2}" stop-color="${c2}"/>`).join('')}</linearGradient>`);
    f.raw(`<path d="${SO.pd(pts)}" fill="url(#${gid})"/>`); };
  bandFill([[-hw, y0, hd], [hw, y0, hd], [hw, y1, hd], [-hw, y1, hd]].map(p => P(W(...p))), P(W(0, y1, hd)), P(W(0, y0, hd)), [[0, '#a87824'], [0.28, '#c4922e'], [0.5, '#b4862a'], [0.52, '#4a2e08'], [0.63, '#6a4812'], [0.65, '#a07428'], [1, '#c89a40']], 'fw');
  bandFill([[hw, y0, hd], [hw, y0, -hd], [hw, y1, -hd], [hw, yr, 0], [hw, y1, hd]].map(p => P(W(...p))), P(W(hw, yr, 0)), P(W(hw, y0, 0)), [[0, '#6e4c14'], [0.45, '#5e400e'], [0.5, '#241404'], [0.6, '#3a2408'], [0.62, '#5a3c10'], [1, '#6e4e18']], 'gw');
  // face frames: a point on the front wall by (x, y) and on the right wall by (z, y)
  const FW = (x, y, d = 0) => P(W(x, y, hd + d)), RW = (z, y, d = 0) => P(W(hw + d, y, z));
  // the front wall's corners and its top edge under the eave catch the key: hard pale lines on the arrises
  { const sp2 = (A, B, w) => `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="#fff4cc" stroke-width="${SO.w(w)}" stroke-linecap="round"/>`;
    f.raw(sp2(P(W(-hw, y0 + 0.002, hd)), P(W(-hw, y1 - 0.002, hd)), 2.2) + sp2(P(W(hw, y0 + 0.002, hd)), P(W(hw, y1 - 0.002, hd)), 1.6)); }
  // mouldings: a lit fillet just inside the front wall's left and top edges, a dark one along its lower and right edges
  const mould = (A, B, lit) => `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="${lit ? '#fff2c0' : '#3a2608'}" stroke-width="${SO.w(lit ? 2.2 : 2.6)}" stroke-linecap="round" opacity="${lit ? 0.85 : 0.7}"/>`;
  f.raw(mould(FW(-hw + 0.003, y0 + 0.006), FW(-hw + 0.003, y1 - 0.002), true) + mould(FW(-hw + 0.003, y1 - 0.003), FW(hw - 0.004, y1 - 0.003), true) + mould(FW(-hw + 0.004, y0 + 0.005), FW(hw - 0.003, y0 + 0.005), false) + mould(FW(hw - 0.003, y0 + 0.005), FW(hw - 0.003, y1 - 0.002), false));
  // the side wall's sunk panel: its upper and left inner walls in shade, its lower and right inner walls lit
  { const a = 0.005, b = 0.005, pn = [RW(hd - a, y1 - b), RW(-hd + a, y1 - b), RW(-hd + a, y0 + b + 0.003), RW(hd - a, y0 + b + 0.003)];
    f.raw(`<path d="${SO.pd(pn)}" fill="#5e4214" opacity="0.35"/><path d="M${f1(pn[3][0])} ${f1(pn[3][1])} L${f1(pn[0][0])} ${f1(pn[0][1])} L${f1(pn[1][0])} ${f1(pn[1][1])}" stroke="#2a1804" stroke-width="${SO.w(2.6)}" fill="none" stroke-linejoin="round" opacity="0.8"/><path d="M${f1(pn[1][0])} ${f1(pn[1][1])} L${f1(pn[2][0])} ${f1(pn[2][1])} L${f1(pn[3][0])} ${f1(pn[3][1])}" stroke="#f6e2a0" stroke-width="${SO.w(2)}" fill="none" stroke-linejoin="round" opacity="0.8"/>`);
    // (no boss in the panel: a dot there read as a stray eye)
 }
  // ---- the window: a round arch in the front wall; the dark inside, the skull behind the crystal, the crystal's tint and
  // reflections, the frame
  const ww = 0.0128, wb = y0 + 0.0085, wt = 0.0205, arch = [];
  for (let i = 0; i <= 16; i++) arch.push([-ww, wb + (wt - ww) * (i / 16)].slice()) ; arch.length = 0;
  arch.push([-ww, wb]); for (let i = 0; i <= 24; i++) { const a = Math.PI - Math.PI * i / 24; arch.push([Math.cos(a) * ww, wb + wt - ww + Math.sin(a) * ww]); } arch.push([ww, wb]);
  const winD = SO.pd(arch.map(([x, y]) => FW(x, y, 0.0003)));
  f.raw(`<path d="${winD}" fill="#140c06"/><g ${SO.clipTo(f, winD)}>`);
  // the skull, a little behind the window (its face to us), drawn in the front plane at depth -0.006: cranium, cheeks,
  // the sockets (real eyes on a skull: house rule), the nose hole, the upper teeth (uneven, two gone)
  { const S2 = (x, y) => P(W(x, y, hd - 0.006)), sc = 0.007, cx = -0.0025, cy = wb + 0.0098;
    const pt = (x, y) => S2(cx + x * sc, cy + y * sc);
    const cran = [[-1.0, 0.25], [-0.98, 0.8], [-0.7, 1.25], [0, 1.42], [0.7, 1.25], [0.98, 0.8], [1.0, 0.25], [0.88, -0.2], [0.7, -0.5], [0.56, -0.82], [0.5, -1.12], [0, -1.18], [-0.5, -1.12], [-0.56, -0.82], [-0.7, -0.5], [-0.88, -0.2]].map(([x, y]) => pt(x, y));
    const bm = SO.mat('#b8a47c', 'matte', { lit: '#ece0c0', shade: '#4a3a22' });
    K.organic(f, cran, bm, { depth: SO.w(10), hatch: 0.35, ink: 2.4 });
    // the sockets: round-cornered and a little taller than wide, each a hollow: its upper wall under the brow in deep
    // shade, its floor dark, its lower rim catching the light (a pale lip), never a flat black lens
    const sock = (x0, s2) => [[x0 - 0.3 * s2, 0.38], [x0, 0.46], [x0 + 0.3 * s2, 0.36], [x0 + 0.36 * s2, 0.06], [x0 + 0.22 * s2, -0.2], [x0, -0.24], [x0 - 0.24 * s2, -0.16], [x0 - 0.36 * s2, 0.1]].map(([x, y]) => pt(x, y));
    for (const [x0, s2] of [[-0.42, 1], [0.42, -1]]) { const sp = sock(x0, s2), d2 = SO.sm(sp), lo = [5, 6, 7].map(i => sp[i]);
      f.raw(`<path d="${d2}" fill="#5a4626"/><g ${SO.clipTo(f, d2)}><path d="${d2}" transform="translate(${f1(SO.w(1.5))},${f1(SO.w(2.6))})" fill="#140c06"/></g><path d="${SO.sm([sp[4], ...lo, sp[0]], false)}" stroke="#f0e2bc" stroke-width="${SO.w(1.3)}" fill="none" opacity="0.75" stroke-linecap="round"/><path d="${d2}" fill="none" stroke="#2a1c0e" stroke-width="${SO.w(1.2)}"/>`); }
    // the nose: an inverted heart-shaped hole, shaded the same way
    { const np = [[0, -0.22], [0.08, -0.3], [0.13, -0.46], [0.05, -0.6], [0, -0.55], [-0.05, -0.6], [-0.13, -0.46], [-0.08, -0.3]].map(([x, y]) => pt(x, y)); f.raw(`<path d="${SO.sm(np)}" fill="#1a1008" stroke="#2a1c0e" stroke-width="${SO.w(0.9)}"/>`); }
    // the brow ridges lit, the cheekbones lit (the key from the upper left)
    f.raw(`<path d="${SO.sm([[-0.8, 0.5], [-0.44, 0.62], [-0.1, 0.52]].map(([x, y]) => pt(x, y)), false)}" stroke="#f4ead0" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${SO.sm([[-0.84, -0.22], [-0.58, -0.34]].map(([x, y]) => pt(x, y)), false)}" stroke="#f4ead0" stroke-width="${SO.w(1.4)}" fill="none" stroke-linecap="round" opacity="0.7"/>`);
    // the maxilla: the bone under the nose carrying the upper teeth (a shaded band, its lower edge the gum line), the teeth
    // set into it in an uneven row, one gone (a dark gap), each its own width
    f.raw(`<path d="${SO.sm([[-0.46, -0.7], [0, -0.66], [0.46, -0.7]].map(([x, y]) => pt(x, y)), false)}" stroke="#6a5634" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.7"/>`);
    let tg = ''; const tw = [0.13, 0.12, 0.14, 0, 0.13, 0.12, 0.12]; let x = -0.45; for (const w of tw) { if (w) { const a = pt(x, -0.8), b = pt(x + w, -0.8), c = pt(x + w * 0.88, -1.0 - 0.04 * rn()), d = pt(x + w * 0.12, -1.0); tg += `<path d="${SO.pd([a, b, c, d])}" fill="#d8c8a0" stroke="#3a2a14" stroke-width="${SO.w(0.9)}"/>`; } else { const a = pt(x, -0.8), c = pt(x + 0.1, -0.98); tg += `<rect x="${f1(a[0])}" y="${f1(a[1])}" width="${f1(c[0] - a[0])}" height="${f1(c[1] - a[1])}" fill="#2a1a0a"/>`; } x += (w || 0.1) + 0.012; }
    f.raw(tg); }
  // the dark of the inside around the skull's lower edge, then the crystal: a faint cool tint, a broad diagonal sheen and
  // one small hard glint at the pane's upper-left corner, off the skull (clear rock crystal, not a mirror)
  { const bb = K.E.bbox(arch.map(([x, y]) => FW(x, y))), gid = `rlo1wg${f.o.seed}`;
    f.defs.push(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dfeef4" stop-opacity="0.32"/><stop offset="0.45" stop-color="#dfeef4" stop-opacity="0.04"/><stop offset="1" stop-color="#0a1014" stop-opacity="0.25"/></linearGradient>`);
    f.raw(`<rect x="${f1(bb[0])}" y="${f1(bb[1])}" width="${f1(bb[2] - bb[0])}" height="${f1(bb[3] - bb[1])}" fill="url(#${gid})"/>`);
    const sh = [FW(-ww * 1.05, wb + wt * 0.75), FW(-ww * 0.2, wb + wt * 1.1), FW(ww * 0.25, wb + wt * 1.1), FW(-ww * 1.05, wb + wt * 0.3)];
    f.raw(`<path d="${SO.pd(sh)}" fill="#eef6f8" opacity="0.16" filter="url(#${blurF(f, SO.w(4), 'cs')})"/>`);
    const g1 = FW(-ww * 0.9, wb + wt * 0.62), g2 = FW(-ww * 0.72, wb + wt * 0.86); f.raw(`<path d="M${f1(g1[0])} ${f1(g1[1])} L${f1(g2[0])} ${f1(g2[1])}" stroke="#ffffff" stroke-width="${SO.w(2.4)}" stroke-linecap="round" opacity="0.8"/>`); }
  f.raw('</g>');
  // the window's frame: a raised gilt moulding round the arch (lit on its upper-left run, dark on its lower right)
  { const fr = arch.map(([x, y]) => FW(x * 1.12, wb + (y - wb) * 1.06 - 0.0008, 0.0006));
    f.raw(`<path d="${SO.pd(fr, false)}" stroke="${INK}" stroke-width="${SO.w(8)}" fill="none" stroke-linejoin="round"/><path d="${SO.pd(fr, false)}" stroke="#a8822e" stroke-width="${SO.w(5)}" fill="none" stroke-linejoin="round"/><path d="${SO.sm(fr.slice(1, 15), false)}" stroke="#fff0b4" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(fr.slice(18, fr.length), false)}" stroke="#4a300a" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round"/>`);
    const sill = [FW(-ww * 1.25, wb - 0.0015, 0.001), FW(ww * 1.25, wb - 0.0015, 0.001)]; f.raw(`<path d="M${f1(sill[0][0])} ${f1(sill[0][1])} L${f1(sill[1][0])} ${f1(sill[1][1])}" stroke="${INK}" stroke-width="${SO.w(7)}" stroke-linecap="round"/><path d="M${f1(sill[0][0])} ${f1(sill[0][1])} L${f1(sill[1][0])} ${f1(sill[1][1])}" stroke="#c8a450" stroke-width="${SO.w(3.6)}" stroke-linecap="round"/>`); }
  // ---- the roof: two plates with thickness, from the ridge down past the eaves, overhanging all round
  const S = scene(), slope = (side) => { const e = [side * (hd + ov), y1 - ov * (yr - y1) / hd], r = [0, yr], nrm = V.norm([0, hd, side * (yr - y1)]), off = V.mul(nrm, th);
    const xe = hw + 0.0012, bot = [[xe, e[1], e[0]], [xe, r[1], r[0]], [-xe, r[1], r[0]], [-xe, e[1], e[0]]], top = bot.map(p => V.add(p, off));
    const cen = V.mul(V.add(top.reduce((a, b) => V.add(a, b), [0, 0, 0]), bot.reduce((a, b) => V.add(a, b), [0, 0, 0])), 1 / 8), C3 = W(...cen);
    const qs = [quadQ(top.map(p => W(...p)), C3), quadQ([bot[0], bot[1], top[1], top[0]].map(p => W(...p)), C3), quadQ([bot[3], bot[0], top[0], top[3]].map(p => W(...p)), C3), quadQ([bot[2], bot[3], top[3], top[2]].map(p => W(...p)), C3)];
    for (const qd of qs) qd.col = gilt(qd.n, qd.p[0]);
    S.add(C3[2], () => { mesh(f, O, qs, { ink: 4.6 });
      // the top face: a border line engraved a little inside its edges (lit on the lower lip), its eave arris lit; gilt
      // rubbed thin at the corners (dark copper showing)
      const tq = qs[0], Tq = (a, b) => P(V.add(V.add(tq.p[0], V.mul(V.sub(tq.p[3], tq.p[0]), a)), V.mul(V.sub(tq.p[1], tq.p[0]), b)));
      const bd = [Tq(0.03, 0.08), Tq(0.97, 0.08), Tq(0.97, 0.9), Tq(0.03, 0.9)];
      if (tq.n[2] > 0) f.raw(`<path d="${SO.pd(bd)}" fill="none" stroke="#4a2c06" stroke-width="${SO.w(1.6)}" opacity="0.6" stroke-linejoin="round"/><path d="${SO.pd(bd.map(([x, y]) => [x + SO.w(1), y + SO.w(1.2)]))}" fill="none" stroke="#fff0b0" stroke-width="${SO.w(1)}" opacity="0.5" stroke-linejoin="round"/>`);
      if (tq.n[2] > 0) {
        // the polished slope mirrors the room: a pale sky band toward the ridge, a dark horizon band across its lower part,
        // the warm ground below it at the eave (a gradient across the face, so it is never one flat mustard)
        const gq = `rlo1rg${f.o.seed}_${side > 0 ? 'a' : 'b'}`, r0 = Tq(0.5, 1), r1 = Tq(0.5, 0);
        f.defs.push(`<linearGradient id="${gq}" gradientUnits="userSpaceOnUse" x1="${f1(r0[0])}" y1="${f1(r0[1])}" x2="${f1(r1[0])}" y2="${f1(r1[1])}"><stop offset="0" stop-color="#fff8d8"/><stop offset="0.2" stop-color="#fae49a"/><stop offset="0.42" stop-color="#eccc72"/><stop offset="0.45" stop-color="#4e3008"/><stop offset="0.57" stop-color="#7a5416"/><stop offset="0.6" stop-color="#d8ac4c"/><stop offset="1" stop-color="#ecc666"/></linearGradient>`);
        f.raw(`<path d="${SO.pd(tq.p.map(P))}" fill="url(#${gq})"/>`);
        // gilt rubbed through to the copper at the slope's corners (copper with a dark worn rim)
        for (const [a, b] of [[0.03, 0.08], [0.97, 0.08], [0.03, 0.9], [0.97, 0.9]]) { const c = Tq(a, b), bl = blob(rn, c, SO.w(7 + 3 * rn()), 0.6, rn() * 3, 8, 0.5); f.raw(`<path d="${SO.sm(bl)}" fill="#8a4e26" opacity="0.8"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${SO.w(3.4)}" fill="#a8643a" stroke="#2a1206" stroke-width="${SO.w(1.2)}"/><circle cx="${f1(c[0] - SO.w(1))}" cy="${f1(c[1] - SO.w(1))}" r="${SO.w(1.2)}" fill="#f4c8a0"/><path d="" fill="none" stroke="none" stroke-width="${SO.w(1)}" opacity="0.85"/>`); } }
      // one long lozenge-cut green beryl set near the slope's right end (a round stone centred over the window read as a
      // one-eyed face), in a gilt bezel laid in the slope's plane, lit upper left with a hard glint
      if (side > 0) for (const [a, b, r0, cs] of [[0.17, 0.55, 0.0052, ['#0e3a24', '#2e7a52', '#9ad8b0']]]) {
        const c3 = V.add(V.add(tq.p[0], V.mul(V.sub(tq.p[3], tq.p[0]), a)), V.mul(V.sub(tq.p[1], tq.p[0]), b)), e1 = V.norm(V.sub(tq.p[3], tq.p[0])), e2 = V.norm(V.sub(tq.p[1], tq.p[0]));
        const ring = (k2) => Array.from({ length: 24 }, (_, j) => { const t = j / 24 * Math.PI * 2, ct = Math.cos(t), st2 = Math.sin(t), sq = 1 / (Math.abs(ct) + Math.abs(st2)); return P(V.add(c3, V.add(V.mul(e1, ct * sq * r0 * u * k2 * 1.9), V.mul(e2, st2 * sq * r0 * u * k2 * 0.75)))); });
        const bz = ring(1.35), st = ring(1), bb = K.E.bbox(st), gid = `rlo1cb${f.o.seed}_${Math.round(a * 100)}`;
        f.defs.push(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${f1(bb[0] + (bb[2] - bb[0]) * 0.38)}" cy="${f1(bb[1] + (bb[3] - bb[1]) * 0.35)}" r="${f1((bb[2] - bb[0]) * 0.7)}"><stop offset="0" stop-color="${cs[2]}"/><stop offset="0.45" stop-color="${cs[1]}"/><stop offset="1" stop-color="${cs[0]}"/></radialGradient>`);
        const gl = P(V.add(c3, V.add(V.mul(e1, -r0 * u * 0.4), V.mul(e2, r0 * u * 0.35))));
        f.raw(`<path d="${SO.pd(bz)}" fill="#c08a24" stroke="${INK}" stroke-width="${SO.w(2.2)}"/><path d="${SO.pd(bz.slice(14, 24), false)}" stroke="#fff0b0" stroke-width="${SO.w(1.2)}" fill="none"/><path d="${SO.pd(st)}" fill="url(#${gid})" stroke="#1a1008" stroke-width="${SO.w(1.4)}"/><ellipse cx="${f1(gl[0])}" cy="${f1(gl[1])}" rx="${f1(SO.w(2.4))}" ry="${f1(SO.w(1.6))}" fill="#ffffff" opacity="0.9"/>`); }
      if (tq.n[2] > 0) { const a = P(tq.p[1]), b = P(tq.p[2]); f.raw(`<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="#fffbe8" stroke-width="${SO.w(2.6)}" stroke-linecap="round"/>`); }
      if (K.lumOf(tq.n) > 0.45 && tq.n[2] > 0) { const a = P(tq.p[0]), b = P(tq.p[3]); f.raw(`<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="#fff4c8" stroke-width="${SO.w(1.8)}" opacity="0.8" stroke-linecap="round"/>`); } });
    return qs; };
  slope(-1); slope(1);
  S.flush();
  // ---- the ridge roll along the ridge, a knop at its far end, the cross on the front apex
  { const S3 = scene(), yR = yr + th * 0.9, rr = 0.0026;
    const T = tube3d(f, S3, O, s => W(hw + ov - (2 * hw + 2 * ov) * s, yR, 0), () => rr * u, (n, s, ph, p) => gilt(n, p), { ns: 60, np: 24, ref: () => Dw([0, 1, 0]), noInk: true });
    tubeInk(f, T, 3.4); S3.flush();
    for (const x of [-hw - ov + 0.002, hw + ov - 0.002].sort((a, b) => W(a, 0, 0)[2] - W(b, 0, 0)[2])) { const kc = [x, yR + 0.004, 0], kn = psurf((a, b) => W(kc[0] + 0.0045 * Math.cos(b) * Math.cos(a), kc[1] + 0.0055 * Math.sin(b), kc[2] + 0.0045 * Math.cos(b) * Math.sin(a)), 0, Math.PI * 2, -Math.PI / 2, Math.PI / 2, 72, 40, () => '#000');
      for (const qd of kn.quads) { if (V.dot(qd.n, V.sub(qd.p[0], W(...kc))) < 0) qd.n = V.mul(qd.n, -1); qd.col = gilt(qd.n, qd.p[0], { cel: true }); } mesh(f, O, kn.quads, { ink: 3.2 }); }
    const c0 = [0.004, yR + 0.001, 0], ax = [1, 0, 0], ay = [0, 1, 0], az = [0, 0, 1];
    const cross = [...boxQ(p => W(...p), V.add(c0, [0, 0.0125, 0]), ax, ay, az, 0.002, 0.0125, 0.002), ...boxQ(p => W(...p), V.add(c0, [0, 0.0175, 0]), ax, ay, az, 0.0072, 0.002, 0.002)];
    for (const qd of cross) qd.col = gilt(qd.n, qd.p[0]);
    mesh(f, O, cross, { ink: 3.6 });
    // the cross's lit edges
    const e1 = P(W(c0[0] - 0.002, c0[1] + 0.024, 0.002)), e2 = P(W(c0[0] - 0.002, c0[1] + 0.002, 0.002)); f.raw(`<path d="M${f1(e1[0])} ${f1(e1[1])} L${f1(e2[0])} ${f1(e2[1])}" stroke="#fff6cc" stroke-width="${SO.w(1.4)}" opacity="0.85"/>`); }
  return { noFx: true };
} });
