// Old relics, group 3 (the third eight of the 24 older icons, redrawn to the new set's bar): Whetstone Psalter, Knotted
// Cord, Thurible, Warding Salt, Barbed Rosary, Door Wedge, Tithe Box and Beggar's Bowl. Each keeps the object of its old
// icon (assets/art/icons/<id>.png, old source art/party/scenes/icons_relics_r2.js) and is redrawn fresh as the batch-1 to
// batch-10 examples are: made real in 3D (camera space px: x right, y down, z toward the camera), lit by the key light
// (upper left, toward us) and projected; polished metal coloured by what it reflects (K.envCol); oak, iron, leather,
// stone, hemp, linen, salt and wax shaded by their real normals with their own grain; rust drawn as ink-grain flakes
// (F34). Every relic is turned off straight-on. Game ids are used as the def ids. Helpers below are copied from the
// old-group-1 and batch-4 files (this file owns its copies).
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
const blurF = (f, sd, tag = 'b') => { const id = `rlo3${tag}${f.o.seed}_${(f._rlo3b = (f._rlo3b || 0) + 1)}`; f.defs.push(`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`); return id; };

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
  if (o.blur) { const id = `rlo3mc${f.o.seed}_${(f._rlo3mc = (f._rlo3mc || 0) + 1)}`, fid = blurF(f, o.blur, 'mb'); f.defs.push(`<clipPath id="${id}">${vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`); g = `<g clip-path="url(#${id})"><g filter="url(#${fid})">${g}</g></g>`; }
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
  const cid = `rlo3gc${f.o.seed}_${(f._rlo3g = (f._rlo3g || 0) + 1)}`, fid = cid + 'f', fid2 = cid + 'g', bb = K.E.bbox(qs.flatMap(qd => qd.p.map(P)));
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
function outlineOf(f, polys, w) { const id = `rlo3ol${f.o.seed}_${(f._rlo3ol = (f._rlo3ol || 0) + 1)}`, d = polys.map(pp => SO.pd(pp)), bb = K.E.bbox(polys.flat());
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
const LEATHER = SO.mat('#4a2e1a', 'matte', { lit: '#8a6040', shade: '#1a0e06' });
function leatherCol(n, p, o = {}) { const l = K.lumOf(n), k = o.k || 0.05, m = o.m || LEATHER;
  let c = l > 0.5 ? mix(m.mid, m.lit, clamp((l - 0.5) / 0.4)) : mix(m.sh, m.mid, clamp(l / 0.5));
  const g = noise3(p[0] * k, p[1] * k, p[2] * k, o.seed || 3), sc = noise3(p[0] * k * 4, p[1] * k * 4, p[2] * k * 4, (o.seed || 3) + 5);
  c = mix(c, g > 0.5 ? '#c49a6c' : '#140a04', Math.abs(g - 0.5) * 0.35); if (sc > 0.72 && l > 0.45) c = mix(c, '#b48a62', (sc - 0.72) * 1.4);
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

// a turned shell from a profile [[r, y] ...] (metres, y up) swept round its axis: Fm(r, y, th) -> camera px (the pose
// and any dents applied there). Returns psurf quads (th along a, the profile along b), normals made to face the side
// the profile's left points to (o.flip to turn them).
function sweep(Fm, prof, NT, NS, col, o = {}) {
  const A = arcOf(prof), th0 = o.th0 || 0, th1 = o.th1 ?? Math.PI * 2;
  return psurf((th, s) => { const [r, y] = A.at(s); return Fm(r, y, th, s); }, th0, th1, 0, 1, NT, NS, col, o);
}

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


// ---- helpers for this group
// a face of a solid in the object's own frame: Fl(a, b) -> local metres, M(local) -> camera px about O; out(local) the
// outward direction there (local), so every normal faces out. Each quad keeps its local point (qd.loc) for grain.
function faceL(Fl, M, a0, a1, b0, b1, NA, NB, out, tag) {
  const s = psurf((a, b) => M(Fl(a, b)), a0, a1, b0, b1, NA, NB, () => '#000');
  for (const qd of s.quads) { qd.loc = Fl(qd.a, qd.b); const od = V.sub(M(V.add(qd.loc, V.mul(out(qd.loc), 1e-4))), M(qd.loc)); if (V.dot(qd.n, od) < 0) qd.n = V.mul(qd.n, -1); qd.tag = tag; }
  return s.quads;
}
// a group of quads drawn as one solid: an ink underlay (every visible quad filled in ink and stroked wide), then the
// fills far to near; returns the visible quads
function grp(f, P, qs, inkW = 10, cull = -0.02) { const vis = qs.filter(qd => qd.n[2] > cull); let g = '';
  if (inkW) for (const qd of vis) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(inkW)}" stroke-linejoin="round"/>`;
  for (const qd of vis.slice().sort((a, b) => a.z - b.z)) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`;
  f.raw(g); return vis; }
// a clip attribute for the union of a set of quads
const clipQ = (f, P, qs) => SO.clipTo(f, qs.filter(qd => qd.n[2] > -0.02).map(qd => SO.pd(qd.p.map(P))).join(' '));
// a five-stop matte ramp by how lit
const ramp5 = (m, l) => ramp([[0.1, m.deep], [0.3, m.sh], [0.52, m.mid], [0.75, m.lit], [0.95, m.top]], l);
// oak tone at a local point q (metres) with the grain along axis g (0 x, 1 y, 2 z): soft streaks drawn out along the
// grain and a coarser mottle; the grain lines themselves are drawn as strokes (woodLines)
function woodTone(m, l, q, o = {}) { const g = o.g || 0, a = q[g], b = q[(g + 1) % 3], c = q[(g + 2) % 3], sd = o.seed || 1, k = o.k || 1;
  const st = noise3(a * 22 * k, b * 520 * k, c * 520 * k, sd), mo = noise3(a * 70 * k, b * 70 * k, c * 70 * k, sd + 9);
  return ramp5(m, l + (o.st ?? 0.16) * (st - 0.5) + 0.08 * (mo - 0.5)); }
// grain lines on a face: n wandering strokes along the grain, each its own length, weight and tone (dark late-wood, now
// and then a pale ray fleck); line(t, v) -> screen px for t along the grain (0..1) and v across (0..1)
function woodLines(rn, line, n, cols, o = {}) { let g = '';
  for (let m = 0; m < n; m++) { const v = rn(), t0 = rn() * (o.start ?? 0.7), t1 = Math.min(1, t0 + (o.min ?? 0.15) + rn() * (o.len ?? 0.7)), ph = rn() * 9, wv = (o.wave ?? 0.012) * (0.4 + rn()), pts = [];
    for (let t = t0; t <= t1; t += 0.02) pts.push(line(t, clamp(v + wv * Math.sin(t * (6 + 5 * rn()) + ph) + 0.01 * (noise2(t * 8, m, 33) - 0.5))));
    const dark = rn() < (o.darkShare ?? 0.75); if (pts.length > 1) g += `<path d="${SO.sm(pts, false)}" stroke="${dark ? cols[0] : cols[1]}" stroke-width="${SO.w((o.w ?? 1) * (0.6 + rn() * 1.2))}" fill="none" opacity="${f1(((dark ? 0.35 : 0.3) + rn() * 0.35) * 100) / 100}" stroke-linecap="round"/>`; }
  return g; }
// a rivet or nail head domed on a surface: centre c3 (camera px), face normal n, tangents e1 e2, radius r (px)
function nailHead(f, P, c3, n, e1, e2, r, rn, o = {}) {
  const pts = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, rr = r * (0.88 + 0.2 * rn()); return P(V.add(c3, V.add(V.mul(e1, Math.cos(a) * rr), V.mul(e2, Math.sin(a) * rr)))); });
  const lit = P(V.add(c3, V.add(V.mul(e1, -r * 0.3), V.add(V.mul(e2, -r * 0.3), V.mul(n, r * 0.4))))), id = `rlo3nh${f.o.seed}_${(f._rlo3nh = (f._rlo3nh || 0) + 1)}`;
  const c2 = P(c3), sc = Math.hypot(pts[0][0] - c2[0], pts[0][1] - c2[1]);
  f.defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f1(lit[0] - (c2[0] - lit[0]) * 0.4)}" cy="${f1(lit[1] - (c2[1] - lit[1]) * 0.4)}" r="${f1(sc * 1.8)}"><stop offset="0" stop-color="${o.hi || '#9aa0a4'}"/><stop offset="0.35" stop-color="${o.mid || '#4a4e52'}"/><stop offset="1" stop-color="${o.lo || '#121314'}"/></radialGradient>`);
  return `<path d="${SO.pd(pts.map(p => [p[0] + SO.w(1.6), p[1] + SO.w(2)]))}" fill="#0a0806" opacity="0.55"/><path d="${SO.sm(pts)}" fill="url(#${id})" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`; }

