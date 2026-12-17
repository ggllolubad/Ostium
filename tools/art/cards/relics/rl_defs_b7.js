// Batch 7 relics: Charnel Lamp, Pyre Tongs, Bone Dice, Wax Seal, Cork Bandolier, Dosing Spoon, Glass-Blower's Pipe and
// Retainer's Purse (general relics: the charnel house, the pyre, the apothecary's bench and the retainer's road kit).
// Built as the batch-1 to batch-6 examples are: each object made real in 3D (camera space px: x right, y down, z toward
// the camera), lit by the key light (upper left, toward us) and projected; polished metal coloured by what it reflects
// (K.envCol); old black iron in a soft, broken tone with hard light only on its arrises (F30), rust as ink-grain flakes
// (F34); leather, cork, bone and wood shaded by their real normals with their own grain. Every relic is turned off
// straight-on.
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
const blurF = (f, sd, tag = 'b') => { const id = `rl7${tag}${f.o.seed}_${(f._rl7b = (f._rl7b || 0) + 1)}`; f.defs.push(`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`); return id; };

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
  // o.blur: soften the facets (px) inside the silhouette (clipped to the facets' union), never the ink (from the batch-5 file)
  if (o.blur) { const id = `rl7mc${f.o.seed}_${(f._rl7mc = (f._rl7mc || 0) + 1)}`, fid = blurF(f, o.blur, 'mb'); f.defs.push(`<clipPath id="${id}">${vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`); g = `<g clip-path="url(#${id})"><g filter="url(#${fid})">${g}</g></g>`; }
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
  const cid = `rl7gc${f.o.seed}_${(f._rl7g = (f._rl7g || 0) + 1)}`, fid = cid + 'f', fid2 = cid + 'g', bb = K.E.bbox(qs.flatMap(qd => qd.p.map(P)));
  f.defs.push(`<clipPath id="${cid}">${qs.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`);
  f.defs.push(`<filter id="${fid}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${o.freq || 0.22}" numOctaves="2" seed="${o.seed || 5}"/><feColorMatrix values="0 0 0 0 ${o.dk || 0.06}  0 0 0 0 ${o.dk2 || 0.04}  0 0 0 0 ${o.dk3 || 0.03}  0 0 0 -2.6 1.45"/></filter>`);
  f.defs.push(`<filter id="${fid2}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${o.freq || 0.22}" numOctaves="2" seed="${(o.seed || 5) + 31}"/><feColorMatrix values="0 0 0 0 ${o.lt || 0.92}  0 0 0 0 ${o.lt2 || 0.86}  0 0 0 0 ${o.lt3 || 0.76}  0 0 0 -2.8 1.38"/></filter>`);
  f.raw(`<g clip-path="url(#${cid})"><rect x="${f1(bb[0])}" y="${f1(bb[1])}" width="${f1(bb[2] - bb[0])}" height="${f1(bb[3] - bb[1])}" filter="url(#${fid})" opacity="${o.amt ?? 0.55}"/><rect x="${f1(bb[0])}" y="${f1(bb[1])}" width="${f1(bb[2] - bb[0])}" height="${f1(bb[3] - bb[1])}" filter="url(#${fid2})" opacity="${o.amtL ?? 0.25}"/></g>`);
  return cid;
}

// ---- helpers for this batch
// offset a centre line (px) sideways by w(t) * k: + to the left of travel (from the batch-3 file)
function sideLine(pts, w, k) { const n = pts.length; return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, off = w(i / (n - 1)) * k;
  return [p[0] - d[1] / l * off, p[1] + d[0] / l * off]; }); }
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

// a surface of revolution in metres (from the batch-3 file): local x right, y UP, z toward the camera before the pose;
// point (s, th) at height ys(s, th) and radius rf(s, th); th 0 = +x, PI/2 = toward the camera. W poses a camera-px
// vector. Returns quads (z for sorting), pt(s, th) (camera px), nrm(s, th) and loc(s, th) (unposed px).
function revolve(W, u, rf, ys, NS, NT, col, o = {}) {
  const s0 = o.s0 ?? 0, s1 = o.s1 ?? 1, t0 = o.t0 ?? 0, t1 = o.t1 ?? Math.PI * 2;
  const loc = (s, th) => { const r = rf(s, th); return [r * Math.cos(th) * u, -ys(s, th) * u, r * Math.sin(th) * u]; };
  const T0 = o.at || [0, 0, 0], pt = (s, th) => V.add(W(loc(s, th)), T0);   // o.at: a translation (camera px) after the pose; W itself must be a pure rotation
  const nrm = (s, th) => { const e = 1e-3, a = V.sub(loc(Math.min(s1, s + e), th), loc(Math.max(s0, s - e), th)), b = V.sub(loc(s, th + e), loc(s, th - e));
    let n = V.norm(V.cross(b, a)); if (o.flip) n = V.mul(n, -1); return V.norm(W(n)); };
  const quads = [];
  for (let i = 0; i < NS; i++) for (let j = 0; j < NT; j++) { const sa = s0 + (s1 - s0) * i / NS, sb = s0 + (s1 - s0) * (i + 1) / NS, ta = t0 + (t1 - t0) * j / NT, tb = t0 + (t1 - t0) * (j + 1) / NT, sm = (sa + sb) / 2, tm = (ta + tb) / 2;
    const p = [pt(sa, ta), pt(sb, ta), pt(sb, tb), pt(sa, tb)], n = nrm(sm, tm);
    quads.push({ p, n, z: p.reduce((a, b) => a + b[2], 0) / 4 + (o.dz || 0), col: col(n, sm, tm, loc(sm, tm)), s: sm, th: tm }); }
  return { quads, pt, nrm, loc };
}

// a candle flame on a wick tip b (px), height h, width w, leaning by lean (px at the tip): cel bands from ember orange
// at its edge to a pale core low down (no reds), a dark outline, open toward the wick
function flame(f, b, h, w, lean) {
  const tg = (k, kh) => { const W = w * k, H = h * kh; return [[b[0] - W * 0.32, b[1]], [b[0] - W * 0.5, b[1] - H * 0.22], [b[0] - W * 0.44 + lean * 0.15, b[1] - H * 0.48], [b[0] - W * 0.2 + lean * 0.45, b[1] - H * 0.74], [b[0] + lean, b[1] - H], [b[0] + W * 0.3 + lean * 0.4, b[1] - H * 0.56], [b[0] + W * 0.5, b[1] - H * 0.24], [b[0] + W * 0.34, b[1] + H * 0.02], [b[0], b[1] + H * 0.07]]; };
  f.raw(`<path d="${SO.sm(tg(1, 1))}" fill="#b2561a" stroke="#3a1a08" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><path d="${SO.sm(tg(0.76, 0.82))}" fill="#e8902e"/><path d="${SO.sm(tg(0.52, 0.58))}" fill="#f6cc64"/><path d="${SO.sm(tg(0.3, 0.34))}" fill="#fff2c4"/>`);
}

// ---- helpers for this batch
// a chain link (an oval of round wire) about centre c (camera px), long axis d and the link's plane normal pn (unit
// camera vectors), half-length hl, half-width hw, wire radius wr (px): drawn into scene S as tube slices
function link3(f, S, O, c, d, pn, hl, hw, wr, col, o = {}) {
  const e = V.norm(V.cross(pn, d)), st = hl - hw;
  // the centre line: a stadium (two straights, two half circles), s 0..1 round it
  const per = 4 * st + 2 * Math.PI * hw, C = s => { let x = ((s % 1) + 1) % 1 * per;
    if (x < 2 * st) return V.add(c, V.add(V.mul(d, -st + x), V.mul(e, hw))); x -= 2 * st;
    if (x < Math.PI * hw) { const a = x / hw; return V.add(c, V.add(V.mul(d, st + Math.sin(a) * hw), V.mul(e, Math.cos(a) * hw))); } x -= Math.PI * hw;
    if (x < 2 * st) return V.add(c, V.add(V.mul(d, st - x), V.mul(e, -hw))); x -= 2 * st;
    const a = x / hw; return V.add(c, V.add(V.mul(d, -st - Math.sin(a) * hw), V.mul(e, -Math.cos(a) * hw))); };
  return tube3d(f, S, O, C, (s) => wr * (o.rad ? o.rad(s) : 1), col, { ns: o.ns || 48, np: o.np || 14, ref: () => pn, ink: o.ink || 2.6, back: o.ink ? 0.5 : 2 });
}

// ---- CHARNEL LAMP (Common: the first card each hero exhausts each round draws it 1 more next round). Original look
// line restored (2026-12-17: a skull's sockets are a real eye, allowed): a skull lamp, a candle inside, warm light
// showing in the eye holes.
// 3D (rule 7): a real human skull (cranium and upper jaw, no lower jaw), 19 cm long, modelled as one smooth surface (a
// smooth union of the braincase, the face and upper jaw, the brow ridge, the two cheekbones and the two zygomatic arches,
// the temporal hollows cut above the arches), in the skull's frame (x toward the face, y up, z the skull's left side)
// and found along rays from a centre inside it. Its crown is sawn off about 3 cm above the brows (the cut plane falls
// 0.7 cm toward the face), so it is open as a lamp: the cut shows the bone's thickness (7 mm: two dense tables with the
// spongy diploe between), and through the opening we see the inner wall lit by the candle. A tallow candle (2.2 cm
// across) stands inside on the skull's floor, its top 5 mm above the cut, wax running down its side from the lip in
// three drips (broad at the lip, narrowing to a bead), its flame leaning left with its top torn into two licks. The
// candle's light shows in both orbits and in the nasal opening: each hole is the real opening in the surface (its rim
// traced where the face meets a squarish orbit outline, the far orbit foreshortened), a dark bony wall inside it
// (darkest under the brow's overhang), and deeper in, offset into the skull along its axis, the glowing light of the
// cavity (pale gold at its heart, ember orange to dark at its edge, the orbit floors catching the glow), so they read as
// lit holes in bone, never as dark lenses. Upper teeth along the maxilla's real arch (incisors, canine, premolars,
// molars, each its own width and length; two lost), only those facing us drawn. Three forged iron clips are bent over
// the cut behind each temple and at the back (an inner leg, a top across the cut, an outer leg on the bone), each with
// an eye standing up; from each eye a chain of oval links runs taut to one forged ring above. Pose {yaw -128, tilt 18,
// roll -4}: the face toward the left and toward us (three-quarters), seen a little from above so the cut and the candle
// show. Bone: aged (stone grey to chalky ivory, brown age stains), the flame's warm light on the rim and on what faces
// it, soot round the cut near the flame.
// Anchors: every outer point from the surface root along its ray (sdf), every inner point from the inner root
// (sdf = -T); the cut curves where each surface meets the cut plane; the orbit and nasal rims traced on the surface
// along the skull's axis; the teeth on the arch traced round the upper jaw at gum height; clips from surface roots on
// horizontal rays at the cut; eyes on the clip tops; chains from the eye tops to the ring's lowest arc; the candle on the
// skull's floor, the flame on its wick; the light from the flame's measured point.
// Layers: far chains and eyes > skull outside (ink, mesh, grain) > teeth (far to near) > orbits and nasal opening
// (wall, light, rim lip, ink, a faint spill of light round each) > the opening (inner wall) > the cut rim > clips >
// candle, drips, wick (clipped to what shows above the cut's near inner edge) > glow > flame > near chains, eyes, ring.
def('rl_charnel_lamp', { size: 0.31, Yc: 0.13, look: 0.12, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: -128, tilt: 18, roll: -4 }, W = p => V.rot(p, pose), O = q(0, 0.09), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = (x, y, z) => W([x * u, -y * u, z * u]), Mv = p => M(p[0], p[1], p[2]), Nw = n => V.norm(W([n[0], -n[1], n[2]])), UP = W([0, -1, 0]), rng = K.rngOf(701);
  // ---- the skull's surface: a smooth union of ellipsoids (approximate distance), the temporal hollows cut away
  const ell = (p, c, a) => { const x = (p[0] - c[0]) / a[0], y = (p[1] - c[1]) / a[1], z = (p[2] - c[2]) / a[2]; return (Math.sqrt(x * x + y * y + z * z) - 1) * Math.min(a[0], a[1], a[2]); };
  const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); };
  const sdf = p => { let d = ell(p, [-0.012, 0.012, 0], [0.094, 0.07, 0.069]);
    d = smin(d, ell(p, [0.052, -0.046, 0], [0.036, 0.03, 0.033]), 0.014);
    d = smin(d, ell(p, [0.071, 0.001, 0], [0.018, 0.011, 0.057]), 0.01);
    for (const s of [-1, 1]) { d = smin(d, ell(p, [0.051, -0.029, s * 0.047], [0.022, 0.017, 0.017]), 0.01); d = smin(d, ell(p, [0.014, -0.034, s * 0.057], [0.036, 0.0058, 0.0065]), 0.006);
      d = -smin(-d, ell(p, [0.026, -0.01, s * 0.075], [0.03, 0.019, 0.016]), 0.008); }
    return d; };
  const T = 0.007, C0 = [0.004, -0.008, 0];
  const root = (o, dir, k = 0, t0 = 0.17) => { let t = t0; while (t > 0.002 && sdf([o[0] + dir[0] * t, o[1] + dir[1] * t, o[2] + dir[2] * t]) + k * T > 0) t -= 0.0015;
    let a = t, b = t + 0.0015; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (sdf([o[0] + dir[0] * m, o[1] + dir[1] * m, o[2] + dir[2] * m]) + k * T > 0) b = m; else a = m; } const m = (a + b) / 2; return [o[0] + dir[0] * m, o[1] + dir[1] * m, o[2] + dir[2] * m]; };
  const grad = p => { const e = 0.0004, g = [0, 1, 2].map(i => { const a = p.slice(), b = p.slice(); a[i] += e; b[i] -= e; return sdf(a) - sdf(b); }); const l = Math.hypot(...g) || 1; return g.map(v => v / l); };
  const yCut = x => 0.05 - 0.07 * x, dirOf = (az, el) => [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)];
  const surf = (az, el, k) => root(C0, dirOf(az, el), k);
  const elTop = (az, k) => { let a = -1.2, b = 1.5; for (let i = 0; i < 18; i++) { const m = (a + b) / 2, p = surf(az, m, k); if (p[1] > yCut(p[0])) b = m; else a = m; } return (a + b) / 2; };
  const NAZ = 200, NS = 110, EL0 = -1.45, tops = Array.from({ length: NAZ + 1 }, (_, i) => elTop(i / NAZ * Math.PI * 2, 0)), topsI = Array.from({ length: NAZ + 1 }, (_, i) => elTop(i / NAZ * Math.PI * 2, 1));
  const gridO = [], gridI = [];
  for (let i = 0; i <= NAZ; i++) { const az = i / NAZ * Math.PI * 2, rO = [], rI = []; for (let j = 0; j <= NS; j++) { const s = j / NS; rO.push(surf(az, EL0 + (tops[i] - EL0) * Math.pow(s, 0.8), 0)); } for (let j = 0; j <= 40; j++) { const s = j / 40; rI.push(surf(az, -0.2 + (topsI[i] + 0.2) * s, 1)); } gridO.push(rO); gridI.push(rI); }
  const rimO = i => gridO[i % NAZ][NS], rimI = i => gridI[i % NAZ][40];
  // ---- the candle's flame (the light) and the bone's colour
  const cx = -0.012, cTop = yCut(cx) + 0.005, Fl = [cx, cTop + 0.002, 0], Fp = V.add(Mv(Fl), V.mul(UP, 0.018 * u));
  const BONE = [[0, '#28221a'], [0.22, '#4e463a'], [0.45, '#857c6c'], [0.66, '#b2ab98'], [0.85, '#d2cdbe'], [1, '#e8e5da']];
  const kN = 1 / (0.02 * u);
  const boneCol = (n, p, o = {}) => { const l = K.lumOf(n); let c = ramp(BONE, l * (o.k ?? 1));
    const mt = fbm3(p[0] * kN * 0.7 + 3, p[1] * kN * 0.7, p[2] * kN * 0.7, 11); c = mix(c, mt > 0.5 ? (l > 0.5 ? '#dcd6c0' : '#6e6858') : (l > 0.5 ? '#8c8c86' : '#3e3e3a'), clamp(Math.abs(mt - 0.5) * 3) * 0.5);
    const st = fbm3(p[0] * kN, p[1] * kN, p[2] * kN, 7); c = mix(c, l > 0.5 ? '#8a7050' : '#3a2c1c', clamp((st - 0.5) * 2.6) * 0.55);
    const st2 = noise3(p[0] * kN * 4, p[1] * kN * 4, p[2] * kN * 4, 9); c = mix(c, '#5a4a36', clamp((st2 - 0.62) * 3) * 0.35);
    const toF = V.sub(Fp, p), dl = Math.hypot(...toF) / u, face = V.dot(n, V.norm(toF));
    if (face > 0) c = mix(c, '#e8a060', Math.pow(clamp(1 - dl / (o.reach || 0.08)), 2) * 0.45 * clamp(face * 1.5));
    if (o.soot) { const ds = Math.hypot(...V.sub(p, Mv(Fl))) / u; if (ds < 0.05) c = mix(c, '#1e1812', Math.pow(1 - ds / 0.05, 2) * 0.45); }
    return c; };
  // ---- clips, chains and the ring (from horizontal rays at the cut)
  const hray = (az, y, k) => root([-0.012, y, 0], [Math.cos(az), 0, Math.sin(az)], k, 0.13);
  const clipAz = [Math.PI / 2 + 0.3, -Math.PI / 2 - 0.3, Math.PI];
  const ycAt = az => { let y = 0.03; for (let i = 0; i < 6; i++) y = yCut(hray(az, y, 0)[0]); return y; };
  const outV = az => Nw([Math.cos(az), 0, Math.sin(az)]);
  const TH = 0.0018, eyeR = 0.0055, wrE = 0.0014;
  const eyeC = az => { const yc = ycAt(az); return V.add(V.mul(V.add(Mv(hray(az, yc, 0)), Mv(hray(az, yc, 1))), 0.5), V.mul(UP, (TH + eyeR + wrE) * u)); };
  const rc = clipAz.map(a => Mv(hray(a, ycAt(a), 0))), ringH = V.add(V.mul(V.add(V.add(rc[0], rc[1]), rc[2]), 1 / 3), V.mul(UP, 0.165 * u)), ringR = 0.012 * u, ringN = V.norm([0.55, 0.05, 0.83]);
  const ringBot = k => { const e1 = V.norm(V.cross(ringN, UP)), a = Math.PI / 2 + (k - 1) * 0.42; return V.add(ringH, V.add(V.mul(UP, -Math.sin(a) * ringR), V.mul(e1, Math.cos(a) * ringR))); };
  const ironC = (n, p) => ironCol(n, p, { k: 1 / (0.01 * u), rust: 0.22, seed: 71, bare: true, rustLift: 0.4 });
  const zc = M(-0.012, 0.03, 0)[2], isFar = az => rc[clipAz.indexOf(az)][2] < zc;
  const chain = (S, k) => { const az = clipAz[k], far = isFar(az), e0 = V.add(eyeC(az), V.mul(UP, eyeR * u)), e1 = ringBot(k), d = V.norm(V.sub(e1, e0)), L = Math.hypot(...V.sub(e1, e0));
    const ks = far ? 0.8 : 1, hl = 0.0072 * u * ks, hw = 0.0042 * u * ks, wr = 0.0011 * u * (far ? 0.6 : 1), pitch = 2 * (hl - wr) - wr * 0.6, n = Math.max(2, Math.round((L + wr * 2) / pitch));
    const pa = V.norm(V.cross(d, outV(az))), pb = V.norm(V.cross(d, pa)), rk = K.rngOf(720 + k);
    for (let i = 0; i < n; i++) { const c = V.add(e0, V.mul(d, (i + 0.5) * L / n)), tw = (rk() - 0.5) * 0.35, pn0 = i % 2 ? pa : pb, pn1 = i % 2 ? pb : pa, pn = V.norm(V.add(V.mul(pn0, Math.cos(tw)), V.mul(pn1, Math.sin(tw))));
      link3(f, S, O, c, d, pn, hl * (0.94 + 0.12 * rk()), hw, wr, far ? (n2, s2, ph, p) => mix(ironCol(n2, p, { k: 1 / (0.01 * u), rust: 0.05, seed: 73, bare: true }), '#9aa0a6', 0.12) : (n2, s2, ph, p) => ironC(n2, p), far ? { ink: 1.4 } : {}); } };
  const eye = (S, az) => { const tg = V.norm(V.cross(UP, outV(az))); link3(f, S, O, eyeC(az), UP, tg, eyeR * u, eyeR * u, wrE * u, (n, s, ph, p) => ironC(n, p), { ns: 40 }); };
  { const S = scene(); clipAz.forEach((az, k) => { if (isFar(az)) { chain(S, k); eye(S, az); } }); S.flush(); }
  // ---- the skull's outside
  const quads = [];
  for (let i = 0; i < NAZ; i++) for (let j = 0; j < NS; j++) { const p3 = [gridO[i][j], gridO[i + 1][j], gridO[i + 1][j + 1], gridO[i][j + 1]], m = p3.reduce((a, b) => [a[0] + b[0] / 4, a[1] + b[1] / 4, a[2] + b[2] / 4], [0, 0, 0]);
    const n = Nw(grad(m)), pp = p3.map(Mv); quads.push({ p: pp, n, z: pp.reduce((s, x) => s + x[2], 0) / 4, col: boneCol(n, Mv(m), { k: 1.12, soot: j > NS - 8 }), m }); }
  mesh(f, O, quads, { ink: 5.5, blur: SO.w(0.8) });
  const visO = quads.filter(qd => qd.n[2] > -0.01);
  grainOn(f, visO, P, { freq: 0.35, amt: 0.3, amtL: 0.2, seed: 13 });
  // ---- the upper teeth: along the jaw's arch at gum height, each its own width and length; two lost
  { const yG = -0.066, arch = [], NA2 = 120; for (let i = 0; i <= NA2; i++) { const ps = -1.35 + 2.7 * i / NA2; arch.push({ ps, p: hray0(ps) }); }
    function hray0(ps) { return root([0.034, yG, 0], [Math.cos(ps), 0, Math.sin(ps)], 0, 0.08); }
    const cum = [0]; for (let i = 1; i < arch.length; i++) cum.push(cum[i - 1] + Math.hypot(...V.sub(arch[i].p, arch[i - 1].p)));
    const mid = cum[NA2 / 2], at = s => { s = clamp(s, 0, cum[cum.length - 1]); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return V.add(arch[i - 1].p, V.mul(V.sub(arch[i].p, arch[i - 1].p), t)); };
    const kinds = [[0.0086, 0.0112, 'i'], [0.0068, 0.0102, 'i'], [0.0078, 0.0118, 'c'], [0.007, 0.0092, 'p'], [0.007, 0.009, 'p'], [0.0098, 0.0084, 'm'], [0.0094, 0.008, 'm'], [0.0088, 0.0074, 'm']];
    const lost = { '-1:3': 1, '1:1': 1 }, teeth = [];
    for (const sg of [-1, 1]) { let s = 0; kinds.forEach(([w, len, kd], k) => { const s0 = s, s1 = s + w; s = s1; if (lost[`${sg}:${k}`]) return;
      const a0 = at(mid + sg * (s0 + w * 0.05)), a1 = at(mid + sg * (s1 - w * 0.05)), am = at(mid + sg * (s0 + s1) / 2), out = V.norm([am[0] - 0.034, 0, am[2]]);
      const tl = V.sub(a0, V.mul(out, 0.0012)), tr = V.sub(a1, V.mul(out, 0.0012)), dn = [0, -1, 0], tip = len * (0.94 + 0.12 * rng());
      const bl = V.add(V.add(tl, V.mul(dn, tip * 0.82)), V.mul(V.sub(tr, tl), 0.06)), br = V.add(V.add(tr, V.mul(dn, tip * 0.82)), V.mul(V.sub(tl, tr), 0.06)), bm = V.add(V.mul(V.add(tl, tr), 0.5), V.mul(dn, tip)), lean = V.mul(out, -0.0016);
      const pts3 = kd === 'm' ? [tl, tr, V.add(br, lean), V.add(V.add(V.mul(V.add(tl, tr), 0.5), V.mul(dn, tip * 0.92)), lean), V.add(bl, lean)] : [tl, tr, V.add(br, lean), V.add(bm, lean), V.add(bl, lean)];
      const n = Nw(out); if (n[2] < 0.05) return; teeth.push({ pts: pts3.map(Mv), n, z: Mv(am)[2], kd }); }); }
    let g = ''; for (const t of teeth.sort((a, b) => a.z - b.z)) { const pp = t.pts.map(P), l = K.lumOf(t.n), c = ramp([[0, '#3a3020'], [0.4, '#8a7c5c'], [0.7, '#c8bc98'], [1, '#ece4c8']], l);
      const d = SO.sm(pp); g += `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${SO.w(3.2)}" stroke-linejoin="round"/>`;
      g += `<g ${SO.clipTo(f, d)}><path d="M${f1(pp[0][0])} ${f1(pp[0][1])} L${f1(pp[1][0])} ${f1(pp[1][1])}" stroke="#5a4426" stroke-width="${SO.w(7)}" opacity="0.6"/><path d="M${f1(pp[1][0])} ${f1(pp[1][1])} L${f1(pp[2][0])} ${f1(pp[2][1])}" stroke="#2a2014" stroke-width="${SO.w(5)}" opacity="0.4"/><path d="M${f1(pp[0][0] + SO.w(2))} ${f1(pp[0][1] + SO.w(4))} L${f1(pp[4][0] + SO.w(2))} ${f1(pp[4][1] - SO.w(1))}" stroke="#f6f0dc" stroke-width="${SO.w(1.8)}" stroke-linecap="round" opacity="${l > 0.5 ? 0.8 : 0.35}"/></g>`; }
    f.raw(g);
    // the gum ridge of the jaw over the teeth's roots: a thin line of bone shadow along the arch where it faces us
    const gl = arch.filter((a, i) => i % 2 === 0).map(a => ({ p: Mv(a.p), n: Nw(V.norm([a.p[0] - 0.034, 0, a.p[2]])) })).filter(a => a.n[2] > 0.05).map(a => P(a.p));
    if (gl.length > 2) f.raw(`<path d="${SO.sm(gl, false)}" stroke="#3a3024" stroke-width="${SO.w(2)}" fill="none" opacity="0.6"/>`); }
  // ---- the orbits and the nasal opening: traced on the surface along the skull's axis (x); a dark bony wall inside,
  // the cavity's light deeper in (offset into the skull), the floor lip catching the glow, ink round the rim
  const traceHole = (shape, N = 64) => { const pts = []; for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2, [y, z] = shape(t); const p = root([0.0, y, z], [1, 0, 0], 0, 0.15); pts.push({ p, n: Nw(grad(p)) }); } return pts; };
  const orb = sg => t => { const c = Math.cos(t), s = Math.sin(t), ex = 2 / 2.6, ry = 0.0185, rz = 0.0182, py = Math.sign(s) * Math.pow(Math.abs(s), ex) * ry, pz = Math.sign(c) * Math.pow(Math.abs(c), ex) * rz, rot = sg * 0.16;
    return [-0.019 + py * Math.cos(rot) + pz * Math.sin(rot) - (pz * sg > 0 && py < 0 ? 0.003 * Math.abs(pz) / rz : 0), sg * 0.031 + pz * Math.cos(rot) - py * Math.sin(rot)]; };
  const nas = t => { const c = Math.cos(t), s = Math.sin(t), yy = s * 0.0118, w = 0.0028 + 0.0052 * Math.pow((1 - s) / 2, 0.7); return [-0.047 + yy, c * w]; };
  const holes = [{ sh: orb(1), dz: 0.014, k: 0.6 }, { sh: orb(-1), dz: 0.014, k: 0.6 }, { sh: nas, dz: 0.01, k: 0.5 }];
  for (const h of holes) { const tr = traceHole(h.sh); if (tr.filter(t => t.n[2] > 0.02).length < 8) continue;
    const pp = tr.map(t => P(Mv(t.p))), d = SO.sm(pp), c3 = tr.reduce((a, t) => V.add(a, V.mul(t.p, 1 / tr.length)), [0, 0, 0]);
    const deep = tr.map(t => P(Mv(V.add(V.add(c3, V.mul(V.sub(t.p, c3), h.k)), [-h.dz, 0, 0])))), dd = SO.sm(deep), dc = deep.reduce((a, p) => [a[0] + p[0] / deep.length, a[1] + p[1] / deep.length], [0, 0]);
    const ext = Math.max(...deep.map(p => Math.hypot(p[0] - dc[0], p[1] - dc[1]))), gid = `rl7hg${f.o.seed}_${(f._rl7h = (f._rl7h || 0) + 1)}`;
    f.defs.push(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${f1(dc[0])}" cy="${f1(dc[1] + ext * 0.2)}" r="${f1(ext * 1.25)}"><stop offset="0" stop-color="#fff0b8"/><stop offset="0.3" stop-color="#f6bc4c"/><stop offset="0.62" stop-color="#d06a1c"/><stop offset="1" stop-color="#5a1c06"/></radialGradient>`);
    // the wall: dark bone, warmer low down where the glow reaches it, the brow's shadow over the top
    const top = pp.map((p, i) => ({ p, i })).filter(o => o.p[1] < dc[1]).map(o => o.p).sort((a, b) => a[0] - b[0]);
    const lowArc = pp.filter(p => p[1] > dc[1] + ext * 0.2).sort((a, b) => a[0] - b[0]);
    f.raw(`<g ${SO.clipTo(f, d)}><path d="${d}" fill="#2a1408"/><path d="${dd}" fill="url(#${gid})" filter="url(#${blurF(f, SO.w(2.2), 'hl')})"/>` +
      (lowArc.length > 2 ? `<path d="${SO.sm(lowArc, false)}" stroke="#e8904a" stroke-width="${SO.w(5)}" fill="none" opacity="0.55" filter="url(#${blurF(f, SO.w(2), 'hf')})"/>` : '') +
      (top.length > 2 ? `<path d="${SO.sm(top, false)}" stroke="#0c0604" stroke-width="${SO.w(14)}" fill="none" opacity="0.8" filter="url(#${blurF(f, SO.w(4), 'hs')})"/>` : '') + `</g>`);
    f.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${SO.w(4.4)}" stroke-linejoin="round"/>`);
    // the rim's lower lip faces the key and catches it (a thin pale arris just outside the hole's lower edge)
    if (lowArc.length > 2) f.raw(`<path d="${SO.sm(lowArc.map(([x, y]) => [x - SO.w(1), y + SO.w(3)]), false)}" stroke="#e6e0cc" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.6" stroke-linecap="round"/>`); }
  // ---- the opening: the inner wall (lit by the candle), clipped to the cut's inner edge
  const rimIpts = Array.from({ length: NAZ }, (_, i) => P(Mv(rimI(i)))), rimOpts = Array.from({ length: NAZ }, (_, i) => P(Mv(rimO(i)))), openD = SO.pd(rimIpts);
  { const iq = []; for (let i = 0; i < NAZ; i++) for (let j = 0; j < 40; j++) { const p3 = [gridI[i][j], gridI[i + 1][j], gridI[i + 1][j + 1], gridI[i][j + 1]], m = p3.reduce((a, b) => [a[0] + b[0] / 4, a[1] + b[1] / 4, a[2] + b[2] / 4], [0, 0, 0]);
      const n = Nw(grad(m).map(v => -v)), pp = p3.map(Mv); iq.push({ p: pp, n, z: pp.reduce((s, x) => s + x[2], 0) / 4, col: mix(boneCol(n, Mv(m), { k: 0.9, reach: 0.12 }), '#a07a52', 0.25) }); }
    f.raw(`<g ${SO.clipTo(f, openD)}>`); mesh(f, O, iq, { noInk: true, blur: SO.w(1.2) }); f.raw('</g>'); }
  // ---- the cut rim: outer table, spongy diploe, inner table
  { const rimD = `${SO.pd(rimOpts)} ${SO.pd(rimIpts.slice().reverse())}`;
    const midR = k => Array.from({ length: NAZ }, (_, i) => P(V.add(V.mul(Mv(rimO(i)), 1 - k), V.mul(Mv(rimI(i)), k))));
    const dipD = `${SO.pd(midR(0.3))} ${SO.pd(midR(0.72).reverse())}`;
    let g = '';
    for (let i = 0; i < NAZ; i++) { const i1 = i + 1, qd = [P(Mv(rimO(i))), P(Mv(rimO(i1))), P(Mv(rimI(i1))), P(Mv(rimI(i)))], m = V.mul(V.add(Mv(rimO(i)), Mv(rimI(i1))), 0.5), az = i / NAZ * Math.PI * 2;
      const c = boneCol(V.norm(V.add(UP, V.mul(outV(az), 0.25))), m, { soot: true }); g += `<path d="${SO.pd(qd)}" fill="${c}" stroke="${c}" stroke-width="${SO.w(0.8)}"/>`; }
    g += `<path d="${dipD}" fill="#7a6a50" fill-rule="evenodd" opacity="0.8"/>`;
    let pr = ''; for (let i = 0; i < 220; i++) { const ii = Math.floor(rng() * NAZ), k = 0.3 + rng() * 0.42, c = P(V.add(V.mul(Mv(rimO(ii)), 1 - k), V.mul(Mv(rimI(ii)), k))), rr = SO.w(0.9 + rng() * rng() * 3);
      pr += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rr * (0.8 + rng() * 0.6))}" ry="${f1(rr * (0.5 + rng() * 0.4))}" fill="#241a10" opacity="${f1((0.45 + rng() * 0.45) * 100) / 100}"/>`; }
    g += `<g ${SO.clipTo(f, dipD)}>${pr}</g>`;
    f.raw(`<g ${SO.clipTo(f, rimD)}>${g}</g>`);
    f.raw(`<path d="${openD}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.6)}"/><path d="${SO.pd(rimOpts)}" fill="none" stroke="${INK}" stroke-width="${SO.w(3.4)}"/>`); }
  // ---- the clips: an iron strap bent over the cut (inner leg, top, outer leg), from horizontal rays at the cut
  const clip = az => { const yc = ycAt(az), wd = 0.0046, prof = [];
    for (let i = 0; i <= 7; i++) { const y = yc - 0.012 + 0.012 * i / 7; prof.push([y, 1, -1]); }
    for (let i = 0; i <= 6; i++) prof.push([yc, i / 6, 0]);
    for (let i = 0; i <= 8; i++) { const y = yc - 0.016 * i / 8; prof.push([y, 0, 1]); }
    const ptAt = (a, b) => { const i = clamp(a, 0, prof.length - 1.001), i0 = Math.floor(i), t = i - i0, p0 = prof[i0], p1 = prof[i0 + 1], kind = Math.round(p0[2] + (p1[2] - p0[2]) * t), azz = az + b * wd / 0.07;
      const y = p0[0] + (p1[0] - p0[0]) * t; if (p0[2] === 0 && p1[2] === 0) { const k = p0[1] + (p1[1] - p0[1]) * t, A = hray(azz, yc, 1), B = hray(azz, yc, 0), od = [Math.cos(azz), 0, Math.sin(azz)]; return Mv(V.add(V.add(V.add(A, V.mul(V.sub(B, A), k)), V.mul(od, (k - 0.5) * 2 * TH)), [0, TH + 0.0006 * Math.sin(Math.PI * k), 0])); }
      const k = p0[2] < 0 || p1[2] < 0 ? 1 : 0, s = hray(azz, y, k), od = [Math.cos(azz), 0, Math.sin(azz)]; return Mv(V.add(s, V.mul(od, k ? -TH : TH))); };
    const S2 = psurf(ptAt, 0, prof.length - 1, -1, 1, prof.length * 2, 6, () => '#000');
    S2.quads.forEach(qd => { const kind = prof[Math.min(prof.length - 1, Math.round(qd.a))][2], ref = kind < 0 ? V.mul(outV(az), -1) : kind > 0 ? outV(az) : UP; if (V.dot(qd.n, ref) < 0) qd.n = V.mul(qd.n, -1); qd.col = ironCol(qd.n, qd.p[0], { k: 1 / (0.01 * u), rust: 0.14, seed: 75, lift: 0.25, rustLift: 0.3 }); });
    mesh(f, O, S2.quads, { ink: 3 });
    const crest = a => Array.from({ length: 7 }, (_, i) => P(ptAt(a, -1 + 2 * i / 6)));
    f.raw(`<path d="${SO.pd(crest(8), false)}" stroke="#c8ccd0" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round" opacity="0.85"/><path d="${SO.pd(crest(14), false)}" stroke="#c8ccd0" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round" opacity="0.85"/>`);
    const nO = outV(az); if (nO[2] > 0.4) { const c = P(V.add(ptAt(prof.length - 4, 0), V.mul(nO, 0.001 * u))); f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${SO.w(4.2)}" fill="#2a2c2e" stroke="${INK}" stroke-width="${SO.w(1.6)}"/><path d="M${f1(c[0] - SO.w(3))} ${f1(c[1] - SO.w(0.5))} a${SO.w(3.2)} ${SO.w(3.2)} 0 0 1 ${SO.w(4)} ${SO.w(-2.6)}" stroke="#c4c8cc" stroke-width="${SO.w(1.4)}" fill="none" stroke-linecap="round"/>`); } };
  clipAz.filter(isFar).forEach(clip);
  // ---- the candle: tallow standing on the skull's floor, seen only above the cut's near inner edge
  { const cr = 0.011, yb = -0.03, yt = cTop, NA3 = 60, NB3 = 30, cq = [];
    const near = rimIpts.filter(p => p[1] > rimIpts.reduce((a, b) => a + b[1] / rimIpts.length, 0)).sort((a, b) => a[0] - b[0]);
    const clipIn = `M${f1(near[0][0] - SO.w(2))} ${f1(near[0][1])} ${near.map(p => `L${f1(p[0])} ${f1(p[1])}`).join(' ')} L${f1(near[near.length - 1][0] + SO.w(2))} ${f1(near[near.length - 1][1])} L${f1(near[near.length - 1][0] + SO.w(2))} ${f1(-u * 2)} L${f1(near[0][0] - SO.w(2))} ${f1(-u * 2)}Z`;
    const cid = `rl7ci${f.o.seed}`; f.defs.push(`<clipPath id="${cid}"><path d="${clipIn}" clip-rule="nonzero"/></clipPath>`);
    const rad = (a, y) => cr * (1 + 0.035 * Math.sin(a * 3 + y * 300) + (y > yt - 0.003 ? -0.08 * (y - yt + 0.003) / 0.003 : 0));
    for (let i = 0; i < NA3; i++) for (let j = 0; j < NB3; j++) { const a0 = i / NA3 * Math.PI * 2, a1 = (i + 1) / NA3 * Math.PI * 2, y0 = yb + (yt - yb) * j / NB3, y1 = yb + (yt - yb) * (j + 1) / NB3, am = (a0 + a1) / 2, ym = (y0 + y1) / 2;
      const pt = (a, y) => Mv([cx + Math.cos(a) * rad(a, y), y, Math.sin(a) * rad(a, y)]), n = Nw([Math.cos(am), 0, Math.sin(am)]), l = K.lumOf(n), up = clamp((ym - (yt - 0.03)) / 0.03);
      const col = mix(ramp([[0, '#4a3e2a'], [0.45, '#a89068'], [0.75, '#d8c49a'], [1, '#f0e2bc']], l), '#f4c070', up * 0.4);
      cq.push({ p: [pt(a0, y0), pt(a1, y0), pt(a1, y1), pt(a0, y1)], n, z: pt(am, ym)[2], col }); }
    f.raw(`<g clip-path="url(#${cid})">`); mesh(f, O, cq, { ink: 3.5 });
    // the top: a shallow melted pool inside a soft lip, lit by the flame
    const topR = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2; return P(Mv([cx + Math.cos(a) * cr * 0.93, yt, Math.sin(a) * cr * 0.93])); }), poolR = topR.map(p => { const c = P(Mv([cx, yt, 0])); return [c[0] + (p[0] - c[0]) * 0.72, c[1] + (p[1] - c[1]) * 0.72 + SO.w(1)]; });
    f.raw(`<path d="${SO.sm(topR)}" fill="#f0dcae" stroke="${INK}" stroke-width="${SO.w(2.6)}"/><path d="${SO.sm(poolR)}" fill="#f8e6b4" stroke="#b89a60" stroke-width="${SO.w(1.4)}"/>`);
    // three drips from the lip: broad where they leave it, narrowing to a hanging bead (F35)
    let dr = ''; let aF = 0, bz = -9; for (let a = 0; a < Math.PI * 2; a += 0.02) { const z = Nw([Math.cos(a), 0, Math.sin(a)])[2]; if (z > bz) { bz = z; aF = a; } }
    for (const [a, L] of [[aF - 0.7, 0.011], [aF + 0.12, 0.006], [aF + 0.62, 0.015]]) { const n = Nw([Math.cos(a), 0, Math.sin(a)]); if (n[2] < 0.15) continue;
      const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8, y = yt - 0.0005 - L * t, w = 0.0034 * (1 - 0.55 * t) * (1 + 0.25 * Math.max(0, 1 - t * 5)); return [Mv([cx + Math.cos(a) * (cr + 0.0006), y, Math.sin(a) * (cr + 0.0006)]), w]; });
      const side = pts.map(([p, w]) => { const tg = Nw([-Math.sin(a), 0, Math.cos(a)]); return [P(V.add(p, V.mul(tg, w * u))), P(V.add(p, V.mul(tg, -w * u)))]; });
      const shp = [...side.map(s => s[0]), ...side.slice().reverse().map(s => s[1])], b = P(pts[8][0]);
      dr += `<path d="${SO.sm(shp)}" fill="#e8d4a6" stroke="${INK}" stroke-width="${SO.w(1.8)}"/><ellipse cx="${f1(b[0])}" cy="${f1(b[1] + SO.w(1))}" rx="${f1(0.0019 * u)}" ry="${f1(0.0022 * u)}" fill="#ecdaae" stroke="${INK}" stroke-width="${SO.w(1.6)}"/><path d="${SO.sm(side.slice(0, 6).map(s => [s[0][0] * 0.6 + s[1][0] * 0.4, s[0][1] * 0.6 + s[1][1] * 0.4]), false)}" stroke="#fff6dc" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.8"/>`; }
    f.raw(dr);
    // the wick: a short charred stub
    const wb = P(Mv(Fl)); f.raw(`<path d="M${f1(wb[0])} ${f1(wb[1] + SO.w(2))} q${SO.w(-1)} ${SO.w(-5)} ${SO.w(-2.5)} ${SO.w(-9)}" stroke="#140c06" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round"/>`);
    f.raw('</g>'); }
  // ---- the glow (round the flame only) and the flame: a broad tongue leaning left, its top torn into two licks
  { const b = P(Mv(Fl)), H = 0.034 * u, Wd = 0.02 * u, gl = blurF(f, SO.w(22), 'gl'), gl2 = blurF(f, SO.w(8), 'gm');
    f.raw(`<ellipse cx="${f1(b[0] - H * 0.12)}" cy="${f1(b[1] - H * 0.5)}" rx="${f1(Wd * 1.2)}" ry="${f1(H * 0.55)}" fill="#e8963c" opacity="0.28" filter="url(#${gl})"/><ellipse cx="${f1(b[0] - H * 0.08)}" cy="${f1(b[1] - H * 0.48)}" rx="${f1(Wd * 0.7)}" ry="${f1(H * 0.36)}" fill="#f4b050" opacity="0.35" filter="url(#${gl2})"/>`);
    const out = [[-0.44, 0.02], [-0.6, -0.2], [-0.62, -0.44], [-0.7, -0.68], [-0.9, -0.9], [-1.06, -1.04], [-0.78, -0.98], [-0.5, -0.86], [-0.3, -0.7], [-0.14, -0.58], [0.04, -0.5], [0.16, -0.56], [0.18, -0.44], [0.28, -0.3], [0.4, -0.18], [0.36, 0.02], [0.0, 0.08]];
    const bb = [b[0] - SO.w(2.5), b[1] - SO.w(8)], root2 = [-0.05, -0.08], band = k => out.map(([x, y]) => [bb[0] + (root2[0] + (x - root2[0]) * k) * Wd, bb[1] + (root2[1] + (y - root2[1]) * k) * H]);
    f.raw(`<path d="${SO.sm(band(1))}" fill="#b2561a" stroke="#3a1a08" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><path d="${SO.sm(band(0.78))}" fill="#e08a2c"/><path d="${SO.sm(band(0.56))}" fill="#f4c25a"/><path d="${SO.sm(band(0.32))}" fill="#fff0c0"/>`);
    f.raw(`<g ${SO.clipTo(f, SO.sm(band(1)))}><path d="M${f1(bb[0] - Wd * 0.3)} ${f1(bb[1] - H * 0.06)} Q${f1(bb[0] - Wd * 0.02)} ${f1(bb[1] + H * 0.02)} ${f1(bb[0] + Wd * 0.26)} ${f1(bb[1] - H * 0.07)}" stroke="#3a6ad0" stroke-width="${f1(Wd * 0.1)}" fill="none" stroke-linecap="round"/></g>`); }
  // ---- near clips, chains and eyes, then the ring
  clipAz.filter(az => !isFar(az)).forEach(clip);
  { const S = scene(); clipAz.forEach((az, k) => { if (!isFar(az)) { chain(S, k); eye(S, az); } });
    const e1 = V.norm(V.cross(ringN, UP)), e2 = V.norm(V.cross(ringN, e1));
    tube3d(f, S, O, s => V.add(ringH, V.add(V.mul(e1, Math.cos(s * Math.PI * 2) * ringR), V.mul(e2, Math.sin(s * Math.PI * 2) * ringR))), () => 0.0026 * u, (n, s, ph, p) => ironC(n, p), { ns: 90, np: 16, ref: () => ringN, ink: 3, back: 2 });
    S.flush(); }
  return { noFx: true };
} });