// ---- DOOR WEDGE (Common: Block gained in the first round of a fight is kept through the second). A thick weathered oak
// wedge, one iron band near its thick end, the struck end mushroomed and split, its thin edge chewed.
// 3D (rule 7): a riven oak wedge 14 cm long, 4.2 cm wide, rising from a 4 mm thin edge to 5.8 cm at the thick end, lying on
// its flat underside on a table (local x from the thin edge to the thick end, y up, z across). Pose {yaw -27, tilt 18,
// roll -3}: the thick end turned a little toward us on the right, so we see the sloped top, the near long side (the wedge's
// triangle, facing camera-left) and the struck end face (facing camera-right); the far side and the underside are hidden.
// The struck end shows its end grain (growth rings as flat arcs about a pith outside the face, rays across them). It is mushroomed: its last 10 mm flare out (top and sides pushed out up to 4.6 mm, unevenly; a crease across the top where the flare starts), the end face a
// little dished by the blows, a paler bruise where they landed, crushed fibres curling back over the rim. A split runs
// from the end face's top edge down the face and back along the top to the band, which was nailed on to stop it (the
// split is an open gap with a lit inner wall: F16). A wrought iron band 1.4 cm wide (1.8 mm thick) wraps the sides and
// the top 2 to 3.4 cm from the thick end, three nails through it (two on the near side, one on top, each its own size);
// rust in flakes on it. The thin edge is chewed (its line ragged, a few splinters lifted) and a crushed groove crosses the
// top where a door's foot bore on it. Grain runs along the wedge (x).
// Anchors: every face from the one set of functions (topY, zW, flare, x0) so faces meet; the band offset from the same
// faces; nails on the band's faces by (x, t) / (x, zf); the split on the top and end face by the same coordinates.
// Layers: wedge (ink underlay; top, near side and end face sorted by depth) > grain lines clipped to each face (end:
// rings, rays, bruise, crushed rim) > the top/side edge inked > arris > groove,
// chewed edge splinters, end bruise and checks > split > band (its own ink; faces sorted) > band rust flakes > nails >
// crushed fibres over the rim.
def('rl_door_wedge', { size: 0.17, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(3601), pose = { yaw: -27, tilt: 18, roll: -3 }, { Cw } = camOf(u, pose), O = q(0.0, 0.035), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = 0.14, H = 0.058, h0 = 0.004, Wd = 0.042, M = p => Cw([p[0] - L / 2, p[1], p[2]]);
  const flare = (x, s) => x > L - 0.01 ? 0.0046 * Math.pow((x - (L - 0.01)) / 0.01, 2) * (0.55 + 0.9 * noise2(s * 3, 1, 3605)) : 0;
  const x0 = zf => 0.0015 + 0.0045 * noise2(zf * 3.2, 0.5, 3602) + 0.002 * noise2(zf * 11, 2, 3603);
  const zW = (x, y) => Wd / 2 + flare(x, y / H * 2) + 0.0006 * Math.sin(x * 40);
  const topY = (x, zf) => h0 + (H - h0) * x / L + 0.0009 * (1 - zf * zf) - 0.0013 * Math.exp(-Math.pow((x - 0.058) / 0.0026, 2)) * (0.6 + 0.4 * noise2(zf * 4, 7, 3604)) - (x < 0.014 ? 0.0016 * Math.pow(1 - x / 0.014, 2) * noise2(zf * 6, 3, 3606) : 0) + flare(x, zf + 4);
  const xe = (t, zf) => L - 0.0016 * (1 - zf * zf) * Math.sin(Math.PI * clamp(t)) - 0.0006 * noise2(t * 5, zf * 5, 3607);
  // the faces
  const top = (a, zf) => { const xa = x0(zf), x = xa + a * (L - xa); return [x, topY(x, zf), zf * zW(x, topY(x, zf))]; };
  const side = (a, t) => { const xa = x0(1), x = xa + a * (L - xa), y = t * topY(x, 1); return [x, y, zW(x, y)]; };
  const end = (t, zf) => { const y = t * topY(L, zf); return [xe(t, zf), y, zf * zW(L, y)]; };
  const qT = faceL(top, M, 0, 1, -1, 1, 150, 22, () => [0, 1, 0], 'top'), qS = faceL(side, M, 0, 1, 0, 1, 150, 18, () => [0, 0, 1], 'side'), qE = faceL(end, M, 0, 1, -1, 1, 50, 60, () => [1, 0, 0], 'end');
  const OAKW = { deep: '#150e08', sh: '#36261a', mid: '#5a4230', lit: '#846648', top: '#ae9068' };
  const ENDG = { deep: '#24180e', sh: '#4a3622', mid: '#6e5436', lit: '#8e7050', top: '#a88a64' };
  for (const qd of [...qT, ...qS]) { const l = K.lumOf(qd.n), [x, y] = qd.loc; qd.col = woodTone(OAKW, l - (qd.tag === 'side' ? 0.16 * Math.pow(1 - clamp(y / 0.012), 2) - 0.05 * clamp((y - 0.5 * topY(x, 1)) / 0.02) : 0), qd.loc, { seed: 11 }); if (qd.tag === 'top') qd.col = mix(qd.col, '#9c968a', 0.18 * noise2(x * 60, qd.loc[2] * 200, 3614)); if (qd.loc[0] > L - 0.009) qd.col = mix(qd.col, '#2a1c10', 0.35 * (qd.loc[0] - (L - 0.009)) / 0.009); }
  for (const qd of qE) { const l = K.lumOf(qd.n), [x, y, z] = qd.loc, bru = noise2(y * 90, z * 90, 3608); qd.col = ramp5(ENDG, l + 0.1 * (noise2(y * 500, z * 90, 3609) - 0.5)); if (bru > 0.55 && Math.abs(z) < 0.016 && y > 0.008 && y < 0.04) qd.col = mix(qd.col, '#8a7258', (bru - 0.55) * 1.6); }
  const all = [...qT, ...qS, ...qE];
  grp(f, P, all, 11);
  // grain lines: along the wedge on the top and the near side, each its own length and weight
  { const lineT = (t, v) => P(M(top(t, v * 2 - 1))), lineS = (t, v) => P(M(side(t, 0.04 + v * 0.92)));
    f.raw(`<g ${clipQ(f, P, qT)}>${woodLines(rn, lineT, 24, ['#1e140a', '#d8bc94'], { wave: 0.004, len: 0.9, min: 0.3 })}</g>`);
    f.raw(`<g ${clipQ(f, P, qS)}>${woodLines(rn, lineS, 22, ['#160e08', '#c0a27a'], { wave: 0.006, darkShare: 0.8, len: 0.9, min: 0.3 })}</g>`);
    // the end grain: growth rings as arcs about the pith, which lies outside the face below and left (a riven wedge is
    // cut from the outer wood, so only flat arcs cross it, never rings round a centre), each its own weight and spacing;
    // rays as short fine lines across the rings toward the pith; a pale bruise where the blows land, darker crushed fibre
    // round the mushroomed rim
    const ef = (y, zf) => P(M([L - 0.0004, y, zf * zW(L, y)])), pith = [-0.09, -0.12];
    let g = ''; { let rr = Math.hypot(0.004 - pith[0], 0 - pith[1]); const rmax = Math.hypot(0.06 - pith[0], H + 0.01 - pith[1]); while (rr < rmax) { rr += 0.0026 + 0.0022 * rn(); const pts = [];
        for (let a = 0; a <= Math.PI / 2; a += 0.004) { const zf = (pith[0] + Math.cos(a) * rr) / (Wd / 2 + 0.003), y = pith[1] + Math.sin(a) * rr; if (zf < -1.05 || zf > 1.05 || y < 0 || y > topY(L, zf) + 0.002) continue; pts.push(ef(y, zf)); }
        if (pts.length > 2) g += `<path d="${SO.sm(pts, false)}" stroke="${rn() < 0.75 ? '#1a1008' : '#a88a64'}" stroke-width="${SO.w(0.7 + rn() * 1.1)}" fill="none" opacity="${f1((0.4 + 0.35 * rn()) * 100) / 100}"/>`; } }
    for (let m = 0; m < 9; m++) { const zf = -0.85 + 1.7 * rn(), y = 0.006 + rn() * (H - 0.014), dv = V.norm([zf * (Wd / 2) - pith[0], 0, y - pith[1]]), ln = 0.002 + 0.004 * rn(); const a = ef(y, zf), b = ef(y - dv[2] * ln, zf - dv[0] * ln / (Wd / 2));
      g += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="#c8ac84" stroke-width="${SO.w(0.9)}" opacity="0.45" stroke-linecap="round"/>`; }
    { const br = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr2 = 1 + 0.25 * (noise2(a * 2, 3, 3615) - 0.5); br.push(ef(0.034 + Math.sin(a) * 0.006 * rr2 + 0.003 * Math.sin(a * 3), 0.1 + Math.cos(a) * 0.5 * rr2)); }
      g += `<path d="${SO.sm(br)}" fill="#b89a72" opacity="0.35" filter="url(#${blurF(f, SO.w(1.5), 'br')})"/>`; }
    { const rim = []; for (let t = 0.02; t <= 1; t += 0.04) rim.push(ef(t * topY(L, 1), 0.97)); for (let zf = 0.97; zf >= -0.97; zf -= 0.06) rim.push(ef(topY(L, zf) - 0.0008, zf)); g += `<path d="${SO.sm(rim, false)}" stroke="#140c06" stroke-width="${SO.w(5)}" fill="none" opacity="0.45"/>`; }
    f.raw(`<g ${clipQ(f, P, qE)}>${g}</g>`); }
  // the worn arris between the top and the near side: a broken pale line (handled, rubbed), and the crease where the
  // mushroomed end begins to flare (a dark line on the top and the side with a lit lip just past it)
  { let g = '', run = []; const flush = () => { if (run.length > 1) g += `<path d="${SO.sm(run, false)}" stroke="#e0c69c" stroke-width="${SO.w(1.3)}" fill="none" opacity="0.6" stroke-linecap="round"/>`; run = []; };
    for (let a = 0.03; a < 0.93; a += 0.01) { const x = x0(1) + a * (L - x0(1)); run.push(P(M([x, topY(x, 0.97) - 0.0004, 0.985 * zW(x, topY(x, 1))]))); } flush();
    const cT = [], cS = [], lT = [], lS = []; const xc = L - 0.0085; for (let zf = -0.95; zf <= 0.96; zf += 0.05) { cT.push(P(M([xc, topY(xc, zf) + 0.0002, zf * zW(xc, 0.05)]))); lT.push(P(M([xc + 0.0025, topY(xc + 0.0025, zf) + 0.0003, zf * zW(xc + 0.0025, 0.05)]))); }
    for (let t = 0.02; t <= 0.99; t += 0.04) { const y = t * topY(xc, 1); cS.push(P(M([xc, y, zW(xc, y) + 0.0002]))); lS.push(P(M([xc + 0.0025, y * 1.02, zW(xc + 0.0025, y) + 0.0003]))); }
    for (const [c, l2] of [[cT, lT]]) g += `<path d="${SO.sm(c, false)}" stroke="#0e0804" stroke-width="${SO.w(2.6)}" fill="none" opacity="0.7" stroke-linecap="round"/><path d="${SO.sm(l2, false)}" stroke="#c8aa80" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.55" stroke-linecap="round"/>`;
    f.raw(`<g ${clipQ(f, P, [...qT, ...qS])}>${g}</g>`); }
  // the edge between the top and the near side inked, so the two faces read as one solid
  { const pts = []; for (let a = 0.0; a <= 1.001; a += 0.01) { const x = x0(1) + a * (L - x0(1)); pts.push(P(M([x, topY(x, 1), zW(x, topY(x, 1))]))); } f.raw(`<path d="${SO.sm(pts, false)}" stroke="${INK}" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round"/>`); }
  // the crushed groove across the top where a door's foot bore: a dark crease with a lit far lip, broken
  { let g = ''; const ln = (dx, dy) => { const pts = []; for (let zf = -0.95; zf <= 0.95; zf += 0.05) { const x = 0.058 + dx + 0.0006 * noise2(zf * 7, 1, 3610); pts.push(P(M([x, topY(x, zf) + dy, zf * zW(x, 0.01)]))); } return pts; };
    g += `<path d="${SO.sm(ln(-0.0006, 0), false)}" stroke="#140c06" stroke-width="${SO.w(3)}" fill="none" opacity="0.6" stroke-linecap="round"/><path d="${SO.sm(ln(0.0022, 0), false)}" stroke="#e2caa0" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.45" stroke-linecap="round"/>`;
    f.raw(`<g ${clipQ(f, P, qT)}>${g}</g>`); }
  // the chewed thin edge: a few splinters lifted off the edge, each its own length and bend (F32: few, irregular)
  { let g = ''; for (const [zf, ln, lift] of [[-0.55, 0.012, 0.0022], [0.12, 0.007, 0.0014], [0.62, 0.016, 0.0028]]) { const xa = x0(zf) + 0.002, a = M([xa + ln, topY(xa + ln, zf), zf * zW(xa, 0)]), b = M([xa - 0.002, topY(xa, zf) + lift, (zf + 0.06) * zW(xa, 0)]), c = M([xa + ln * 0.5, topY(xa + ln * 0.5, zf) + lift * 0.4, (zf + 0.1) * zW(xa, 0)]);
      const pa = P(a), pb = P(b), pc = P(c), wv = SO.w(2.4 + rn() * 1.6);
      g += `<path d="M${f1(pa[0])} ${f1(pa[1])} Q${f1(pc[0])} ${f1(pc[1] - wv)} ${f1(pb[0])} ${f1(pb[1])} Q${f1(pc[0])} ${f1(pc[1] + wv * 0.5)} ${f1(pa[0])} ${f1(pa[1] + wv)}Z" fill="#b8996e" stroke="${INK}" stroke-width="${SO.w(1.6)}" stroke-linejoin="round"/>`; }
    f.raw(g); }
  // the split: an open gap down the end face from its top edge and back along the top to the band, its walls showing
  { const zc = t => 0.28 + 0.06 * Math.sin(t * 7) + 0.03 * noise2(t * 9, 1, 3611), wdt = (s) => 0.0024 * s;
    const tp = [], tq = [], wall = [];
    for (let i = 0; i <= 24; i++) { const s = i / 24, x = L - 0.0205 + 0.0205 * s, zf = zc(s), w = wdt(Math.pow(s, 0.7)) / zW(x, 0.04), yy = topY(x, zf) + 0.0002;
      tp.push(P(M([x, yy, (zf - w) * zW(x, yy)]))); tq.push(P(M([x, yy, (zf + w) * zW(x, yy)]))); wall.push(P(M([x, yy - 0.003 * Math.pow(s, 0.8), (zf + w * 0.2) * zW(x, yy)]))); }
    const ep = [], eq = []; for (let i = 0; i <= 14; i++) { const t = 1 - i / 14 * 0.62, zf = zc(1) + 0.08 * (1 - t) + 0.02 * noise2(t * 9, 3, 3612), w = 0.0024 * Math.pow(t - 0.38, 0.6) / 0.85 / zW(L, 0.03);
      ep.push(P(M(end(t, zf - w)))); eq.push(P(M(end(t, zf + w)))); }
    const gapT = [...tp, ...tq.reverse()], gapE = [...ep, ...eq.reverse()];
    f.raw(`<path d="${SO.pd(gapT)}" fill="#0a0604" stroke="#0a0604" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/><path d="${SO.pd(gapE)}" fill="#0a0604" stroke="#0a0604" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`);
    // the far inner wall catches a little light, a lit lip on the gap's lower edge
    f.raw(`<path d="${SO.pd([...tp.slice(8), ...wall.slice(8).reverse()])}" fill="#5a4028" opacity="0.8"/><path d="${SO.sm(tq.slice().reverse().slice(6), false)}" stroke="#dcc29a" stroke-width="${SO.w(1.3)}" fill="none" opacity="0.7"/>`); }
  // the band: wrought iron, wrapping the near side and the top (and the far side, hidden), 1.8 mm proud of the wood
  const bx0 = L - 0.034, bx1 = L - 0.02, bth = 0.0018;
  const per = (x, s) => { if (s < 0.45) { const y = s / 0.45 * topY(x, 1); return [[x, y, zW(x, y)], [0, 0, 1]]; } const zf = 1 - (s - 0.45) / 0.55 * 2; return [[x, topY(x, zf), zf * zW(x, topY(x, zf))], [0, 1, 0]]; };
  const bandP = (x, s, d) => { const [p, n] = per(x, s), cr = s > 0.4 && s < 0.5 ? V.norm([0, 1, 1]) : n; return V.add(p, V.mul(cr, d * bth + 0.0003)); };
  const bw = (x) => x + 0.0007 * Math.sin(x * 900);
  const qB = faceL((x, s) => bandP(bw(x), s, 1), M, bx0, bx1, 0, 1, 40, 200, (lc) => lc[1] > topY(lc[0], 1) - 0.001 ? [0, 1, 0] : [0, 0, 1], 'band');
  const qBe = faceL((s, d) => bandP(bx1, s, d), M, 0, 1, 0, 1, 200, 2, () => [1, 0, 0], 'bandE');
  const io = { k: 1 / (0.01 * u), rust: 0.2, seed: 36, dark: 0.25, rustLift: 0.2, ragged: 0.25, rustBias: (p, n) => 0 };
  for (const qd of [...qB, ...qBe]) { const pc = V.mul(V.add(qd.p[0], qd.p[2]), 0.5); qd.col = ironCol(qd.n, pc, io); if (qd.tag === 'bandE') qd.col = wornEdge(qd.n, pc, (n, p) => ironCol(n, p, io), io.k); }
  const vb = grp(f, P, [...qB, ...qBe], 6);
  { let g = ''; const ro = Object.assign({}, io, { rng: rn, flakes: 0.12, cluster: true, edgePits: true, lifting: true }); for (const qd of vb) g += rustFlakes(qd.p.map(P), qd.n, V.mul(V.add(qd.p[0], qd.p[2]), 0.5), ro); f.raw(g); }
  // three nails through the band, each its own size
  { let g = ''; const mk = (x, s, r) => { const c = M(bandP(x, s, 1)), c2 = M(bandP(x + 0.001, s, 1)), c3 = M(bandP(x, s + 0.01, 1)), e1 = V.norm(V.sub(c2, c)), e2 = V.norm(V.sub(c3, c)), n = V.norm(V.cross(e1, e2)); g += nailHead(f, P, c, n[2] < 0 ? V.mul(n, -1) : n, e1, e2, r * u, rn, { hi: '#a4a8ac', mid: '#4a4440', lo: '#140f0c' }); };
    mk(bx0 + 0.0068, 0.12, 0.0024); mk(bx0 + 0.0074, 0.33, 0.0019); mk(bx0 + 0.0066, 0.7, 0.0022); f.raw(g); }
  // crushed fibres curling back over the struck end's rim (top edge and near edge), few and irregular (F32)
  { let g = ''; for (let m = 0; m < 11; m++) { const onTop = m < 6, s = rn(), base = onTop ? [L - 0.0005, topY(L, -0.9 + 1.8 * s), (-0.9 + 1.8 * s) * zW(L, 0.04)] : [L - 0.0005, 0.004 + s * 0.04, zW(L, 0.004 + s * 0.04)];
      const dir = onTop ? [-0.3, 1, 0] : [-0.3, 0, 1], ln = 0.0015 + rn() * 0.0035, tip = V.add(base, V.mul(V.norm(V.add(dir, [0.6 * rn(), 0, 0])), ln)), mid = V.add(base, V.add(V.mul(dir, ln * 0.6), [0.0012, 0, 0]));
      const a = P(M(base)), b = P(M(tip)), c = P(M(mid)); g += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(c[0])} ${f1(c[1])} ${f1(b[0])} ${f1(b[1])}" stroke="${INK}" stroke-width="${SO.w(3.2)}" fill="none" stroke-linecap="round"/><path d="M${f1(a[0])} ${f1(a[1])} Q${f1(c[0])} ${f1(c[1])} ${f1(b[0])} ${f1(b[1])}" stroke="${rn() < 0.5 ? '#9a7c56' : '#6a5038'}" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round"/>`; }
    f.raw(g); }
  return { noFx: true };
} });

// a box-shaped block [x0, x1, y0, y1, z0, z1] (local metres) as six faces, each split into cells about res metres
// across; returns [{ q (quads), Fl, r: [a0, a1, b0, b1], side }] (sides F B L R T D: z+, z-, x-, x+, y+, y-)
function slabF(M, bx, res, tag) { const [x0, x1, y0, y1, z0, z1] = bx, F = [], nA = l => Math.max(2, Math.round(Math.abs(l) / res));
  const add = (Fl, a0, a1, b0, b1, out, side) => F.push({ q: faceL(Fl, M, a0, a1, b0, b1, nA(a1 - a0), nA(b1 - b0), () => out, tag + side), Fl, r: [a0, a1, b0, b1], side });
  add((x, y) => [x, y, z1], x0, x1, y0, y1, [0, 0, 1], 'F'); add((x, y) => [x, y, z0], x0, x1, y0, y1, [0, 0, -1], 'B');
  add((z, y) => [x0, y, z], z0, z1, y0, y1, [-1, 0, 0], 'L'); add((z, y) => [x1, y, z], z0, z1, y0, y1, [1, 0, 0], 'R');
  add((x, z) => [x, y1, z], x0, x1, z0, z1, [0, 1, 0], 'T'); add((x, z) => [x, y0, z], x0, x1, z0, z1, [0, -1, 0], 'D');
  return F; }
// grain lines on one face of a slab, along its a parameter (ga) or its b parameter
function slabLines(f, P, M, fc, rn, n, cols, o = {}) { const [a0, a1, b0, b1] = fc.r, vis = fc.q.filter(qd => qd.n[2] > 0.02); if (!vis.length) return;
  const line = o.alongB ? (t, v) => P(M(fc.Fl(a0 + v * (a1 - a0), b0 + t * (b1 - b0)))) : (t, v) => P(M(fc.Fl(a0 + t * (a1 - a0), b0 + v * (b1 - b0))));
  f.raw(`<g ${clipQ(f, P, vis)}>${woodLines(rn, line, n, cols, o)}</g>`); }

// ---- TITHE BOX (Uncommon: +2 vigour on the first round of each fight; every hero begins each fight with 5 stress). A
// small dark-oak alms box bound in black iron, a slot in its lid, a heavy padlock on its hasp, a silver penny half
// through the slot. Look change: the lead badge in the slot is now a worn silver penny (a coin reads as a tithe at 22 px;
// silver, not gold).
// 3D (rule 7): a box 12 cm wide, 8 cm deep and 8.5 cm tall with a 1.5 cm lid overhanging 3 mm all round, standing on a
// table (local x across its front, y up, z out of its front). Pose {yaw 28, tilt 24, roll -3}: the front faces us and a
// little right, the left end faces camera-left (toward the key), the lid's top shows. Iron: a band round the body's foot
// (front and left end), two upright straps up the front, over the lid's front edge and across its top (each strap in two
// pieces, body and lid, parted at the lid's seam), a hasp hanging from the lid's front edge over a staple on the body,
// and a heavy padlock hung on the staple, swung 14 degrees off flat and turned a little to the right. The lid's slot
// (4 mm x 5 cm, across the lid) sits in a riveted iron plate; the penny stands in it, its lower half inside the box,
// leaned back 12 degrees. Oak darkened with age: grain along each board, one seam across the front's two boards, a
// rubbed paler patch round the slot; rivets each their own size and spacing, rust in flakes on the iron.
// Anchors: every part from the body's box (hb, lid ov, lt); straps on the faces by x; the hasp from the lid's front edge;
// the staple from the hasp's slot; the padlock hung from the staple; the penny from the slot's centre line.
// Layers: body (ink, faces by depth) > grain and seam > foot band and body straps > lid (ink, faces) > its grain >
// lid straps and slot plate > slot (dark) > penny (its lower half hidden in the slot; rim, reflection band, catch-light) >
// hasp > staple > padlock shackle > the staple's front bar again > padlock body (inked silhouette, edge light, pits) >
// keyway > rivets > rust flakes.
def('rl_tithe_box', { size: 0.15, Yc: 0.055, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(3701), pose = { yaw: 28, tilt: 24, roll: -3 }, { Cw } = camOf(u, pose), O = q(0.0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  const w = 0.12, d = 0.08, hb = 0.07, lt = 0.015, ov = 0.003, M = p => Cw([p[0], p[1] - 0.04, p[2]]);
  const OAKD = { deep: '#0e0906', sh: '#221810', mid: '#3a2a1e', lit: '#56402e', top: '#76604a' };
  const wood = (qs, g, sd) => qs.forEach(qd => { qd.col = woodTone(OAKD, K.lumOf(qd.n), qd.loc, { g, seed: sd, st: 0.2 }); });
  const io = (sd, rust = 0.26) => ({ k: 1 / (0.008 * u), rust: rust * 0.5, seed: sd, dark: 0.36, rustLift: 0.15, ragged: 0.25 });
  // broad faces (whose side letter is in `broad`) get the plate's tone; the narrow edge faces get the worn bright edge
  const iron = (qs, sd, rust, broad = 'FT') => { const o = io(sd, rust); qs.forEach(qd => { const pc = V.mul(V.add(qd.p[0], qd.p[2]), 0.5), sd2 = qd.tag.slice(-1); qd.col = broad.includes(sd2) ? ironCol(qd.n, pc, o) : wornEdge(qd.n, pc, (n, p) => ironCol(n, p, o), o.k); }); };
  const flakes = (vis, sd, rust) => { const ro = Object.assign({}, io(sd, rust), { rng: rn, flakes: 0.1, cluster: true, edgePits: true }); let g = ''; for (const qd of vis) g += rustFlakes(qd.p.map(P), qd.n, V.mul(V.add(qd.p[0], qd.p[2]), 0.5), ro); f.raw(g); };
  const res = 0.0025, Q = F => F.flatMap(fc => fc.q);
  // the body
  const body = slabF(M, [-w / 2, w / 2, 0, hb, -d / 2, d / 2], res, 'b');
  body.forEach(fc => wood(fc.q, fc.side === 'L' || fc.side === 'R' ? 2 : 0, 21)); body.forEach(fc => fc.q.forEach(qd => { if (qd.loc[1] < 0.012) qd.col = mix(qd.col, '#0a0604', 0.3 * (1 - qd.loc[1] / 0.012)); }));
  grp(f, P, Q(body), 11);
  for (const fc of body) if (fc.side === 'F' || fc.side === 'L') slabLines(f, P, M, fc, rn, 30, ['#0a0604', '#9a7c58'], { wave: 0.002, len: 0.9, min: 0.35, darkShare: 0.8, w: 0.8 });
  // the seam between the front's two boards (a dark joint with a lit lower lip), and the joint at the front-left corner
  { const fr = body.find(fc => fc.side === 'F'), ys = 0.037, a = [], b = []; for (let x = -w / 2; x <= w / 2; x += 0.004) { a.push(P(M([x, ys + 0.0004 * Math.sin(x * 70), d / 2]))); b.push(P(M([x, ys - 0.0012, d / 2]))); }
    f.raw(`<g ${clipQ(f, P, fr.q)}><path d="${SO.sm(a, false)}" stroke="#070402" stroke-width="${SO.w(2.6)}" fill="none"/><path d="${SO.sm(b, false)}" stroke="#8a6c4a" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.6"/></g>`); }
  // the foot band (front and left end) and the two upright straps on the body
  const sx = [-0.033, 0.035], sw = 0.0062, st = 0.0018;
  const bandF = slabF(M, [-w / 2 - st, w / 2 + st, 0.006, 0.019, d / 2, d / 2 + st], 0.0008, 'i'), bandL = slabF(M, [-w / 2 - st, -w / 2, 0.006, 0.019, -d / 2 - st, d / 2 + st], 0.0008, 'j'), band = [...bandF, ...bandL];
  iron(Q(bandF), 41, 0.26, 'F'); iron(Q(bandL), 41, 0.26, 'L'); const vbd = grp(f, P, Q(band), 6);
  const bst = sx.flatMap((x, i) => slabF(M, [x - sw, x + sw, 0.003, hb - 0.0015, d / 2, d / 2 + st * 2], 0.0008, 's' + i));
  iron(Q(bst), 43, 0.26, 'F'); const vbs = grp(f, P, Q(bst), 6);
  // the lid
  const yl = hb + 0.0012, lid = slabF(M, [-w / 2 - ov, w / 2 + ov, yl, yl + lt, -d / 2 - ov, d / 2 + ov], res, 'l');
  lid.forEach(fc => wood(fc.q, fc.side === 'L' || fc.side === 'R' ? 2 : 0, 23));
  // a rubbed paler patch round the slot (hands and coins), on the lid's top
  lid.find(fc => fc.side === 'T').q.forEach(qd => { const [x, , z] = qd.loc, r = Math.hypot(x / 0.04, z / 0.016); if (r < 1.4) qd.col = mix(qd.col, '#8e7050', 0.35 * (1 - r / 1.4) * (0.6 + 0.4 * noise2(x * 200, z * 200, 3702))); });
  grp(f, P, Q(lid), 10);
  for (const fc of lid) if (fc.side === 'T') slabLines(f, P, M, fc, rn, 26, ['#0a0604', '#a88a64'], { wave: 0.002, len: 0.9, min: 0.4, w: 0.8 }); else if (fc.side === 'F' || fc.side === 'L') slabLines(f, P, M, fc, rn, 3, ['#0a0604', '#a88a64'], { wave: 0.05, len: 0.9, min: 0.5 });
  // the lid's straps: down its front edge and across its top to the back
  const yt = yl + lt, lst = sx.flatMap((x, i) => [...slabF(M, [x - sw, x + sw, yl - 0.0005, yt + st, d / 2 + ov, d / 2 + ov + st], 0.0008, 'f' + i), ...slabF(M, [x - sw, x + sw, yt, yt + st, -d / 2 - ov, d / 2 + ov + st], 0.0008, 't' + i)]);
  iron(Q(lst.filter(fc => fc.side && fc.q[0].tag[0] === 'f')), 45, 0.26, 'F'); iron(Q(lst.filter(fc => fc.q[0].tag[0] === 't')), 45, 0.26, 'T');
  // the slot plate: a riveted iron plate round the slot, across the lid's middle
  const plate = slabF(M, [-0.034, 0.03, yt, yt + 0.0013, -0.0075, 0.0068], 0.0008, 'p'); iron(Q(plate), 47, 0.16, 'T');
  const vls = grp(f, P, [...Q(lst), ...Q(plate)], 6);
  // the slot: a dark opening in the plate, its far wall catching a little light
  const ys = yt + 0.0013, slot = [[-0.026, -0.002], [0.024, -0.0024], [0.0242, 0.0018], [-0.0258, 0.0022]].map(([x, z]) => P(M([x, ys, z])));
  f.raw(`<path d="${SO.pd(slot)}" fill="#050302" stroke="#050302" stroke-width="${SO.w(1)}"/>`);
  // the penny: a worn silver disc standing in the slot, leaned back 12 degrees, its lower half inside the box
  { const R = 0.0125, th = 0.0014, lean = -12 * Math.PI / 180, cz = 0.0, cx = -0.004, nrm = [0, Math.sin(-lean) * 0, 1];
    const e1 = [1, 0, 0], e2 = V.norm([0, Math.cos(lean), Math.sin(lean)]), n0 = V.cross(e1, e2);
    const cp = (ang, rr, h) => V.add([cx, ys - 0.0005, cz], V.add(V.add(V.mul(e1, Math.cos(ang) * rr), V.mul(e2, Math.sin(ang) * rr)), V.mul(n0, h)));
    const SILV = { smooth: true, specAt: 0.86, sky: '#bcc6ce', sky2: '#eef2f4', mid: '#8a949c', hor: '#1a1e22', gnd: '#4a545c', gnd2: '#5e6870', spec: '#ffffff' };
    const qs = []; for (const sd of [1, -1]) { const fq = faceL((ang, rr) => cp(ang, rr * R * (1 - 0.03 * noise2(ang * 3, 1, 3703)), sd * th / 2 * (1 - 0.25 * rr * rr)), M, 0.02, Math.PI - 0.02, 0, 1, 40, 10, () => V.mul(n0, sd), 'coin'); qs.push(...fq); }
    qs.push(...faceL((ang, h) => cp(ang, R * (1 - 0.03 * noise2(ang * 3, 1, 3703)), h * th / 2), M, 0.02, Math.PI - 0.02, -1, 1, 50, 2, (lc) => V.norm(V.sub(lc, [cx, ys, cz])), 'coinE'));
    qs.forEach(qd => { const pc = qd.p[0], t = noise3(pc[0] * 0.05, pc[1] * 0.05, pc[2] * 0.05, 3704); qd.col = mix(envCol(qd.n, SILV), '#3e4448', t > 0.62 ? (t - 0.62) * 1.6 : 0); if (qd.tag === 'coinE') qd.col = mix(qd.col, '#1a1c1e', 0.3); });
    grp(f, P, qs, 6);
    // a worn struck face: only a rubbed cross-arm and a broken rim bead in low relief show (no letters)
    const Fp = (x, y) => P(M(cp(Math.atan2(y, x), Math.hypot(x, y) * R, th / 2 + 0.0002)));
    const arc = []; for (let a = 0.35; a < 2.6; a += 0.08) arc.push(Fp(Math.cos(a) * 0.8, Math.sin(a) * 0.8));
    f.raw(`<path d="${SO.sm(arc, false)}" stroke="#2c3236" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.7"/><path d="${SO.sm([Fp(0.04, 0.12), Fp(0.02, 0.66)], false)}" stroke="#2c3236" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.7" stroke-linecap="round"/><path d="${SO.sm([Fp(-0.3, 0.46), Fp(0.32, 0.44)], false)}" stroke="#2c3236" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.6" stroke-linecap="round"/>`);
    // the raised rim (a lit outer line toward the key, a dark line inside it), a dark reflection band across the face
    // (clipped to it) and a hard catch-light on the rim at the upper left
    { const ringAt = (k, a0, a1) => { const pts = []; for (let a = a0; a <= a1; a += 0.06) pts.push(Fp(Math.cos(a) * k, Math.sin(a) * k)); return pts; }, face = qs.filter(qd => qd.tag === 'coin' && qd.n[2] > 0);
      const band = [Fp(-1, 0.18), Fp(1, 0.42), Fp(1, 0.58), Fp(-1, 0.34)];
      f.raw(`<g ${clipQ(f, P, face)}><path d="${SO.pd(band)}" fill="#2a3034" opacity="0.45"/></g><path d="${SO.sm(ringAt(0.9, 0.15, Math.PI - 0.15), false)}" stroke="#20262a" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.8"/><path d="${SO.sm(ringAt(0.97, 1.6, Math.PI - 0.15), false)}" stroke="#f4f8fa" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.85" stroke-linecap="round"/>`);
      const cl = Fp(-0.62, 0.62); f.raw(`<ellipse cx="${f1(cl[0])}" cy="${f1(cl[1])}" rx="${f1(SO.w(3.4))}" ry="${f1(SO.w(1.6))}" transform="rotate(-40 ${f1(cl[0])} ${f1(cl[1])})" fill="#ffffff" opacity="0.9"/>`); }
    // the slot's near lip over the coin's foot
    f.raw(`<path d="${SO.sm([slot[3], slot[2]], false)}" stroke="#2a2420" stroke-width="${SO.w(2.4)}" fill="none"/>`); }
  // the hasp: a hinged iron plate hanging from the lid's front edge down over the body, a slot near its foot
  const zf = d / 2 + ov + st * 2.2, hasp = slabF(M, [-0.0085, 0.0085, hb - 0.024, yt - 0.002, zf, zf + 0.0022], 0.0008, 'h'); iron(Q(hasp), 49, 0.3, 'F');
  const vh = grp(f, P, Q(hasp), 6);
  // the staple: a squared iron loop out of the body through the hasp's slot
  const S = scene(); const stp = [[-0.005, hb - 0.0195, d / 2 + 0.001], [-0.005, hb - 0.0195, zf + 0.009], [0.005, hb - 0.0195, zf + 0.009], [0.005, hb - 0.0195, d / 2 + 0.001]];
  const stl = arcOf(crPath(stp.map(p => M(p)), 8)); const LOCKP = { smooth: true, specAt: 0.88, sky: '#8a949c', sky2: '#c4ced6', mid: '#46505a', hor: '#0a0c0e', gnd: '#2a2e32', gnd2: '#34393e', spec: '#f4f8fa' }, ic = (sd) => (n, s, ph, p) => mix(envCol(n, LOCKP), ironCol(n, p, io(sd, 0.2)), 0.45);
  tube3d(f, S, O, stl.at, () => 0.0019 * u, ic(51), { ns: 60, np: 16, ink: 3.6 }); S.flush();
  // the padlock: shackle through the staple, a heavy rounded body hanging below, swung 14 degrees and turned right
  { const pv = [0, hb - 0.0195, zf + 0.0062], sw2 = 14 * Math.PI / 180, ty = 18 * Math.PI / 180;
    const PL = ([x, y, z]) => { const y1 = y * Math.cos(sw2) - z * Math.sin(sw2), z1 = y * Math.sin(sw2) + z * Math.cos(sw2), x2 = x * Math.cos(ty) + z1 * Math.sin(ty), z2 = -x * Math.sin(ty) + z1 * Math.cos(ty); return V.add(pv, [x2, y1, z2]); };
    const sh = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; sh.push([-Math.cos(a) * 0.0085, -0.0125 + Math.sin(a) * 0.0125 - 0.0004, 0]); }
    const shL = [[-0.0085, -0.021, 0], ...sh, [0.0085, -0.021, 0]];
    tube3d(f, S, O, arcOf(crPath(shL.map(p => M(PL(p))), 6)).at, () => 0.0026 * u, ic(53), { ns: 80, np: 16, ink: 4 }); S.flush();
    // the staple's front bar again over the shackle, which passes through it
    { const fb = arcOf([M(stp[1]), M(stp[2])]); tube3d(f, S, O, s2 => fb.at(0.08 + 0.84 * s2), () => 0.0019 * u, ic(51), { ns: 30, np: 16, ink: 3.6 }); S.flush(); }
    // the body: an iron block 3 cm wide, 3.3 cm tall, 1.3 cm thick, its foot rounded, faces bevelled
    const poly = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + Math.PI * i / 12; poly.push([Math.cos(a) * 0.015, -0.046 - 0.0 + Math.sin(a) * 0.0 + (Math.sin(a) < 0 ? Math.sin(a) * 0.009 : 0)]); }
    const outl = [[-0.015, -0.0175], [-0.0158, -0.03], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI - Math.PI * i / 12; return [Math.cos(a) * 0.0155, -0.036 - Math.sin(a) * 0.0105]; }), [0.0158, -0.03], [0.015, -0.0175]].reverse();
    const pc = M(PL([0, 0, 0])), PW = (v) => V.sub(M(PL(v)), pc), Wf = ([x, y, z]) => PW([x / u, -y / u, z / u]);
    plate3d(f, P(pc).map((v, i) => v - O[i]).map((v, i) => v + O[i]), outl.map(([x, y]) => [x * u, y * u]), 0.013 * u, 0.0022 * u, Wf, (n, kind, fc) => { const p = fc.p[0]; const base = mix(envCol(n, LOCKP), ironCol(n, p, io(55, 0.3)), 0.3); return kind === 'bevel' ? wornEdge(n, p, () => base, 1 / (0.008 * u)) : base; }, { ink: 5 });
    // the cast body's volume: a hard light along the bevel's upper-left run, a darker reflection
    // band across the face, casting pits as flakes
    { const fr = outl.map(([x, y]) => P(M(PL([x, y, 0.0065])))), bk = outl.map(([x, y]) => P(M(PL([x, y, -0.0065])))), cid = clipQ;
      const ins = outl.map(([x, y]) => P(M(PL([x * 0.86, -0.0305 + (y + 0.0305) * 0.86, 0.0068]))));
      f.raw(`<g ${SO.clipTo(f, SO.pd(ins))}><path d="${SO.pd([P(M(PL([-0.02, -0.026, 0.007]))), P(M(PL([0.02, -0.034, 0.007]))), P(M(PL([0.02, -0.04, 0.007]))), P(M(PL([-0.02, -0.032, 0.007])))])}" fill="#0c0e10" opacity="0.4"/></g>`);
      const hi = [P(M(PL([-0.0152, -0.0335, 0.0062]))), P(M(PL([-0.0154, -0.022, 0.0062]))), P(M(PL([-0.0135, -0.0178, 0.0062]))), P(M(PL([0.008, -0.0178, 0.0062])))];
      f.raw(`<path d="${SO.sm(hi, false)}" stroke="#e8eef2" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.85" stroke-linecap="round"/>`);
      let g = ''; const rp = K.rngOf(3711); for (let m = 0; m < 14; m++) { const c = P(M(PL([-0.012 + 0.024 * rp(), -0.02 - 0.022 * rp(), 0.0067]))), r = SO.w(1 + rp() * 1.8); g += `<circle cx="${f1(c[0] + SO.w(0.5))}" cy="${f1(c[1] + SO.w(0.6))}" r="${f1(r)}" fill="#9aa4aa" opacity="0.4"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="#08090a" opacity="0.6"/>`; }
      f.raw(`<g ${SO.clipTo(f, SO.pd(ins))}>${g}</g>`); }
    // the keyway: a narrow vertical slot with a drop below it, sunk (dark, a lit lower-right lip)
    const kp = (x, y) => P(M(PL([x, y, 0.0066])));
    f.raw(`<path d="${SO.pd([kp(-0.0012, -0.031), kp(0.0012, -0.031), kp(0.0009, -0.0405), kp(-0.0009, -0.0405)])}" fill="#050505" stroke="#050505" stroke-width="${SO.w(1)}"/><path d="${SO.sm([kp(0.0014, -0.0312), kp(0.0011, -0.0408)], false)}" stroke="#8e969c" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.7"/>`); }
  // rivets: on the straps, the band, the hasp and the slot plate, each its own size and spacing
  { let g = ''; const rv = (p3, nL, r) => { const c = M(p3), e1 = V.norm(V.sub(M(V.add(p3, [0.001, 0, 0])), c)), oth = Math.abs(nL[1]) > 0.5 ? [0, 0, 0.001] : [0, 0.001, 0], e2 = V.norm(V.sub(M(V.add(p3, oth)), c)), n = V.norm(V.sub(M(V.add(p3, V.mul(nL, 0.001))), c)); g += nailHead(f, P, c, n, e1, e2, r * u, rn, { hi: '#9ca2a8', mid: '#3a3c40', lo: '#0c0c0e' }); };
    for (const [i, x] of sx.entries()) { for (const y of [0.012 + 0.002 * rn(), 0.034 + 0.004 * rn(), 0.056 + 0.003 * rn()]) rv([x + 0.0006 * (rn() - 0.5), y, d / 2 + st * 2], [0, 0, 1], 0.0017 + 0.0005 * rn()); rv([x, yt + st, 0.012 + 0.012 * i], [0, 1, 0], 0.0016 + 0.0004 * rn()); rv([x, yt + st, -0.025], [0, 1, 0], 0.0015 + 0.0004 * rn()); }
    for (const x of [-0.05, -0.012, 0.018, 0.052]) rv([x + 0.003 * (rn() - 0.5), 0.0125, d / 2 + st], [0, 0, 1], 0.0014 + 0.0005 * rn());
    for (const z of [-0.03, 0.006]) rv([-w / 2 - st, 0.0125, z], [-1, 0, 0], 0.0014 + 0.0004 * rn());
    rv([-0.031, yt + 0.0013, 0.0005], [0, 1, 0], 0.0013); rv([0.0275, yt + 0.0013, -0.0012], [0, 1, 0], 0.0012);
    rv([0, yt - 0.006, zf + 0.0022], [0, 0, 1], 0.0016); f.raw(g); }
  flakes([...vbd, ...vbs, ...vls, ...vh], 57, 0.26);
  return { noFx: true };
} });