// ---- PYRE TONGS (Uncommon: Wake cards cost 1 less). Long blackened iron tongs holding an ember.
// 3D (rule 7): smith's fire tongs, 31 cm long: two forged flat bars (13.5 mm wide, 7 mm thick, their edges rounded by the
// hammer) crossing at a riveted joint 6.5 cm from the jaws. Long reins (24 cm, four times the jaws: tongs, never
// pliers) run back from the joint and spread a little toward their ends (4.8 cm apart there); the near rein ends in a
// small scroll curled outward, the far one drawn to a blunt taper.
// Ahead of the joint each bar bows outward into a short jaw that turns in at its tip, so the two jaws close round a lump
// of glowing charcoal 5 cm long, blocky as broken charcoal is: a crust of black plates (a dull sheen toward the key, pale
// ash dusting the upper ones) split by burning seams of orange (178,86,26), the seams wider low down where the draught
// feeds it, a yellow core only in the middle of the widest. The bars lie one on the
// other at the joint: the near bar 3 mm in front of the tongs' middle plane, the far bar 3 mm behind, each widening into
// a round boss there, a domed rivet through both. The iron is old forged iron under a veil of soot (soft broken tone, F30, its mid
// value kept well off the dark panel), one continuous hard pale light along each bar's upper-left arris, a darker shadow band on
// each bar's turned-away half, hammer dents and scale flecks, soot thickening toward the jaws, the reins rubbed to bare grey where hands hold them, a dull heat scale on the jaws, and
// warm light from the ember on the jaw faces that look at it. Pose {yaw 24, tilt 22, roll -64}: the tongs stand steeply,
// the jaws and the ember at the top (so they read apart from the long, low blowpipe), the reins spreading below.
// Anchors: each bar from its centre line (metres, in the tongs' plane: x along, y across); the bosses and rivet on the
// joint at x 0; the ember's centre between the jaw tips (the crust cells laid on its own sphere of directions); the
// ember's light from its centre. Layers: the ember's glow (behind all) > far bar and
// its boss, its arris light > ember (small crust plates in a crazed net of burning seams) > near bar, its arris light,
// its boss, rivet.
def('rl_pyre_tongs', { size: 0.31, Yc: 0.1, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 24, tilt: 22, roll: -64 }, W = p => V.rot(p, pose), O = q(0.0, 0.1), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = (x, y, z) => W([x * u, -y * u, z * u]), NRM = V.norm(W([0, 0, 1])), rng = K.rngOf(902);
  const EC = M(0.066, 0, 0), kI = 1 / (0.012 * u);
  // the two centre lines (sg +1: the near bar, handle on +y, jaw on -y)
  const bar = sg => { const y = v => v * sg;
    const pts = [[-0.245, y(0.024)], [-0.2, y(0.0205)], [-0.12, y(0.0145)], [-0.05, y(0.0075)], [-0.016, y(0.0028)], [0, 0], [0.016, y(-0.0085)], [0.032, y(-0.0225)], [0.048, y(-0.0265)], [0.06, y(-0.0245)], [0.067, y(-0.0195)]];
    return pts; };
  // the near bar's scroll: the rein's end curled outward (+y) into a small round
  const scroll = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * 0.5 + i / 8 * Math.PI * 1.35, rr = 0.009 * (1 - i / 8 * 0.35); return [-0.245 - 0.004 + Math.cos(a) * rr * -1, 0.024 + 0.009 + Math.sin(a) * -rr]; }).reverse();
  const S = scene();
  const ironT = (n, p, s, sg) => { const toE = V.sub(EC, p), dE = Math.hypot(...toE) / u;
    // soot-black, a little rust; worn bare grey where the reins are held (s 0.08..0.4); heat scale on the jaws
    // the iron's mid value raised toward the reins' bare grey (so the bars hold on the dark panel), soot only a veil
    let c = mix(ironCol(n, p, { k: kI, rust: 0.03, seed: 31 + sg, dark: 0.1, lift: 0.8, rustLift: 0.2 }), ironCol(n, p, { k: kI, rust: 0.02, seed: 33, bare: true }), 0.7); c = mix(c, '#a2a8ac', 0.34);
    const held = Math.exp(-Math.pow((s - 0.24) / 0.13, 2)); if (held > 0.05) c = mix(c, ironCol(n, p, { k: kI, rust: 0.02, seed: 33, bare: true }), held * 0.75);
    // the bar's turned-away half in a darker shadow band (its section is a flattened oval: the shade side reads as a band)
    const sh = clamp((n[0] * 0.8 + n[1] * 0.6 - 0.12) / 0.2); if (sh > 0) c = mix(c, '#24272a', sh * 0.45);
    // soot thickening toward the jaws (they sit in the fire), patchy
    c = mix(c, '#0e0d0e', clamp((s - 0.62) / 0.25) * (0.5 + 0.3 * noise3(p[0] * kI * 1.5, p[1] * kI * 1.5, p[2] * kI * 1.5, 39))); if (s > 0.8) c = mix(c, K.lumOf(n) > 0.5 ? '#4a4650' : '#141218', clamp((s - 0.8) / 0.12) * 0.4);
    const face = V.dot(n, V.norm(toE)); if (face > 0 && dE < 0.06) c = mix(c, '#e08a3a', Math.pow(1 - dE / 0.06, 1.6) * face * 0.75);
    return c; };
  const drawBar = (sg) => { let pts = bar(sg); if (sg > 0) pts = [...scroll, ...pts.slice(1)];
    const z0 = sg * 0.0031, cl = arcOf(crPath(pts.map(([x, y]) => M(x, y, z0)), 10));
    const hw = s => 1.3 * (sg > 0 && s < 0.12 ? 0.0034 + 0.0016 * s / 0.12 : s < 0.06 ? 0.0036 + 0.0016 * s / 0.06 : 0.0052) * (s > 0.86 ? 1 - (s - 0.86) * 1.6 : 1) * u, ht = s => 1.2 * (s > 0.9 ? 0.0024 : 0.0029) * u * (sg > 0 && s < 0.12 ? 0.85 : 1);
    const rad = (s, ph) => { const a = hw(s), b = ht(s), c = Math.abs(Math.cos(ph)), d = Math.abs(Math.sin(ph)); return 1 / Math.pow(Math.pow(c / a, 5) + Math.pow(d / b, 5), 1 / 5); };
    const T = tube3d(f, S, O, s => cl.at(s), rad, (n, s, ph, p) => ironT(n, p, s, sg), { ns: 260, np: 36, ref: () => NRM, ink: 3.2 });
    return T; };
  const S1 = S; let TB, TA;
  // the bosses: a round flat swelling on each bar at the joint (a short cylinder about the tongs' normal), the rivet
  const boss = (sg) => { const c = M(0, 0, sg * 0.0031), R = 0.0105 * u, h = 0.0029 * u, e1 = V.norm(W([1, 0, 0])), e2 = V.norm(V.cross(NRM, e1)), qs = [];
    for (let i = 0; i < 64; i++) { const a0 = i / 64 * Math.PI * 2, a1 = (i + 1) / 64 * Math.PI * 2, am = (a0 + a1) / 2, rd = a => V.add(V.mul(e1, Math.cos(a) * R), V.mul(e2, Math.sin(a) * R));
      const p = [V.add(c, V.add(rd(a0), V.mul(NRM, h))), V.add(c, V.add(rd(a1), V.mul(NRM, h))), V.add(c, V.add(rd(a1), V.mul(NRM, -h))), V.add(c, V.add(rd(a0), V.mul(NRM, -h)))], n = V.norm(V.add(V.mul(e1, Math.cos(am)), V.mul(e2, Math.sin(am))));
      qs.push({ p, n, z: p.reduce((s, x) => s + x[2], 0) / 4, col: ironT(n, p[0], 0.62, sg) }); }
    const top = { p: Array.from({ length: 48 }, (_, i) => V.add(c, V.add(V.add(V.mul(e1, Math.cos(i / 48 * Math.PI * 2) * R), V.mul(e2, Math.sin(i / 48 * Math.PI * 2) * R)), V.mul(NRM, h)))), n: NRM };
    top.col = ironT(NRM, top.p[0], 0.62, sg);
    S.add(c[2] + h + 0.5, () => { const vis = qs.filter(x => x.n[2] > -0.05); let g = '';
      for (const x of [...vis, top]) g += `<path d="${SO.pd(x.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(9)}" stroke-linejoin="round"/>`;
      for (const x of vis.sort((a, b) => a.z - b.z)) g += `<path d="${SO.pd(x.p.map(P))}" fill="${x.col}" stroke="${x.col}" stroke-width="${SO.w(1.2)}"/>`;
      g += `<path d="${SO.pd(top.p.map(P))}" fill="${top.col}"/>`;
      // hammer dimples on the boss face, a lit arc on its upper-left rim
      const tp = top.p.map(P); g += `<path d="${SO.sm(tp.slice(20, 34), false)}" stroke="#c8ccd0" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.85"/><path d="${SO.pd(tp)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`;
      if (sg > 0) { const rc = P(V.add(c, V.mul(NRM, h))), rr = SO.w(8.5), rid = `rl7rv${f.o.seed}`;
        // the rivet's domed head: lit from the upper left (a radial gradient whose bright point sits up-left), darker only on
        // its lower-right edge: no dark centre (eye rule)
        f.defs.push(`<radialGradient id="${rid}" cx="0.36" cy="0.32" r="0.75"><stop offset="0" stop-color="#d4d8dc"/><stop offset="0.35" stop-color="#8a8e92"/><stop offset="0.8" stop-color="#4a4c50"/><stop offset="1" stop-color="#2c2e30"/></radialGradient>`);
        g += `<circle cx="${f1(rc[0])}" cy="${f1(rc[1])}" r="${f1(rr)}" fill="url(#${rid})" stroke="${INK}" stroke-width="${SO.w(2)}"/>`; }
      f.raw(g); }); };
  // the ember: a lump of charcoal between the jaws, a displaced ellipsoid seen in the same pose
  const er = (a, b) => { const n1 = noise3(Math.cos(a) * Math.cos(b) * 2.2 + 3, Math.sin(b) * 2.2, Math.sin(a) * Math.cos(b) * 2.2, 61), n2 = noise3(Math.cos(a) * Math.cos(b) * 5 + 1, Math.sin(b) * 5, Math.sin(a) * Math.cos(b) * 5, 62);
    return 1 + 0.16 * (n1 - 0.5) + 0.07 * (n2 - 0.5); };
  const sgp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  const EF = (a, b) => { const k = er(a, b), cb = sgp(Math.cos(b), 0.55), sb = sgp(Math.sin(b), 0.55), ca = sgp(Math.cos(a), 0.55), sa = sgp(Math.sin(a), 0.55); return V.add(EC, W([ca * cb * 0.025 * u * k, -sb * 0.018 * u * k, sa * cb * 0.017 * u * k])); };
  const ES = psurf(EF, 0, Math.PI * 2, -Math.PI / 2, Math.PI / 2, 120, 64, () => '#000');
  const hot = (a, b) => { const p = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; return noise3(p[0] * 2.4 + 7, p[1] * 2.4, p[2] * 2.4, 66) * 0.7 + noise3(p[0] * 6, p[1] * 6, p[2] * 6, 67) * 0.3; };
  // the crust: plates of black charcoal (cells round seeded points on the lump's sphere of directions) split by burning
  // seams; the seams open wider low down, where the draught feeds the fire
  const rc = K.rngOf(905), feat = Array.from({ length: 64 }, () => { const z2 = rc() * 2 - 1, t = rc() * Math.PI * 2, r0 = Math.sqrt(1 - z2 * z2); return [r0 * Math.cos(t), z2, r0 * Math.sin(t)]; });
  const cell = (a, b) => { const d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; let d1 = 9, d2 = 9, i1 = 0; feat.forEach((p, i) => { const e = Math.hypot(p[0] - d[0], p[1] - d[1], p[2] - d[2]); if (e < d1) { d2 = d1; d1 = e; i1 = i; } else if (e < d2) d2 = e; }); return { gap: d2 - d1, id: i1, b }; };
  ES.quads.forEach(qd => { const m = V.mul(qd.p.reduce((s, x) => V.add(s, x), [0, 0, 0]), 0.25); if (V.dot(qd.n, V.sub(m, EC)) < 0) qd.n = V.mul(qd.n, -1);
    const l = K.lumOf(qd.n), up = -qd.n[1], cc = cell(qd.a, qd.b), wS = 0.035 + 0.11 * Math.pow(clamp(-up * 0.8 + 0.45), 1.5) + 0.025 * noise2(qd.a * 5, qd.b * 5, 91);
    // a plate: black with a dull glassy sheen toward the key, each plate a little different; ash dusting the upper plates
    let c = l > 0.55 ? mix('#1c1a19', '#56524e', clamp((l - 0.55) / 0.35)) : mix('#090807', '#1c1a19', l / 0.55);
    c = mix(c, '#000000', hash3(cc.id, 1, 2, 9) * 0.25);
    if (up > 0.2 && hash3(cc.id, 3, 4, 9) > 0.35) c = mix(c, l > 0.5 ? '#9aa0a2' : '#4a4e50', clamp((up - 0.2) * 2) * (0.45 + 0.4 * noise2(qd.a * 9, qd.b * 9, 92)));
    // the seam: orange (178,86,26), brighter in the middle of the widest ones; plate edges near a seam glow dull
    if (cc.gap < wS) { const t = 1 - cc.gap / wS; c = t > 0.55 && wS > 0.1 ? mix('#c86e24', '#f6b450', clamp((t - 0.55) / 0.35)) : mix('#8a3c12', '#b2561a', clamp(t * 1.8)); }
    else if (cc.gap < wS * 1.8) c = mix(c, '#5a2a10', (1 - (cc.gap - wS) / (wS * 0.8)) * 0.6);
    qd.col = c; });
  // draw: the ember's glow (behind everything: the light round the ember), the far bar and its boss, the ember, the near bar
  // the ember's glow, round the ember only (it is the source), soft and warm
  { const c = P(EC), gl = blurF(f, SO.w(16), 'eg'); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.04 * u)}" ry="${f1(0.036 * u)}" fill="#e08a30" opacity="0.5" filter="url(#${gl})"/>`); }
  // a continuous pale edge light along each bar's upper-left edge (the arris that faces the key), one line per bar from
  // the rein's end to the jaw, drawn right after its own bar (so the far bar's light lies under the near bar), toned to
  // worn iron, not polished steel
  const edgeLight = T => { const run = [];
    for (let i = 3; i < T.NS - 3; i++) { let bp = 0, bl = -1; for (let k = 0; k < 24; k++) { const ph = k / 24 * Math.PI * 2, n = T.nrm(i, ph); if (n[2] < 0.05) continue; const l = K.lumOf(n) + 0.3 * n[2]; if (l > bl) { bl = l; bp = ph; } }
      run.push(T.P(T.pt(i, bp, -0.6))); }
    f.raw(`<path d="${SO.sm(run, false)}" stroke="#9aa0a4" stroke-width="${SO.w(4.5)}" fill="none" stroke-linecap="round" opacity="0.45"/><path d="${SO.sm(run, false)}" stroke="#c8ccd0" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round" opacity="0.9"/>`); };
  TB = drawBar(-1); S.flush(); edgeLight(TB); boss(-1); S.flush();
  const drawEmber = () => { mesh(f, O, ES.quads, { ink: 4.4, blur: SO.w(0.9) });
    // the checks: a few long splits along the wood's grain (the lump's long axis) and short cross cracks between them, each an
    // open gap glowing orange, yellow only deep in the widest; uneven in length and spacing (F32)
    const onE = (a, b, k = 1.0) => { const p = V.sub(EF(a, b), EC); return P(V.add(EC, V.mul(p, k))); };
    const vis = (a, b) => { const e = 0.01, n = V.cross(V.sub(EF(a + e, b), EF(a - e, b)), V.sub(EF(a, b + e), EF(a, b - e))), p = V.sub(EF(a, b), EC); return (V.dot(n, p) > 0 ? n : V.mul(n, -1))[2] > 0.1 * Math.hypot(...n); };
    let g = ''; const crack = (pts, w) => { const sp = pts.filter(([a, b]) => vis(a, b)).map(([a, b]) => onE(a, b, 1.01)); if (sp.length < 2) return;
      g += `<path d="${SO.sm(sp, false)}" stroke="#0a0604" stroke-width="${SO.w(w + 2.2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${SO.sm(sp, false)}" stroke="#b2561a" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (w > 3) g += `<path d="${SO.sm(sp.slice(1, -1), false)}" stroke="#f6c060" stroke-width="${SO.w(w * 0.4)}" fill="none" stroke-linecap="round"/>`; };
    f.raw(g); };
  drawEmber();
  TA = drawBar(1); S.flush(); edgeLight(TA); boss(1); S.flush();
  // hammer dents (a short dark crescent with a lit lower lip, along the bar) and scale flecks (small irregular dark
  // flakes), placed at random on the faces that look at us, each its own size
  { const rd = K.rngOf(907); let g = ''; for (const T of [TB, TA]) for (let k = 0; k < 26; k++) { const i = 10 + Math.floor(rd() * (T.NS - 30)), ph = rd() * Math.PI * 2, n = T.nrm(i, ph); if (n[2] < 0.5) continue;
      const c = T.P(T.pt(i, ph)), tg = V.norm(V.sub(T.FR[Math.min(T.NS, i + 1)].c, T.FR[i].c)), t2 = [tg[0], tg[1]], l2 = Math.hypot(...t2) || 1, ux = [t2[0] / l2, t2[1] / l2];
      if (rd() < 0.45) { const L = SO.w(4 + rd() * 6), a0 = [c[0] - ux[0] * L / 2, c[1] - ux[1] * L / 2], a1 = [c[0] + ux[0] * L / 2, c[1] + ux[1] * L / 2], mid = [c[0] - ux[1] * SO.w(1.6), c[1] + ux[0] * SO.w(1.6)];
        g += `<path d="M${f1(a0[0])} ${f1(a0[1])} Q${f1(mid[0])} ${f1(mid[1])} ${f1(a1[0])} ${f1(a1[1])}" stroke="#141516" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="M${f1(a0[0])} ${f1(a0[1] + SO.w(1.6))} Q${f1(mid[0])} ${f1(mid[1] + SO.w(1.6))} ${f1(a1[0])} ${f1(a1[1] + SO.w(1.6))}" stroke="#c8ccd0" stroke-width="${SO.w(1)}" fill="none" stroke-linecap="round" opacity="0.6"/>`; }
      else { const r0 = SO.w(1 + rd() * rd() * 3), pts = Array.from({ length: 6 }, (_, j) => { const a = j / 6 * Math.PI * 2 + rd() * 0.6, rr = r0 * (0.6 + rd() * 0.7); return [c[0] + Math.cos(a) * rr * 1.4, c[1] + Math.sin(a) * rr]; });
        g += `<path d="${SO.pd(pts)}" fill="#0c0c0d" opacity="0.8"/>`; } }
    f.raw(g);
    // the rivet's hard highlight
    const rc = TA.P(V.add(M(0, 0, 0.0031), V.mul(NRM, 0.0029 * u))); f.raw(`<circle cx="${f1(rc[0] - SO.w(3.2))}" cy="${f1(rc[1] - SO.w(3.4))}" r="${SO.w(1.9)}" fill="#ffffff"/>`); }
  return { noFx: true };
} });

// ---- BONE DICE (Rare: when 3+ cards are exhausted in one Ordo, +1 vigour next round). Look change: must not copy the
// weapon icon w_bone_dice: pips drilled and uneven, the dice tumbling apart. No face of pips may read as a face: no two-pip
// face toward us, no six as a tidy grid.
// 3D (rule 7): two hand-cut bone dice, each about 1.8 cm (not true cubes: one a little long, one a little skewed), every
// edge and corner worn round (a superellipsoid, exponent 7) and the faces polished smooth. Each die keeps the old rule
// (opposite faces sum to seven) and shows three faces that meet at one corner. Die A, nearer and lower left, has landed
// and is still rolling, tipped up on an edge: its 3 faces us on the left flank, its 5 on the right flank, its 1 on top. Die
// B is a die's width behind and above it, still in the air, rolled over on its corner (pose roll 33): its 4 faces us as a
// tilted, unevenly drilled square, its 5 a narrow flank on the right, its 1 a thin top; its 2, 3 and 6 face away. Pips are drilled by hand: each its own size, set a little off its place, some deeper (dark, a lit lower-right
// wall inside where the key falls in), one on die A half filled with old grime (shallower, brown). Bone: old ivory,
// cooler in the source (the grade warms it), with fine dark canal streaks running along each die's grain, brown handling
// stains in the low places, the rounded edges catching the key by their own normals (worn smooth).
// Anchors: each die's surface from its superellipsoid in its own frame; each face's pips from that face's frame (centre,
// two axes) on the face's flat; the grain streaks along each die's own long axis. Layers: die B (far) > die A (near); per
// die: surface (one mesh, softened, stains in its colour) > grain streaks (clipped) > pips.
def('rl_bone_dice', { size: 0.07, Yc: 0.03, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const O = q(0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]], s0 = 0.009 * u;
  const BONE = [[0, '#2a241c'], [0.25, '#575040'], [0.48, '#8c8470'], [0.68, '#b2ab94'], [0.86, '#cdc8b6'], [1, '#e4e1d6']];
  const sgp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e), ex = 2 / 7;
  // pip layouts per face value, face units (-1..1), a little off true; jitter added per die
  const LAY = { 1: [[0.06, -0.04]], 2: [[-0.5, 0.5], [0.5, -0.5]], 3: [[-0.52, 0.5], [0.02, 0.0], [0.5, -0.54]], 4: [[-0.5, 0.52], [0.52, 0.48], [-0.48, -0.5], [0.5, -0.52]], 5: [[-0.52, 0.5], [0.5, 0.54], [0.0, 0.02], [-0.5, -0.5], [0.54, -0.48]], 6: [[-0.5, 0.56], [-0.52, 0.0], [-0.48, -0.56], [0.5, 0.52], [0.54, 0.02], [0.5, -0.54]] };
  const die = (o) => { const W = p => V.add(o.c, V.rot([p[0] * o.sc[0] + p[1] * o.sk, p[1] * o.sc[1], p[2] * o.sc[2]], o.pose)), rd = K.rngOf(o.seed);
    const F = (a, b) => { const cb = sgp(Math.cos(b), ex), x = s0 * cb * sgp(Math.cos(a), ex), y = s0 * sgp(Math.sin(b), ex), z = s0 * cb * sgp(Math.sin(a), ex); return W([x, -y, z]); };
    const S = psurf(F, 0, Math.PI * 2, -Math.PI / 2, Math.PI / 2, 96, 64, () => '#000'), cen = o.c, kG = 1 / (0.004 * u);
    S.quads.forEach(qd => { const m = V.mul(qd.p.reduce((s, x) => V.add(s, x), [0, 0, 0]), 0.25); if (V.dot(qd.n, V.sub(m, cen)) < 0) qd.n = V.mul(qd.n, -1);
      const l = K.lumOf(qd.n); let c = ramp(BONE, l * 0.96 + 0.02);
      const st = fbm3(m[0] * kG, m[1] * kG, m[2] * kG, o.seed); c = mix(c, l > 0.5 ? '#8c7454' : '#3a2e1e', clamp((st - 0.52) * 2.4) * 0.5);
      qd.col = c; qd.m = m; });
    mesh(f, O, S.quads, { ink: 4.6, blur: SO.w(1.2) });
    const vis = S.quads.filter(x => x.n[2] > 0), clipD = vis.map(x => SO.pd(x.p.map(P))).join(' ');
    // the grain: fine dark canal streaks along the die's long axis (local x), each its own length, placed at random on the
    // surface, clipped to the die; a few pale streaks between
    { let g = ''; const ax = V.norm(V.sub(W([1, 0, 0]), W([0, 0, 0])));
      for (let i = 0; i < 44; i++) { const a = rd() * Math.PI * 2, b = (rd() - 0.5) * Math.PI * 0.96, p0 = F(a, b), nn = S.nrm(a, b); if (nn[2] < 0.15) continue;
        const L = s0 * (0.15 + rd() * rd() * 0.7), t = V.norm(V.sub(ax, V.mul(nn, V.dot(ax, nn)))), a2 = P(p0), b2 = P(V.add(p0, V.mul(t, L)));
        g += `<path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="${rd() < 0.75 ? '#4a3c2a' : '#f6f2e6'}" stroke-width="${SO.w(0.7 + rd() * 0.9)}" opacity="${f1((0.18 + rd() * 0.25) * 100) / 100}" stroke-linecap="round"/>`; }
      f.raw(`<g ${SO.clipTo(f, clipD)}>${g}</g>`); }
    // the pips: on each face that looks at us, drilled holes laid in the face's own plane
    const faces = [[[0, 0, 1], [1, 0, 0], [0, -1, 0]], [[1, 0, 0], [0, 0, -1], [0, -1, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, -1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, 0, -1], [-1, 0, 0], [0, -1, 0]]];
    let g = '';
    o.vals.forEach((val, fi) => { if (!val) return; const [nL, e1L, e2L] = faces[fi], n = V.norm(V.sub(W(V.mul(nL, 1)), W([0, 0, 0]))); if (n[2] < 0.12) return;
      (LAY[val]).forEach(([pu, pv], k) => { const ju = pu + (rd() - 0.5) * 0.16, jv = pv + (rd() - 0.5) * 0.16, rr = s0 * (0.115 + rd() * 0.05) * (val === 1 ? 1.7 : 1);
        const cL = V.add(V.mul(nL, s0 * 0.995), V.add(V.mul(e1L, ju * s0 * 0.68), V.mul(e2L, jv * s0 * 0.68)));
        const ring = (kr, dn) => Array.from({ length: 18 }, (_, i) => { const t = i / 18 * Math.PI * 2, wob = 1 + 0.08 * Math.sin(t * 3 + k + fi); return P(W(V.add(V.add(cL, V.mul(nL, -dn)), V.add(V.mul(e1L, Math.cos(t) * rr * kr * wob), V.mul(e2L, Math.sin(t) * rr * kr * wob))))); });
        const rim = ring(1, 0), deep = ring(0.92, s0 * 0.22), id = SO.pd(rim);
        const grimeK = o.grime && o.grime[0] === fi && o.grime[1] === k;
        // inside: dark grime at the bottom; the wall facing the key-lit side (lower right) lit, upper left in shadow
        g += `<path d="${id}" fill="${grimeK ? '#6a5236' : '#6e6250'}" stroke="#20170e" stroke-width="${SO.w(1.3)}"/>`;
        // inside the drilled hole: its far (lower-right) wall lit by the key, the bottom and near wall in shadow
        g += `<g ${SO.clipTo(f, id)}><path d="${SO.pd(deep.map(([x, y]) => [x - rr * 0.22, y - rr * 0.26]))}" fill="${grimeK ? '#4a3824' : '#1a120a'}"/></g>`;
        // the drilled lip catches a little light on its lower-right edge
        g += `<path d="${SO.sm(rim.slice(1, 7), false)}" stroke="#f2eee2" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.6"/>`; }); });
    f.raw(g);
    // the polished sheen along the rounded edges that face the key: points where the normal turns fastest and faces the light
    { let gs = ''; for (const [a0, b0, a1, b1] of o.sheen) { const pts = Array.from({ length: 14 }, (_, i) => P(F(a0 + (a1 - a0) * i / 13, b0 + (b1 - b0) * i / 13)));
        gs += `<path d="${SO.sm(pts, false)}" stroke="#fbfaf4" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round" opacity="0.75"/>`; }
      f.raw(gs); }
    return { F, W }; };
  // faces order: +z (front), +x (right), +y (top, local y down so [0,-1,0]), -x, -y, -z
  const dB = die({ c: [0.013 * u, -0.017 * u, -0.02 * u], pose: { yaw: -22, tilt: 13, roll: 33 }, sc: [1, 1.0, 1.04], sk: 0.06, seed: 333, vals: [4, 5, 1, 2, 6, 3], sheen: [], grime: null });
  const dA = die({ c: [-0.008 * u, 0.006 * u, 0], pose: { yaw: -38, tilt: 27, roll: -17 }, sc: [1.06, 1.0, 1.0], sk: 0, seed: 311, vals: [3, 5, 1, 2, 6, 4], sheen: [], grime: [1, 2] });
  return { noFx: true };
} });

// ---- WAX SEAL (Common: each flask also heals the hero in rank I by 3). Look change: green wax (red is for blood); the
// stamp's handle turned wood.
// 3D (rule 7): a desk seal 7.8 cm long lying on its side: a brass matrix (a disc 2.8 cm across and 6 mm thick, its edge
// chamfered, its face engraved) with a brass ferrule above it, and a turned walnut handle (a baluster swell, a slim neck
// with a bead, a round knob). Its axis runs from the knob at the upper left down to the matrix at the lower right, the
// face turned to the lower right and a little toward us (pose pitch 30, roll -48), so the face shows as a narrow oval of
// bright polished brass and the wax stands out from it in silhouette (never a ring round a dark centre). A lump of green sealing wax is stuck to the face off its centre toward the lower edge: a
// lumpy, irregular blob about 1.7 cm across and 1 cm high, its top pressed flat where it met the paper, a soft waxy
// sheen (no glint); on the lower right it has run over the rim's chamfer and down the side wall while soft, breaking the
// brass ring. The bare brass of the face shows no
// device (it is under the wax).
// Brass is coloured by reflection (envCol, an olive brass palette kept below gold), tarnish dark in the ferrule's
// groove; walnut in smooth tone with flame grain along the axis and the turning's fine rings.
// Anchors: the whole stamp one profile revolved about its axis (face at y 0); the wax from the face's plane, its centre
// on the face's measured lowest-right edge, the part past the rim wrapped over the chamfer and down the wall. Layers: stamp (one mesh) >
// face sheen, tarnish > wax shadow > wax > soft sheen > brass edge lights.
def('rl_wax_seal', { size: 0.1, Yc: 0.04, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { pitch: 30, yaw: 0, roll: -48 }, W = p => V.rot(p, pose), O = q(0.0, 0.04), P = p => [O[0] + p[0], O[1] + p[1]];
  const rng = K.rngOf(1201), yB = 0.0172;
  const prof0 = [[0.0, 0.0], [0.0128, 0.0], [0.014, 0.0012], [0.014, 0.0058], [0.0128, 0.007], [0.0072, 0.0082], [0.0064, 0.0092], [0.0065, 0.0158], [0.0058, 0.0168], [0.0048, 0.0176], [0.0058, 0.024], [0.0074, 0.031], [0.0066, 0.038], [0.0042, 0.045], [0.0036, 0.049], [0.005, 0.052], [0.0036, 0.0555], [0.0039, 0.059], [0.0072, 0.065], [0.008, 0.0705], [0.006, 0.0755], [0.0, 0.0775]];
  const prof = crPath(prof0, 6), pa = arcOf(prof.map(([r, y]) => [r, y]));
  const rf = (s, th) => pa.at(s)[0] * (1 + (pa.at(s)[1] > yB ? 0.004 * Math.sin(th * 3) : 0)), ys = (s, th) => pa.at(s)[1];
  const BR = { smooth: true, specAt: 0.92, sky: '#86784a', sky2: '#a49664', mid: '#4a3c1c', hor: '#120e06', gnd: '#34280f', gnd2: '#44361c', spec: '#d8cea8' };
  const WAL = [[0, '#120a05'], [0.3, '#28180c'], [0.55, '#422c1a'], [0.78, '#62442a'], [1, '#866448']];
  const col = (n, s, th, l3) => { const y = -l3[1] / u; if (y < yB) { let c = envCol(n, BR); if (y > 0.0072 && y < 0.0092) c = mix(c, '#14100a', 0.55); if (y > 0.0155) c = mix(c, '#2a2214', 0.35); return c; }
    const l = K.lumOf(n), g = noise2(th * 1.6 + 3, y * 260 + 2.2 * Math.sin(th * 2), 41), ring = noise2(y * 900, th * 0.3, 43);
    let c = ramp(WAL, clamp(l * 0.95 + (g - 0.5) * 0.4)); c = mix(c, '#140c06', clamp((ring - 0.58) * 2.6) * 0.45);
    if (l > 0.8) c = mix(c, '#b49478', (l - 0.8) * 1.8);   // the polished turning's soft sheen
    return c; };
  const R = revolve(W, u, rf, ys, 420, 160, col, {});
  // normals from revolve point outward on the side walls; on the face (r grows from 0 at y 0) they come out reversed: fix
  R.quads.forEach(qd => { const ax = W([0, -qd.p.reduce((s, x) => s, 0), 0]); const m = V.mul(qd.p.reduce((s, x) => V.add(s, x), [0, 0, 0]), 0.25);
    const y = ys(qd.s, 0); const axisPt = W([0, -y * u, 0]); let out = V.sub(m, axisPt); if (pa.at(qd.s)[1] < 0.0004) out = W([0, 1, 0]); if (V.dot(qd.n, out) < 0) qd.n = V.mul(qd.n, -1); qd.col = col(qd.n, qd.s, qd.th, R.loc(qd.s, qd.th)); });
  mesh(f, O, R.quads, { ink: 5, blur: SO.w(0.7) });
  // the face: its plane, axes and outline
  const fN = V.norm(W([0, 1, 0])), fc = W([0, 0, 0]), e1 = V.norm(W([1, 0, 0])), e2 = V.norm(W([0, 0, 1])), Rf = 0.0128 * u;
  const onF = (a, b, h = 0) => V.add(fc, V.add(V.add(V.mul(e1, a * u), V.mul(e2, b * u)), V.mul(fN, h * u)));
  const faceP = Array.from({ length: 96 }, (_, i) => P(onF(Math.cos(i / 96 * Math.PI * 2) * 0.0128, Math.sin(i / 96 * Math.PI * 2) * 0.0128))), faceD = SO.pd(faceP);
  // the polished face mirrors the room: lighter toward the upper left, a soft dark band, warm brass lower right
  { const b = K.E.bbox(faceP), gid = `rl7sf${f.o.seed}`;
    f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="#a8945a"/><stop offset="0.32" stop-color="#c8b274"/><stop offset="0.55" stop-color="#86723e"/><stop offset="0.7" stop-color="#6a5830"/><stop offset="1" stop-color="#9a8650"/></linearGradient>`);
    f.raw(`<path d="${faceD}" fill="url(#${gid})"/>`); }
  // the wax sits toward the face's edge lowest on screen (it ran there while soft), its edge spilling over the rim
  function wcF() { let best = -1e9, bt = 0; for (let i = 0; i < 72; i++) { const t = i / 72 * Math.PI * 2, p = P(onF(Math.cos(t) * 0.0128, Math.sin(t) * 0.0128)); if (p[1] + p[0] * 0.4 > best) { best = p[1] + p[0] * 0.4; bt = t; } } return [Math.cos(bt) * 0.0074, Math.sin(bt) * 0.0074]; }
  // the wax dome: its outline on the face round an off-centre point, lumpy; its top pressed flat; built as a height field
  const wc = wcF(), wR = t => 0.0086 * (1 + 0.1 * Math.sin(2 * t + 0.5) + 0.08 * Math.sin(3 * t + 2) + 0.18 * (noise2(Math.cos(t) * 1.6 + 5, Math.sin(t) * 1.6, 54) - 0.5));
  const whRaw = (rho, t) => 0.0105 * Math.pow(Math.max(0, 1 - rho * rho), 0.5) * (1 + 0.45 * (noise2(Math.cos(t) * 2 + 3, Math.sin(t) * 2 + rho * 1.5, 51) - 0.5) + 0.22 * (noise2(Math.cos(t) * 5 * rho + 1, Math.sin(t) * 5 * rho + 7, 55) - 0.5)), wCap = (rho, t) => 0.0072 + 0.0006 * noise2(rho * 4 * Math.cos(t), rho * 4 * Math.sin(t), 52);
  const wh = (rho, t) => { const a = whRaw(rho, t), c = wCap(rho, t); return a < c - 0.0012 ? a : c - 0.0012 + 0.0012 * Math.tanh((a - c + 0.0012) / 0.0012); };
  const WF = (rho, t) => { const r0 = Math.min(rho, 1) * wR(t), a = wc[0] + Math.cos(t) * r0, b = wc[1] + Math.sin(t) * r0, rr2 = Math.hypot(a, b), Rr = 0.0128, h = wh(rho, t) + 0.0002;
    if (rr2 <= Rr) return onF(a, b, h);
    // past the face's edge the wax has rolled over the rim and down the side wall while soft: continuous with the part on
    // the face (no fold, no gap), its thickness turning from up to outward, then running down the wall
    // only where the side wall faces us does the wax roll over (elsewhere it would run behind the disc): there it is held
    // at the edge, its height easing to the rim
    const dW = [a / rr2, b / rr2], wallZ = V.add(V.mul(e1, dW[0]), V.mul(e2, dW[1]))[2];
    if (wallZ < 0.25) { const k = Rr / rr2; return onF(a * k, b * k, h * Math.max(0.15, 1 - (rr2 - Rr) / 0.003)); }
    const e = (rr2 - Rr) * clamp((wallZ - 0.25) / 0.25), d = dW, ang2 = Math.min(Math.PI / 2, e / 0.0025), hh = Math.max(0.0009, h), run = Math.max(0, e - 0.0025 * Math.PI / 2);
    const rad = Rr + hh * Math.sin(ang2) + 0.0012 * Math.min(1, run / 0.002), ht = hh * Math.cos(ang2) - run * 1.3;
    return onF(d[0] * rad, d[1] * rad, ht); };
  const WS = psurf(WF, 0, 1, 0, Math.PI * 2, 22, 96, () => '#000');
  const WX = [[0, '#04100a'], [0.25, '#0a2416'], [0.5, '#163e26'], [0.72, '#255a3a'], [0.9, '#3e7a54'], [1, '#76aa86']];
  const waxCol = n => { const l = K.lumOf(n), r = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1], sp = V.dot(V.norm(r), K.L3); return mix(ramp(WX, l * 0.92), '#7aa888', clamp((sp - 0.8) / 0.2) * 0.45); };   // wax: a soft sheen, no glint
  const wb = V.sub(onF(wc[0], wc[1]), V.mul(fN, 0.004 * u)); WS.quads.forEach(qd => { const m = V.mul(qd.p.reduce((s2, x) => V.add(s2, x), [0, 0, 0]), 0.25); if (V.dot(qd.n, V.sub(m, wb)) < 0) qd.n = V.mul(qd.n, -1); qd.col = waxCol(qd.n);
    // the pressed top (where the wax met the paper): a flat, matte, lighter facet with the paper's tooth in it
    if (whRaw(qd.a, qd.b) > wCap(qd.a, qd.b) - 0.0004) { qd.col = mix(qd.col, '#24503a', 0.35); qd.col = mix(qd.col, '#0e2416', noise2(qd.a * 30, qd.b * 9, 53) * 0.3); } });
  // tarnish creeping in from the face's edge, soft and broken
  K.grime(f, rng, faceD, faceP.filter((p, i) => i % 13 === 3).map(p => [p[0], p[1], SO.w(3 + rng() * 3)]), '#2a2010', 0.3);
  f.raw(`<path d="${faceD}" fill="none" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  // the wax's contact shadow on the face, then the dome
  { const base = Array.from({ length: 64 }, (_, i) => { const t = i / 64 * Math.PI * 2; return P(onF(wc[0] + Math.cos(t) * wR(t) * 1.04 + 0.0006, wc[1] + Math.sin(t) * wR(t) * 1.04 + 0.0007)); }); f.raw(`<g ${SO.clipTo(f, faceD)}><path d="${SO.sm(base)}" fill="#1a1408" opacity="0.5" filter="url(#${blurF(f, SO.w(2.5), 'ws')})"/></g>`); }
  // facets of the roll over the rim that tip away from us are still wax seen through the sliver: drawn, coloured by their
  // turned normal, so the roll shows no hole
  mesh(f, O, WS.quads, { ink: 3.6, blur: SO.w(1.8) });

  // the dome's wet highlight: a soft spec where the dome's surface mirrors the key (found from its normals)
  { let best = null, bs = -1; for (const qd of WS.quads) { if (qd.n[2] < 0.2) continue; const n = qd.n, r = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1], sp = V.dot(V.norm(r), K.L3); if (sp > bs) { bs = sp; best = qd; } }
    if (best) { const c = P(V.mul(best.p.reduce((s2, x) => V.add(s2, x), [0, 0, 0]), 0.25)); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(6)}" ry="${SO.w(3.6)}" transform="rotate(-30 ${f1(c[0])} ${f1(c[1])})" fill="#cce6d4" opacity="0.4" filter="url(#${blurF(f, SO.w(3.5), 'wh')})"/>`); } }
  // a crisp highlight down the ferrule's and the disc wall's lit sides (polished brass)
  { const line = (y0, y1, th) => Array.from({ length: 8 }, (_, i) => P(R.pt(0, 0))).length && Array.from({ length: 8 }, (_, i) => { const y = y0 + (y1 - y0) * i / 7; let sb = 0; for (let k = 0; k <= 200; k++) { if (pa.at(k / 200)[1] >= y) { sb = k / 200; break; } } return P(R.pt(sb, th)); });
    let bt = 0, bsv = -1; for (let i = 0; i < 72; i++) { const th = i / 72 * Math.PI * 2, n = R.nrm(0.3, th), r = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1], sp = n[2] > 0 ? V.dot(V.norm(r), K.L3) : -1; if (sp > bsv) { bsv = sp; bt = th; } }
    f.raw(`<path d="${SO.sm(line(0.0094, 0.0152, bt), false)}" stroke="#d2c69c" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.6"/><path d="${SO.sm(line(0.0014, 0.0052, bt), false)}" stroke="#d2c69c" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.6"/>`); }
  return { noFx: true };
} });