// ---- WHETSTONE PSALTER (Common: every hero's first hit of a fight deals 4 more). A small prayer book bound in dark leather
// over oak boards, a grey-green whetstone strapped along its cover by a cracked leather strap and an iron buckle, a long
// hollow worn down the stone by the blades.
// 3D (rule 7): a book 9.5 cm wide (spine at local x -, fore-edge at x +), 13 cm tall (head at z -, tail at z +) and 3.2 cm
// thick (lower board 4 mm, text block 2.4 cm, upper board 4 mm, the boards standing 3 mm proud of the block at the head,
// tail and fore-edge), lying on a table. Pose {yaw -28, tilt 40, roll -6}: the fore-edge turns toward us on the right and
// the tail faces camera-left, so both page edges show below the cover; the rounded leather spine is on the far side. The
// fore-edge is concave (2.5 mm) as a sewn book's is. The cover is dark brown leather over the board, tooled with a blind
// double rule round its border (continuous lines, no glyphs). The whetstone (10.5 cm x 2.6 cm x 1.4 cm, nearly square
// ends with rounded arrises) lies along the cover turned 10 degrees off the spine, a hollow 3.6 mm deep worn down the
// middle of its top by the blades (darker, smoother, a sheen along its lit wall). The strap (1.6 cm wide, 2 mm leather) crosses the cover from the
// spine side, rises over the stone, passes through an iron buckle on the cover between the stone and the fore-edge, its
// tail end turning back free; the other part runs over the fore-edge and down the page block to the table. On the
// spine side it wraps over the spine and under the book.
// Anchors: book faces from the one set of dimensions (the boards' overhang, the block's concave fore-edge); the stone
// on the cover's top (its foot at the cover's height); the strap's centre line over the stone's measured section and
// down the fore-edge; the buckle on the cover at the strap's line.
// Layers: lower board > text block (faces; page lines clipped to each) > spine > strap's back half (round the spine,
// mostly hidden) > upper board (cover; tooled rule,
// scuffs) > stone (faces; grain, veins, hollow sheen) > strap (one ink underlay) and its cracks > buckle frame, bar and
// prong > strap tail and its cut end.
def('rl_whetstone_psalter', { size: 0.15, Yc: 0.04, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(3801), pose = { yaw: -28, tilt: 40, roll: -6 }, { Cw } = camOf(u, pose), O = q(0.0, 0.035), P = p => [O[0] + p[0], O[1] + p[1]];
  const w = 0.095, hz = 0.13, bt = 0.004, tb = 0.024, ov = 0.003, M = p => Cw([p[0], p[1] - 0.016, p[2]]);
  const y1 = bt, y2 = bt + tb, y3 = y2 + bt, xs = -w / 2, xf = w / 2;
  const LEA = { deep: '#0c0604', sh: '#1e100a', mid: '#341e12', lit: '#58362a', top: '#7a5038' };
  // smooth leather: soft light steps, a broad low mottle only (no cell noise: F34); its fine pebble is laid over as grain
  const lcol = (qs, sd) => qs.forEach(qd => { const l = K.lumOf(qd.n), pc = qd.p[0], mo = noise3(pc[0] * 0.012, pc[1] * 0.012, pc[2] * 0.012, sd); qd.col = ramp5(LEA, l * 0.9 + 0.14 * (mo - 0.5)); });
  const lb = slabF(M, [xs, xf + ov, 0, y1, -hz / 2 - ov, hz / 2 + ov], 0.002, 'lb'); lcol(lb.flatMap(fc => fc.q), 3);
  grp(f, P, lb.flatMap(fc => fc.q), 10);
  const cc = y => 0.0025 * Math.sin(Math.PI * clamp((y - y1) / tb));
  const fore = faceL((z, y) => [xf - cc(y), y, z], M, -hz / 2, hz / 2, y1, y2, 60, 24, () => [1, 0, 0], 'fore');
  const tail = faceL((a, y) => [xs + a * (w - cc(y)), y, hz / 2], M, 0, 1, y1, y2, 44, 24, () => [0, 0, 1], 'tail');
  const PAPER = { deep: '#4a4030', sh: '#8a7c60', mid: '#b4a684', lit: '#d4c6a2', top: '#e6dabc' };
  for (const qd of [...fore, ...tail]) { const l = K.lumOf(qd.n); qd.col = ramp5(PAPER, l * 0.9 + 0.08 - 0.12 * Math.pow(Math.abs((qd.loc[1] - y1) / tb - 0.5) * 2, 3)); qd.col = mix(qd.col, '#6a5a3a', 0.25 * noise2(qd.loc[0] * 80 + qd.loc[2] * 80, qd.loc[1] * 300, 3802)); }
  grp(f, P, [...fore, ...tail], 8);
  for (const [qs, ln] of [[fore, (t, v) => P(M([xf - cc(y1 + v * tb), y1 + v * tb, -hz / 2 + t * hz]))], [tail, (t, v) => P(M([xs + t * (w - cc(y1 + v * tb)), y1 + v * tb, hz / 2]))]]) {
    let g = '', v = 0.02; while (v < 0.98) { v += 0.012 + rn() * 0.03; const gap = rn() < 0.12, pts = []; for (let t = 0; t <= 1.001; t += 0.04) pts.push(ln(t, clamp(v + 0.003 * Math.sin(t * 5 + v * 30))));
      g += `<path d="${SO.sm(pts, false)}" stroke="${gap ? '#2a2216' : '#5a4c36'}" stroke-width="${SO.w(gap ? 1.6 : 0.5 + rn() * 0.7)}" fill="none" opacity="${f1((gap ? 0.7 : 0.25 + rn() * 0.35) * 100) / 100}"/>`; }
    f.raw(`<g ${clipQ(f, P, qs)}>${g}</g>`); }
  const spine = faceL((ph, z) => [xs - 0.006 * Math.sin(ph), y3 / 2 + y3 / 2 * Math.cos(ph), z], M, 0, Math.PI, -hz / 2 - ov, hz / 2 + ov, 20, 50, () => [-1, 0, 0], 'spine');
  lcol(spine, 5); grp(f, P, spine, 10);
  // the strap's back half: from under the book, up round the spine to the cover's spine edge; drawn before the cover so
  // the cover hides what the book hides (the spine faces away from us), and only its turn over the edge shows
  const zsS = 0.022, ltS = 0.002, swS = 0.016, STRAPm = SO.mat('#4e3220', 'matte', { lit: '#8a6444', shade: '#180c06' }), refS = V.norm(V.sub(M([0, 0, -1]), M([0, 0, 0])));
  { const back = crPath([[xs + 0.014, -0.0006, zsS], [xs + 0.004, 0.0004, zsS], [xs - 0.003, 0.0022, zsS], [xs - 0.0078, y3 * 0.35, zsS], [xs - 0.0078, y3 * 0.72, zsS], [xs - 0.0042, y3 + 0.0016, zsS], [xs + 0.003, y3 + 0.0011, zsS]], 8).map(p => M(p));
    const S0 = scene(), TB = tube3d(f, S0, O, arcOf(back).at, strapRad(ltS / 2 * u, swS / 2 * u), (n, s2, ph, p) => leatherCol(n, p, { k: 0.06, seed: 8, m: STRAPm }), { ns: 120, np: 28, ref: () => refS, noInk: true });
    S0.add(-1e9, () => tubeInk(f, TB, 3.4)); S0.flush(); }
  const ub = slabF(M, [xs - 0.001, xf + ov, y2, y3, -hz / 2 - ov, hz / 2 + ov], 0.0015, 'ub'); lcol(ub.flatMap(fc => fc.q), 7);
  grp(f, P, ub.flatMap(fc => fc.q), 10);
  const cov = ub.find(fc => fc.side === 'T');
  grainOn(f, ub.flatMap(fc => fc.q).filter(qd => qd.n[2] > 0.02), P, { freq: 0.9, amt: 0.3, amtL: 0.16, seed: 17 });
  // the board edges rubbed paler along their arrises (a continuous worn line, not patches)
  { const e = []; for (let z = -hz / 2 - ov; z <= hz / 2 + ov; z += 0.004) e.push(P(M([xf + ov, y3 - 0.0004, z]))); const e2 = []; for (let x = xs; x <= xf + ov; x += 0.004) e2.push(P(M([x, y3 - 0.0004, hz / 2 + ov]))); f.raw(`<path d="${SO.sm(e, false)}" stroke="#8a6448" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.6"/><path d="${SO.sm(e2, false)}" stroke="#8a6448" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.6"/>`); }
  { let g = ''; const ct = (x, z) => P(M([x, y3 + 0.0001, z])), rule = (i) => { const x0 = xs + i + 0.004, x1 = xf + ov - i, z0 = -hz / 2 - ov + i, z1 = hz / 2 + ov - i; return [ct(x0, z0), ct(x1, z0), ct(x1, z1), ct(x0, z1), ct(x0, z0)]; };
    for (const i of [0.0055, 0.0085]) { const r = rule(i); g += `<path d="${SO.pd(r.map(p => [p[0] + SO.w(0.9), p[1] + SO.w(1.1)]), false)}" stroke="#8a6448" stroke-width="${SO.w(1)}" fill="none" opacity="0.55"/><path d="${SO.pd(r, false)}" stroke="#0e0604" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.75"/>`; }
    for (let m = 0; m < 9; m++) { const x = xs + 0.01 + rn() * (w - 0.02), z = -hz / 2 + 0.01 + rn() * (hz - 0.02), a = rn() * 6.3, ln = 0.003 + rn() * 0.008, p0 = ct(x, z), p1 = ct(x + Math.cos(a) * ln, z + Math.sin(a) * ln);
      g += `<path d="M${f1(p0[0])} ${f1(p0[1])} L${f1(p1[0])} ${f1(p1[1])}" stroke="${rn() < 0.5 ? '#9a7050' : '#120804'}" stroke-width="${SO.w(0.8 + rn())}" opacity="0.5" stroke-linecap="round"/>`; }
    f.raw(`<g ${clipQ(f, P, cov.q)}>${g}</g>`); }
  const sa = -10 * Math.PI / 180, sL = 0.105, sW = 0.026, sH = 0.014, sc = [-0.004, y3, -0.004];
  const ax = [Math.sin(sa), 0, Math.cos(sa)], ac = [Math.cos(sa), 0, -Math.sin(sa)];
  const se = (t, e = 6) => Math.sign(t) * Math.pow(Math.abs(t), 2 / e);
  const hol = (s, cx) => 0.0036 * Math.exp(-Math.pow(cx / 0.42, 2)) * Math.max(0, 1 - Math.pow(Math.abs(2 * s - 1) / 0.72, 4));
  const stoneP = (s, ph) => { const ks = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * s - 1), 10)), 1 / 3), cx = se(Math.cos(ph)), cy = se(Math.sin(ph)), wid = sW * (1 - 0.06 * Math.abs(2 * s - 1)) * (1 + 0.02 * (noise2(s * 6, 1, 3804) - 0.5)) / 2;
    let y = (cy + 1) / 2 * sH; if (cy > 0.5) y -= hol(s, cx) * clamp((cy - 0.5) / 0.4); const L = (s - 0.5) * sL;
    return V.add(sc, V.add(V.mul(ax, L), V.add(V.mul(ac, cx * wid * ks), [0, sH / 2 + (y - sH / 2) * ks, 0]))); };
  const stone = faceL((s, ph) => stoneP(s, ph), M, 0, 1, 0, Math.PI * 2, 120, 260, (lc) => { const d = V.sub(lc, V.add(sc, [0, sH / 2, 0])), l = V.dot(d, ax); return V.norm(V.sub(d, V.mul(ax, l * 0.9))); }, 'stone');
  const STN = { deep: '#1e2420', sh: '#3a443c', mid: '#5c6a5c', lit: '#84927e', top: '#a8b4a0' };
  stone.forEach(qd => { const l = K.lumOf(qd.n), pc = qd.p[0], cy = se(Math.sin(qd.b)), inHol = cy > 0.6 && Math.abs(Math.cos(qd.b)) < 0.5 && qd.a > 0.08 && qd.a < 0.92; let c = ramp5(STN, l + 0.06 * (noise3(pc[0] * 0.03, pc[1] * 0.03, pc[2] * 0.03, 3805) - 0.5));
    const hd = cy > 0.3 ? Math.exp(-Math.pow(se(Math.cos(qd.b)) / 0.36, 2)) * clamp((Math.min(qd.a, 1 - qd.a) - 0.13) / 0.07) : 0; if (hd > 0.1) { const cxq = se(Math.cos(qd.b)); c = cxq < -0.02 ? mix(c, '#34403a', 0.6 * hd * clamp(-cxq / 0.15)) : mix(c, '#b4c2ae', 0.35 * hd); } qd.col = c; });
  const zs = 0.022, S = scene(), lt2 = 0.002, sw = 0.016;
  const ctr = []; for (let i = 0; i <= 40; i++) { const x = xs + 0.002 + (xf + ov + 0.001 - xs - 0.002) * i / 40; let y = y3 + lt2 / 2;
    const rel = V.sub([x, 0, zs], sc), cx = V.dot(rel, ac) / (sW / 2), s = V.dot(rel, ax) / sL + 0.5; if (Math.abs(cx) < 1.25 && s > 0 && s < 1) y = y3 + Math.max(0, (Math.abs(cx) < 1 ? sH * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(cx), 6))) - hol(s, cx) * 0.6 : 0)) + lt2 * 0.6 + 0.0006;
    ctr.push([x, y, zs]); }
  const rest = [[xf + ov + 0.0022, y3 - 0.001, zs], [xf + ov + 0.0016, y2 - 0.004, zs], [xf - cc(y1 + tb / 2) + 0.0016, y1 + tb / 2, zs], [xf + ov + 0.0016, y1 - 0.001, zs], [xf + ov + 0.004, 0.0008, zs]];
  const over = [[xs - 0.0068, y3 - 0.0012, zs], [xs - 0.0042, y3 + 0.0012, zs]];   // the front half starts over the cover's spine edge, already turning down; it is cut flush at that edge (the rest is behind the book)
  const strapPts = crPath([...over, ...ctr.filter((p, i) => i % 2 === 0), ...rest], 6).map(p => M(p));
  const refD = V.norm(V.sub(M([0, 0, -1]), M([0, 0, 0])));
  const STRAP = SO.mat('#4e3220', 'matte', { lit: '#8a6444', shade: '#180c06' });
  const sA = arcOf(strapPts), ST = tube3d(f, S, O, sA.at, strapRad(lt2 / 2 * u, sw / 2 * u), (n, s2, ph, p) => leatherCol(n, p, { k: 0.06, seed: 9, m: STRAP }), { ns: 220, np: 28, ref: () => refD, noInk: true });
  grp(f, P, stone, 9);
  { const vis = stone.filter(qd => qd.n[2] > 0.02); grainOn(f, vis, P, { freq: 0.9, amt: 0.3, amtL: 0.18, seed: 7 });
    let g = ''; for (let m = 0; m < 2; m++) { const pts = [], c0 = -0.6 + 1.2 * rn(), s0 = 0.1 + 0.3 * rn(); for (let s = s0; s < s0 + 0.35 + 0.3 * rn(); s += 0.02) pts.push(P(M(stoneP(s, Math.PI / 2 + 0.6 * c0 + 0.4 * Math.sin(s * 9 + m))))); g += `<path d="${SO.sm(pts, false)}" stroke="#1a201a" stroke-width="${SO.w(0.9 + rn())}" fill="none" opacity="0.5"/>`; }
    const sh = []; for (let s = 0.18; s < 0.82; s += 0.02) { const p = V.add(stoneP(s, Math.PI / 2), V.mul(ac, -0.0026)); p[1] = y3 + sH - hol(s, -0.12) * 0.85 + 0.0003; sh.push(P(M(p))); }
    g += `<path d="${SO.sm(sh, false)}" stroke="#d6e0cc" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.55" stroke-linecap="round"/>`;
    for (const [dp, col, op, wd] of [[0.1, '#121814', 0.7, 1.6], [-0.1, '#dfe8d6', 0.6, 1.3]]) { const ed = []; for (let s = 0.16; s < 0.84; s += 0.02) ed.push(P(M(stoneP(s, Math.PI / 2 + dp)))); g += `<path d="${SO.sm(ed, false)}" stroke="${col}" stroke-width="${SO.w(wd)}" fill="none" opacity="${op}" stroke-linecap="round"/>`; }
    f.raw(`<g ${clipQ(f, P, stone)}>${g}</g>`); }
  // the strap cut flush at the cover's spine edge (beyond it the strap turns down behind the book, out of sight): a
  // clip on the book's side of that edge line, then a dark turn along the edge where the strap bends away
  { const e0 = P(M([xs - 0.001, y3 + 0.0012, -hz])), e1 = P(M([xs - 0.001, y3 + 0.0012, hz])), cin = P(M([0, y3, 0])), dx = e1[0] - e0[0], dy = e1[1] - e0[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, sg = ((cin[0] - e0[0]) * nx + (cin[1] - e0[1]) * ny) > 0 ? 1 : -1, F = 4000;
    const poly = [[e0[0] - dx / l * F, e0[1] - dy / l * F], [e0[0] + dx / l * F, e0[1] + dy / l * F], [e0[0] + dx / l * F + nx * sg * F, e0[1] + dy / l * F + ny * sg * F], [e0[0] - dx / l * F + nx * sg * F, e0[1] - dy / l * F + ny * sg * F]];
    f.raw(`<g ${SO.clipTo(f, SO.pd(poly))}>`); S.add(-1e9, () => tubeInk(f, ST, 3.4)); S.flush();
    const a2 = P(M([xs - 0.0008, y3 + 0.0022, zs - 0.0088])), b2 = P(M([xs - 0.0008, y3 + 0.0022, zs + 0.0088])), a3 = P(M([xs + 0.0022, y3 + 0.0024, zs - 0.0084])), b3 = P(M([xs + 0.0022, y3 + 0.0024, zs + 0.0084]));
    f.raw(`<path d="M${f1(a3[0])} ${f1(a3[1])} L${f1(b3[0])} ${f1(b3[1])}" stroke="#1a0c06" stroke-width="${SO.w(7)}" opacity="0.45" filter="url(#${blurF(f, SO.w(2.5), 'st')})"/><path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="${INK}" stroke-width="${SO.w(4)}" stroke-linecap="round"/></g>`); }
  { let g = ''; for (const s of [0.12, 0.3, 0.47, 0.69, 0.83]) { const i = Math.round((s + 0.03 * rn()) * ST.NS), a = ST.P(ST.pt(i, Math.PI * 0.5 + 0.3)), b = ST.P(ST.pt(i + 1, Math.PI * 1.5 - 0.3 - 0.4 * rn())), m = [(a[0] + b[0]) / 2 + SO.w(2), (a[1] + b[1]) / 2];
      g += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(m[0])} ${f1(m[1])} ${f1(b[0])} ${f1(b[1])}" stroke="#0c0604" stroke-width="${SO.w(1.5)}" fill="none" opacity="0.75"/>`; }
    f.raw(g); }
  { const bx = 0.03, fr = [[bx - 0.007, -0.0115], [bx + 0.007, -0.0115], [bx + 0.007, 0.0115], [bx - 0.007, 0.0115]], yB = y3 + lt2 + 0.0012;
    const loop = []; for (let i = 0; i < 4; i++) { const a = fr[i], b = fr[(i + 1) % 4]; for (let t = 0; t < 1; t += 0.1) loop.push([a[0] + (b[0] - a[0]) * t, yB + 0.0004 * Math.sin(t * 3), zs + a[1] + (b[1] - a[1]) * t]); } loop.push(loop[0]);
    const LP = arcOf(crPath(loop.map(p => M(p)), 3)), S2 = scene();
    const ic = (n, s2, ph, p) => mix(envCol(n, { smooth: true, specAt: 0.9, sky: '#7c868e', sky2: '#b4bec6', mid: '#3a4248', hor: '#0c0e10', gnd: '#24282c', gnd2: '#2e3236', spec: '#f4f8fa' }), ironCol(n, p, { k: 0.05, rust: 0.2, seed: 61, dark: 0.3 }), 0.4);
    tube3d(f, S2, O, LP.at, () => 0.0013 * u, ic, { ns: 120, np: 14, ink: 3.4 });
    tube3d(f, S2, O, s => M([bx - 0.007, yB + 0.0002, zs - 0.0115 + 0.023 * s]), () => 0.0011 * u, ic, { ns: 30, np: 12, ink: 3 });
    tube3d(f, S2, O, s => M([bx - 0.007 + 0.0145 * s, yB + 0.0008 * Math.sin(s * Math.PI), zs]), (s) => 0.001 * u * (1 - 0.5 * s), ic, { ns: 30, np: 12, ink: 2.8 });
    S2.flush();
    const tl = crPath([[bx + 0.004, yB + 0.0012, zs], [bx + 0.014, yB + 0.0024, zs - 0.0015], [bx + 0.019, yB + 0.003, zs - 0.004]], 8).map(p => M(p)), TA = arcOf(tl), S3 = scene();
    const TT = tube3d(f, S3, O, TA.at, strapRad(lt2 / 2 * u, sw / 2.2 * u), (n, s2, ph, p) => leatherCol(n, p, { k: 0.06, seed: 13, m: STRAP }), { ns: 40, np: 24, ref: () => refD, noInk: true });
    S3.add(-1e9, () => tubeInk(f, TT, 3.2)); S3.flush();
    const i = TT.NS, ring = Array.from({ length: 24 }, (_, j) => TT.P(TT.pt(i, j / 24 * Math.PI * 2))); f.raw(`<path d="${SO.pd(ring)}" fill="#a07a56" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }
  return { noFx: true };
} });

// ---- THURIBLE (Uncommon: each fight opens with Prime 1 for each hero in the company). A censer hanging on its chains: a
// footed gilt-brass bowl, a tall pierced domed lid with a finial, ember light in the piercings, one thread of smoke.
// Holy object: gilt (gold) kept from the old icon, tarnished and sooted.
// 3D (rule 7): a turned censer 12 cm tall: a foot ring (5.2 cm across) on a short stem, a bowl swelling to 9 cm, a raised
// band at the rim with three cast lugs (small loops standing on the band at 28, 152 and 268 degrees: two at the front
// corners, one at the back), and a lid
// sitting on the band that rises as a pointed dome to a knob finial with a small loop. Three chains run from the lugs up
// 8 cm to a conical chain-cap with a hanging ring (turned nearly edge-on); a fourth (the lid chain) runs from the cap down to the
// finial's loop. The whole hangs swung 9 degrees to the right (roll -9, pivoting at the cap) and is seen a little from
// above (tilt 12, yaw 12). Two tiers of lancet piercings round the dome, each slot its own width, height and turn
// (lower tier taller; arched heads, flat sills), the ones facing us showing embers in their lower part (orange (178,86,26) at the edge, hotter at the
// core, each slot its own heat); slots near the silhouette show their dark side walls. Soot darkens the dome above the
// upper tier and streaks up from each slot's head; the brightest slots show a pale-hot coal at their core; the smoke rises from one upper slot on the right, a soft thread that thins, curls and breaks.
// Anchors: the body from its axis and profile; the slots on the lid by (angle, height) on that profile; the lugs on the
// band by angle; each chain a straight run of links from its lug to the cap; the smoke from its slot's top.
// Layers: back chains and the back lug (behind the body) > body (ink, faces by depth; soot in its colours) > slots (hole,
// ember, hot core, soot streak, lit sill) > smoke > front lugs > front chains and lid chain > cap and ring.
def('rl_thurible', { size: 0.24, Yc: 0.09, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(3901), pose = { yaw: 12, tilt: 12, roll: -9 }, { Cw } = camOf(u, pose), O = q(0.0, 0.08), P = p => [O[0] + p[0], O[1] + p[1]];
  const yc = 0.11, L = (x, y, z) => Cw([x, y - yc, z]);
  const prof = curve([[0, 0.026], [0.0035, 0.0265], [0.006, 0.023], [0.009, 0.014], [0.013, 0.0105], [0.018, 0.0135], [0.026, 0.029], [0.034, 0.04], [0.042, 0.0445], [0.048, 0.0445], [0.0505, 0.048], [0.055, 0.048], [0.057, 0.0455], [0.062, 0.0445], [0.07, 0.041], [0.079, 0.034], [0.088, 0.024], [0.095, 0.0145], [0.1, 0.0085], [0.103, 0.0075], [0.1065, 0.0105], [0.1105, 0.0095], [0.1135, 0.005], [0.1155, 0.0008]]);
  const rf = (y) => prof(y);
  const GILT = { smooth: true, specAt: 0.86, sky: '#a89060', sky2: '#e0c88c', mid: '#6e5430', hor: '#1a1008', gnd: '#3e2c16', gnd2: '#4e3a1e', spec: '#fff4d8' };
  const body = lathe3(L, rf, 0, 0.1155, 120, 140, () => '#000');
  const slotsDef = []; { const tiers = [[0.0655, 0.0145, 9, 0.0042], [0.0835, 0.0095, 7, 0.0034]]; tiers.forEach(([y0, h, n, wd], ti) => { for (let i = 0; i < n; i++) { const a = (i + (ti ? 0.5 : 0)) / n * Math.PI * 2 + 0.12 * (rn() - 0.5); slotsDef.push({ a, y0: y0 + 0.002 * (rn() - 0.5), h: h * (0.8 + 0.35 * rn()), wd: wd * (0.8 + 0.4 * rn()), heat: rn(), ti, tw: 0.08 * (rn() - 0.5) }); } }); }
  const soot = (a, y) => y > 0.072 ? clamp((y - 0.072) / 0.02) * (0.6 + 0.4 * noise2(a * 3, y * 120, 3902)) : 0;
  body.quads.forEach(qd => { const pc = qd.p[0], t = noise3(pc[0] * 0.04, pc[1] * 0.04, pc[2] * 0.04, 3903), hk = 0.08, hn = [noise3(pc[0] * hk, pc[1] * hk, pc[2] * hk, 3904) - 0.5, noise3(pc[0] * hk, pc[1] * hk, pc[2] * hk, 3905) - 0.5, 0];
    let c = envCol(V.norm(V.add(qd.n, V.mul(hn, 0.18))), GILT); if (t > 0.6) c = mix(c, '#3a2a14', (t - 0.6) * 1.3); c = mix(c, '#120a04', 0.7 * soot(qd.a, qd.b)); qd.col = c; });
  // the chains: lugs on the band, the cap above; a straight run of links from each lug to the cap
  const capY = 0.19, capB = [0, capY, 0], S = scene(), lugA = [28, 152, 268].map(d => d * Math.PI / 180);
  const CH = { smooth: true, specAt: 0.88, sky: '#9a8256', sky2: '#d6bc84', mid: '#5e4626', hor: '#160e06', gnd: '#34240e', gnd2: '#443016', spec: '#fff0cc' };
  const lcol = (n, s, ph, p) => mix(envCol(n, CH), '#2a1e0e', 0.25 * noise3(p[0] * 0.1, p[1] * 0.1, p[2] * 0.1, 3906));
  const chain = (A3, B3, sd) => { const A = L(...A3), B = L(...B3), dv = V.sub(B, A), len = Math.hypot(...dv), d = V.norm(dv), hl = 0.0052 * u, hw = 0.0031 * u, wr = 0.001 * u, pitch = 2 * hl - 2.6 * wr, n = Math.max(2, Math.round(len / pitch));
    let pn0 = V.norm(V.cross(d, [0, 0, 1])); pn0 = rotAx(pn0, d, 0.5 + sd);
    for (let i = 0; i <= n; i++) { const c = V.add(A, V.mul(d, len * i / n)), pn = i % 2 ? V.norm(V.cross(d, pn0)) : pn0; link3(f, S, O, c, d, pn, hl, hw, wr, lcol, { ns: 36, np: 10, ink: 1.5 }); } };
  const lug = a => [Math.cos(a) * 0.0492, 0.0605, Math.sin(a) * 0.0492];
  // a lug: a small cast loop standing on the band, its plane along the band (tangent and up), the chain hung from it
  const lugQ = (a) => { const c = [Math.cos(a) * 0.0492, 0.0572, Math.sin(a) * 0.0492], t = [-Math.sin(a), 0, Math.cos(a)], S3 = scene(); tube3d(f, S3, O, s2 => { const ph = Math.PI * 1.15 * (s2 - 0.5) * 2; return L(...V.add(c, V.add(V.mul(t, Math.sin(ph) * 0.0032), [0, Math.cos(ph) * 0.0032 - 0.0006, 0]))); }, () => 0.0012 * u, (n) => envCol(n, GILT), { ns: 40, np: 12, ink: 2.6 }); S3.flush(); };
  const back = [], front = [];
  for (const [i, a] of lugA.entries()) (L(...lug(a))[2] < L(0, 0.05, 0)[2] ? back : front).push(() => chain(lug(a), V.add(capB, [Math.cos(a) * 0.004, -0.004, Math.sin(a) * 0.004]), i));
  back.forEach(fn => fn()); S.flush(); lugA.forEach(a => { if (L(...lug(a))[2] < L(0, 0.05, 0)[2]) lugQ(a); });
  // the lugs: small loops standing on the band
  grp(f, P, body.quads, 10);
  // soot as a broken stain above the upper tier (soft, clipped to the dome)
  // the piercings: lancet slots following the dome
  { const sootF = blurF(f, SO.w(1.8), 'so'); let g = '', glowAt = null; const Fs = (a, y, k = 1.0) => L(rf(y) * k * Math.cos(a), y, rf(y) * k * Math.sin(a));
    for (const sl of slotsDef) { const nC = V.norm(V.sub(Fs(sl.a, sl.y0 + sl.h / 2, 1.05), Fs(sl.a, sl.y0 + sl.h / 2, 1))); if (nC[2] < 0.12) continue;
      const r0 = rf(sl.y0 + sl.h / 2), da = sl.wd / 2 / r0, hs = sl.h - sl.wd / 2;
      // an arched slot: straight sides, a round arch at its head, a flat sill (outline in (angle offset, height))
      const all = [[-da, 0], [-da, hs * 0.5], [-da, hs], ...Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 10 * Math.PI; return [-da * Math.cos(t), hs + sl.wd / 2 * Math.sin(t)]; }), [da, hs], [da, hs * 0.5], [da, 0]];
      const pts = all.map(([x, y]) => P(Fs(sl.a + x + sl.tw * (y / sl.h), sl.y0 + y, 1.004)));
      // the ember seen through the slot: the lower part of the opening, its top edge ragged (the coals' heap inside)
      const emb = [[-da * 0.8, sl.h * 0.04], [-da * 0.8, sl.h * (0.42 + 0.12 * sl.heat)], [-da * 0.2, sl.h * (0.5 + 0.15 * sl.heat)], [da * 0.4, sl.h * (0.38 + 0.1 * sl.heat)], [da * 0.8, sl.h * 0.46], [da * 0.8, sl.h * 0.04]].map(([x, y]) => P(Fs(sl.a + x + sl.tw * (y / sl.h), sl.y0 + y, 1.004)));
      const edge = clamp((nC[2] - 0.05) / 0.35), heat = edge * (0.6 + 0.4 * sl.heat);
      g += `<path d="${SO.pd(pts)}" fill="#0e0602" stroke="${INK}" stroke-width="${SO.w(1.8)}" stroke-linejoin="round"/>`;
      g += `<path d="${SO.pd(emb)}" fill="#b2561a" opacity="${f1(heat * 100) / 100}"/>`;
      if (heat > 0.45) g += `<path d="${SO.pd(emb.map(([x, y], i) => [x + (i < 3 ? SO.w(1.5) : -SO.w(1.5)), y + (i === 0 || i === 5 ? -SO.w(1) : SO.w(2))]))}" fill="#e89a42" opacity="${f1((heat - 0.3) * 100) / 100}"/>`;
      // the hottest coal at the core of the brightest slots, and a soot streak rising from the slot's head
      if (heat > 0.55) { const cc = P(Fs(sl.a + sl.tw * 0.15, sl.y0 + sl.h * 0.2, 1.004)); g += `<ellipse cx="${f1(cc[0])}" cy="${f1(cc[1])}" rx="${f1(SO.w(2.2 + 2 * sl.heat))}" ry="${f1(SO.w(1.4 + sl.heat))}" fill="#fff0b0" opacity="${f1(clamp((heat - 0.5) * 2) * 100) / 100}"/>`; }
      { const a0 = P(Fs(sl.a + sl.tw, sl.y0 + sl.h + 0.001, 1.003)), a1 = P(Fs(sl.a + sl.tw + 0.05, sl.y0 + sl.h + 0.011, 1.003)); g += `<path d="M${f1(a0[0])} ${f1(a0[1])} L${f1(a1[0])} ${f1(a1[1])}" stroke="#140c06" stroke-width="${SO.w(5)}" stroke-linecap="round" opacity="0.45" filter="url(#${sootF})"/>`; }
      // the cut's lit lower lip (the sill catches the key)
      g += `<path d="${SO.sm([pts[0], pts[pts.length - 1]], false)}" stroke="#f0d49a" stroke-width="${SO.w(1.2)}" opacity="0.7"/>`;
      if (sl.ti === 1 && Math.cos(sl.a) > 0.2 && Math.sin(sl.a) > 0 && !glowAt) glowAt = { top: Fs(sl.a + sl.tw, sl.y0 + sl.h, 1.01), heat }; }
    // a rubbed rim on the band and the lid's lower edge: a hard spec line where it faces the key
    f.raw(g);
    // the smoke: from the top of a lit upper slot, a soft thread rising and drifting right, thinning, curling, breaking
    if (glowAt) { const b = P(glowAt.top), pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push([b[0] + SO.w(30) * t + SO.w(26) * Math.sin(t * 7 + 0.4) * Math.sqrt(t), b[1] - SO.w(160) * t + SO.w(10) * Math.cos(t * 7) * t]); }
      const sm = blurF(f, SO.w(2.2), 'sm'), sm2 = blurF(f, SO.w(6), 'sm2'); let gs = '';
      for (let i = 0; i < 29; i += 1) { if ((i > 17 && i < 20) || i > 26) continue; const t = i / 30; gs += `<path d="M${f1(pts[i][0])} ${f1(pts[i][1])} L${f1(pts[i + 1][0])} ${f1(pts[i + 1][1])}" stroke="${t < 0.12 ? '#d8b08a' : '#c4c0b8'}" stroke-width="${SO.w(2.4 + 6 * t)}" stroke-linecap="round" opacity="${f1((0.9 - 0.65 * t) * 100) / 100}"/>`; }
      f.raw(`<g filter="url(#${sm2})" opacity="0.35">${gs}</g><g filter="url(#${sm})">${gs}</g>`); } }
  // front chains, the lid chain (from the cap down to the finial's top), the cap and its ring
  lugA.forEach(a => { if (L(...lug(a))[2] >= L(0, 0.05, 0)[2]) lugQ(a); });
  front.forEach(fn => fn()); chain([0, 0.1165, 0], [0, capY - 0.005, 0], 3); S.flush();
  { const capL = lathe3(L, (y) => y < capY + 0.0125 ? 0.0105 * (1 - (y - capY + 0.002) / 0.0145) + 0.0015 : 0.0015, capY - 0.002, capY + 0.0125, 48, 16, () => '#000');
    capL.quads.forEach(qd => { qd.col = envCol(qd.n, GILT); }); grp(f, P, capL.quads, 6);
    const S2 = scene(), rr = 0.0105, ra = 1.47; tube3d(f, S2, O, s => { const a = s * Math.PI * 2; return L(Math.cos(a) * rr * Math.cos(ra), capY + 0.0125 + rr + Math.sin(a) * rr, Math.cos(a) * rr * Math.sin(ra)); }, () => 0.0018 * u, (n, s, ph, p) => envCol(n, GILT), { ns: 90, np: 14, ink: 3.6 }); S2.flush(); }
  return { noFx: true };
} });

// ---- BARBED ROSARY (Common: every hero begins each fight with 2 Riposte). A loop of dark polished wooden beads in groups,
// a barbed iron thorn standing out between the groups, a short tail of beads to a small iron cross, one bead stained with
// old blood.
// 3D (rule 7): the rosary lies slack on a table (world x right, y up, z toward us): the loop a closed curve about 12 cm
// across its long way, pulled out of round (a kidney with one side drawn in, its long axis on a falling diagonal), the
// beads resting on the table (their centres at their own radius). Five groups of beads (4, 5, 4, 5, 4), each bead its
// own size (9.7 to 13.6 mm), squash along the cord, tone, wear and grain (bands along its own axis), shaded in soft cel steps; a 1.6 mm cord shows between them. Between the groups,
// five forged thorns stand out of the loop, each a tapering iron spike 1.5 to 2.3 cm long on a wrapped collar, pointing
// out from the loop and a little up, each with one barb turned back near its tip, no two alike in length or angle. From
// the loop's nearest point a tail of three beads runs toward us and right to a small Latin cross (3.4 x 2.4 cm, 3.5 mm
// thick) lying flat, turned 30 degrees off the tail. Pose: camera tilt 50, yaw 0, roll 0, so the loop is a long flat
// shape seen from above at a slant (not a ring seen face-on). The fourth bead of the third group carries a dark red-brown
// stain (dried blood: red only for blood).
// Anchors: every bead, thorn and the tail by arc length along the one loop curve (tangent and outward normal measured
// there); the cross from the tail's end point.
// Layers: everything in one depth-sorted scene (cord slices, beads, thorns, tail), far to near > the cross > bead
// highlights and the stain > rust flakes on the thorns.
def('rl_barbed_rosary', { size: 0.17, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(4001), pose = { yaw: 0, tilt: 50, roll: 0 }, { Cw } = camOf(u, pose), O = q(0.0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = p => Cw(p);
  // the loop: a kidney-shaped closed curve on the table, its long axis falling to the right
  const rot = -0.5, loopRaw = t => { const a = t * Math.PI * 2, r = 1 + 0.16 * Math.sin(2 * a + 0.9) - 0.13 * Math.cos(a - 0.4) + 0.05 * Math.sin(3 * a + 2); const x = Math.cos(a) * 0.05 * r, z = Math.sin(a) * 0.031 * r; return [x * Math.cos(rot) - z * Math.sin(rot) - 0.004, 0, x * Math.sin(rot) + z * Math.cos(rot) - 0.012]; };
  const lp = []; for (let i = 0; i <= 400; i++) lp.push(loopRaw(i / 400)); const A = arcOf(lp), Ltot = A.L;
  const cen = lp.reduce((s, p) => V.add(s, p), [0, 0, 0]).map(v => v / lp.length);
  const at = s => A.at(((s % 1) + 1) % 1), tan = s => V.norm(V.sub(at(s + 0.002), at(s - 0.002))), outN = s => { const t = tan(s); let n = [t[2], 0, -t[0]]; if (V.dot(n, V.sub(at(s), cen)) < 0) n = V.mul(n, -1); return n; };
  // the nearest point of the loop (largest z): the tail leaves from there
  let sJ = 0, zb = -1; for (let i = 0; i < 200; i++) { const p = at(i / 200); if (p[2] + 0.4 * p[0] > zb) { zb = p[2] + 0.4 * p[0]; sJ = i / 200; } }
  const S = scene(), groups = [4, 5, 4, 5, 4], beads = [], thorns = [];
  { let s = 0.006 / Ltot; for (const [gi, nb] of groups.entries()) { thorns.push(sJ + s + 0.004 / Ltot); s += 0.0095 / Ltot; for (let b = 0; b < nb; b++) { const r = (0.0054 + 0.0014 * rn()) * (b === 0 || b === nb - 1 ? 0.9 : 1); s += r / Ltot; beads.push({ s: sJ + s, r, sq: 0.78 + 0.16 * rn(), tone: rn(), stain: gi === 2 && b === 3, worn: rn() }); s += (r + 0.0009 + 0.0005 * rn()) / Ltot; } }
    const k = (1 - 0.004 / Ltot) / s; beads.forEach(b => { b.s = sJ + (b.s - sJ) * k; }); for (let i = 0; i < thorns.length; i++) thorns[i] = sJ + (thorns[i] - sJ) * k; }
  // the cord round the loop (thin, dark), lying on the table between the beads
  const cordC = s => M(V.add(at(s), [0, 0.0035, 0]));
  const CORD = { deep: '#0e0a08', sh: '#241c16', mid: '#3e3228', lit: '#5c4c3e', top: '#76644e' };
  tube3d(f, S, O, s => cordC(s), () => 0.0008 * u, (n) => ramp5(CORD, K.lumOf(n)), { ns: 360, np: 8, ink: 2.2, back: 2, ref: () => [0, -1, 0] });
  // beads: an ellipsoid each, squashed along the cord, polished dark wood (a hard spec, the grain a faint streak)
  const WB = { deep: '#140a06', sh: '#321a0e', mid: '#583620', lit: '#86543a', top: '#b47e54' };
  const beadQ = (c, ax, r, sq, b) => { const e1 = V.norm(ax), e2 = [0, 1, 0], e3 = V.cross(e1, e2), Fb = (th, ph) => V.add(c, V.add(V.mul(e1, Math.cos(th) * r * sq), V.add(V.mul(e2, Math.sin(th) * Math.cos(ph) * r), V.mul(e3, Math.sin(th) * Math.sin(ph) * r))));
    return faceL(Fb, M, 0.12, Math.PI - 0.12, 0, Math.PI * 2, 18, 32, (lc) => V.norm(V.sub(lc, c)), 'bead'); };
  const drawn = [];
  for (const b of beads) { const c = V.add(at(b.s), [0, b.r, 0]), qs = beadQ(c, tan(b.s), b.r, b.sq, b);
    const gax = V.norm([rn() - 0.5, rn() - 0.5, rn() - 0.5]), gph = rn() * 6;
    qs.forEach(qd => { const l = K.lumOf(qd.n), l2 = l * 0.95 + 0.18 * (b.tone - 0.5), cel = [0.3, 0.5, 0.7, 0.86].reduce((t, e) => t + 0.2 * sstep(clamp((l2 - e) / 0.04 + 0.5)), 0.1); let col = ramp5(WB, cel * 0.8 + l2 * 0.2);
      // the wood's grain: growth bands crossing the bead along its own axis (dark lines of different weight)
      const gv = Math.sin(V.dot(V.sub(qd.loc, c), gax) / b.r * 7 + gph + 1.5 * noise3(qd.loc[0] * 900, qd.loc[1] * 900, qd.loc[2] * 900, 4005)); if (gv > 0.75) col = mix(col, '#140804', (gv - 0.75) * 2.2);
      if (b.worn > 0.7 && l > 0.6 && !b.stain) col = mix(col, '#a07858', 0.25);
      if (b.stain) { const sn = noise3(qd.loc[0] * 260, qd.loc[1] * 260, qd.loc[2] * 260, 4003); col = mix(col, '#3a0a06', 0.8 * sstep(clamp((sn - 0.3) / 0.25))); } qd.col = col; });
    const zc = M(c)[2]; drawn.push({ c, b }); S.add(zc + 0.5, () => grp(f, P, qs, 3.6)); }
  // thorns: a wrapped collar on the cord and a tapering forged spike pointing out (and a little up), a barb turned back
  const io = { k: 1 / (0.003 * u), rust: 0.32, seed: 41, dark: 0.4, rustLift: 0.3, ragged: 0.3 };
  const ioT = { k: 1 / (0.0025 * u), rust: 0.55, seed: 43, dark: 0.5, rustLift: 0.15, ragged: 0.4 }, icol = (n, s, ph, p) => mix(ironCol(n, p, ioT), '#140f0c', 0.45);
  const spikes = [];
  thorns.forEach((s, i) => { const base = V.add(at(s), [0, 0.0035, 0]), on = outN(s), tg = tan(s), len = 0.015 + 0.008 * [0.4, 1, 0.1, 0.75, 0.55][i], up = [0.08, 0.16, 0.04, 0.12, 0.2][i], sw = [0.2, -0.25, 0.1, -0.1, 0.3][i];
    const D = V.norm(V.add(V.add(on, V.mul(tg, sw)), [0, up, 0])), tip = V.add(base, V.mul(D, len)), Bd = V.norm(V.add(V.mul(D, -0.82), V.mul(V.norm(V.cross(D, [0, 1, 0])), i % 2 ? 0.58 : -0.58)));
    const bp = V.add(base, V.mul(D, len * 0.72)), btip = V.add(bp, V.add(V.mul(Bd, len * 0.42), [0, 0.0008, 0]));
    const zc = M(base)[2]; spikes.push({ base, tip, D });
    S.add(zc + 0.6, () => { const S2 = scene();
      tube3d(f, S2, O, t => M(V.add(V.add(base, V.mul(tg, (t - 0.5) * 0.0062)), [0, 0, 0])), (t, ph) => 0.0019 * u * (1 + 0.12 * Math.sin(t * 20)), icol, { ns: 24, np: 14, ink: 2.4, ref: () => [0, 0, 1] });
      tube3d(f, S2, O, t => M(V.add(base, V.mul(V.sub(tip, base), t))), (t) => 0.0019 * u * Math.pow(1 - t, 0.75) + 0.0001 * u, icol, { ns: 40, np: 12, ink: 2.8 });
      tube3d(f, S2, O, t => M(V.add(bp, V.mul(V.sub(btip, bp), t))), (t) => 0.0014 * u * (1 - t) + 0.0001 * u, icol, { ns: 20, np: 10, ink: 2.6 });
      S2.flush();
      // a hard edge light down the spike's side toward the key, and along the barb
      { const side = V.norm(V.cross(D, [0, 1, 0])), sg = V.dot(V.sub(M(V.add(base, side)), M(base)), [-0.6, -0.8, 0]) > 0 ? 1 : -1, el = []; for (let t = 0.08; t <= 0.85; t += 0.07) el.push(P(M(V.add(V.add(base, V.mul(V.sub(tip, base), t)), V.add(V.mul(side, sg * 0.0011 * (1 - t)), [0, 0.0012 * (1 - t), 0])))));
        const bl = [P(M(V.add(bp, [0, 0.0009, 0]))), P(M(V.add(V.add(bp, V.mul(V.sub(btip, bp), 0.8)), [0, 0.0006, 0])))];
        f.raw(`<path d="${SO.sm(el, false)}" stroke="#d2d8dc" stroke-width="${SO.w(1.3)}" fill="none" opacity="0.85" stroke-linecap="round"/><path d="${SO.sm(bl, false)}" stroke="#c4cace" stroke-width="${SO.w(1)}" fill="none" opacity="0.75" stroke-linecap="round"/>`); } }); });
  // the tail: three beads from the junction toward us and right, then the cross
  const j0 = at(sJ), tdir = V.norm([0.55, 0, 1]), tailPts = [j0, V.add(j0, V.mul(tdir, 0.012)), V.add(j0, V.add(V.mul(tdir, 0.026), [0.002, 0, 0])), V.add(j0, V.add(V.mul(tdir, 0.04), [-0.001, 0, 0]))];
  const TA = arcOf(crPath(tailPts, 8));
  tube3d(f, S, O, s => M(V.add(TA.at(s), [0, 0.0035, 0])), () => 0.0008 * u, (n) => ramp5(CORD, K.lumOf(n)), { ns: 60, np: 8, ink: 2.2, back: 2 });
  [[0.22, 0.0046, 0.3], [0.5, 0.0041, 0.7], [0.76, 0.0049, 0.5]].forEach(([s, r, tone]) => { const c = V.add(TA.at(s), [0, r, 0]), dd = V.norm(V.sub(TA.at(s + 0.02), TA.at(s - 0.02))), qs = beadQ(c, dd, r, 0.85, {});
    qs.forEach(qd => { qd.col = ramp5(WB, K.lumOf(qd.n) * 0.95 + 0.1 * (tone - 0.5)); }); drawn.push({ c, b: { r } }); S.add(M(c)[2] + 0.5, () => grp(f, P, qs, 3.6)); });
  S.flush();
  // the cross: an iron Latin cross lying flat at the tail's end, turned 30 degrees, 3.5 mm thick, bevelled
  { const ce = V.add(TA.at(1), V.add(V.mul(tdir, 0.017), [0, 0.0018, 0])), ang = Math.atan2(tdir[0], tdir[2]) + 0.52, a = [Math.cos(ang), 0, -Math.sin(ang)], bb = [Math.sin(ang), 0, Math.cos(ang)], c0 = M(ce);
    const Wv = ([x, y, z]) => V.sub(M(V.add(ce, V.add(V.mul(a, x / u), V.add(V.mul(bb, y / u), [0, z / u, 0])))), c0);
    const aw = 0.0028, poly = [[-aw, -0.021], [aw, -0.021], [aw, -0.0005], [0.012, -0.0005], [0.012, 0.005], [aw, 0.005], [aw, 0.013], [-aw, 0.013], [-aw, 0.005], [-0.012, 0.005], [-0.012, -0.0005], [-aw, -0.0005]].map(([x, y]) => [x * u, y * u]);
    // the cord's loop through a hole at the cross's head
    const S3 = scene(), hp = V.add(ce, V.mul(bb, -0.0118)); tube3d(f, S3, O, s => M(V.add(TA.at(0.92 + 0.08 * s * 0), V.add(V.mul(V.sub(hp, TA.at(0.92)), s), [0, 0.0034 + 0.0006 * Math.sin(s * Math.PI), 0]))), () => 0.0008 * u, (n) => ramp5(CORD, K.lumOf(n)), { ns: 20, np: 8, ink: 2 }); S3.flush();
    plate3d(f, P(c0), poly, 0.0035 * u, 0.0009 * u, Wv, (n, kind, fc) => { const p = fc.p[0]; return kind === 'bevel' ? wornEdge(n, p, (n2, p2) => ironCol(n2, p2, io), io.k) : mix(ironCol(n, p, io), envCol(n, { smooth: true, specAt: 0.9, sky: '#5e666e', sky2: '#8a9298', mid: '#2e3438', hor: '#0c0e10', gnd: '#1e2226', gnd2: '#262a2e', spec: '#e0e6ea' }), 0.2); }, { ink: 3.4 });
    // the face's forging and rust: the front face in 0.8 mm cells, each toned by the worn-iron shading at its own point
    // (hammer patches, rust patches), clipped to the face, then rust grain as flakes
    { const fr = inset(poly, 0.0009 * u), cid = SO.clipTo(f, SO.pd(fr.map(([x, y]) => { const v = Wv([x, -y, 0.00175 * u]); return [P(c0)[0] + v[0], P(c0)[1] + v[1]]; }))); let g = '', fl = ''; const nF = V.norm(Wv([0, 0, 1])), cs = 0.0008, ro = Object.assign({}, io, { rng: rn, flakes: 0.14, cluster: true, edgePits: true, rust: 0.4 });
      for (let x = -0.012; x < 0.012; x += cs) for (let y = -0.021; y < 0.013; y += cs) { if (Math.abs(x) > aw + 0.0005 && (y < -0.001 || y > 0.0055)) continue; const cn = [[x, y], [x + cs, y], [x + cs, y + cs], [x, y + cs]].map(([a2, b2]) => { const v = Wv([a2 * u, -b2 * u, 0.00175 * u]); return V.add(c0, v); });
        const pc = V.mul(V.add(cn[0], cn[2]), 0.5), col = ironCol(nF, pc, Object.assign({}, io, { rust: 0.4, dark: 0.35 })), d2 = SO.pd(cn.map(P)); g += `<path d="${d2}" fill="${col}" stroke="${col}" stroke-width="${SO.w(0.8)}"/>`; fl += rustFlakes(cn.map(P), nF, pc, ro); }
      f.raw(`<g ${cid}>${g}${fl}</g>`); }
  }
  // a hard catch-light on each bead (polished), each placed by its own normal toward the key
  { let g = ''; const rc = K.rngOf(4004); for (const { c, b } of drawn) { const pc = P(M(c)), rr = b.r * u * 0.92, k = 0.8 + 0.4 * rc(), p = [pc[0] - rr * (0.3 + 0.12 * rc()), pc[1] - rr * (0.36 + 0.12 * rc())]; g += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(rr * 0.24 * k)}" ry="${f1(rr * 0.15 * k)}" transform="rotate(${f1(-25 - 20 * rc())} ${f1(p[0])} ${f1(p[1])})" fill="#f6e2cc" opacity="${f1((b.stain ? 0.55 : 0.6 + 0.3 * rc()) * 100) / 100}"/>`; }
    f.raw(g); }
  return { noFx: true };
} });