// ---- CORK BANDOLIER (Uncommon: the belt holds 1 more flask). Leather strap with loops holding three corks and an empty
// vial.
// 3D (rule 7): a length of an apothecary's bandolier, cut from the belt where it crosses the chest: a vegetable-tanned
// strap 3.1 cm wide and 3.4 mm thick, curved as it would lie round a body (an arc of a hoop of radius 8.5 cm about an
// upright axis, from -61 to +61 degrees, so both ends curve away from us), sagging a little toward its ends; its left end
// torn across (ragged tongues, a few frayed fibres), its right end the strap's rounded tip, worn diagonally as across a chest (pose roll -33) and seen from a little above
// (tilt 14) so its upper edge shows and the run of loops curves away at both ends. Four leather loops are stitched across it (each a band 9 mm wide wrapped
// round what it holds and sewn down at both sides with waxed thread), holding upright on its outer face, left to right:
// a tall tapered cork stained dark plum at its foot from the tincture it stopped; a short, fat, oil-darkened cork with its
// top cut off on a slant (the cut pale and fresh); an empty glass vial (a tube with
// a rounded foot and a rolled lip, clear: the strap shows through it, a dried green ring of old tincture low inside); a
// slim cork with a crumbled top edge. Each is its own height, girth and taper (no row of identical stoppers). Cork is
// shaded smoothly by its form, pocked with lenticels (dark pits, each its own size and stretch); leather with a pebble
// grain, darker burnished edges, a tooled crease line along each edge (one continuous groove) and soft creases across it.
// Anchors: the strap from its centre arc (angle phi round the hoop, w across its width); each item stood on the strap's
// outer face at its phi, its axis the hoop's axis, its back touching the face; each loop round its item's measured
// radius at the strap's mid height, its tabs on the face; the stitches along the tabs' outer edges. Layers: strap (top
// edge, face) > per item, far to near: item > loop band and tabs > stitches.
def('rl_cork_bandolier', { size: 0.2, Yc: 0.04, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { tilt: 14, roll: -33, yaw: 0 }, Wg = p => V.rot(p, pose), O = q(0, 0.04), P = p => [O[0] + p[0], O[1] + p[1]], rng = K.rngOf(1404);
  const R = 0.085, HW = 0.0155, TH = 0.0034, PE = 1.06;
  const H = (phi, y, rr) => Wg([Math.sin(phi) * (R + rr) * u, (y + 0.007 * Math.pow(phi / PE, 2) + 0.0015 * Math.sin(phi * 3 + 0.5)) * u, (Math.cos(phi) * (R + rr) - R) * u]);   // hoop point (y down, metres): round a body, the ends sagging a little
  const tang = phi => V.norm(Wg([Math.cos(phi), 0, -Math.sin(phi)])), radl = phi => V.norm(Wg([Math.sin(phi), 0, Math.cos(phi)])), UPv = V.norm(Wg([0, -1, 0]));
  const LEA = [[0, '#1c0c06'], [0.3, '#42200e'], [0.55, '#6e3a1c'], [0.78, '#94582e'], [1, '#b87e4c']], kL = 1 / (0.01 * u);
  const leaCol = (n, p, wear = 0) => { const l = K.lumOf(n); let c = ramp(LEA, l * 0.92 + 0.04); const st = fbm3(p[0] * kL, p[1] * kL, p[2] * kL, 17); c = mix(c, '#24140a', clamp((st - 0.55) * 2.5) * 0.4); if (wear) c = mix(c, '#a07a52', wear * 0.5); return c; };
  const p0 = -PE, p1 = PE;
  // the ends: the left torn across (ragged, each tongue its own length), the right cut to the strap's rounded tip
  const e0 = b => p0 + 0.05 + 0.05 * noise2(b * 3.1 + 2, 0.5, 66) + 0.025 * noise2(b * 9, 1.5, 67), e1 = b => p1 - 0.11 * (1 - Math.sqrt(Math.max(0, 1 - b * b)));
  const phAt = (a, b) => e0(b) + (e1(b) - e0(b)) * (a - p0) / (p1 - p0);
  // the strap: its outer face and its upper edge (the lower edge and the inner face are hidden from this camera)
  const face = psurf((a, b) => H(phAt(a, b), b * HW, TH / 2), p0, p1, -1, 1, 160, 16, () => '#000');
  face.quads.forEach(qd => { if (V.dot(qd.n, radl(phAt(qd.a, qd.b))) < 0) qd.n = V.mul(qd.n, -1); const m = qd.p[0], edge = Math.abs(qd.b) > 0.86 ? 1 : 0; qd.col = edge ? mix(leaCol(qd.n, m), '#140a04', 0.45) : leaCol(qd.n, m); });
  const top = psurf((a, b) => H(phAt(a, -1), -HW, TH / 2 * b), p0, p1, -1, 1, 160, 3, () => '#000');
  top.quads.forEach(qd => { if (V.dot(qd.n, UPv) < 0) qd.n = V.mul(qd.n, -1); qd.col = mix(leaCol(qd.n, qd.p[0]), '#2a180c', 0.35); });
  mesh(f, O, [...face.quads, ...top.quads], { ink: 5 });
  grainOn(f, face.quads.filter(x => x.n[2] > 0), P, { freq: 0.55, amt: 0.6, amtL: 0.3, seed: 21 });
  // the torn end's frayed fibres: a few short pale-brown strands off its ragged edge, each its own length and angle
  { let g = ''; const rf2 = K.rngOf(1441); for (let i = 0; i < 9; i++) { const b = -0.9 + 1.8 * rf2(), a = P(H(e0(b), b * HW, TH / 2)), t = tang(e0(b)), L = SO.w(3 + rf2() * 6), dx = -t[0] * L + (rf2() - 0.5) * SO.w(3), dy = -t[1] * L + (rf2() - 0.5) * SO.w(3);
      g += `<path d="M${f1(a[0])} ${f1(a[1])} q${f1(dx * 0.5 + SO.w(1))} ${f1(dy * 0.5)} ${f1(dx)} ${f1(dy)}" stroke="#8a5a32" stroke-width="${SO.w(1 + rf2())}" fill="none" stroke-linecap="round"/>`; }
    f.raw(g); }
  // the edge creases: a tooled groove a few mm in from each edge (a dark line with a lit lower lip), one continuous line
  // each, and the edges themselves burnished dark
  { const edgeL = (w, dz = 0) => Array.from({ length: 80 }, (_, i) => P(H(phAt(p0 + (p1 - p0) * (0.04 + 0.9 * i / 79), w), w * HW, TH / 2 + 0.0002 + dz)));
    for (const w of [-0.72, 0.72]) f.raw(`<path d="${SO.sm(edgeL(w + 0.05), false)}" stroke="#c08a5a" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.4"/><path d="${SO.sm(edgeL(w), false)}" stroke="#1e0c04" stroke-width="${SO.w(1.5)}" fill="none" opacity="0.6"/>`);
    // wear: a pale scuffed patch along the upper edge where it rubs, and a few creases across the strap by the loops
    let g = ''; const rw = K.rngOf(1431); for (const ph of [-0.48, 0.0, 0.51]) { const a = P(H(ph + (rw() - 0.5) * 0.04, -0.6 * HW, TH / 2)), b = P(H(ph + (rw() - 0.5) * 0.05, 0.55 * HW, TH / 2));
      g += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1((a[0] + b[0]) / 2 + SO.w(3))} ${f1((a[1] + b[1]) / 2)} ${f1(b[0])} ${f1(b[1])}" stroke="#2a1206" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.5"/>`; }
    f.raw(g); }
  // ---- the items
  const items = [
    { phi: -0.706, kind: 'cork', rb: 0.0094, rt: 0.0116, h: 0.056, y0: 0.022, stain: true, seed: 1 },
    { phi: -0.229, kind: 'cork', rb: 0.0124, rt: 0.013, h: 0.04, y0: 0.015, slant: true, seed: 2 },
    { phi: 0.265, kind: 'vial', r: 0.0088, h: 0.072, y0: 0.03, seed: 3 },
    { phi: 0.741, kind: 'cork', rb: 0.0076, rt: 0.0088, h: 0.05, y0: 0.019, crumb: true, seed: 4 } ];
  const CORK = [[0, '#2a1c10'], [0.28, '#5e4428'], [0.52, '#927248'], [0.76, '#b89a6c'], [1, '#d8c094']];
  const itemFrame = (it) => { const rad0 = it.kind === 'vial' ? it.r : Math.max(it.rb, it.rt), c = H(it.phi, 0, TH + rad0 + 0.0006), t = tang(it.phi), r = radl(it.phi);
    // item local (px, y down): x along the tangent, z out from the strap
    const Wr = p => V.add(V.add(V.mul(t, p[0]), V.mul(r, p[2])), V.mul(UPv, -p[1]));
    return { c, W: p => V.add(c, Wr(p)), Wr, t, r, rad0 }; };
  const drawItem = (it) => { const fr = itemFrame(it), rd = K.rngOf(1410 + it.seed);
    if (it.kind === 'cork') {
      // a cork: a slightly tapered plug (radius rb at the foot to rt at the top), its edges eased, a little out of round
      const rf = (s, th) => { const y = s; let r = it.rb + (it.rt - it.rb) * y; r *= (1 + 0.025 * Math.sin(th * 2 + it.seed) + 0.015 * Math.sin(th * 5)); if (y < 0.04) r *= 0.93 + 0.07 * y / 0.04; if (y > 0.97) r *= 1 - (y - 0.97) * 2.5;
        if (it.crumb && y > 0.9) r *= 1 - 0.12 * clamp((y - 0.9) / 0.1) * noise2(th * 3, 1, 9); return r; };
      const ys = (s, th) => -it.y0 + s * it.h + (it.crumb && s > 0.98 ? -0.002 * noise2(th * 4, 2, 7) : 0) + (it.slant ? s * s * 0.0045 * Math.cos(th - 0.6) : 0);
      const body = revolve(fr.Wr, u, rf, ys, 30, 72, () => '#000', { at: fr.c });
      const top = revolve(fr.Wr, u, (s, th) => rf(1, th) * (1 - s), (s, th) => (it.slant ? -it.y0 + it.h + 0.0045 * Math.cos(th - 0.6) * (1 - s) : ys(1, th)) + (it.crumb ? -0.0012 * noise2(Math.cos(th) * 3 * (1 - s), Math.sin(th) * 3 * (1 - s), 8) : 0.0006 * (1 - s)), 6, 72, () => '#000', { flip: true, at: fr.c });
      const all = [...body.quads, ...top.quads], ctr = fr.W([0, 0, 0]);
      all.forEach(qd => { const m = V.mul(qd.p.reduce((s2, x) => V.add(s2, x), [0, 0, 0]), 0.25), out = qd.s !== undefined && top.quads.includes(qd) ? UPv : V.sub(m, V.add(ctr, V.mul(UPv, V.dot(V.sub(m, ctr), UPv)))); if (V.dot(qd.n, out) < 0) qd.n = V.mul(qd.n, -1);
        const l = K.lumOf(qd.n); let c = ramp(CORK, l * 0.92 + 0.05 + (noise3(m[0] * 0.08, m[1] * 0.08, m[2] * 0.08, it.seed) - 0.5) * 0.12);
        const yy = top.quads.includes(qd) ? 1 : qd.s;
        if (it.stain && yy < 0.4) c = mix(c, l > 0.5 ? '#5a3444' : '#2a1420', clamp((0.42 - yy) / 0.2 + (noise2(qd.th * 3, yy * 6, 11) - 0.5)) * 0.75);
        if (it.slant) c = mix(c, '#3a2816', 0.35);   // an old cork, oil-dark
        if (it.slant && top.quads.includes(qd)) c = mix(ramp(CORK, l), '#d8bc90', 0.3);   // its knife-cut top, fresh and pale
        qd.col = c; });
      mesh(f, O, all, { ink: 4.2 });
      // lenticels: dark pits in the cork, each its own size and stretch (along the cork's height), scattered at random on the
      // faces that look at us, none on the wax
      { let g = ''; const n = Math.round(130 * it.h / 0.04); for (let i = 0; i < n; i++) { const s = rd(), th = rd() * Math.PI * 2, pp = body.pt(s, th), ctr2 = fr.W([0, 0, 0]), ov = V.sub(pp, V.add(ctr2, V.mul(UPv, V.dot(V.sub(pp, ctr2), UPv)))); let nn = body.nrm(s, th); if (V.dot(nn, ov) < 0) nn = V.mul(nn, -1); if (nn[2] < 0.25) continue; 
          const c = P(body.pt(s, th)), L = SO.w(1.2 + rd() * rd() * 5), w2 = SO.w(0.8 + rd() * 1.3), ax = P(V.add(body.pt(s, th), V.mul(UPv, 1)));
          const ang = Math.atan2(ax[1] - c[1], ax[0] - c[0]) * 180 / Math.PI + (rd() - 0.5) * 30;
          g += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(L)}" ry="${f1(w2)}" transform="rotate(${f1(ang)} ${f1(c[0])} ${f1(c[1])})" fill="${rd() < 0.7 ? '#2e1e10' : '#4a3220'}" opacity="${f1((0.5 + rd() * 0.45) * 100) / 100}"/>`; }
        f.raw(g); }
      return { fr, body, top: ys(1, 0) }; }
    // the vial: glass, empty: drawn as glass is seen (the strap through it, its walls' thickness dark at the sides, the lip
    // a pale ring seen from a little above, a hard streak of light down the lit side, a dried tincture ring low inside)
    const rf = (s, th) => { let r = it.r; if (s < 0.08) r *= Math.sqrt(Math.max(0, 1 - Math.pow((0.08 - s) / 0.08, 2))) * 0.98 + 0.02; if (s > 0.9) r *= 0.9 + (s > 0.96 ? 0.25 * (s - 0.96) / 0.04 : 0); return r; };
    const ys = (s, th) => -it.y0 + s * it.h;
    const body = revolve(fr.Wr, u, rf, ys, 40, 64, () => '#000', { at: fr.c }), ctr = fr.W([0, 0, 0]);
    const vis = body.quads.filter(qd => { const m = V.mul(qd.p.reduce((s2, x) => V.add(s2, x), [0, 0, 0]), 0.25), out = V.sub(m, V.add(ctr, V.mul(UPv, V.dot(V.sub(m, ctr), UPv)))); return V.dot(qd.n, out) * (qd.n[2] > 0 ? 1 : -1) > -1; });
    const hull = convexHull(body.quads.flatMap(qd => qd.p.map(P))), hd = SO.pd(hull);
    // the glass body: a faint cool fill, darker toward both sides (the wall seen edge-on), a dark line down each side
    { const b = K.E.bbox(hull), gid = `rl7vg${f.o.seed}`, ax0 = P(body.pt(0.5, Math.PI)), ax1 = P(body.pt(0.5, 0));
      f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(ax0[0])}" y1="${f1(ax0[1])}" x2="${f1(ax1[0])}" y2="${f1(ax1[1])}"><stop offset="0" stop-color="#1e2a2a" stop-opacity="0.85"/><stop offset="0.16" stop-color="#9ab0b0" stop-opacity="0.35"/><stop offset="0.5" stop-color="#c8d8d6" stop-opacity="0.12"/><stop offset="0.82" stop-color="#7a9090" stop-opacity="0.3"/><stop offset="1" stop-color="#121a1a" stop-opacity="0.9"/></linearGradient>`);
      f.raw(`<path d="${hd}" fill="url(#${gid})" stroke="${INK}" stroke-width="${SO.w(3.6)}" stroke-linejoin="round"/>`); }
    // the dried ring of old tincture low inside (a thin green-brown band following the round foot), and the lip
    { const ring = (s, k = 0.97) => Array.from({ length: 40 }, (_, i) => P(body.pt(s, i / 40 * Math.PI * 2))).map(p => p);
      const fr2 = (s) => Array.from({ length: 21 }, (_, i) => P(body.pt(s, Math.PI * 0.05 + i / 20 * Math.PI * 0.9)));
      f.raw(`<path d="${SO.sm([...fr2(0.12), ...fr2(0.16).reverse()])}" fill="#4a5a2a" opacity="0.6"/>`);
      const lip = Array.from({ length: 48 }, (_, i) => P(body.pt(1, i / 48 * Math.PI * 2)));
      f.raw(`<path d="${SO.sm(lip)}" fill="#2a3434" fill-opacity="0.35" stroke="#dce8e6" stroke-width="${SO.w(2.6)}"/><path d="${SO.sm(lip)}" fill="none" stroke="${INK}" stroke-width="${SO.w(1.2)}" opacity="0.6"/>`);
      // the hard streak of light down the lit side, and a second faint one on the far wall
      const st = (th, s0, s1) => Array.from({ length: 12 }, (_, i) => P(body.pt(s0 + (s1 - s0) * i / 11, th)));
      // the glass wall's edges: a pale line just inside each side of the tube (the wall's thickness seen edge-on), a catch-light
      let sideA = 0, sideB = Math.PI, bx = -1e9, sx = 1e9; for (let i = 0; i < 64; i++) { const th = i / 64 * Math.PI * 2, x = P(body.pt(0.5, th))[0]; if (x > bx) { bx = x; sideA = th; } if (x < sx) { sx = x; sideB = th; } }
      for (const th of [sideA, sideB]) f.raw(`<path d="${SO.sm(st(th + (th === sideA ? -0.25 : 0.25), 0.1, 0.92), false)}" stroke="#e4f0ee" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round" opacity="0.75"/>`);
      const cl0 = P(body.pt(0.78, Math.PI * 0.72)); f.raw(`<circle cx="${f1(cl0[0])}" cy="${f1(cl0[1])}" r="${SO.w(3)}" fill="#ffffff"/>`);
      f.raw(`<path d="${SO.sm(st(Math.PI * 0.72, 0.14, 0.86), false)}" stroke="#ffffff" stroke-width="${SO.w(3.4)}" fill="none" stroke-linecap="round" opacity="0.95"/><path d="${SO.sm(st(Math.PI * 0.3, 0.3, 0.7), false)}" stroke="#e8f2f0" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" opacity="0.45"/>`); }
    return { fr, body }; };
  // the loop: a leather band round the item at the strap's mid height, its two tabs flat on the strap, stitched
  const drawLoop = (it, res) => { const fr = res.fr, rr = fr.rad0 + 0.0022, bw = 0.0044 * (it.kind === 'vial' ? 1 : 0.95), rd = K.rngOf(1420 + it.seed);
    const band = psurf((a, b) => fr.W([Math.cos(a) * rr * u, b * bw * u, Math.sin(a) * rr * u + 0.0002 * u]), -0.05, Math.PI + 0.05, -1, 1, 48, 6, () => '#000');
    const ctr = fr.W([0, 0, 0]); band.quads.forEach(qd => { const m = qd.p[0], out = V.sub(m, V.add(ctr, V.mul(UPv, V.dot(V.sub(m, ctr), UPv)))); if (V.dot(qd.n, out) < 0) qd.n = V.mul(qd.n, -1); qd.col = leaCol(qd.n, m, Math.abs(qd.b) > 0.75 ? 0 : 0.15); });
    // the tabs: from the band's ends back and out along the strap face, to their stitch lines
    const tab = sg => psurf((a, b) => { const x = sg * (rr + a * 0.0045), dz = -(fr.rad0 + 0.0006) * (1 - Math.pow(1 - a, 3)) * 0 ; const along = sg * (rr + a * 0.0045), z = Math.max(-fr.rad0 - 0.0004, -a * (fr.rad0 + 0.0004)) ; return fr.W([along * u, b * bw * u, (a < 0.3 ? -(fr.rad0 + 0.0004) * a / 0.3 : -(fr.rad0 + 0.0004)) * u]); }, 0, 1, -1, 1, 10, 4, () => '#000');
    const tabs = [tab(1), tab(-1)]; tabs.forEach(T => T.quads.forEach(qd => { if (qd.n[2] < 0) qd.n = V.mul(qd.n, -1); qd.col = mix(leaCol(qd.n, qd.p[0]), '#2a180c', 0.2); }));
    mesh(f, O, [...tabs[0].quads, ...tabs[1].quads], { ink: 3 });
    mesh(f, O, band.quads, { ink: 3.6 });
    // stitches: a short run down each tab's outer end, each stitch a slanted pale tick of waxed thread sunk in its hole,
    // spacing and slant a little uneven (no tidy row)
    let g = ''; for (const sg of [1, -1]) { const n = 4; for (let k = 0; k < n; k++) { const b = -0.78 + 1.56 * (k + 0.5 + (rd() - 0.5) * 0.3) / n, a0 = P(fr.W([sg * (rr + 0.0032) * u, (b - 0.12) * bw * u, -(fr.rad0 + 0.0002) * u])), a1 = P(fr.W([sg * (rr + 0.0038 + (rd() - 0.5) * 0.001) * u, (b + 0.12) * bw * u, -(fr.rad0 + 0.0002) * u]));
        g += `<path d="M${f1(a0[0])} ${f1(a0[1])} L${f1(a1[0])} ${f1(a1[1])}" stroke="#1a0e06" stroke-width="${SO.w(3.4)}" stroke-linecap="round"/><path d="M${f1(a0[0])} ${f1(a0[1])} L${f1(a1[0])} ${f1(a1[1])}" stroke="#d8c8a0" stroke-width="${SO.w(1.6)}" stroke-linecap="round"/>`; } }
    f.raw(g); };
  items.slice().sort((a, b) => itemFrame(a).c[2] - itemFrame(b).c[2]).forEach(it => { const res = drawItem(it); drawLoop(it, res); });
  return { noFx: true };
} });