// a laid cord (three strands) whose grooves are drawn as continuous helical ink lines, facet by facet inside the depth
// sort (tube3d's flake hook), so they never stair-step; the strands are shaded smooth with fibre streaks along them
function rope2(f, S, O, pts, R, m, o = {}) {
  const A = arcOf(pts), lay = (o.lay || 0.36 / R), NS = o.ns || Math.max(120, Math.round(A.L / SO.w(0.5))), NP = 48;
  const rad = (s, ph) => { const g = Math.pow((1 + Math.cos(3 * (ph - lay * s * A.L))) / 2, 0.5); return R * (0.84 + 0.16 * g) * (o.rad ? o.rad(s) : 1); };
  const col = (n, s, ph, p) => { const l = K.lumOf(n), g = (1 + Math.cos(3 * (ph - lay * s * A.L))) / 2, fs = noise2((ph - lay * s * A.L) * 6, s * A.L * 0.08, o.seed || 91);
    let c = ramp([[0.12, m.deep], [0.34, m.sh], [0.56, m.mid], [0.8, m.lit], [0.96, mix(m.lit, '#f4f6f4', 0.35)]], l * (0.8 + 0.2 * g));
    c = mix(c, m.groove || m.deep, 0.88 * Math.pow(1 - g, 5)); c = mix(c, fs > 0.5 ? m.lit : m.deep, Math.abs(fs - 0.5) * 0.35); return o.col ? o.col(c, s, p) : c; };
  const flake = (pts2, n, p3, s, ph) => { if (n[2] < 0.05) return ''; const s0 = s - 0.5 / NS, s1 = s + 0.5 / NS, a0 = ph - Math.PI / NP, a1 = ph + Math.PI / NP; let g = '';
    for (let k = 0; k < 3; k++) { const pg = sv => { let v = lay * sv * A.L + (Math.PI + 2 * Math.PI * k) / 3; v = v - Math.floor((v - a0 + Math.PI) / (2 * Math.PI)) * 2 * Math.PI; return v; };
      const g0 = pg(s0), g1 = g0 + lay * (s1 - s0) * A.L; if (Math.max(g0, g1) < a0 || Math.min(g0, g1) > a1) continue;
      const clipT = (g) => clamp((g - a0) / (a1 - a0)), t0 = clamp(g0 <= a0 ? (a0 - g0) / (g1 - g0 || 1e-9) : 0), t1 = clamp(g1 >= a1 ? (a1 - g0) / (g1 - g0 || 1e-9) : 1);
      const bil = (uu, vv) => [0, 1].map(j => pts2[0][j] * (1 - uu) * (1 - vv) + pts2[1][j] * uu * (1 - vv) + pts2[2][j] * uu * vv + pts2[3][j] * (1 - uu) * vv);
      const A2 = bil(t0, clipT(g0 + (g1 - g0) * t0)), B2 = bil(t1, clipT(g0 + (g1 - g0) * t1));
      g += `<path d="M${f1(A2[0])} ${f1(A2[1])} L${f1(B2[0])} ${f1(B2[1])}" stroke="${m.groove || '#14100c'}" stroke-width="${SO.w(o.gw || 1.6)}" stroke-linecap="round" opacity="0.75"/>`; }
    return g; };
  return tube3d(f, S, O, A.at, rad, col, { ns: NS, np: NP, ref: o.ref || (() => [0, 0, 1]), ink: o.ink || 4, dz: o.dz, flake });
}