// ---- DOSING SPOON (Uncommon: dosed cards also count a flask used last round). Long-handled pewter spoon, green tincture
// in the bowl.
// 3D (rule 7): an apothecary's dosing spoon of cast pewter, 17 cm long: a fig-shaped bowl (6.4 cm long, 4.2 cm across at
// its widest, near the tip; 1.35 cm deep; 1.8 mm thick), held level, its handle rising from the bowl's back end at 36
// degrees, a flat stem (8.4 mm wide, 4.4 mm thick, widening to 12.4 mm toward its end) with a small acorn knop at its
// end (a ridged cupule and a pointed nut), the handle's neck swelling down into the bowl's back as one casting. A shallow measure of green
// tincture lies in the bowl (7 mm deep at the bowl's lowest point). Seen from a little above the bowl's rim and turned so the handle comes a little toward us (pose yaw
// 34, tilt 15; the knop seen from the side, never end-on): the rim is a narrow oval, the tincture a thin lens inside it, lying toward its deepest point (never a ring round a centre), the bowl's
// rounded back filling most of what we see. Pewter: dull grey, a broad soft sheen and a soft dark reflection band (no
// mirror, never chrome), a faint warm-grey oxide in patches, a few fine scratches along the stem.
// Anchors: the bowl's inner and outer surfaces from the bowl function (a along it, b across); the rim at b = +-1; the
// tincture's surface the level plane at its depth, cut by the inner surface;
// the handle's centre line from the bowl's back rim point; the knop on the handle's end; the neck from a point low on the
// bowl's back end. Layers: handle (behind the bowl's back) > outer bowl > the opening (far inner wall,
// tincture) > rim > neck (no ink) > sheen and scratches.
def('rl_dosing_spoon', { size: 0.2, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 34, tilt: 15, roll: -4 }, W = p => V.rot(p, pose), O = q(0.035, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = (x, y, z) => W([x * u, -y * u, z * u]), rng = K.rngOf(1601);
  const L = 0.064, D = 0.0135, TT = 0.0018, yl = -0.0063;
  const wid = a => 0.021 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, a)))), 0.5) * (0.78 + 0.3 * a);   // closes cleanly at both ends
  const dep = (a, b) => D * (1 - b * b) * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, a)) * 0.94 + 0.05), 0.7) * (0.85 + 0.2 * a);
  const inner = (a, b) => M(-L / 2 + L * a, -dep(a, b), wid(a) * b);
  const outer = (a, b) => { const p = [-L / 2 + L * a, -dep(a, b) - TT, (wid(a) + TT * 0.6) * b]; return M(p[0], p[1], p[2]); };
  // pewter: dull, soft (a low-contrast reflected room mixed with a matte ramp), pre-compensated a little cool
  const PEW = { smooth: true, specAt: 0.93, sky: '#9ca4aa', sky2: '#b8c0c6', mid: '#727a80', hor: '#464c52', gnd: '#575d63', gnd2: '#60686e', spec: '#dde2e6' };
  const pew = (n, p) => { const l = K.lumOf(n); let c = mix(envCol(n, PEW), l > 0.5 ? mix('#6a7278', '#b2babf', (l - 0.5) * 2) : mix('#2c3034', '#6a7278', l * 2), 0.55);
    const ox = noise3(p[0] * 0.03, p[1] * 0.03, p[2] * 0.03, 5); c = mix(c, '#6e665a', clamp((ox - 0.6) * 3) * 0.35); return c; };
  // ---- the handle: from the bowl's back rim up and back toward the camera's left, a slight sweep; flat section
  const root = [-L / 2 + 0.003, -0.0016, 0], hd = [-Math.cos(36 * Math.PI / 180), Math.sin(36 * Math.PI / 180), 0];
  const hcl = [root, [root[0] + hd[0] * 0.012, root[1] + hd[1] * 0.012 + 0.0016, 0.0005], [root[0] + hd[0] * 0.025, root[1] + hd[1] * 0.025 + 0.004, 0.001], [root[0] + hd[0] * 0.06, root[1] + hd[1] * 0.06 + 0.003, 0.0015], [root[0] + hd[0] * 0.095, root[1] + hd[1] * 0.095 + 0.0015, 0.001], [root[0] + hd[0] * 0.108, root[1] + hd[1] * 0.108, 0]];
  const HC = arcOf(crPath(hcl.map(p => M(...p)), 10)), S = scene();
  const hw = s => (0.0042 + 0.002 * sstep(clamp((s - 0.35) / 0.6)) + 0.0028 * Math.pow(clamp(1 - s / 0.12), 2)) * u, ht = s => 0.0022 * u * (1 + 0.5 * Math.pow(clamp(1 - s / 0.12), 2));
  const UPc = V.norm(W([0, -1, 0])), FLAT = V.norm(V.add(UPc, [0, 0, 1.1]));   // the stem's broad face turned up and toward us, so it reads as a flat bar
  // the stem: a flat bar with real flat faces and eased edges (its 4 mm thickness shows as a side face), shaded in soft
  // cel bands (four tones blended at their edges) so the top face, the edge and the side read apart
  const celP = (n, p, ph) => { const l0 = K.lumOf(n), kq = l0 * 4, l = (Math.floor(kq) + sstep(sstep(clamp(kq - Math.floor(kq))))) / 4; let c = mix(pew(n, p), l > 0.5 ? mix('#6a7278', '#b8c0c4', (l - 0.5) * 2) : mix('#2a2e32', '#6a7278', l * 2), 0.6);
    // the stem's flat top face held light, its side edge (the 4 mm thickness) a darker band under it
    if (ph !== undefined) { const top = Math.abs(Math.sin(ph)); c = top > 0.72 ? mix(c, '#aeb6bb', 0.5) : mix(c, '#22262a', 0.5); }
    return c; };
  const HT = tube3d(f, S, O, s => HC.at(s), (s, ph) => { const a = hw(s), b = ht(s), c = Math.abs(Math.cos(ph)), d = Math.abs(Math.sin(ph)); return 1 / Math.pow(Math.pow(c / a, 9) + Math.pow(d / b, 9), 1 / 9); }, (n, s, ph, p) => celP(n, p, ph), { ns: 200, np: 48, ref: () => FLAT, ink: 4.6 });
  // the acorn knop on the handle's end: a small cup and a rounded nut, turned
  { const e = HC.at(1), d = V.norm(V.sub(HC.at(1), HC.at(0.97))), kp = s => V.add(e, V.mul(d, s * 0.012 * u));
    // the acorn: a short neck, the cupule (a cup with a raised ridge at its lip and a scaly band), then the nut, pointed at its end
    const kr = s => (s < 0.12 ? 0.0024 + 0.0012 * s / 0.12 : s < 0.38 ? 0.0036 + 0.0014 * Math.sin(Math.PI / 2 * (s - 0.12) / 0.26) : s < 0.44 ? 0.0055 : s < 0.47 ? 0.0046 : 0.0046 * Math.pow(Math.max(0, 1 - Math.pow((s - 0.47) / 0.53, 2)), 0.7)) * u;
    tube3d(f, S, O, s => V.add(e, V.mul(d, s * 0.016 * u)), (s, ph) => Math.max(0.3, kr(s) * (s > 0.14 && s < 0.38 ? 1 + 0.06 * Math.sin(ph * 9 + s * 40) : 1)), (n, s, ph, p) => { let c = celP(n, p); if (s > 0.12 && s < 0.44) c = mix(c, '#30363a', 0.3); if (s > 0.38 && s < 0.45) c = mix(c, K.lumOf(n) > 0.55 ? '#d0d6da' : '#24282c', 0.5); return c; }, { ns: 64, np: 28, ref: () => UPc, ink: 4.2 }); }
  S.flush();
  // ---- the bowl: outer (its rounded back toward us), then the opening
  const OS = psurf((a, b) => outer(a, b), 0, 1, -1, 1, 60, 40, () => '#000');
  const ctr = M(0, -D * 0.4, 0);
  OS.quads.forEach(qd => { const m = qd.p[0]; if (V.dot(qd.n, V.sub(m, M(-L / 2 + L * qd.a, 0.004, 0))) < 0) qd.n = V.mul(qd.n, -1); qd.col = pew(qd.n, m); });
  mesh(f, O, OS.quads, { ink: 5, blur: SO.w(1) });
  const rimPts = [...Array.from({ length: 60 }, (_, i) => inner(i / 59, 1)), ...Array.from({ length: 60 }, (_, i) => inner(1 - i / 59, -1))].map(P), rimD = SO.pd(rimPts);
  const IS = psurf((a, b) => inner(a, b), 0, 1, -1, 1, 60, 40, () => '#000');
  IS.quads.forEach(qd => { const m = qd.p[0]; if (V.dot(qd.n, V.sub(M(-L / 2 + L * qd.a, 0.006, 0), m)) < 0) qd.n = V.mul(qd.n, -1); qd.col = mix(pew(qd.n, m), '#2a2e32', 0.2); });
  f.raw(`<g ${SO.clipTo(f, rimD)}>`); mesh(f, O, IS.quads, { noInk: true, blur: SO.w(1) });
  // the tincture: the level surface at its depth, inside the bowl: its outline where the inner surface crosses that level
  const liq = []; for (let i = 0; i <= 80; i++) { const a = 0.02 + 0.96 * i / 80; const d0 = dep(a, 0); if (d0 <= -yl) continue; const bb = Math.sqrt(Math.max(0, 1 + yl / d0)); liq.push([a, bb]); }
  const liqP = [...liq.map(([a, bb]) => M(-L / 2 + L * a, yl, wid(a) * bb)), ...liq.slice().reverse().map(([a, bb]) => M(-L / 2 + L * a, yl, -wid(a) * bb))].map(P), liqD = SO.sm(liqP);
  { const b = K.E.bbox(liqP), gid = `rl7tn${f.o.seed}`;
    f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="0" x2="${f1(b[2])}" y2="0"><stop offset="0" stop-color="#1e4a26"/><stop offset="0.5" stop-color="#2e6a34"/><stop offset="1" stop-color="#4e8c44"/></linearGradient>`);
    f.raw(`<path d="${liqD}" fill="url(#${gid})" stroke="#0e2a12" stroke-width="${SO.w(1.6)}"/>`);
    // its far edge climbs the wall a hair (the meniscus, a pale line), and the sky caught in it as one soft streak
    f.raw(`<path d="${SO.sm(liq.map(([a, bb]) => P(M(-L / 2 + L * a, yl + 0.0003, -wid(a) * bb))), false)}" stroke="#a8d4a0" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.7"/>`);
    const s0 = P(M(-L * 0.12, yl, -0.002)), s1 = P(M(L * 0.22, yl, -0.004)); f.raw(`<path d="M${f1(s0[0])} ${f1(s0[1])} L${f1(s1[0])} ${f1(s1[1])}" stroke="#d6f0c8" stroke-width="${SO.w(2.2)}" stroke-linecap="round" opacity="0.8"/>`); }
  f.raw('</g>');
  // ---- the rim: the inner and outer edges, a thin pale lip where it faces the key, inked
  // inked as one open line round the rim, stopping short of the tip (where the outer contour already closes it)
  { const rl = [...Array.from({ length: 50 }, (_, i) => inner(0.95 - 0.95 * i / 49, 1)), ...Array.from({ length: 50 }, (_, i) => inner(0.95 * i / 49, -1))].map(P); f.raw(`<path d="${SO.sm(rl, false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linecap="round"/>`); }
  f.raw(`<path d="${SO.sm(Array.from({ length: 40 }, (_, i) => P(inner(0.1 + 0.85 * i / 39, -1))), false)}" stroke="#d4dade" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.75"/>`);
  // the handle's neck, cast in one with the bowl: it rises out of the bowl's back end, swelling where it joins; redrawn
  // over the bowl without ink so there is no seam
  { const S3 = scene(); tube3d(f, S3, O, s => HC.at(s * 0.1), (s, ph) => { const a = hw(s * 0.1), b = ht(s * 0.1), c = Math.abs(Math.cos(ph)), d = Math.abs(Math.sin(ph)); return 1 / Math.pow(Math.pow(c / a, 9) + Math.pow(d / b, 9), 1 / 9); }, (n, s, ph, p) => celP(n, p, ph), { ns: 30, np: 48, ref: () => FLAT, noInk: true }); S3.flush(); }
  // ---- the bowl's back: one broad soft sheen across its lit shoulder and fine scratches along the stem
  { const OD = SO.pd(convexHull(OS.quads.filter(x => x.n[2] > 0).flatMap(x => x.p.map(P)))), sh = Array.from({ length: 16 }, (_, i) => P(outer(0.12 + 0.76 * i / 15, 0.62))), dk = Array.from({ length: 16 }, (_, i) => P(outer(0.1 + 0.8 * i / 15, 0.05)));
    // the room reflected soft in dull pewter: a broad sheen high on the back, a soft dark band below it (never a mirror line)
    f.raw(`<g ${SO.clipTo(f, OD)}><path d="${SO.sm(dk, false)}" stroke="#2a2e32" stroke-width="${SO.w(16)}" fill="none" stroke-linecap="round" opacity="0.45" filter="url(#${blurF(f, SO.w(5), 'pd')})"/><path d="${SO.sm(sh, false)}" stroke="#cdd2d6" stroke-width="${SO.w(12)}" fill="none" stroke-linecap="round" opacity="0.45" filter="url(#${blurF(f, SO.w(4), 'ps')})"/></g>`);
    let g = ''; for (let k = 0; k < 7; k++) { const s0 = 0.15 + rng() * 0.7, s1 = Math.min(0.98, s0 + 0.04 + rng() * 0.1), off = (rng() - 0.5) * 0.6, a = HT.pt(Math.round(s0 * HT.NS), -Math.PI / 2 + off), b = HT.pt(Math.round(s1 * HT.NS), -Math.PI / 2 + off);
      g += `<path d="M${f1(HT.P(a)[0])} ${f1(HT.P(a)[1])} L${f1(HT.P(b)[0])} ${f1(HT.P(b)[1])}" stroke="${rng() < 0.5 ? '#c8ced2' : '#2e3438'}" stroke-width="${SO.w(0.9)}" opacity="0.5"/>`; }
    f.raw(g); }
  return { noFx: true };
} });