// an overhand knot lying flat on a table, in world metres: centre c, axis a (unit, in the table plane), size s; the
// trefoil's wide sweep lies along the table (across the axis), its over-and-under along the vertical. dbl > 1 draws the
// knot pulled longer (a double overhand). Returns the centre line from entry to exit.
function flatKnot(c, a, s, dbl = 1, n = 110) { const up = [0, 1, 0], b1 = V.norm(V.cross(a, up)), out = [];
  for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2 * dbl + 0.55, x = Math.sin(t) + 2 * Math.sin(2 * t), y = Math.cos(t) - 2 * Math.cos(2 * t), z = -Math.sin(3 * t), st = (i / n - 0.5) * 6;
    out.push(V.add(c, V.add(V.add(V.mul(b1, x * s * 0.21), V.mul(up, z * s * 0.2)), V.mul(a, y * s * 0.1 + st * s * 0.09 * (dbl > 1 ? 1.4 : 1))))); }
  return out; }

// ---- KNOTTED CORD (Uncommon: every hero begins each fight with 1 more Grit). A greyed buff hemp penitent's cord doubled over
// at an open loop, five knots tied down the doubled run, the two tails parting below the last, three small knots in a line
// along the long tail, an old blood stain on the third knot. Laid out as the old in-game icon is (its identity): the open
// loop at the upper left, the knotted run falling to the lower right, a short tail dropping away and a long knotted tail
// running on.
// 3D (rule 7): a three-strand hemp cord 8 mm across (greyed buff, cooler than new hemp, so it reads apart from the
// hangman's golden noose) lying slack on a table (world x right, y up, z toward us), seen from above (tilt 55, yaw 0,
// roll 0). The layout is planned in picture units (1 unit = 0.4 mm on the table, z stretched by 1/sin 55 so the picture
// keeps the planned shape) from the first knot: the doubled run along d (falling right) with five single overhand knots
// at a pitch of about 12 cord radii, so each gap is about as long as a knot and shows the two strands side by side
// (a narrow dark gap between them, never twisting round each other: F10); each knot lies flat, its wide sweep across the run, about 7.7
// radii wide, so the strand pair is about 60% of its width; sizes and spacing vary. Before the first knot the bend makes an
// open teardrop loop pointing up and a little left, its hole about 55 units across. After the fifth knot the tails part:
// a short one dropping away down-left, a long one running on down-right with three small knots of different size in a line
// along it. Both ends fray. The knots are pulled tight and handled, a little greyer than the strands. The third knot holds a patchy red-brown stain (old blood), its strands and grooves showing.
// The lay: three strands with dark helical grooves (rope2: the groove darkened in the strand colour and a continuous
// groove line per facet), about 1.2 cord diameters between grooves.
// Anchors: the knot centres on the run line; each strand offset across the run by the cord's radius; each knot centred
// on its point, its axis the run's direction; the loop from the first knot's entry, the tails from the fifth knot's exit;
// the small knots by arc length along the long tail.
// Layers: contact shadows on the table (soft, under every run) > one depth-sorted scene: strands, loop, tails and knots
// (knots drawn over the strands' tucked ends) > frayed fibres at the two ends.
def('rl_knotted_cord', { size: 0.21, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(4101), pose = { yaw: 0, tilt: 55, roll: 0 }, { Cw } = camOf(u, pose), O = q(0.0, 0.035), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = p => Cw(p), sc = 0.0004, rcU = 15, rc = rcU * sc, S = scene();
  // picture units -> table metres (x right, z toward us, stretched so the plan keeps its shape through the tilt)
  const T = ([px, py], h = rc) => [(px - 190) * sc, h, (py - 230) * sc / Math.sin(55 * Math.PI / 180)];
  const HEMPG = { deep: '#4c4e52', sh: '#7c8086', mid: '#a0a4a8', lit: '#c2c6ca', top: '#d8dce0', groove: '#2e3034' };
  const ropeC = (pts, R, sd, tint) => rope2(f, S, O, pts.map(p => M(p)), R * u, HEMPG, { seed: sd, ink: 2.6, lay: 0.85 / (R * u), col: tint, gw: 1.5 });
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k], nrm2 = v => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };
  // the run: five knots along d, uneven pitch and size
  const d = nrm2([1, 0.74]), n = [-d[1], d[0]], K0 = [0, 0], pitch = 9.6 * rcU, steps = [1.0, 0.94, 1.08, 0.98], ks = [1.0, 1.08, 0.94, 1.04, 0.97];
  // the run curves: its direction turns 11 degrees further down at each knot (a slack curve, like the old icon)
  const dirAt = i => { const a = Math.atan2(d[1], d[0]) + (i - 1.5) * 8 * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };
  const kc = [K0]; steps.forEach((m, i) => { kc.push(add(kc[i], dirAt(i + 0.5), pitch * m)); });
  const kHalf = k => 3.5 * rcU * k;   // half a knot's length along the run (where the strands tuck in)
  // the two strands between knots, side by side and touching
  for (let i = 0; i < 4; i++) { const a = add(kc[i], dirAt(i), kHalf(ks[i]) * 0.8), b = add(kc[i + 1], dirAt(i + 1), -kHalf(ks[i + 1]) * 0.8), dd = dirAt(i + 0.5), n = [-dd[1], dd[0]];
    for (const sd of [-1, 1]) { const pts = []; for (let j = 0; j <= 12; j++) { const t = j / 12, w = 1.36 + 0.06 * Math.sin(t * 5 + i + sd); pts.push(T(add(add(a, [b[0] - a[0], b[1] - a[1]], t), n, sd * rcU * w))); } ropeC(pts, rc, 11 + i * 2 + (sd > 0 ? 1 : 0)); } }
  // the loop: an open teardrop from the first knot's entry, its axis up and a little left, hole about 55 units across
  const B0 = add(kc[0], dirAt(0), -kHalf(ks[0]) * 0.75), ax = nrm2([-0.32, -1]), nx = [-ax[1], ax[0]], Lp = 205, Wl = 96;
  const loopPts = []; for (let j = 0; j <= 48; j++) { const a = j / 48 * Math.PI * 2, along = (1 - Math.cos(a)) / 2 * Lp, shape = 0.75 + 0.25 * Math.pow((1 - Math.cos(a)) / 2, 0.7), side = Wl * Math.sin(a) * shape;
    const pd = add(add(B0, ax, along), nx, side), end = add(B0, n, rcU * Math.cos(a / 2)); const t = Math.min(1, along / 40); loopPts.push(T([end[0] * (1 - t) + pd[0] * t, end[1] * (1 - t) + pd[1] * t])); }
  ropeC(loopPts, rc, 31);
  // the knots, flat on the table, axis along the run; the third stained
  const stain = (c, s2, p) => { const g = noise3(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05, 4102) * 0.6 + noise3(p[0] * 0.09, p[1] * 0.09, p[2] * 0.09, 4103) * 0.4; return g > 0.44 ? mix(c, mix('#5a1c10', c, 0.15), clamp((g - 0.44) * 3.5) * 0.8) : c; };
  const dW = V.norm([d[0], 0, d[1] / Math.sin(55 * Math.PI / 180)]);
  // the knots are pulled tight and handled: a little greyer than the strands
  const knotT = c2 => mix(c2, '#4c5056', 0.55);
  const dWi = i => { const q2 = dirAt(i); return V.norm([q2[0], 0, q2[1] / Math.sin(55 * Math.PI / 180)]); };
  kc.forEach((c, i) => { const a = rotAx(dWi(i), [0, 1, 0], 0.18 * (rn() - 0.5)); ropeC(flatKnot(T(c, rc * 1.05), a, 5.5 * rc * ks[i]), rc * 1.2, 41 + i, i === 2 ? (c2, s2, p) => stain(knotT(c2), s2, p) : knotT); });
  // the tails from the fifth knot's exit: a short one dropping down-left, a long one running on with three small knots
  const E = add(kc[4], dirAt(4), kHalf(ks[4]) * 0.75), n4 = [-dirAt(4)[1], dirAt(4)[0]];
  const tailA = crPath([add(E, n4, rcU), add(E, [-14, 30]), add(E, [-44, 62]), add(E, [-82, 90]), add(E, [-112, 104])].map(pp => T(pp)), 10);
  const tailB = crPath([add(E, n4, -rcU), add(E, [32, 16]), add(E, [70, 40]), add(E, [106, 70]), add(E, [134, 104])].map(pp => T(pp)), 12);
  ropeC(tailA, rc * 0.98, 51);
  const TB = arcOf(tailB), small = [[0.38, 0.66], [0.62, 0.58], [0.85, 0.52]];
  { let s0 = 0; for (const [sk, sz] of small) { const half = 3.2 * rcU * sz * sc / TB.L * 0.8, pts = []; for (let s2 = s0; s2 <= sk - half; s2 += 0.01) pts.push(TB.at(s2)); if (pts.length > 1) ropeC(pts, rc * 0.98, 61 + sk * 10); s0 = sk + half;
      const c = TB.at(sk), a = V.norm(V.sub(TB.at(sk + 0.01), TB.at(sk - 0.01))); ropeC(flatKnot(c, a, 5.6 * rc * sz * 1.1), rc * 1.08, 71 + sk * 10, knotT); }
    const pts = []; for (let s2 = s0; s2 <= 1.0001; s2 += 0.01) pts.push(TB.at(Math.min(1, s2))); ropeC(pts, rc * 0.98, 81); }
  // contact shadows (drawn first: a raw group placed before the scene's items)
  { const sid = blurF(f, SO.w(6), 'cs'), runs = [[...kc.map(c => T(c, 0))], loopPts, tailA, tailB]; let g = '';
    for (const r2 of runs) g += `<path d="${SO.sm(r2.map(p => P(M([p[0] + 0.0012, 0, p[2] + 0.0018]))), false)}" stroke="#0e0a06" stroke-width="${f1(rc * u * (r2.length === 5 ? 5 : 2.8))}" fill="none" stroke-linecap="round" opacity="0.55" filter="url(#${sid})"/>`;
    S.add(-1e9, () => f.raw(g)); }
  S.flush();
  // frayed ends: loose fibres splaying from each tail's end, each its own length and turn (F32)
  for (const [tl, ln] of [[tailA, 16], [tailB, 20]]) { const e = tl[tl.length - 1], dv = V.norm(V.sub(e, tl[tl.length - 3])), pe = P(M(e)), pd = V.sub(P(M(V.add(e, V.mul(dv, 0.01)))), pe), pl = Math.hypot(pd[0], pd[1]), dx = pd[0] / pl, dy = pd[1] / pl, b = [];
    for (let i = 0; i < 14; i++) { const o = (i / 13 - 0.5) * rc * u * 1.8; b.push([pe[0] - dy * o - dx * SO.w(4), pe[1] + dx * o - dy * SO.w(4), dx + (rn() - 0.5) * 0.8, dy + (rn() - 0.5) * 0.8]); }
    f.raw(fibres(rn, b, SO.w(ln), ['#3a3c40', '#8e9296', '#b8bcc0', '#5c6064'], 1.5)); }
  return { noFx: true };
} });

// ---- WARDING SALT (Uncommon: every hero gains 1 Ward at the start of each round). A small unbleached linen pouch lying on
// its side, a twine drawstring at its gathered neck, coarse grey-white salt poured from its mouth in a broken warding
// line across the table (never a full circle).
// 3D (rule 7): a linen pouch 9.5 cm long lying on a table (world x right, y up, z toward us), its axis pointing right
// and a little away (so its mouth is seen from the side, never as a dark hole face-on); its body sags (section squashed
// to 0.74, flattened where it rests), soft folds along it, gathers pulled into the neck by the drawstring (creases of
// different depth), the slack mouth beyond the neck a frill in soft folds (a crease down each valley). The twine is tied round the neck in an overhand knot on top, its two
// ends trailing to the table. Salt spills out of the mouth in a low heap and runs on as a low ridge (about 1.7 cm wide, up to 4 mm
// high) round in front of the pouch, an arc of about 140 degrees about a point in front of it, thinning to loose grains
// at two breaks and at its far end. Pose: tilt 38, yaw 0, roll -4. The salt is shaded by its own normals (a lit crest,
// a cool shade along its foot) with coarse crystals as ink-grain flecks (pale facets with a dark lower side), cool grey
// pre-compensated for the warm grade.
// Anchors: the pouch from its axis (its foot on the table); the neck and the drawstring at the profile's narrowest point;
// the heap at the mouth's lip; the ridge along one curve whose start is the heap.
// Layers: contact shadows on the table > salt ridge's far part > pouch (ink, faces) > throat > frill and its creases >
// drawstring, its tails and knot > heap at the mouth (slumping from the lip onto the table) > ridge's near part > crystals and loose grains.
def('rl_warding_salt', { size: 0.19, Yc: 0.04, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(4201), pose = { yaw: 0, tilt: 38, roll: -4 }, { Cw } = camOf(u, pose), O = q(0.0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]], M = p => Cw(p);
  const base = [-0.068, 0, -0.022], d = V.norm([0.95, 0, -0.32]), b1 = V.norm(V.cross(d, [0, 1, 0])), up = [0, 1, 0], Lp = 0.095, xn = 0.074;
  const prof = curve([[0, 0.004], [0.006, 0.019], [0.016, 0.028], [0.032, 0.032], [0.05, 0.03], [0.064, 0.022], [0.074, 0.0115], [0.08, 0.014], [0.088, 0.021], [0.095, 0.024]]);
  const sq = 0.74, rr = (x, ph) => { const neck = Math.exp(-Math.pow((x - xn) / 0.012, 2)), frill = x > xn ? clamp((x - xn) / 0.012) : 0;
    return prof(x) * (1 - 0.13 * neck * Math.pow(Math.abs(Math.sin(5 * ph + 1.3 * noise2(ph, x * 40, 4202))), 1.5) + 0.05 * (noise2(ph * 2, x * 50, 4203) - 0.5) + frill * (0.2 * Math.pow(Math.abs(Math.sin(3.5 * ph + 1.6 * noise2(ph * 2, 1, 4204))), 0.7) - 0.08) - 0.1 * frill * Math.max(0, Math.sin(ph))); };
  const pt = (x, ph) => { const r = rr(x, ph), s = Math.sin(ph), ys = s < 0 ? s * 0.55 : s; return V.add(base, V.add(V.mul(d, x), V.add(V.mul(b1, Math.cos(ph) * r), V.mul(up, (ys + 0.55) * r * sq + 0.0006)))); };
  const ctr = x => V.add(base, V.add(V.mul(d, x), V.mul(up, 0.55 * prof(x) * sq)));
  const LIN = { deep: '#2e2a24', sh: '#6a6456', mid: '#9c9480', lit: '#c4bca4', top: '#ddd6c0' };
  const body = faceL(pt, M, 0, xn + 0.004, 0, Math.PI * 2, 90, 72, (lc) => V.norm(V.sub(lc, ctr(clamp(V.dot(V.sub(lc, base), d), 0, Lp)))), 'body');
  const frill = faceL(pt, M, xn, Lp, 0, Math.PI * 2, 20, 72, (lc) => V.norm(V.sub(lc, ctr(clamp(V.dot(V.sub(lc, base), d), 0, Lp)))), 'frill');
  const ccol = (qd) => { if (qd.tag === 'frill') { const l = K.lumOf(qd.n); return qd.n[2] < 0 ? mix(ramp5(LIN, 0.3 + 0.25 * K.lumOf(V.mul(qd.n, -1))), '#1a140e', 0.35) : ramp5(LIN, l * 0.95 + 0.03); } const l = K.lumOf(qd.n), pc = qd.loc; let c = ramp5(LIN, l * 0.92 + 0.06); const g = noise3(pc[0] * 400, pc[1] * 400, pc[2] * 400, 4205); c = mix(c, g > 0.5 ? '#e6e0cc' : '#3a342a', Math.abs(g - 0.5) * 0.2); const x = V.dot(V.sub(pc, base), d); if (x < 0.01) c = mix(c, '#5a5040', 0.15); return c; };
  body.forEach(qd => { qd.col = ccol(qd); }); frill.forEach(qd => { qd.col = ccol(qd); });
  // the salt: one curve on the table from the mouth's lip round in front of the pouch; its height along it (two breaks)
  const lip = ctr(Lp - 0.004), arcC = [-0.006, 0, 0.012], R0 = Math.hypot(lip[0] - arcC[0], lip[2] - arcC[2]) * 0.98, a0 = Math.atan2(lip[2] - arcC[2], lip[0] - arcC[0]);
  const sC = s => { const a = a0 + s * 2.45, R = R0 * (1 + 0.1 * Math.sin(s * 5) + 0.05 * (noise2(s * 6, 1, 4206) - 0.5)) * (1 - 0.06 * s); return [arcC[0] + Math.cos(a) * R * 1.12, 0, arcC[2] + Math.sin(a) * R * 0.95]; };
  const brk = s => { let k = 1; for (const [c, w] of [[0.37, 0.035], [0.66, 0.028]]) k *= 1 - Math.exp(-Math.pow((s - c) / w, 4)); return k * (s > 0.9 ? Math.max(0, 1 - (s - 0.9) / 0.1) : 1); };
  const H = s => 0.0036 * (0.7 + 0.6 * noise2(s * 9, 2, 4207)) * Math.sqrt(brk(s)) * (s < 0.05 ? 0.5 + s * 10 : 1);
  const Wd = s => (0.0085 + 0.002 * noise2(s * 7, 3, 4208)) * Math.sqrt(brk(s)) * (1 + 0.45 * (noise2(s * 60, 5, 4212) - 0.5));
  const nrmS = s => { const t = V.norm(V.sub(sC(s + 0.002), sC(s - 0.002))); return [-t[2], 0, t[0]]; };
  const ridgeP = (s, v) => { const c = sC(s), n = nrmS(s), h = H(s) * Math.pow(Math.max(0, 1 - v * v), 1.6) * (1 + 0.5 * (noise2(s * 80, v * 5, 4209) - 0.5)); return V.add(c, V.add(V.mul(n, v * Wd(s)), [0, h, 0])); };
  const ridge = faceL(ridgeP, M, 0.0, 1, -1, 1, 260, 10, () => [0, 1, 0], 'salt');
  const SALT = { deep: '#3a4248', sh: '#6e7880', mid: '#a2acb4', lit: '#d0d8de', top: '#f2f5f7' };
  ridge.forEach(qd => { const l = K.lumOf(qd.n); qd.col = mix(ramp5(SALT, l * 0.92), '#5a646a', 0.4 * Math.pow(Math.abs(qd.b), 3)); });
  for (let i = ridge.length - 1; i >= 0; i--) if (brk(ridge[i].a) < 0.08) ridge.splice(i, 1);
  // the heap at the mouth: a low mound on the table spilling out of the lip
  // the heap: a low grainy mound slumping out of the mouth onto the table; its outline broken by fine-scale noise (never a
  // smooth polygon), its crest highest near the lip, its foot running out thin
  const hc = V.add(V.add(ctr(Lp + 0.004), [0, -0.55 * prof(Lp) * sq, 0]), V.mul(b1, 0.006)), Rh = a => 0.021 * (1 + 0.16 * Math.sin(3 * a + 1) + 0.22 * (noise2(a * 4, 1, 4210) - 0.5) + 0.16 * (noise2(a * 13, 2, 4213) - 0.5)),
    heapP = (a, rr2) => { const R = Rh(a), lean = Math.cos(a - Math.PI) * 0.25, h = 0.0085 * (1 + lean) * Math.pow(Math.max(0, 1 - rr2 * rr2), 1.15) * (1 + 0.35 * (noise2(a * 6, rr2 * 7, 4211) - 0.5)); return V.add(hc, [Math.cos(a) * R * rr2, h, Math.sin(a) * R * rr2 * 0.9]); };
  const heap = faceL(heapP, M, 0, Math.PI * 2, 0, 1, 160, 18, () => [0, 1, 0], 'heap');
  heap.forEach(qd => { const l = K.lumOf(qd.n), cel = [0.45, 0.7].reduce((t, e) => t + 0.3 * sstep(clamp((l - e) / 0.06 + 0.5)), 0.25); qd.col = mix(ramp5(SALT, cel * 0.75 + l * 0.2), '#4a545a', 0.55 * Math.pow(qd.b, 2.5)); });
  const farR = ridge.filter(qd => qd.p[0][2] < M(hc)[2] - 4), nearR = ridge.filter(qd => qd.p[0][2] >= M(hc)[2] - 4);
  // contact shadows on the table: under the pouch's resting side, under the heap and along the ridge (soft, a little
  // down-right of each, away from the key)
  { const sid = blurF(f, SO.w(7), 'ct'), foot = []; for (let i = 0; i <= 30; i++) { const x = Lp * i / 30, r0 = prof(x) * 0.85; foot.push(V.add(base, V.add(V.mul(d, x), V.mul(b1, r0)))); }
    for (let i = 30; i >= 0; i--) { const x = Lp * i / 30, r0 = prof(x) * 0.85; foot.push(V.add(base, V.add(V.mul(d, x), V.mul(b1, -r0)))); }
    const sh = foot.map(p => P(M([p[0] + 0.003, 0, p[2] + 0.004]))), rp = []; for (let i = 0; i <= 80; i++) { const s2 = i / 80; if (brk(s2) < 0.1) { rp.push(null); continue; } const c = sC(s2), nn = nrmS(s2), side = V.dot(nn, [0.3, 0, 1]) > 0 ? 1 : -1; rp.push(P(M([c[0] + 0.002 + nn[0] * side * Wd(s2) * 0.7, 0, c[2] + 0.004 + nn[2] * side * Wd(s2) * 0.7]))); }
    let g = `<path d="${SO.sm(sh)}" fill="#0c0804" opacity="0.6" filter="url(#${sid})"/>`; const hs = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, p = heapP(a, 1); hs.push(P(M([p[0] + 0.002, 0, p[2] + 0.003]))); } g += `<path d="${SO.sm(hs)}" fill="#0c0804" opacity="0.5" filter="url(#${sid})"/>`;
    let run = []; const fl = () => { if (run.length > 1) g += `<path d="${SO.sm(run, false)}" stroke="#0c0804" stroke-width="${SO.w(13)}" fill="none" stroke-linecap="round" opacity="0.8" filter="url(#${sid})"/>`; run = []; }; for (const q2 of rp) { if (!q2) fl(); else run.push(q2); } fl(); f.raw(g); }
  grp(f, P, farR, 1.6);
  grp(f, P, body, 9);
  // the throat: the dark inside of the bag seen past the frill (on the side away from us), then the frill
  { const ring = []; for (let i = 0; i < 36; i++) ring.push(P(M(pt(xn + 0.002, i / 36 * Math.PI * 2)))); f.raw(`<path d="${SO.sm(ring)}" fill="#120e0a" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }
  grp(f, P, frill, 6, -2);
  // the frill's folds: a crease down each valley (dark, each its own length) and a lit crest line on two of them
  { let g = ''; for (let k2 = 0; k2 < 7; k2++) { const ph = (k2 + 0.3) / 3.5 * Math.PI - 1.6 * 0.3 + 0.2 * Math.sin(k2 * 2); const pts = []; for (let x = xn + 0.003; x <= Lp - 0.001 - 0.004 * (k2 % 3); x += 0.001) pts.push(P(M(pt(x, ph)))); g += `<path d="${SO.sm(pts, false)}" stroke="#3a3228" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.55" stroke-linecap="round"/>`; }
    f.raw(`<g ${clipQ(f, P, frill)}>${g}</g>`); }
  // linen weave grain and soft fold lines (each its own length) on the body
  grainOn(f, body.filter(qd => qd.n[2] > 0.02), P, { freq: 0.6, amt: 0.16, amtL: 0.1, seed: 11 });
  { let g = ''; for (let m = 0; m < 7; m++) { const ph = 0.6 + rn() * 2.4, x0 = 0.01 + rn() * 0.03, x1 = Math.min(xn - 0.004, x0 + 0.02 + rn() * 0.03), pts = []; for (let x = x0; x <= x1; x += 0.002) pts.push(P(M(pt(x, ph + 0.15 * Math.sin(x * 80 + m)))));
      g += `<path d="${SO.sm(pts, false)}" stroke="#4a4236" stroke-width="${SO.w(1 + rn() * 1.2)}" fill="none" opacity="${f1((0.3 + 0.3 * rn()) * 100) / 100}" stroke-linecap="round"/>`; }
    f.raw(`<g ${clipQ(f, P, body)}>${g}</g>`); }
  // the drawstring: twine round the neck, a knot on top, two ends trailing down onto the table
  { const S = scene(), TW = { deep: '#2a2016', sh: '#5a4632', mid: '#8a7050', lit: '#b49870' }, rN = prof(xn) * 1.02 + 0.0016;
    const ringP = s => { const ph = s * Math.PI * 2; return M(V.add(ctr(xn), V.add(V.mul(b1, Math.cos(ph) * rN), V.mul(up, Math.sin(ph) * rN * sq)))); };
    cord(f, S, O, Array.from({ length: 81 }, (_, i) => ringP(i / 80)), 0.0016 * u, TW, { seed: 21, ink: 2.4 });
    const kn = V.add(ctr(xn), V.mul(up, rN * sq + 0.001)), e1 = [V.add(kn, [0.004, 0.002, 0.006]), V.add(kn, [0.012, -0.004, 0.014]), V.add(kn, [0.016, -kn[1] + 0.0016, 0.028]), [kn[0] + 0.03, 0.0016, kn[2] + 0.034]], e2 = [V.add(kn, [-0.002, 0.002, 0.006]), V.add(kn, [-0.004, -0.006, 0.016]), [kn[0] - 0.008, 0.0016, kn[2] + 0.03], [kn[0] - 0.004, 0.0016, kn[2] + 0.046]];
    const T1 = crPath([kn, ...e1], 8).map(M), T2 = crPath([kn, ...e2], 8).map(M); cord(f, S, O, T1, 0.0015 * u, TW, { seed: 22, ink: 2.4 }); cord(f, S, O, T2, 0.0015 * u, TW, { seed: 23, ink: 2.4 });
    // the knot: an overhand tied in the twine where its ends cross on top of the neck, lying along the neck's ring
    cord(f, S, O, flatKnot(V.add(kn, [0, 0.0008, 0]), b1, 0.0016 * 3.2).map(M), 0.0017 * u, TW, { seed: 24, ink: 2.4 }); S.flush();
    for (const T of [T1, T2]) { const e = T[T.length - 1], p2 = T[T.length - 3], pe = P(e), pd = [e[0] - p2[0], e[1] - p2[1]], l = Math.hypot(...pd) || 1; f.raw(fibres(rn, Array.from({ length: 6 }, () => [pe[0], pe[1], pd[0] / l, pd[1] / l]), SO.w(9), ['#5a4632', '#b49870'], 1.1)); } }
  { const vis = heap.filter(qd => qd.n[2] > -0.02).sort((a, b) => a.z - b.z); let g = ''; for (const qd of vis) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}"/>`; f.raw(g);
    // the heap's foot broken into grains: many small flecks round its outline, inside and out, each its own size
    let fg = ''; for (let i = 0; i < 260; i++) { const a = rn() * Math.PI * 2, rr2 = 0.86 + 0.5 * rn() * rn(), p = rr2 <= 1 ? heapP(a, rr2) : V.add(hc, [Math.cos(a) * Rh(a) * rr2, 0.0003, Math.sin(a) * Rh(a) * rr2 * 0.9]), c = P(M(p)), sz = SO.w(0.9 + 1.8 * rn() * rn()), ro = rn() * 3;
      const sh = Array.from({ length: 5 }, (_, k) => { const an = k / 5 * Math.PI * 2 + ro, q2 = sz * (0.6 + 0.6 * rn()); return [c[0] + Math.cos(an) * q2, c[1] + Math.sin(an) * q2 * 0.8]; });
      fg += `<path d="${SO.pd(sh.map(([x, y]) => [x + sz * 0.35, y + sz * 0.45]))}" fill="#2e363a" opacity="0.55"/><path d="${SO.pd(sh)}" fill="${rn() < 0.55 ? '#f4f6f8' : '#b4bcc2'}"/>`; }
    f.raw(fg); }
  grp(f, P, nearR, 1.6);
  // crystals: coarse grains as ink flecks over the heap and the ridge (pale facets with a dark lower side), and loose
  // grains scattered at the breaks and the far end
  { let g = ''; const fleck = (p, s) => { const rot = rn() * Math.PI, sh = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * Math.PI * 2 + rot, rr2 = s * (0.6 + 0.6 * rn()); return [p[0] + Math.cos(a) * rr2, p[1] + Math.sin(a) * rr2 * 0.8]; });
      return `<path d="${SO.pd(sh.map(([x, y]) => [x + s * 0.35, y + s * 0.45]))}" fill="#3a4246" opacity="0.6"/><path d="${SO.pd(sh)}" fill="${rn() < 0.6 ? '#ffffff' : '#c2cace'}"/>`; };
    for (const qs of [heap, ridge]) for (const qd of qs) { if (qd.n[2] < 0.2 || rn() > 0.5) continue; const c = P(qd.p[0]); g += fleck([c[0] + (rn() - 0.5) * SO.w(4), c[1] + (rn() - 0.5) * SO.w(3)], SO.w(1.2 + rn() * 1.8)); }
    for (let i = 0; i < 150; i++) { const s = rn(), side = rn() < 0.5 ? -1 : 1, v = side * (0.8 + 0.7 * rn()), p = V.add(sC(s), V.mul(nrmS(s), v * Wd(s) + side * 0.001)); if (brk(s) < 0.3) continue; g += fleck(P(M(p)), SO.w(0.9 + rn() * 1.5)); }
    for (let i = 0; i < 40; i++) { const a = rn() * Math.PI * 2, rr2 = 0.95 + 0.5 * rn(), p = heapP(a, Math.min(1, rr2)), q2 = V.add(p, [Math.cos(a) * 0.002 * (rr2 - 1) * 10, 0, Math.sin(a) * 0.002 * (rr2 - 1) * 10]); g += fleck(P(M(q2)), SO.w(0.9 + rn() * 1.5)); }
    for (const [c, w, n] of [[0.37, 0.05, 12], [0.66, 0.04, 9], [0.95, 0.06, 14]]) for (let i = 0; i < n; i++) { const s = c + (rn() - 0.5) * w * 2, p = V.add(sC(s), V.mul(nrmS(s), (rn() - 0.5) * 0.012)), pp = P(M(p)); g += fleck(pp, SO.w(1.3 + rn() * 1.8)); }
    f.raw(g); }
  return { noFx: true };
} });