// ---- GLASS-BLOWER'S PIPE (Rare: the first flask each round takes effect twice). Long iron blowpipe, half-formed glass
// bulb glowing at the end.
// 3D (rule 7): a glass-blower's blowpipe, an iron tube 1.7 cm across, here 34 cm from its mouthpiece to the gather: at
// the upper left a worn mouthpiece (the tube's end swaged out a little and rubbed bright), then a turned wooden grip
// sleeve 9 cm long and 3.4 cm across (scorched dark toward its lower end, rings of charring), then the bare pipe running
// down to the right, soot-black, its last 7 cm heat-coloured (a dull orange glow (178,86,26) brightening into the
// gather). On its end sits the gather: a half-blown bulb of molten glass 9.6 cm long, lopsided: a thick collar wrapped
// over the pipe's end with a fold where it meets the bulb, then a belly far fuller below than above (and fuller on one
// side), sagging under its own weight, its far end turned down 5 cm (a comma, not an egg), wrapped round the pipe's end in a
// thick collar with a fold in it; the first breath has blown an off-centre bubble inside it (seen through the glass as a
// brighter, oval core). The glass glows from heat, orange-yellow, hottest (pale yellow) where it is thickest toward us,
// darker orange at its edges and in the collar where it cools against the iron; a wet sheen on its upper side. Its
// light falls warm on the pipe's last span and round the gather only (F36). Pose {yaw 26, tilt 14, roll 0}: the pipe
// runs from the upper left down to the lower right, the gather end a little away from us.
// Anchors: the pipe's centre line (s 0 at the mouth, 1 at its end); the grip on s 0.06..0.33; the gather's axis from the
// pipe's end, bending down by its sag; the bubble inside the gather's measured outline; the light from the gather's
// centre. Layers: glow (behind) > pipe and grip (depth-sorted) > gather (one mesh, softened) > collar fold > bubble >
// sheen.
def('rl_glass_blowers_pipe', { size: 0.36, Yc: 0.12, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: 26, tilt: 14, roll: 0 }, W = p => V.rot(p, pose), O = q(0, 0.12), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = (x, y, z) => W([x * u, -y * u, z * u]), UPc = V.norm(W([0, -1, 0])), rng = K.rngOf(1801);
  const A0 = [-0.17, 0.095, 0], A1 = [0.135, -0.075, 0], pr = 0.0085;
  const C = s => M(A0[0] + (A1[0] - A0[0]) * s, A0[1] + (A1[1] - A0[1]) * s, 0);
  const GC = M(A1[0] + 0.035, A1[1] - 0.03, 0.002);   // the gather's centre (its light's source)
  const kI = 1 / (0.012 * u);
  // the glow first (behind everything): round the gather only
  { const c = P(GC), gl = blurF(f, SO.w(24), 'pg'); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.065 * u)}" ry="${f1(0.05 * u)}" fill="#e08a30" opacity="0.38" filter="url(#${gl})"/>`); }
  const S = scene();
  const heat = s => clamp((s - 0.7) / 0.3);
  const pipeCol = (n, s, ph, p) => { let c = mix(ironCol(n, p, { k: kI, rust: 0.04, seed: 81, dark: 0.2, lift: 0.7 }), ironCol(n, p, { k: kI, rust: 0, seed: 83, bare: true }), 0.45);
    // the mouthpiece rubbed bright
    if (s < 0.05) c = mix(c, ironCol(n, p, { k: kI, rust: 0, seed: 82, bare: true }), 0.8 * (1 - s / 0.05));
    const h = heat(s); if (h > 0) c = mix(c, h > 0.7 ? '#d8782a' : '#b2561a', Math.pow(h, 1.4) * 0.9);
    const toG = V.sub(GC, p), dG = Math.hypot(...toG) / u, fc = V.dot(n, V.norm(toG)); if (fc > 0 && dG < 0.08) c = mix(c, '#e8963a', Math.pow(1 - dG / 0.08, 2) * fc * 0.6);
    return c; };
  const rad = (s) => pr * u * (s < 0.025 ? 1.12 - 0.12 * s / 0.025 : 1);
  const PT = tube3d(f, S, O, C, (s, ph) => rad(s), pipeCol, { ns: 300, np: 28, ref: () => UPc, ink: 4.6 });
  // the grip sleeve: turned wood, a slight swell, a bead at each end, scorched toward its lower end
  const WD = [[0, '#140a04'], [0.3, '#2e1a0c'], [0.55, '#4e3018'], [0.78, '#6e4a2a'], [1, '#926a44']];
  const g0 = 0.06, g1 = 0.33, gr = s => { const t = (s - g0) / (g1 - g0); return u * (0.0165 + 0.0016 * Math.sin(Math.PI * t) + (t < 0.05 || t > 0.95 ? 0.0012 : 0)) * (t < 0.02 ? 0.9 + 5 * t : t > 0.98 ? 0.9 + 5 * (1 - t) : 1); };
  tube3d(f, S, O, s => C(g0 + (g1 - g0) * s), (s) => gr(g0 + (g1 - g0) * s), (n, s, ph, p) => { const l = K.lumOf(n), gn = noise2(ph * 1.3 + 2, s * 40, 85), ring = noise2(s * 90, ph * 0.2, 86);
      let c = ramp(WD, clamp(l * 0.95 + (gn - 0.5) * 0.3)); c = mix(c, '#0e0804', clamp((ring - 0.6) * 2.5) * 0.35);
      c = mix(c, '#0a0604', clamp((s - 0.55) / 0.45) * 0.55 * (0.6 + 0.4 * noise2(s * 20, ph * 2, 87))); return c; }, { ns: 120, np: 32, ref: () => UPc, ink: 4.8, dz: 2 });
  S.flush();
  // the gather: a lopsided pear of molten glass round the pipe's end, sagging; built round its own bent axis
  const ax = V.norm(V.sub(C(1), C(0.9))), dn = V.norm(V.sub(UPc.map(v => -v), V.mul(ax, V.dot(UPc.map(v => -v), ax)))), sd = V.norm(V.cross(ax, dn));
  const G0 = V.sub(C(1), V.mul(ax, 0.012 * u));
  const gax = a => V.add(G0, V.add(V.mul(ax, a * 0.096 * u), V.mul(dn, Math.pow(a, 3) * 0.05 * u)));   // its axis droops
  const gR = (a, th) => { // a thick collar wrapped over the pipe's end (to a 0.15), a fold where it meets the gather, then the belly
    const base = a < 0.05 ? 0.0145 * Math.sqrt(sstep(a / 0.05)) : a < 0.17 ? 0.0145 : a < 0.22 ? 0.0145 - 0.0028 * Math.sin(Math.PI * (a - 0.17) / 0.05) : a < 0.62 ? 0.0128 + 0.012 * Math.sin(Math.PI / 2 * (a - 0.22) / 0.4) : 0.0248 * Math.sqrt(Math.max(0, 1 - Math.pow((a - 0.62) / 0.38, 2.2)));
    const belly = 1 + 0.45 * Math.max(0, Math.cos(th)) * sstep(clamp((a - 0.25) / 0.35)) + 0.1 * Math.sin(th) * sstep(clamp((a - 0.3) / 0.4)), lump = 1 + 0.05 * Math.sin(th * 3 + a * 5) + 0.04 * Math.sin(th * 2 - 1);
    const fold = 1;
    return Math.max(0.0004, base) * u * belly * lump * fold; };
  const GF = (a, th) => { const c = gax(a), tg = V.norm(V.sub(gax(Math.min(1, a + 0.01)), gax(Math.max(0, a - 0.01)))), d2 = V.norm(V.sub(dn, V.mul(tg, V.dot(dn, tg)))), s2 = V.norm(V.cross(tg, d2)), r = gR(a, th);
    return V.add(c, V.add(V.mul(d2, Math.cos(th) * r), V.mul(s2, Math.sin(th) * r))); };
  const GS = psurf(GF, 0, 1, 0, Math.PI * 2, 60, 64, () => '#000');
  const GLO = [[0, '#4e1c08'], [0.22, '#8a3e12'], [0.42, '#b2561a'], [0.6, '#dc7e26'], [0.78, '#f4b04a'], [0.92, '#fcda84'], [1, '#fff2c4']];
  GS.quads.forEach(qd => { const m = V.mul(qd.p.reduce((s2, x) => V.add(s2, x), [0, 0, 0]), 0.25), c = gax(qd.a); if (V.dot(qd.n, V.sub(m, c)) < 0) qd.n = V.mul(qd.n, -1);
    // emission: the glass glows through its thickness: brightest where we look through the most of it (facing us), cooler at
    // the silhouette and in the collar (cooled against the iron), a little cooler on top (the air)
    const thick = clamp(qd.n[2]), cool = (qd.a < 0.2 ? 0.32 : sstep(clamp((0.3 - qd.a) / 0.1)) * 0.15) + 0.12 * clamp(-qd.n[1]);
    const core = Math.exp(-Math.pow((qd.a - 0.62) / 0.26, 2)) * (0.6 + 0.4 * clamp(Math.cos(qd.b) + 0.3));
    qd.col = ramp(GLO, clamp(0.02 + 0.98 * Math.pow(thick, 1.25) * (0.55 + 0.45 * core) - cool + 0.12 * (noise2(qd.a * 6, qd.b * 2, 88) - 0.5))); });
  mesh(f, O, GS.quads, { ink: 4.2, blur: SO.w(2.2) });
  // the collar's fold: a darker crease round the gather where it was wrapped onto the pipe (front half, one line)
  { const fl = Array.from({ length: 24 }, (_, i) => { const th = Math.PI * (0.1 + 1.6 * i / 23) - Math.PI * 0.3; return P(GF(0.155, th)); }).filter((p, i) => true);
    const vis = []; for (let i = 0; i <= 40; i++) { const th = i / 40 * Math.PI * 2, n = GS.nrm(0.195, th), m = GF(0.195, th), c = gax(0.195), nn = V.dot(n, V.sub(m, c)) < 0 ? V.mul(n, -1) : n; if (nn[2] > 0.15) vis.push(P(m)); else if (vis.length > 2) break; }
    if (vis.length > 2) f.raw(`<path d="${SO.sm(vis, false)}" stroke="#4a1a06" stroke-width="${SO.w(3.6)}" fill="none" stroke-linecap="round" opacity="0.9"/><path d="${SO.sm(vis.map(([x, y]) => [x - SO.w(2.4), y - SO.w(1.6)]), false)}" stroke="#f8c060" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round" opacity="0.8"/>`); }
  // the bubble inside: an off-centre oval of brighter heat seen through the glass (no dark centre, no ring)
  { const b0 = P(gax(0.5)), b1 = P(gax(0.86)), bc = [(b0[0] + b1[0]) / 2 + SO.w(3), (b0[1] + b1[1]) / 2 - SO.w(9)], ang = Math.atan2(b1[1] - b0[1], b1[0] - b0[0]) + 0.25, bp = Array.from({ length: 30 }, (_, i) => { const t = i / 30 * Math.PI * 2, r0 = 1 + 0.12 * Math.sin(3 * t + 1), x = Math.cos(t) * 0.016 * u * r0, y = Math.sin(t) * 0.0095 * u * r0; return [bc[0] + x * Math.cos(ang) - y * Math.sin(ang), bc[1] + x * Math.sin(ang) + y * Math.cos(ang)]; });
    f.raw(`<path d="${SO.sm(bp)}" fill="#fff6d4" opacity="0.85" filter="url(#${blurF(f, SO.w(2.6), 'bb')})"/>`); }
  // the wet sheen on its upper side, and a few strands of the iron's heat-scale where the collar grips
  { const sh = Array.from({ length: 12 }, (_, i) => P(GF(0.3 + 0.45 * i / 11, Math.PI * 1.05 + 0.15 * Math.sin(i))));
    f.raw(`<path d="${SO.sm(sh, false)}" stroke="#fffbe8" stroke-width="${SO.w(3)}" fill="none" stroke-linecap="round" opacity="0.8"/>`); }
  return { noFx: true };
} });