// ---- BEGGAR'S BOWL (Uncommon: gain 40% more gold; heroes gain 10% more stress). A greasy dark turned wooden bowl,
// cracked and mended with three iron staples, a chip out of its rim. Look change: no foot (a
// beggar's round-bottomed bowl) and rocked over on its round bottom, seen from low, so its mouth is a narrow canted
// ellipse with the lit inner wall in it, never a ring round a dark centre; it reads apart from the alms dish (shallow
// brass, level) and the scrying bowl (green stone, footed, upright).
// 3D (rule 7): a bowl turned from one piece of side-grain wood, 13.3 cm across and 5.35 cm deep, walls 6 mm thick, a
// rounded rim, a round bottom (no foot). It lies rocked 16 degrees over to the right on its bottom (rotated about the
// view's depth axis, then 5 degrees away from us), the lowest point of its outside touching the table. Pose: yaw -18, tilt
// 17. A crack runs from the rim down the outside at the front left, on the lit side (an open gap, its far wall lit: F16), wandering, closing 78%
// of the way down; three flat iron staples cross it, each its own length, slant and height, their ends driven into the
// wood (dark holes), rust in flakes. A V-shaped chip is broken out of the rim at the back left, raw paler wood showing.
// The grain runs across the bowl (one direction, never rings round its centre); grease darkens it and gives it a soft
// sheen on the lit side. The two lead tokens of the old icon are left out: from this low camera (needed so the
// mouth is never a ring round a centre) the floor cannot be seen, and tokens anywhere else read as floating buttons.
// Anchors: the bowl from its axis and profile (outer, lip, inner) with the rocking pose; the crack and the staples on the
// outer surface by (angle, height); the chip on the lip by angle.
// Layers: bowl (ink, faces by depth) > the inside again, softened, three cel bands, a grease sheen on the lit far wall, faint
// turning arcs > the near outside and lip again > cross grain on the outside >
// the near rim's ink line > crack > staples (holes, contact shadow, bar along the wall's curve, ends dark where they bend
// into the holes, lit upper edge, rust flecks).
def('rl_beggars_bowl', { size: 0.15, Yc: 0.035, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(4301), pose = { yaw: -18, tilt: 17, roll: 0 }, { Cw } = camOf(u, pose), O = q(0.0, 0.028), P = p => [O[0] + p[0], O[1] + p[1]];
  const prof = crPath([[0, 0], [0.02, 0.0025], [0.04, 0.01], [0.055, 0.022], [0.0628, 0.036], [0.0655, 0.0495]], 8)
    .concat(crPath([[0.0655, 0.0495], [0.0662, 0.0522], [0.0642, 0.0535], [0.0612, 0.0528], [0.0598, 0.0502]], 4).slice(1))
    .concat(crPath([[0.0598, 0.0502], [0.0568, 0.037], [0.049, 0.0236], [0.035, 0.0135], [0.018, 0.009], [0, 0.0078]], 8).slice(1));
  const PA = arcOf(prof), sLip0 = PA.L ? 0 : 0;
  // where along the profile (0..1) the lip begins and ends
  const cum = [0]; for (let i = 1; i < prof.length; i++) cum.push(cum[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
  const iL0 = 8 * 5, sA = cum[iL0] / PA.L, sB = cum[iL0 + 4] / PA.L;
  const rock = 16 * Math.PI / 180, toward = -5 * Math.PI / 180;
  const R3 = ([x, y, z]) => { const x1 = x * Math.cos(rock) + y * Math.sin(rock), y1 = -x * Math.sin(rock) + y * Math.cos(rock), y2 = y1 * Math.cos(toward) - z * Math.sin(toward), z2 = y1 * Math.sin(toward) + z * Math.cos(toward); return [x1, y2, z2]; };
  // the chip: the lip pulled down in a V at the back left (th about 3.6)
  const thC = 3.75, chip = (th) => { const d = Math.atan2(Math.sin(th - thC), Math.cos(th - thC)); return Math.max(0, 1 - Math.abs(d) / 0.16); };
  const loc0 = (th, s) => { let [r, y] = PA.at(s); const c = chip(th); if (c > 0 && y > 0.044) { y -= 0.011 * c * clamp((y - 0.044) / 0.0095); r += 0; } return [Math.cos(th) * r, y, Math.sin(th) * r]; };
  let ymin = 1e9; for (let i = 0; i < 72; i++) for (let j = 0; j <= 20; j++) ymin = Math.min(ymin, R3(loc0(i / 72 * Math.PI * 2, j / 20 * sA))[1]);
  const L = (th, s) => { const p = R3(loc0(th, s)); return [p[0], p[1] - ymin, p[2]]; }, M = p => Cw(p);
  // analytic outward normal from the profile (the right-hand normal of its direction), rocked
  const nL = (th, s) => { const a = PA.at(Math.max(0, s - 0.002)), b = PA.at(Math.min(1, s + 0.002)), dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1, nr = dy / l, ny = -dr / l; return V.norm(R3([Math.cos(th) * nr, ny, Math.sin(th) * nr])); };
  const sw = psurf((th, s) => M(L(th, s)), 0, Math.PI * 2, 0, 1, 300, 150, () => '#000');
  const WOODB = { deep: '#080504', sh: '#1a100a', mid: '#2e1e12', lit: '#4a3220', top: '#6e5034' };
  const C0 = M([0, 0, 0]);
  sw.quads.forEach(qd => { const nl = nL(qd.a, qd.b), nc = V.norm(V.sub(M(nl), C0)); qd.n = V.dot(qd.n, nc) < 0 ? V.mul(qd.n, -1) : qd.n; const l = K.lumOf(qd.n), lc = loc0(qd.a, qd.b), inner = qd.b > sB;
    // cel bands (soft-edged steps of light, as the cleared wood is shaded), a faint broad streak along the grain
    const l0 = l * (inner ? 0.95 - 0.2 * sstep(clamp((qd.b - 0.75) / 0.25)) : 0.95), cel = inner ? [0.34, 0.62].reduce((t, e) => t + 0.3 * sstep(clamp((l0 - e) / 0.06 + 0.5)), 0.2) : [0.22, 0.42, 0.6, 0.78].reduce((t, e) => t + 0.2 * sstep(clamp((l0 - e) / 0.035 + 0.5)), 0.08);
    let c = woodTone(WOODB, cel * 0.85 + l0 * 0.15, lc, { g: 0, seed: 31, st: 0.08, k: 0.3 });
    // grease: a soft sheen where it faces the key (darker, glossier wood), worn paler on the lip
    if (l > 0.78) c = mix(c, '#b89a76', (l - 0.78) * 1.4); if (qd.b > sA - 0.01 && qd.b < sB + 0.01) c = mix(c, '#6e5236', 0.3);
    if (chip(qd.a) > 0.05 && lc[1] > 0.04) c = mix(c, l > 0.5 ? '#b48c62' : '#6a4c30', clamp(chip(qd.a) * 2) * clamp((lc[1] - 0.04) / 0.004)); qd.col = c; qd.th = qd.a; });
  const near = sw.quads.filter(qd => qd.b < sA && Math.sin(qd.a) > -0.1);
  grp(f, P, sw.quads, 10);
  // the inside again, its fills softened (clipped to the inside's own outline) so the facets' steps never show, then
  // the near outside and lip again over it (they hide the inside's near part)
  { const inn = sw.quads.filter(qd => qd.b > sB - 0.005 && qd.n[2] > -0.02), vis = inn.slice().sort((a, b) => a.z - b.z), fid = blurF(f, SO.w(2.6), 'ib');
    let g = ''; for (const qd of vis) g += `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}"/>`;
    // the grease sheen on the lit far wall: where the inner wall mirrors the key
    const H = V.norm(V.add(K.L3, [0, 0, 1])); let sh = ''; for (const qd of vis) { const d2 = V.dot(qd.n, H); if (d2 > 0.86) sh += `<path d="${SO.pd(qd.p.map(P))}" fill="#e4caa4" opacity="${f1(clamp((d2 - 0.86) / 0.1) * 55) / 100}"/>`; }
    f.raw(`<g ${clipQ(f, P, inn)}><g filter="url(#${fid})">${g}${sh}</g></g>`);
    // the turning: a few faint partial arcs on the far inner wall, each its own height, length and weight
    let tg = ''; for (let m = 0; m < 6; m++) { const ss = sB + (0.88 - sB) * (0.15 + 0.8 * rn()), t0 = 3.4 + 1.6 * rn(), t1 = t0 + 0.5 + 1.1 * rn(), pts = []; for (let th = t0; th <= t1; th += 0.05) pts.push(P(M(L(th, ss))));
      tg += `<path d="${SO.sm(pts, false)}" stroke="${rn() < 0.7 ? '#1a0e06' : '#b08a62'}" stroke-width="${SO.w(0.7 + 0.8 * rn())}" fill="none" opacity="${f1((0.2 + 0.2 * rn()) * 100) / 100}" stroke-linecap="round"/>`; }
    f.raw(`<g ${clipQ(f, P, inn)}>${tg}</g>`);
    const fr = sw.quads.filter(qd => qd.b < sB + 0.005 && Math.sin(qd.a) > -0.25 && qd.n[2] > -0.02).sort((a, b) => a.z - b.z); let g2 = ''; for (const qd of fr) g2 += `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}"/>`; f.raw(g2); }
  // grain lines on the outside: along the grain (x), so they curve round the bowl's belly; clipped to the outside
  { const out = sw.quads.filter(qd => qd.b < sA && qd.n[2] > 0.05); let g = '';
    // the cross grain: the wood's growth layers are planes across the bowl (constant z in its own frame), so on the
    // outside each shows as a curve sweeping down round the belly; each its own weight and tone, never crossing (F10)
    const sAt = (r0, lo, hi) => { let a = lo, b = hi; for (let k2 = 0; k2 < 30; k2++) { const m2 = (a + b) / 2; if (PA.at(m2)[0] < r0) a = m2; else b = m2; } return (a + b) / 2; };
    for (let m = 0; m < 22; m++) { const z0 = (-0.06 + 0.12 * (m + 0.5 * rn()) / 22), pts = []; const s0 = sAt(Math.abs(z0) + 0.0005, 0, sA);
      for (let k2 = 0; k2 <= 40; k2++) { const ss = s0 + (sA - s0) * k2 / 40, r0 = PA.at(ss)[0], th = Math.asin(clamp(z0 / r0, -1, 1)) + 0.012 * Math.sin(ss * 40 + m); pts.push(P(M(L(th, ss)))); }
      const pts2 = []; for (let k2 = 0; k2 <= 40; k2++) { const ss = s0 + (sA - s0) * k2 / 40, r0 = PA.at(ss)[0], th = Math.PI - Math.asin(clamp(z0 / r0, -1, 1)) + 0.012 * Math.sin(ss * 40 + m); pts2.push(P(M(L(th, ss)))); }
      const run = [...pts.slice().reverse(), ...pts2], dk = rn() < 0.8; g += `<path d="${SO.sm(run, false)}" stroke="${dk ? '#060302' : '#7a5a3c'}" stroke-width="${SO.w(0.6 + rn() * 1)}" fill="none" opacity="${f1(((dk ? 0.3 : 0.25) + 0.3 * rn()) * 100) / 100}"/>`; }
    // the grease sheen: a soft pale streak down the belly where it mirrors the key
    { const H = V.norm(V.add(K.L3, [0, 0, 1])), pts = []; for (let k2 = 0; k2 <= 30; k2++) { const ss = 0.15 * sA + 0.8 * sA * k2 / 30; let best = -2, bt = 0; for (let th = 0; th < Math.PI * 2; th += 0.03) { const n = V.norm(V.sub(M(nL(th, ss)), C0)), d = V.dot(n, H); if (d > best) { best = d; bt = th; } } pts.push(P(M(L(bt, ss)))); }
      g += `<path d="${SO.sm(pts, false)}" stroke="#d8bc96" stroke-width="${SO.w(7)}" fill="none" opacity="0.35" stroke-linecap="round" filter="url(#${blurF(f, SO.w(3), 'gs')})"/>`; }
    f.raw(`<g ${clipQ(f, P, out)}>${g}</g>`); }
  // the near rim's outer ink line (where the rim's top turns down into the outside)
  {     const pts = []; for (let i = 0; i <= 100; i++) { const th = -0.15 + (Math.PI + 0.3) * i / 100; pts.push(P(M(L(th, sA + (sB - sA) * 0.45)))); } f.raw(`<path d="${SO.sm(pts, false)}" stroke="${INK}" stroke-width="${SO.w(3.5)}" fill="none" stroke-linecap="round"/>`); }
  // the crack: from the rim at th 1.62 (facing us, a little left of centre) wandering down the outside; an open gap
  const thK = 1.62, kp = (t, side) => { const th = thK + 0.05 * Math.sin(t * 6) + 0.03 * (noise2(t * 9, 1, 4304) - 0.5) + 0.08 * t, w = 0.0034 * Math.pow(1 - t, 0.9) + 0.0001, s = sA * (1 - t * 0.78); const r2 = PA.at(s)[0]; return L(th + side * w / r2, s); };
  { const A = [], B = [], W2 = []; for (let i = 0; i <= 24; i++) { const t = i / 24; A.push(P(M(kp(t, -1)))); B.push(P(M(kp(t, 1)))); W2.push(P(M(V.add(kp(t, 0.2), V.mul(nL(thK, sA * (1 - t * 0.78)), -0.003 * (1 - t)))))); }
    f.raw(`<path d="${SO.pd([...A, ...B.slice().reverse()])}" fill="#030202" stroke="${INK}" stroke-width="${SO.w(1.6)}" stroke-linejoin="round"/><path d="${SO.sm(A.slice(0, 16).map((p, i) => [p[0] + (B[i][0] - p[0]) * 0.22, p[1] + (B[i][1] - p[1]) * 0.22]), false)}" stroke="#6a4c30" stroke-width="${SO.w(1)}" fill="none" opacity="0.8"/>`); }
  // the staples: flat iron bars across the crack, each its own length, slant and height; their ends driven in
  { const io = { k: 1 / (0.004 * u), rust: 0.3, seed: 51, dark: 0.35, rustLift: 0.25, ragged: 0.35 }; let fl = '';
    for (const [t, ln, sl, wd] of [[0.12, 0.026, 0.12, 0.0039], [0.4, 0.022, -0.16, 0.0035], [0.66, 0.019, 0.08, 0.0031]]) {
      // the staple lies ON the wall: its centre line runs round the bowl at one height (a ring of the wall's own surface,
      // so it curves with the belly), slanted a little by sl, raised by its own thickness in the middle and sinking to the
      // surface at both ends, where its legs go into drilled holes
      const s = sA * (1 - t * 0.78), th0 = thK + 0.05 * Math.sin(t * 6) + 0.08 * t, r2 = PA.at(s)[0], half = ln / 2 / r2, dS = 1 / PA.L;
      const at = (a, v, lift) => { const th = th0 + a * half, ss = s + (sl * a * ln / 2 + v) * dS; return V.add(L(th, ss), V.mul(nL(th, ss), lift)); };
      const hgt = a => 0.0011 * (1 - Math.pow(Math.abs(a), 6));
      const line = (v, k = 1) => { const pts = []; for (let a = -1; a <= 1.001; a += 0.05) pts.push(P(M(at(a * k, v, hgt(a * k))))); return pts; };
      const w2 = wd * u, cen = line(0), hiL = line(wd * 0.32, 0.9), loL = line(-wd * 0.34, 0.95);
      // the drilled holes at both ends (dark, inked, a lit lower-right lip)
      let g = '';
      for (const a of [-1.06, 1.06]) { const c = P(M(at(a, 0, 0))), rr = w2 * 0.4; g += `<ellipse cx="${f1(c[0] + SO.w(0.8))}" cy="${f1(c[1] + SO.w(1))}" rx="${f1(rr)}" ry="${f1(rr * 0.85)}" fill="#7a5a3c" opacity="0.6"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rr)}" ry="${f1(rr * 0.85)}" fill="#040202" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`; }
      // a thin dark contact shadow on the wood under the bar's lower edge
      g += `<path d="${SO.sm(line(-wd * 0.62, 0.92), false)}" stroke="#050302" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.55" stroke-linecap="round"/>`;
      // the bar: ink, then dark iron, darker where it bends down into the holes, a lit upper edge, rust flecks
      // the bar as a flat strip with square-cut ends (its outline offset from the centre line), inked
      const poly = [...sideLine(cen, () => w2 / 2, 1), ...sideLine(cen, () => w2 / 2, -1).reverse()];
      g += `<path d="${SO.pd(poly)}" fill="#56595c" stroke="${INK}" stroke-width="${SO.w(2.2)}" stroke-linejoin="miter"/>`;
      g += `<path d="${SO.sm(loL.slice(2, -2), false)}" stroke="#26282a" stroke-width="${f1(w2 * 0.3)}" fill="none" opacity="0.8" stroke-linecap="butt"/>`;
      for (const e of [cen.slice(0, 3), cen.slice(-3)]) g += `<path d="${SO.sm(e, false)}" stroke="#1a1a1a" stroke-width="${f1(w2 * 0.85)}" fill="none" opacity="0.5" stroke-linecap="butt"/>`;
      g += `<path d="${SO.sm(hiL.slice(3, -3), false)}" stroke="#c8ced2" stroke-width="${SO.w(1.3)}" fill="none" opacity="0.8" stroke-linecap="round"/>`;
      const ac0 = -0.6 + 1.2 * rn(); for (let m = 0; m < 6; m++) { const a = clamp(ac0 + 0.35 * (rn() - 0.5) * (1 + m * 0.3), -0.85, 0.85), c = P(M(at(a, (rn() - 0.5) * wd * 0.5, hgt(a) + 0.0001))), rr = SO.w(0.8 + rn() * rn() * 3.2), ro = rn() * 3;
        const sh = Array.from({ length: 6 }, (_, k) => { const an = k / 6 * Math.PI * 2 + ro, q2 = rr * (0.6 + 0.6 * rn()); return [c[0] + Math.cos(an) * q2, c[1] + Math.sin(an) * q2 * 0.7]; });
        g += `<path d="${SO.pd(sh)}" fill="${rn() < 0.5 ? '#8a4a22' : '#5a2e16'}" opacity="0.85"/>`; }
      fl += g; }
    f.raw(fl); }
  return { noFx: true };
} });