// ---- RETAINER'S PURSE (Common: each hero may keep 1 card in hand at round end). Small leather purse, drawstring, a house
// badge stitched on.
// 3D (rule 7): a soft leather drawstring purse 9.5 cm tall and 8.4 cm across at its widest, its round bottom sagging to
// the left under the coins in it (lopsided), gathered at the neck by a waxed cord drawn tight: the leather crushed into
// uneven folds as it narrows to the neck (each fold its own width), a short frilled skirt of leather standing up above
// the cord, its rim seen nearly edge-on (the mouth is shut: no dark opening shows). The cord runs round the neck through
// the gathers at the pinch (where the folds are tightest) and comes out at the front right, its two ends hanging down
// the purse's side, each with a lumpy overhand knot near its end and a short tail fraying apart; the cord is three strands
// laid in a slanting twist. On the front, left of centre, the retainer's house badge: a heater-shield patch of dyed wool (faded
// blue-grey) 2.8 cm tall carrying one ochre bend (a plain diagonal band: a device, not a glyph or letter), sewn down
// with a whip stitch of pale thread whose stitches are uneven in length and spacing; the patch lies on the curved
// leather (laid out in the surface's own coordinates), its edges a little frayed. Leather: a brown with a fine grain,
// darker in the folds and creases, lighter where it bulges and is handled. Pose {yaw -16, tilt 9, roll 5}.
// Anchors: the body from its surface (v up from the bottom, th round it); the folds as relief on that surface; the cord
// round the neck's measured radius; the hanging ends from the cord's exit point; the badge's outline, bend and stitches
// laid in the surface's (th, v) coordinates and lifted off it by the cloth's thickness. Layers: body (one mesh, softened)
// > fold creases > badge (cloth, bend, frayed edge) > stitches > neck cord > hanging ends and knots.
def('rl_retainers_purse', { size: 0.11, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const pose = { yaw: -16, tilt: 9, roll: 5 }, W = p => V.rot(p, pose), O = q(0, 0.05), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = (x, y, z) => W([x * u, -y * u, z * u]), rng = K.rngOf(2001), UPc = V.norm(W([0, -1, 0]));
  const yN = 0.074, H0 = 0.0935;
  // folds: an uneven set of ridges round the neck (each its own width and depth)
  const FOLDS = Array.from({ length: 9 }, (_, i) => ({ th: i / 9 * Math.PI * 2 + (rng() - 0.5) * 0.4, w: 0.18 + rng() * 0.22, d: 0.5 + rng() * 0.7 }));
  const foldAt = th => FOLDS.reduce((s, F) => { const d = Math.atan2(Math.sin(th - F.th), Math.cos(th - F.th)); return s + F.d * Math.exp(-(d * d) / (F.w * F.w)); }, 0) - 0.55;
  const prof = v => { // radius (m) at height fraction v (0 bottom .. 1 neck .. 1.27 frill rim)
    if (v <= 1) { const r = 0.0415 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 1.02 + 0.02)), 0.55) * (1 - 0.72 * sstep(clamp((v - 0.45) / 0.55))); return Math.max(0.0005, r + (v > 0.92 ? 0.0004 : 0)); }
    const t = (v - 1) / 0.27; return 0.0118 + 0.011 * Math.sin(Math.PI / 2 * t); };
  const ysOf = v => v <= 1 ? v * yN : yN + (v - 1) / 0.27 * (H0 - yN);
  const SF = (v, th) => { const r0 = prof(v), fk = v > 0.55 ? (v <= 1 ? sstep((v - 0.55) / 0.45) * 0.22 : 0.32) : 0.03 * sstep(v / 0.55), r = r0 * (1 + fk * foldAt(th + (v > 1 ? 0.2 : 0)) + 0.025 * noise2(th * 2 + 4, v * 5, 61));
    const sag = 0.009 * Math.pow(1 - Math.min(1, v), 2), rimWave = v > 1.2 ? 0.002 * Math.sin(th * 7 + 1) : 0;
    return M(Math.cos(th) * r - sag, ysOf(v) + rimWave, Math.sin(th) * r * 0.86); };
  const BS = psurf(SF, 0.02, 1.27, 0, Math.PI * 2, 90, 120, () => '#000');
  const LEA = [[0, '#160c06'], [0.28, '#3a2212'], [0.52, '#64401e'], [0.76, '#8c6034'], [1, '#b48a58']], kL = 1 / (0.008 * u);
  BS.quads.forEach(qd => { const m = V.mul(qd.p.reduce((s2, x) => V.add(s2, x), [0, 0, 0]), 0.25), ctr = M(-0.004, ysOf(qd.a), 0); if (V.dot(qd.n, V.sub(m, ctr)) < 0) qd.n = V.mul(qd.n, -1);
    const l = K.lumOf(qd.n), st = fbm3(m[0] * kL, m[1] * kL, m[2] * kL, 23); let c = ramp(LEA, clamp(l * 0.92 + 0.04));
    c = mix(c, '#1a0e06', clamp((st - 0.6) * 2) * 0.22);
    if (qd.a > 1.0) c = mix(c, '#2a180a', 0.15);   // the frill: the leather's edge, darker
    qd.col = c; });
  // the inside of the frill shows only past its rim where the rim dips toward us: cull handles it (mouth shut, no hole)
  mesh(f, O, BS.quads, { ink: 5, blur: SO.w(1.1) });
  const vis = BS.quads.filter(x => x.n[2] > 0);
  grainOn(f, vis, P, { freq: 0.42, amt: 0.28, amtL: 0.12, seed: 29 });
  // fold creases: a dark line down the valley of each fold (where it faces us), fading out downward
  { let g = ''; for (const F of FOLDS) { const thv = F.th + Math.PI / 9; let run = [];
      for (let i = 0; i <= 20; i++) { const v = 0.6 + 0.4 * i / 20, n = BS.nrm(v, thv), p = SF(v, thv); if (V.dot(n, V.sub(p, M(0, ysOf(v), 0))) * 1 !== 0 && Math.sin(thv) * Math.cos(pose.yaw) > -0.15) run.push(P(p)); }
      if (run.length > 3) g += `<path d="${SO.sm(run, false)}" stroke="#140a04" stroke-width="${SO.w(1.8 + F.d * 1.2)}" fill="none" stroke-linecap="round" opacity="0.55"/>`; }
    f.raw(g); }
  // ---- the badge: a heater shield in the surface's (th, v) coordinates on the front left, lifted by the cloth
  const thC = Math.PI / 2 + 0.16, vC = 0.38, sw = 0.36, sh = 0.2;   // centre and half-sizes in (th, v)
  const onB = (x, y, lift = 0.0009) => { const th = thC + x * sw, v = vC + y * sh, p = SF(v, th), n = BS.nrm(v, th), ctr = M(-0.004, ysOf(v), 0), nn = V.dot(n, V.sub(p, ctr)) < 0 ? V.mul(n, -1) : n; return V.add(p, V.mul(nn, lift * u)); };
  const shield = [...Array.from({ length: 12 }, (_, i) => [-1 + 2 * i / 11, 0.92 + 0.02 * Math.sin(i * 2.1)]), ...Array.from({ length: 16 }, (_, i) => { const t = i / 15; return [1 - t * 0.02, 0.92 - t * 0.9]; }).slice(1), ...Array.from({ length: 14 }, (_, i) => { const a = i / 13 * Math.PI; return [Math.cos(a) * 0.98, 0.02 - Math.sin(a) * 0.98 * (1 - 0.0 * a)]; }).slice(1, -1), ...Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [-0.98 - 0.0, 0.02 + t * 0.9]; }).slice(1)];
  // a heater shield: straight top, straight sides down a third, then curving to a point at the bottom
  const heater = []; for (let i = 0; i <= 10; i++) heater.push([-1 + 2 * i / 10, 1]); for (let i = 1; i <= 6; i++) heater.push([1, 1 - 0.7 * i / 6]);
  for (let i = 1; i <= 14; i++) { const t = i / 14; heater.push([Math.cos(t * Math.PI / 2) * 1, 0.3 - 1.3 * Math.sin(t * Math.PI / 2)].map((v, k) => k === 0 ? v * (1 - 0.0 * t) : v)); }
  for (let i = 1; i <= 14; i++) { const t = i / 14; heater.push([-Math.sin(t * Math.PI / 2), -1 + 1.3 * (1 - Math.cos(t * Math.PI / 2))]); }
  for (let i = 1; i < 6; i++) heater.push([-1, 0.3 + 0.7 * i / 6]);
  const bP = heater.map(([x, y]) => P(onB(x * 0.92, y))), bD = SO.sm(bP);
  const nB = (() => { const n = BS.nrm(vC, thC), p = SF(vC, thC); return V.dot(n, V.sub(p, M(0, ysOf(vC), 0))) < 0 ? V.mul(n, -1) : n; })(), lB = K.lumOf(nB);
  f.raw(`<path d="${SO.sm(bP.map(([x, y]) => [x + SO.w(2.5), y + SO.w(3)]))}" fill="#0e0804" opacity="0.4" filter="url(#${blurF(f, SO.w(2), 'bs')})"/>`);
  { const b = K.E.bbox(bP), gid = `rl7bd${f.o.seed}`;
    f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="#6a7c90"/><stop offset="0.6" stop-color="#46566c"/><stop offset="1" stop-color="#2a3646"/></linearGradient>`);
    // the bend: a band from the shield's upper left (dexter chief) to its lower right, laid in the same coordinates
    const bend = [[-1.3, 0.62], [-1.3, 1.02], [1.3, -0.58], [1.3, -0.98]].map(([x, y]) => P(onB(x * 0.92, y, 0.001)));
    let g = `<path d="${bD}" fill="url(#${gid})"/>`;
    g += `<path d="${SO.pd(bend)}" fill="#9a8448"/><path d="${SO.pd([bend[1], bend[2]], false)}" stroke="#c8b47a" stroke-width="${SO.w(1.4)}" opacity="0.7"/><path d="${SO.pd([bend[0], bend[3]], false)}" stroke="#4a3810" stroke-width="${SO.w(1.6)}" opacity="0.7"/>`;
    // the wool's weave: a faint fine texture, and wear pale on the badge's raised middle
    g += `<path d="${bD}" fill="#ffffff" opacity="0.06"/>`;
    f.raw(`<g ${SO.clipTo(f, bD)}>${g}</g>`);
    grainOn(f, [{ p: heater.map(([x, y]) => onB(x * 0.92, y)) }].map(x => ({ p: x.p })), P, { freq: 0.6, amt: 0.35, amtL: 0.25, seed: 31 });
    f.raw(`<path d="${bD}" fill="none" stroke="#1a1410" stroke-width="${SO.w(2.4)}" stroke-linejoin="round"/>`); }
  // frayed edge: a few short loose fibres off the cloth's edge, uneven
  { let g = ''; for (let i = 0; i < 14; i++) { const k = Math.floor(rng() * bP.length), a = bP[k], b = bP[(k + 1) % bP.length], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, n = [d[1] / l, -d[0] / l], L = SO.w(2 + rng() * 3.5);
      g += `<path d="M${f1(a[0])} ${f1(a[1])} l${f1(n[0] * L + (rng() - 0.5) * SO.w(2))} ${f1(n[1] * L + (rng() - 0.5) * SO.w(2))}" stroke="#7a8ca0" stroke-width="${SO.w(0.9)}" stroke-linecap="round" opacity="0.8"/>`; }
    f.raw(g); }
  // the whip stitch: pale waxed thread over the edge, each stitch slanting from just inside the patch to just outside it,
  // spaced and sized unevenly, a dark hole where it enters the leather
  { let g = '', acc = 0; const per = []; for (let i = 0; i < heater.length; i++) { const a = heater[i], b = heater[(i + 1) % heater.length]; per.push(Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const tot = per.reduce((a, b) => a + b, 0); let pos = rng() * 0.1;
    const at = (t) => { let x = t * tot; for (let i = 0; i < heater.length; i++) { if (x <= per[i]) { const a = heater[i], b = heater[(i + 1) % heater.length], k = x / per[i]; return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], d: [(b[0] - a[0]) / per[i], (b[1] - a[1]) / per[i]] }; } x -= per[i]; } return { p: heater[0], d: [1, 0] }; };
    while (pos < 1) { const { p, d } = at(pos), n = [d[1], -d[0]], inK = 0.08 + rng() * 0.06, outK = 0.07 + rng() * 0.05, sl = 0.04 + rng() * 0.05;
      const a = P(onB((p[0] - n[0] * inK) * 0.92, p[1] - n[1] * inK)), b = P(onB((p[0] + n[0] * outK + d[0] * sl) * 0.92, p[1] + n[1] * outK + d[1] * sl));
      g += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="#1a1008" stroke-width="${SO.w(2.6)}" stroke-linecap="round" opacity="0.7"/><path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="#b4a482" stroke-width="${SO.w(1.2)}" stroke-linecap="round"/><circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="${SO.w(0.9)}" fill="#0e0804"/>`;
      pos += (0.028 + rng() * 0.03); }
    f.raw(g); }
  // ---- the cord round the neck (a waxed cord drawn tight in the gathers), its front half over the leather
  // the cord's lay: three strands twisted round it, the strand edges slanting across the cord (a helix in s and ph)
  const cordK = (Lm) => (n, s, ph, p) => { const l = K.lumOf(n), tw = 0.5 + 0.5 * Math.cos(ph * 3 - s * Lm / 0.0045 * Math.PI * 2); let c = l > 0.5 ? mix('#5a4428', '#a68a5e', (l - 0.5) * 2) : mix('#1a120a', '#5a4428', l * 2); return mix(c, '#1a120a', Math.pow(1 - tw, 2) * 0.6); };
  const cordM = cordK(0.07);
  // the cord sits in the pinch, where the folds are drawn tightest (a little below the neck line)
  const ny = yN - 0.0035, nr = prof(ny / yN) + 0.0009, cr = 0.0021;
  const S = scene();
  tube3d(f, S, O, s => { const th = Math.PI * (0.0 + 1.0 * s) - 0.05; return M(Math.cos(th) * nr * (1 + 0.04 * foldAt(th)) - 0.0005, ny + 0.0007 * Math.sin(th * 5), Math.sin(th) * nr * 0.88); }, () => cr * u, cordM, { ns: 80, np: 16, ref: () => UPc, ink: 3.2 });
  // the two ends from the exit at the front right, hanging down the side, each with an overhand knot near its end
  const ex = M(Math.cos(0.35) * nr, ny, Math.sin(0.35) * nr * 0.9);
  const end = (dx, len, sd) => { const r2 = K.rngOf(sd), pts = [ex]; let p = ex; for (let i = 1; i <= 6; i++) { p = V.add(p, M(dx * (0.5 + r2()) * 0.002 + 0.0035 * (i < 3 ? 1 : 0.2), -len / 6, 0.0015 * (r2() - 0.3))); pts.push(V.sub(p, M(0, 0, 0)).map((v, k) => v)); }
    const ptsA = pts.map((x, i) => i ? V.add(ex, V.sub(x, ex)) : x), cl = arcOf(crPath(ptsA, 8));
    // an overhand knot near the end: a lumpy swelling (the turns crossing), then a short tail that frays apart
    const kn = s => { const d = (s - 0.8) / 0.055; return Math.exp(-d * d); };
    tube3d(f, S, O, s => cl.at(s * 0.93), (s, ph) => cr * u * (1 + 1.1 * kn(s) * (0.65 + 0.35 * Math.sin(ph * 2 + s * 70) + 0.2 * Math.sin(ph * 3 - s * 40))), (n, s, ph, p) => { let c = cordK(len)(n, s, ph, p); if (kn(s) > 0.3) c = mix(c, '#140c06', 0.15 * (1 - K.lumOf(n))); return c; }, { ns: 90, np: 18, ref: () => [0, 0, 1], ink: 3.2, dz: 4 });
    tails.push({ e: cl.at(0.93), d: V.norm(V.sub(cl.at(0.93), cl.at(0.88))), sd }); };
  const tails = [];
  end(0.6, 0.042, 11); end(1.4, 0.032, 12);
  S.flush();
  // frayed tails: the strands splaying apart past the knot, each its own length and curl
  { let g = ''; for (const t of tails) { const r3 = K.rngOf(t.sd + 50), e = P(t.e), d2 = [t.d[0], t.d[1]], l2 = Math.hypot(...d2) || 1, dd = [d2[0] / l2, d2[1] / l2];
      for (let k = 0; k < 5; k++) { const ang = (r3() - 0.5) * 0.9, L = SO.w(7 + r3() * 9), dx = dd[0] * Math.cos(ang) - dd[1] * Math.sin(ang), dy = dd[0] * Math.sin(ang) + dd[1] * Math.cos(ang);
        const p2 = [e[0] + dx * L, e[1] + dy * L], m2 = [e[0] + dx * L * 0.5 + (r3() - 0.5) * SO.w(4), e[1] + dy * L * 0.5];
        g += `<path d="M${f1(e[0])} ${f1(e[1])} Q${f1(m2[0])} ${f1(m2[1])} ${f1(p2[0])} ${f1(p2[1])}" stroke="#1a120a" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round"/><path d="M${f1(e[0])} ${f1(e[1])} Q${f1(m2[0])} ${f1(m2[1])} ${f1(p2[0])} ${f1(p2[1])}" stroke="#9a7e54" stroke-width="${SO.w(1.3)}" fill="none" stroke-linecap="round"/>`; } }
    f.raw(g); }
  return { noFx: true };
} });
