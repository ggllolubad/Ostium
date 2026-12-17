// Batch 5 relics: Whetted Spur, Leech Jar, Butcher's Hook, Hangman's Knot, Drum of the Charge, Rush Poppet, Toad-Stone
// and Gallows Thread (general relics: the gear of the road, the shambles and the gallows, the hedge-witch's charms).
// Built as the batch-1 to batch-4 examples are: each object made real in 3D (camera space px: x right, y down, z toward
// the camera), lit by the key light (upper left, toward us) and projected; polished metal coloured by what it reflects
// (K.envCol); old black iron in a soft, broken tone with hard light only on its arrises (F30); rope, rush and thread as
// real tubes whose strands are relief on the tube (lit by their own normals); natural forms shaded by their real
// normals. Every relic is turned off straight-on.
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
const blurF = (f, sd, tag = 'b') => { const id = `rl5${tag}${f.o.seed}_${(f._rl5b = (f._rl5b || 0) + 1)}`; f.defs.push(`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`); return id; };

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
  if (o.blur) { const id = `rl5mc${f.o.seed}_${(f._rl5mc = (f._rl5mc || 0) + 1)}`, fid = blurF(f, o.blur, 'mb'); f.defs.push(`<clipPath id="${id}">${vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`); g = `<g clip-path="url(#${id})"><g filter="url(#${fid})">${g}</g></g>`; }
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
const rustAt = (p, n, o = {}) => { const k = o.k || 0.02, rk = o.rust ?? 0.3; return fbm3(p[0] * k, p[1] * k, p[2] * k, o.seed || 1) + (o.rustBias ? o.rustBias(p, n) : 0) - (1 - rk * 0.8 - 0.2); };
function ironCol(n, p, o = {}) {
  const l = K.lumOf(n), k = o.k || 0.02, sd = o.seed || 1;
  let soft = mix(envCol(n, IRONP), l > 0.5 ? mix(IRONM.mid, IRONM.lit, (l - 0.5) * 2) : mix(IRONM.deep, IRONM.mid, l * 2), 0.55);
  if (o.dark) soft = mix(soft, '#141618', o.dark);
  if (o.lift && l > 0.55) soft = mix(soft, '#c0c6cc', o.lift * (l - 0.55) / 0.45);
  // hammering: the tone broken in soft irregular patches (lighter and darker), not bands
  const hm = noise3(p[0] * k * 2.2, p[1] * k * 2.2, p[2] * k * 2.2, sd + 3) - 0.5;
  let c = hm > 0 ? mix(soft, '#c8ccd0', hm * 0.3 * l) : mix(soft, '#101214', -hm * 0.45);
  // rust: patches with a hard edge, darker at their rim, a brighter crust inside, bare iron specks between the flakes
  const d = rustAt(p, n, o);
  // a brown stain round each crust (iron browning before it flakes), soft
  if (d > -0.07) c = mix(c, l > 0.5 ? '#4a3426' : '#1e140e', clamp((d + 0.07) / 0.07) * 0.55);
  if (d > 0) { const gk = o.grit || 1, fine = noise3(p[0] * k * 5 * gk, p[1] * k * 5 * gk, p[2] * k * 5 * gk, sd + 5), grit = noise3(p[0] * k * 10 * gk, p[1] * k * 10 * gk, p[2] * k * 10 * gk, sd + 8);
    if (o.smoothEdge || fine > 0.35 || d > 0.05) { const e = clamp(d / 0.12), g = grit * 0.6 + fine * 0.4;
      // a crust: dark at its rim (e low), brown inside, its grain lighter where it stands up (g high)
      const big = noise3(p[0] * k * 0.8, p[1] * k * 0.8, p[2] * k * 0.8, sd + 21), lift = (o.rustLift || 0) * (0.55 + 0.9 * big), base = mix(mix(mix('#24150e', '#3e2416', e), mix('#4e2e1c', '#6a3e24', e), clamp((g - 0.4) * 2.5)), o.rustHi || '#a26640', clamp(lift * clamp((g - 0.25) * 2)));
      c = l > 0.5 ? mix(base, mix(base, '#b07a4c', 0.4 + lift * 0.3), (l - 0.5) * 2) : mix(mix(base, '#120a06', 0.6 - lift * 0.25), base, l * 2);
      // pitting and raised scale: the deepest grit a dark pit, the highest a pale orange fleck catching the light
      if (o.pits !== false && e > 0.3) { if (grit < 0.14) c = mix(c, '#0c0604', 0.65); else if (grit > 0.88 && l > 0.45) c = mix(c, '#c88a58', 0.45); } } }
  return c;
}

// a bevel on worn old iron: where it faces the key the rust is rubbed off and bare iron shines (a hard pale line),
// broken here and there by rust; elsewhere the plate's own colour
const wornEdge = (n, p, col, k) => { const l = K.lumOf(n), br = noise3(p[0] * k * 1.1, p[1] * k * 1.1, p[2] * k * 1.1, 77) * 0.75 + noise3(p[0] * k * 4, p[1] * k * 4, p[2] * k * 4, 78) * 0.25;
  return l > 0.7 && br > 0.4 ? (l > 0.8 && br > 0.5 ? '#dde0e2' : '#8e949a') : l > 0.55 && br > 0.6 ? '#50565a' : col(n, p); };

// a fine grain laid over a surface (leather's pebble, stone's tooth): fractal noise turned into dark and pale specks,
// clipped to the visible quads qs (camera px about O via P). freq: specks per px; amt: opacity.
function grainOn(f, qs, P, o = {}) {
  const cid = `rl5gc${f.o.seed}_${(f._rl5g = (f._rl5g || 0) + 1)}`, fid = cid + 'f', fid2 = cid + 'g', bb = K.E.bbox(qs.flatMap(qd => qd.p.map(P)));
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

// ---- BUTCHER'S HOOK (Uncommon: Bleed on a Marked foe adds 1 more stack). An S-shaped black iron meat hook, a scrap of
// hide on it.
// 3D (rule 7): one forged rod 11 mm thick and 18 cm long (its section a rounded square, the forging's flats catching the
// light as soft facets), bent into an S: a small upper hook (to hang it on the rail) curling over to the left and a
// larger lower hook curling up to the right, both ends drawn out and filed to points. The two hooks are not in one
// plane: the lower hook is turned 40 degrees out of the upper's plane (twisted in the shank), toward the camera. Pose
// {yaw 24, tilt 10, roll -10}. Black iron in a soft, broken tone (F30) with hard pale light only where it faces the key,
// a dull bright wear inside the lower hook's bend (where the meat hangs) and on the filed points. A torn scrap of
// cowhide (3.4 cm wide at the top widening to 5 cm, 6 cm long, 6 mm thick) is skewered on the lower hook: it slid down
// to the bottom of the bend, the rod enters it from behind and its point comes out through the hair side and runs on
// up to the tip. The scrap hangs from the hole, cupped a little and turned a little about its length: hair side to us
// (dark brown mottled with dun, the hair running downward in uneven tufts, tufts standing out past its edges), its lower
// edge torn ragged (each tongue its own length), pulled up toward us round the puncture where the rod crosses in front,
// the flesh sheet's thickness showing along its edges,
// dried blood round the hole and soaked down from it. Anchors: every point of the rod on its posed centre line (arc
// length s from the upper tip, 0, to the lower tip, 1); the hole at s = 0.69 on the lower bend's left side (the scrap hangs off-centre, the rod running on in front of its
// upper part and out past its right edge to the tip); the hide built as two
// sheets (flesh behind, hair in front) hung from the hole; each hair laid on the sheet's own surface; the tip run from
// the hole. Iron: matte black, square-sectioned with four flats (one tone each), hammer patches and scale pits, no mirror.
// Layers: the rod up to the hole (depth-sorted) > the flesh sheet > the hair sheet > hair, fringe, blood >
// the hole's torn lip > the rod from the hole to the lower tip.
def('rl_butchers_hook', { size: 0.2, Yc: 0.07, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const r = K.rngOf(311), pose = { yaw: 24, tilt: 10, roll: -10 }, W = p => V.rot(p, pose), O = q(0, 0.07), P = p => [O[0] + p[0], O[1] + p[1]];
  // the centre line (metres, y up): upper tip -> upper bend -> shank -> lower bend -> lower tip; the lower hook turned
  // out of the plane toward the camera by tw(y)
  const tw = y => y > 0.08 ? 0 : (0.08 - y) / 0.08 * 0.7;
  const raw = [[-0.027, 0.108], [-0.034, 0.124], [-0.031, 0.141], [-0.017, 0.151], [0.0, 0.148], [0.011, 0.136], [0.013, 0.118], [0.009, 0.09], [0.001, 0.064], [-0.007, 0.042], [-0.01, 0.02], [-0.002, 0.003], [0.016, -0.005], [0.033, 0.002], [0.043, 0.02], [0.045, 0.042], [0.041, 0.064]];
  const cl = raw.map(([x, y]) => { const a = tw(y); return [x * Math.cos(a), y, x * Math.sin(a) + 0.002]; });
  const A = line3(cl, W, u, 12), rr = 0.0062 * u, sH = 0.69;
  // a forged rounded-square section (its flats catch the light as bands), drawn out round at the points
  const rad = (s, ph) => { const sq = Math.pow(Math.pow(Math.abs(Math.cos(ph + 0.3)), 9) + Math.pow(Math.abs(Math.sin(ph + 0.3)), 9), -1 / 9), tp = taper(s, 0.075, 0.09, 0.05, 0.05); return rr * tp * (1 + (sq - 1) * 0.85 * clamp((tp - 0.4) / 0.6)) * 0.92; };
  // the black iron: soft and broken, a dull bright wear inside the lower bend and on the filed points
  const wear = s => { const inBend = Math.exp(-Math.pow((s - 0.68) / 0.06, 2)), pts = Math.max(sstep(clamp((0.1 - s) / 0.08)), sstep(clamp((s - 0.9) / 0.08))); return Math.max(inBend * 0.55, pts); };
  // black iron, matte: four forging flats (the square section's faces each one tone, a narrow rounded arris between),
  // hammer marks breaking the tone in soft patches, scale pits (dark specks), no mirror; bare grey iron only where the
  // meat rubs (inside the lower bend) and on the filed points
  const col = (n, s, ph, p) => { const l0 = K.lumOf(n), l = Math.round(l0 * 4) / 4 * 0.9 + l0 * 0.1, hb = noise3(p[0] * 0.025, p[1] * 0.025, p[2] * 0.025, 31) * 0.7 + noise3(p[0] * 0.06, p[1] * 0.06, p[2] * 0.06, 33) * 0.3;
    let c = l > 0.55 ? mix('#26282a', '#6e7276', clamp((l - 0.55) / 0.35)) : mix('#060707', '#26282a', clamp(l / 0.55));
    c = mix(c, hb > 0.5 ? '#6a6e72' : '#040505', clamp(Math.abs(hb - 0.5) * 2.4) * 0.7);
    // the arrises between flats: a thin dull-bright edge where they turn to the light, a dark one where they turn away
    const am = ((ph + 0.3) % (Math.PI / 2) + Math.PI / 2) % (Math.PI / 2), ad = Math.abs(am - Math.PI / 4); if (ad < 0.13 && s > 0.08 && s < 0.9) c = mix(c, l0 > 0.5 ? '#a4a8ac' : '#020202', (1 - ad / 0.13) * 0.75 * clamp(0.4 + hb));
    const w2 = wear(s); if (w2 > 0.05) c = mix(c, l > 0.5 ? mix('#5e6266', '#b4b8ba', clamp((l - 0.5) / 0.4)) : '#262829', w2 * 0.7);
    return c; };
  const S = scene(), ref = () => W([0, 0, 1]);
  const T1 = tube3d(f, S, O, s => A.at(s * sH), (s, ph) => rad(s * sH, ph), (n, s, ph, p) => col(n, s * sH, ph, p), { ns: 420, np: 64, ref, ink: 5.5 });
  S.flush();
  // scale pits: a few small irregular dark flakes on the faces that look at us, each its own size, with a dull lower lip
  { const rp = K.rngOf(313); let g = ''; for (let k = 0; k < 16; k++) { const i = 8 + Math.floor(rp() * (T1.NS - 16)), ph = rp() * Math.PI * 2, n = T1.nrm(i, ph); if (n[2] < 0.45) continue;
      const c = P(T1.pt(i, ph)), r0 = SO.w(1.4 + rp() * 4), tg = V.norm(V.sub(T1.FR[Math.min(T1.NS, i + 1)].c, T1.FR[i].c)), el = 1.4 + rp() * 1.6, pts = Array.from({ length: 7 }, (_, j) => { const a = j / 7 * Math.PI * 2 + rp() * 0.6, x = Math.cos(a) * r0 * el * (0.6 + rp() * 0.6), y = Math.sin(a) * r0 * (0.4 + rp() * 0.5); return [c[0] + tg[0] * x - tg[1] * y, c[1] + tg[1] * x + tg[0] * y]; });
      g += `<path d="${SO.pd(pts)}" fill="#050505" opacity="0.85"/><path d="${SO.pd(pts.slice(1, 4).map(([x, y]) => [x, y + SO.w(1)]), false)}" stroke="#6a6e72" stroke-width="${SO.w(0.9)}" fill="none" opacity="0.7"/>`; }
    f.raw(g); }
  // the hide: a torn scrap of cowhide 3.4 cm wide and 6 cm long and 4 mm thick, pierced 8 mm below its top edge,
  // hanging from the hole, cupped a little across its width and turned a little about its length (its lower end swung
  // toward the right), so its hair side faces us and its pale flesh side shows only as the sheet's thickness along its
  // torn edges and where its lower corner curls back. Built as two sheets in camera px (a along it, b across it): the
  // flesh sheet behind (offset by the thickness), the hair sheet in front.
  const H = A.at(sH), mm = u * 0.001, rn = K.rngOf(77);
  const cen = a => [H[0] + (-2 + 4 * a + 1.5 * a * a) * mm, H[1] + (-8 + 62 * a) * mm, H[2] + (-1 + 4 * a) * mm];
  const th = a => 0.2 + 0.35 * a, wid = (a, sd) => (17 + 3 * Math.sin(a * 9 + sd)) * (1 + 0.45 * a) * mm * (0.8 + 0.4 * noise2(a * 7, sd, 31)) * (a < 0.08 ? 0.7 + 0.3 * a / 0.08 : 1);
  const Lb = b => 0.78 + 0.13 * noise2(b * 2.2 + 0.5, 1.7, 59) + 0.08 * Math.max(0, -b) - 0.05 * Math.abs(Math.sin(b * 4.1 + 1));
  const F0 = (a0, b, k) => { const a = a0 * Lb(b), c = cen(a), t = th(a), w2 = wid(a, b > 0 ? 1.3 : 4.1), cup = -3 * b * b * mm, curl = 0, tent = 5 * mm * Math.exp(-(Math.pow((a - 0.13) / 0.12, 2) + Math.pow(b / 0.35, 2)));
    return [c[0] + Math.cos(t) * b * w2 + k * Math.sin(t) * 6 * mm, c[1] + curl * 0.4 + k * 2 * mm, c[2] + Math.sin(t) * b * w2 + cup - curl + tent - k * Math.cos(t) * 6 * mm]; };
  const HAIR = SO.mat('#3a2618', 'matte', { lit: '#765236', shade: '#140a06' }), WHITE = SO.mat('#6a5a46', 'matte', { lit: '#968268', shade: '#2a2218' }), patch = (a, b) => noise2(a * 3.2 + 1.7, b * 1.4 + 0.4, 53) + 0.3 * (a - 0.5) - 0.3 * b - 0.5, FLESH = SO.mat('#c08e76', 'matte', { lit: '#ecc8b0', shade: '#5a2a1e' });
  const sheet = (k, m) => psurf((a, b) => F0(a, b, k), 0, 1, -1, 1, 26, 10, (n, a, b) => { const nn = n[2] < 0 ? V.mul(n, -1) : n, l = K.lumOf(nn), tone = noise2(a * 14 + b * 2, b * 3, k ? 43 : 41);
    let c = K.celOf(!k && patch(a, b) > 0 ? WHITE : m, clamp(l + (tone - 0.5) * 0.25)); if (k) { const bl = noise2(a * 6, b * 2.5, 47); if (bl > 0.5) c = mix(c, '#6a1e14', clamp((bl - 0.5) * 4) * 0.8); } return c; });
  const back = sheet(1, FLESH), front = sheet(0, HAIR);
  // the curled-back corner shows its flesh side: those front quads that face away are coloured as flesh
  front.quads.forEach(qd => { if (qd.n[2] > 0) { qd.col = K.celOf(FLESH, K.lumOf(qd.n)); qd.flesh = true; } qd.n = [qd.n[0], qd.n[1], 1]; });
  back.quads.forEach(qd => { qd.n = [qd.n[0], qd.n[1], 1]; });
  mesh(f, O, back.quads, { ink: 5 });
  mesh(f, O, front.quads, { ink: 4 });
  const rib = front;
  const hairQ = rib.quads.filter(qd => !qd.flesh), hid = `rl5hh${f.o.seed}`;
  const Pq = p => P(p);
  f.defs.push(`<clipPath id="${hid}">${hairQ.map(qd => `<path d="${SO.pd(qd.p.map(Pq))}"/>`).join('')}</clipPath>`);
  // the hair: strokes laid on the sheet (each from a point (a, b) down the sheet's own surface), lying downward with a
  // little wave, in uneven tufts (each stroke's place, length and tone its own: no rows), pale on the white patch and
  // dark on the brown, lighter toward the key; along the torn lower and side edges tufts stand out past the outline
  let g = '', fr = '';
  const hairAt = (a, b, out) => { const p0 = P(F0(a, b, 0)), p1 = P(F0(Math.min(1.04, a + 0.025 + 0.035 * rn()), b + (rn() - 0.5) * 0.06, 0)), wh = patch(a, b) > 0, lit = clamp(0.85 - a * 0.35 - b * 0.35 + (rn() - 0.5) * 0.3);
    const c = wh ? (rn() < 0.4 ? mix('#2e261c', '#6a5a46', lit) : mix('#5a4c3a', '#a8947a', lit)) : (rn() < 0.5 ? mix('#0e0806', '#2e1c10', lit) : mix('#2e1e14', '#8a6446', lit * (0.5 + 0.5 * rn())));
    const m2 = [(p0[0] + p1[0]) / 2 + (rn() - 0.5) * SO.w(4), (p0[1] + p1[1]) / 2];
    return `<path d="M${f1(p0[0])} ${f1(p0[1])} Q${f1(m2[0])} ${f1(m2[1])} ${f1(p1[0])} ${f1(p1[1])}" stroke="${c}" stroke-width="${SO.w(out ? 1.6 + rn() * 1.4 : 1.2 + rn() * 1.6)}" fill="none" stroke-linecap="round" opacity="${f1(out ? 0.95 : 0.55 + rn() * 0.4)}"/>`; };
  for (let i = 0; i < 360; i++) { const a = 0.04 + rn() * 0.9, b = -1 + rn() * 2; g += hairAt(a, b, false); }
  for (let i = 0; i < 14; i++) { const t = rn(); if (t < 0.5) fr += hairAt(0.93 + rn() * 0.07, -1 + t * 4, true); else fr += hairAt(0.25 + rn() * 0.7, (t < 0.75 ? -1 : 1) * (0.97 + rn() * 0.05), true); }
  // dried blood round the hole, soaked into the hair, a run of it down the strip
  const Hp = P(H), blot = (c, R, k, sy = 1.2) => SO.sm(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, rv = R * (0.6 + 0.6 * noise2(Math.cos(a) * 2 + k, Math.sin(a) * 2, 23)); return [c[0] + Math.cos(a) * rv, c[1] + Math.sin(a) * rv * sy]; }));
  g += `<path d="${blot([Hp[0] + 2 * mm, Hp[1] + 3 * mm], 8 * mm, 1)}" fill="#4a120c" opacity="0.85"/><path d="${blot([Hp[0] - 3 * mm, Hp[1] + 16 * mm], 3.5 * mm, 5, 2.2)}" fill="#3a0c08" opacity="0.75"/>`;
  f.raw(`<g clip-path="url(#${hid})">${g}</g>${fr}`);
  // the torn edges: a pale line of cut skin along the edges that face up and left (the hide's thickness)
  // the hole: torn lip, then the rod from the hole on
  f.raw(`<path d="${blot(Hp, 4 * mm, 9)}" fill="#1a0604" stroke="#e0b490" stroke-width="${SO.w(1.6)}"/>`);
  const S2 = scene();
  tube3d(f, S2, O, s => A.at(sH + s * (1 - sH)), (s, ph) => rad(sH + s * (1 - sH), ph), (n, s, ph, p) => col(n, sH + s * (1 - sH), ph, p), { ns: 200, np: 64, ref, ink: 5.5 });
  S2.flush();
  return { noFx: true };
} });

// ---- WHETTED SPUR (Common: acting twice in a row the first time each round gives 1 more Momentum). A single riding
// spur, its rowel filed to sharp points.
// 3D (rule 7): a steel rowel spur as made: a U-shaped heel band (the yoke, a flat-sided bar 15 mm tall and 8 mm thick,
// swelling to 22 mm at the heel; its outward and upper faces lit by the key, the inner face in shade) that wraps the back of the boot heel, its two arms running forward and dipping a little
// toward the ankle, each ending in a flat slotted terminal for the strap, each terminal turned on its arm so its slotted
// face shows; from the back of the heel band a neck 3.5 cm long runs straight back, dipping, into a fork of two flat
// cheeks 4 cm long whose rounded ends clasp the rowel's hub on a peened pin. The rowel is a star of eight long points
// (9.2 cm across, 3.6 mm thick at the hub) standing upright in the neck's plane, each point filed to a ridge: a lit flank
// and a dark flank meeting along its spine, a bright filed edge on the lit flank's outer edge. The spur is alone (no
// boot, no strap), so its filed rowel leads the read (the Spurred Boot will carry a spur on a boot).
// Pose {yaw -35, tilt 26, roll -50}: the spur on the diagonal, the heel band's U opening to the lower left with its
// broad side faces seen at three-quarters, the neck and rowel rising to the upper right; the rowel a turned star
// (never face-on). Steel by
// reflection (K.envCol, a cool palette); rust (F34) only as drawn flakes on the band near its ends: a pitted crust with
// ink-grain specks, dark pits, a ragged dark edge and bare steel round it, each laid on the band's surface. Anchors: the
// band, neck and terminals on one posed frame (the heel band's back point is the origin); each rust flake on a measured
// point of the band's surface; the fork at the neck's end; the rowel's centre on the fork's pin. Layers: everything
// depth-sorted (band with its rust, neck, terminals, far cheek, rowel, near cheek, pin head).
def('rl_whetted_spur', { size: 0.2, Yc: 0.06, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(277), pose = { yaw: -35, tilt: 26, roll: -50 }, W = p => V.rot(p, pose), O = q(0.0, 0.06), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -y * u, z * u]), S = scene();
  const BAND = { smooth: true, specAt: 0.9, sky: '#b0bcc6', sky2: '#e8eef2', mid: '#7a848e', hor: '#1a1d20', gnd: '#2e3338', gnd2: '#40464c', spec: '#f6f8fa' };
  // the heel band: a U in the horizontal plane (y up), the heel's back at the origin, arms forward (-x)
  const Rx = 0.04, Rz = 0.041, a0 = 2.1;
  const yoke = t => { const a = -a0 + 2 * a0 * t; return [-Rx + Rx * Math.cos(a) - (Math.abs(a) > 1.6 ? (Math.abs(a) - 1.6) * 0.004 : 0), -0.012 * (1 - Math.cos(a)) * 0.6, Rz * Math.sin(a) * (1 - 0.08 * Math.max(0, Math.abs(a) - 1.6))]; };
  const yk = s => L(...yoke(s)), hh = 0.0073 * u, hw = 0.0039 * u, up = W([0, -1, 0]);
  const band = tube3d(f, S, O, yk, (s, ph) => { const c = Math.abs(Math.cos(ph)), sn = Math.abs(Math.sin(ph)), H2 = hh * (1 + 0.5 * Math.exp(-Math.pow((s - 0.5) / 0.14, 2))); return Math.pow(Math.pow(c / hw, 3) + Math.pow(sn / H2, 3), -1 / 3); }, n => { const l = K.lumOf(n), base = l > 0.5 ? mix('#5e666e', '#c8cfd4', clamp((l - 0.5) / 0.32)) : mix('#16191c', '#5e666e', clamp(l / 0.5)); return mix(base, envCol(n, BAND), 0.25); }, { ns: 420, np: 40, ref: () => up, ink: 5, back: 60 });
  // rust flakes: each on a measured point of the band (slice i, the facet round it that faces us most), its outline
  // laid in the band's own surface frame and projected; crust, specks, pits, a ragged dark edge
  { const gid = `rl5rg${f.o.seed}`; f.defs.push(`<filter id="${gid}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f1(0.55 / SO.w(1) * 0.1) / 1}" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.78  0 0 0 0 0.42  0 0 0 0 0.2  0 0 0 -3.2 1.6"/></filter>`);
    const flakes = [[0.035, 2.2], [0.075, 1.3], [0.2, 0.9], [0.83, 1.1], [0.93, 2.4]];
    for (const [s0, sz] of flakes) { const i = Math.round(s0 * band.NS); let best = 0, bz = -9; for (let k = 0; k < 24; k++) { const ph = k / 24 * Math.PI * 2, z = band.nrm(i, ph)[2]; if (z > bz) { bz = z; best = ph; } }
      if (bz < 0.3) continue; const ph0 = best + (rn() - 0.5) * 0.5, c3 = band.pt(i, ph0, 0.15), F = band.FR[i], nn = band.nrm(i, ph0), e1 = F.T, e2 = V.norm(V.cross(nn, e1)), R = 0.0026 * u * sz;
      const out = Array.from({ length: 18 }, (_, k) => { const a = k / 18 * Math.PI * 2, rv = R * (0.55 + 0.6 * noise2(Math.cos(a) * 1.6 + s0 * 30, Math.sin(a) * 1.6, 17) + 0.15 * rn()); return P(V.add(c3, V.add(V.mul(e1, Math.cos(a) * rv * 1.5), V.mul(e2, Math.sin(a) * rv * 0.62)))); });
      const d = SO.sm(out), b = K.E.bbox(out);
      S.add(c3[2] + 0.02, () => { let g = `<path d="${d}" fill="#3e1e10"/><g ${SO.clipTo(f, d)}><rect x="${f1(b[0])}" y="${f1(b[1])}" width="${f1(b[2] - b[0])}" height="${f1(b[3] - b[1])}" filter="url(#${gid})" opacity="0.9"/>`;
        for (let k = 0; k < 3 + Math.floor(sz * 4); k++) { const t = rn(), pc = [b[0] + (b[2] - b[0]) * (0.2 + 0.6 * rn()), b[1] + (b[3] - b[1]) * (0.2 + 0.6 * t)], rr = SO.w(0.9 + rn() * 1.6);
          g += `<path d="${SO.pd(Array.from({ length: 5 }, (_, j) => { const a = j / 5 * Math.PI * 2 + rn(); return [pc[0] + Math.cos(a) * rr * (0.6 + rn() * 0.6), pc[1] + Math.sin(a) * rr * (0.6 + rn() * 0.6)]; }))}" fill="#120604"/>`; }
        g += `</g><path d="${d}" fill="none" stroke="#1a0a04" stroke-width="${SO.w(1.6)}" stroke-dasharray="${SO.w(5)} ${SO.w(1.5)} ${SO.w(2.5)} ${SO.w(2)}" opacity="0.85"/>`;
        f.raw(g); }); } }
  // the neck: from the heel's back straight back (+x), dipping, round, tapering a little, into the fork
  const nk = line3([[-0.002, -0.002, 0], [0.014, -0.009, 0], [0.028, -0.012, 0], [0.038, -0.012, 0]], W, u, 10);
  tube3d(f, S, O, s => nk.at(s), s => 0.0042 * u * (1 - 0.2 * s), n => envCol(n, BAND), { ns: 40, np: 24, ref: () => W([0, 0, 1]), ink: 5, back: 30 });
  // the terminals: a flat plate 17 x 13 mm at each arm's end, turned on its arm so its face shows, a clean slot through it
  for (const s of [0, 1]) { const e = yoke(s), e2 = yoke(s + (s ? -0.02 : 0.02)), tg = V.norm([e[0] - e2[0], 0, e[2] - e2[2]]), side = [-tg[2], 0, tg[0]];
    let bn = side, bz = -9; for (let k = -12; k <= 12; k++) { const th = k / 12 * 1.2, n = V.add(V.mul(side, Math.cos(th)), V.mul([0, 1, 0], Math.sin(th))), z = W([n[0], -n[1], n[2]])[2]; if (Math.abs(z) > bz) { bz = Math.abs(z); bn = z < 0 ? V.mul(n, -1) : n; } }
    const yd = V.norm(V.cross(bn, tg)), c3 = [e[0] + tg[0] * 0.006, e[1], e[2] + tg[2] * 0.006], zc = L(...c3)[2];
    const Wt = p => { const x = p[0] / u, y = -p[1] / u, z = p[2] / u; return L(c3[0] + tg[0] * x + yd[0] * y + bn[0] * z, c3[1] + tg[1] * x + yd[1] * y + bn[1] * z, c3[2] + tg[2] * x + yd[2] * y + bn[2] * z); };
    const poly = [[-8, -5.5], [6, -6.5], [9, -4], [9, 4], [6, 6.5], [-8, 5.5]].map(([x, y]) => [x * 0.001 * u, y * 0.001 * u]);
    S.add(zc + 0.2, () => { const pl = plate3d(f, O, poly, 0.0022 * u, 0.0008 * u, Wt, (n, kd) => kd === 'front' ? envCol(n, BAND) : mix(envCol(n, BAND), '#1a1d20', 0.3), { ink: 4.5 });
      const sl = [[0.2, -3.4], [5.4, -3.4], [5.4, 3.4], [0.2, 3.4]].map(([x, y]) => P(pl.L(x * 0.001 * u, y * 0.001 * u, pl.zf)));
      f.raw(`<path d="${SO.pd(sl)}" fill="#16191c" stroke="${INK}" stroke-width="${SO.w(2.2)}" stroke-linejoin="round"/><path d="M${f1(sl[3][0])} ${f1(sl[3][1])} L${f1(sl[2][0])} ${f1(sl[2][1])}" stroke="#b8c4cc" stroke-width="${SO.w(1.8)}"/>`); }); }
  // the rowel at the fork's end, in the neck's plane (local x-y), its hub raised (a filed ridge to each point)
  const rc = [0.081, -0.012, 0], R0 = 0.046, NPt = 8, spin = 0.21, rv = 0.0075, hz = 0.0058;
  const R3 = (x, y, z) => L(rc[0] + x, rc[1] + y, rc[2] + z);
  const ROW = { smooth: true, specAt: 0.86, sky: '#b4c2ce', sky2: '#f2f8fc', mid: '#5e6a74', hor: '#0e1114', gnd: '#2c333a', gnd2: '#3e464e', spec: '#ffffff' };
  const zR = R3(0, 0, 0)[2];
  // the fork's cheeks: flat plates from the neck's end to the hub, rounded round the pin, either side of the rowel
  const cheek = zs => { const Wc = p => { const x = p[0] / u, y = -p[1] / u, z = p[2] / u; return R3(x, y, zs + z); };
    const poly = [[-0.041, -0.0038], [-0.012, -0.0042], ...Array.from({ length: 9 }, (_, k) => { const a = -Math.PI / 2 + k / 8 * Math.PI; return [Math.cos(a) * 0.0058, Math.sin(a) * 0.0058]; }), [-0.012, 0.0042], [-0.041, 0.0038]].map(([x, y]) => [x * u, y * u]);
    return () => plate3d(f, O, poly, 0.0016 * u, 0.0006 * u, Wc, (n, kd) => kd === 'front' ? envCol(n, BAND) : mix(envCol(n, BAND), '#1a1d20', 0.35), { ink: 4 }); };
  S.add(zR - 0.0035 * u, cheek(-0.0028));
  S.add(zR, () => {
    // the edge (thickness) behind: the outline pushed back, dark
    const outl = []; for (let i = 0; i < NPt; i++) { const a = spin + i / NPt * Math.PI * 2, da = Math.PI / NPt, lng = R0 * (i % 3 === 1 ? 0.92 : 1);
      outl.push([a - da, rv], [a - da * 0.3, lng * 0.5], [a, lng]); }
    const P2 = (a, r, z) => P(R3(Math.cos(a) * r, Math.sin(a) * r, z));
    let g = `<path d="${SO.pd(outl.map(([a, r]) => P2(a, r, -0.0012)))}" fill="#14181c" stroke="${INK}" stroke-width="${SO.w(9)}" stroke-linejoin="round"/>`;
    g += `<path d="${SO.pd([...outl, ...outl.slice(0, 1)].map(([a, r]) => P2(a, r, 0)))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(9)}" stroke-linejoin="round"/>`;
    // the facets: for each point, its left and right flanks (each two triangles from the raised hub), shaded by their normals
    const hub = R3(0, 0, hz), tris = [];
    for (let i = 0; i < NPt; i++) { const a = spin + i / NPt * Math.PI * 2, da = Math.PI / NPt, lng = R0 * (i % 3 === 1 ? 0.92 : 1), tip = R3(Math.cos(a) * lng, Math.sin(a) * lng, 0.0003);
      for (const sd of [-1, 1]) { const v = R3(Math.cos(a + sd * da) * rv, Math.sin(a + sd * da) * rv, 0), m = R3(Math.cos(a + sd * da * 0.3) * lng * 0.5, Math.sin(a + sd * da * 0.3) * lng * 0.5, 0.0001);
        for (const tri of [[hub, v, m], [hub, m, tip]]) { let n = V.norm(V.cross(V.sub(tri[1], tri[0]), V.sub(tri[2], tri[0]))); if (n[2] < 0) n = V.mul(n, -1); tris.push({ tri, n, sd, i, m, tip }); } } }
    for (const t of tris) { const lm = K.lumOf(t.n), c = mix(mix('#262c32', '#c2cad0', clamp((lm - 0.4) / 0.32)), envCol(t.n, ROW), 0.1); g += `<path d="${SO.pd(t.tri.map(P))}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1)}" stroke-linejoin="round"/>`; }
    // the spine of each point (a fine dark line where the flanks meet) and the bright filed edge on the lit flank
    for (let i = 0; i < NPt; i++) { const l = tris.filter(t => t.i === i && t.tri[2] === t.tip), lit = l.reduce((a, b) => K.lumOf(a.n) > K.lumOf(b.n) ? a : b), tp = P(lit.tip), mp = P(lit.m), hp = P(hub);
      g += `<path d="M${f1(hp[0] + (tp[0] - hp[0]) * 0.35)} ${f1(hp[1] + (tp[1] - hp[1]) * 0.35)} L${f1(tp[0])} ${f1(tp[1])}" stroke="#1a1e22" stroke-width="${SO.w(1.2)}" opacity="0.6"/>`;
      g += `<path d="M${f1(mp[0] + (tp[0] - mp[0]) * 0.1)} ${f1(mp[1] + (tp[1] - mp[1]) * 0.1)} L${f1(tp[0] + (mp[0] - tp[0]) * 0.06)} ${f1(tp[1] + (mp[1] - tp[1]) * 0.06)}" stroke="#e4eaee" stroke-width="${SO.w(1.8)}" stroke-linecap="round" opacity="0.8"/>`; }
    f.raw(g); });
  S.add(zR + 0.004 * u, cheek(0.0028));
  // the pin: a peened head on the near cheek, a low dome (lit upper left, shadow lower right), no ring
  S.add(zR + 0.006 * u, () => { const c = P(R3(0, 0, 0.0036)), rp = 0.0024 * u, id = `rl5pin${f.o.seed}`;
    f.defs.push(`<radialGradient id="${id}" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#f4f8fa"/><stop offset="0.35" stop-color="#a8b2ba"/><stop offset="1" stop-color="#4a525a"/></radialGradient>`);
    f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rp)}" ry="${f1(rp * 0.82)}" fill="url(#${id})"/><path d="M${f1(c[0] + rp * 0.2)} ${f1(c[1] + rp * 0.78)} A${f1(rp)} ${f1(rp * 0.82)} 0 0 0 ${f1(c[0] + rp)} ${f1(c[1] + rp * 0.1)}" stroke="#1a1e22" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.7"/>`); });
  S.flush();
  return { noFx: true };
} });

// laid rope (three strands): a tube whose radius carries the strands as relief, so each strand is lit by its own
// normal; the lay turns `turns` per metre of rope (right-hand); grooves darkened. Returns rad(s, ph) and col(n, s, ph,
// p) for tube3d. len: the tube's length in px; rr: the rope's radius in px; m: { lo, mid, hi, deep } colours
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

// ---- HANGMAN'S KNOT (Uncommon: an Execute kill gives 1 vigour next round, max 2). Look change: must not copy the
// trinket icon t_hangmans_knot (a frontal, upright knot over a round loop): a full hangman's knot with its open noose
// loop, cut from the beam (a clean cut end).
// 3D (rule 7): one length of three-strand hemp rope 1.5 cm thick. The knot is seven turns wrapped round the doubled
// rope (a coil 11 cm long, its turns a shallow helix round the two parallel lines inside); the standing part leaves the
// coil's top and runs up 5 cm to where it was cut from the beam: a clean square cut showing the three strands' ends,
// pale and fresh. The working end comes out of the coil's top beside it through the small bight and stops in a short
// frayed tail, its strands unlaid and splaying into fibres. From the coil's foot the two legs of the noose open into
// the loop, a teardrop 13 cm long hanging below. Pose {yaw 30, tilt 16, roll 36}: the knot's axis laid on a diagonal (the coil from the upper
// right down to the lower left), the loop's plane turned 55 degrees from us so it is a narrow teardrop seen at a slant
// (never a ring round a hole), the camera a little above. Hemp by its real strands: each strand a raised round lit by
// its own normal, dark grooves between, fibre mottling, a few loose fibres off the silhouette. Anchors: every piece on
// the knot's posed axis frame; the coil's turns from the helix; the standing part from the coil's top centre; the
// tail from the last turn's end; the loop's legs from the coil's foot. Layers: everything depth-sorted (loop, coil
// turns, standing part, tail), then the cut end's face, then the fibres.
def('rl_hangmans_knot', { size: 0.3, Yc: 0.12, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(97), pose = { yaw: 30, tilt: 16, roll: 36 }, W = p => V.rot(p, pose), O = q(0.0, 0.125), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -y * u, z * u]), S = scene(), r0 = 0.0075, rr = r0 * u;
  const tube = (pts, o = {}) => { const A = line3(pts, W, u, 12), rp = ropeOf(A.L, rr, u, HEMP, o); const T = tube3d(f, S, O, s => A.at(s), rp.rad, rp.col, { ns: o.ns || Math.ceil(A.L / (rr * 0.14)), np: 44, ref: o.ref || (() => W([0, 0, 1])), ink: 5, back: o.back ?? 30 }); return { A, T }; };
  // the coil: 7 turns round the axis (local y), an elliptical helix (the doubled rope inside is 2 ropes wide)
  const nT = 7, pitch = 2 * r0 * 1.04, y0 = 0, ex = 2.9 * r0, ez = 2.0 * r0, cp = [];
  for (let i = 0; i <= nT * 24; i++) { const t = i / 24, a = t * Math.PI * 2 - Math.PI / 2, wob = 1 + 0.035 * Math.sin(t * 2.3 + 1); cp.push([Math.cos(a) * ex * wob, y0 + t * pitch + 0.004 * Math.sin(t * 1.7), Math.sin(a) * ez * wob]); }
  const coil = tube(cp, { ref: () => W([0, -1, 0]), ph0: 0.4, back: 4 });
  const yTop = nT * pitch;
  // the standing part: from inside the coil's top up and a little toward us, to the clean cut
  const stand = tube([[-0.6 * r0, yTop - 0.012, 0.3 * r0], [-0.7 * r0, yTop + 0.006, 0.6 * r0], [-0.2 * r0, yTop + 0.028, 0.006], [0.002, yTop + 0.046, 0.019]], { ref: () => W([1, 0, 0]), ph0: 1.1 });
  // the working end: from the last turn's end tucks up through the bight and stops in a short tail out to the side
  const last = cp[cp.length - 1];
  const tail = tube([[last[0] * 0.6, last[1] - 0.004, last[2] * 0.6], [0.6 * r0, yTop + 0.004, 0.8 * r0], [1.8 * r0, yTop + 0.014, 0.004], [0.022, yTop + 0.018, 0.006]], { ref: () => W([0, 0, 1]), ph0: 2.3, r: s => 1 - 0.12 * s });
  // the noose: the two legs leave the coil's foot and open into a teardrop in a plane turned 55 degrees about the axis
  const turn = 55 * Math.PI / 180, lp = (x, y) => [x * Math.cos(turn), y, x * Math.sin(turn)];
  const loopPts = [[-0.8 * r0, 0.018], [-0.9 * r0, -0.004], [-0.018, -0.03], [-0.036, -0.062], [-0.042, -0.096], [-0.03, -0.124], [-0.004, -0.136], [0.022, -0.126], [0.038, -0.1], [0.04, -0.066], [0.026, -0.032], [0.9 * r0, -0.004], [0.8 * r0, 0.018]].map(([x, y]) => lp(x, y));
  const loopT = tube(loopPts, { ref: () => W([0, 0, 1]), ph0: 0.2, lay: 1 });
  S.flush();
  // the clean cut: the standing part's end face, three strands' ends (pale fresh fibre, each a rounded lobe lit on its
  // upper left with a dark line between), a little fuzz at the rim
  { const T = stand.T, i = T.NS, F = T.FR[i], c3 = F.c, c = P(c3), ring = Array.from({ length: 48 }, (_, k) => P(T.pt(i, k / 48 * Math.PI * 2))), d = SO.pd(ring);
    let g = `<path d="${d}" fill="#4a381e" stroke="${INK}" stroke-width="${SO.w(4.5)}" stroke-linejoin="round"/>`;
    for (let k = 0; k < 3; k++) { const a0 = 0.9 + k * Math.PI * 2 / 3, lobe = []; for (let j = 0; j <= 10; j++) { const a = a0 + 0.12 + j / 10 * (Math.PI * 2 / 3 - 0.24); lobe.push(P(T.pt(i, a, -rr * 0.12))); }
      const mid = P(T.pt(i, a0 + Math.PI / 3, -rr * 0.55)), inner = [P(V.add(c3, V.mul(V.sub(T.pt(i, a0 + Math.PI * 2 / 3 - 0.3), c3), 0.14))), P(V.add(c3, V.mul(V.sub(T.pt(i, a0 + 0.3), c3), 0.14)))];
      const ld = SO.sm([...lobe, ...inner]), lit = (k + 1) % 3 === 0 ? '#f2e0ac' : k === 0 ? '#d8c08a' : '#b49c66';
      g += `<path d="${ld}" fill="${lit}"/><g ${SO.clipTo(f, ld)}><path d="${ld}" fill="none" stroke="#7a6038" stroke-width="${SO.w(5)}" opacity="0.5" transform="translate(${SO.w(1.6)},${SO.w(1.6)})"/>`;
      for (let j = 0; j < 9; j++) { const p0 = [mid[0] + (rn() - 0.5) * rr * 0.7, mid[1] + (rn() - 0.5) * rr * 0.5]; g += `<circle cx="${f1(p0[0])}" cy="${f1(p0[1])}" r="${SO.w(0.8 + rn() * 0.9)}" fill="${rn() > 0.5 ? '#fff4d0' : '#8a7044'}" opacity="0.75"/>`; }
      g += '</g>'; }
    f.raw(g); }
  // the frayed tail: the three strands unlay and splay out from its end, crimped from the lay, then break into fibres
  { const T = tail.T, i = T.NS, F = T.FR[i]; let g = '', fb = '';
    for (let k = 0; k < 3; k++) { const a = 0.6 + k * 2.1, base = T.pt(i - 1, a, -rr * 0.45), sp = V.add(V.mul(F.N, Math.cos(a)), V.mul(F.B, Math.sin(a))), Lk = rr * (2.4 + rn() * 1.4);
      const pts = []; for (let j = 0; j <= 8; j++) { const t = j / 8, dir = V.norm(V.add(F.T, V.mul(sp, 0.35 + 0.6 * t))), cr = Math.sin(t * Math.PI * 3 + k) * rr * 0.16 * t;
        pts.push(V.add(V.add(base, V.mul(dir, Lk * t)), V.mul(V.cross(F.T, sp), cr))); }
      const p2 = pts.map(P), sm = SO.sm(p2, false), wk = rr * (0.72 - 0.08 * k);
      g += `<path d="${sm}" stroke="${INK}" stroke-width="${f1(wk + SO.w(4))}" fill="none" stroke-linecap="round"/><path d="${sm}" stroke="${['#a68c58', '#8a7244', '#9a8250'][k]}" stroke-width="${f1(wk)}" fill="none" stroke-linecap="round"/><path d="${sm}" stroke="#e6d29c" stroke-width="${f1(wk * 0.28)}" fill="none" stroke-linecap="round" transform="translate(${f1(-wk * 0.18)},${f1(-wk * 0.2)})"/>`;
      const e = p2[8], d2 = [p2[8][0] - p2[6][0], p2[8][1] - p2[6][1]];
      fb += fibres(rn, Array.from({ length: 16 }, () => [e[0] + (rn() - 0.5) * wk * 0.8, e[1] + (rn() - 0.5) * wk * 0.8, d2[0], d2[1]]), rr * 1.9, ['#f0dca4', '#c6ae76', '#a68c58', '#6a5432'], 1.3); }
    f.raw(g + fb); }
  // loose fibres standing off the rope's silhouette here and there (each its own length and angle)
  { let g = ''; for (const T of [coil.T, stand.T, loopT.T]) for (let k = 0; k < 26; k++) { const i = 1 + Math.floor(rn() * (T.NS - 2)), ph = rn() * Math.PI * 2, n = T.nrm(i, ph);
      if (Math.abs(n[2]) > 0.25) continue; const p0 = P(T.pt(i, ph)), d = [n[0], n[1]];
      g += fibres(rn, [[p0[0], p0[1], d[0] + (rn() - 0.5), d[1] + (rn() - 0.5)]], rr * 0.9, ['#e2cc94', '#a68c58', '#c8b07a'], 1); }
    f.raw(g); }
  return { noFx: true };
} });

// ---- DRUM OF THE CHARGE (Rare: at 8+ Momentum a hero's hits go past Block). Look change: seen from the side and a
// little above, so the head is a narrow ellipse (a drum head face-on is a ring).
// 3D (rule 7): a small rope-tensioned side drum: a wooden shell 15 cm across and 11 cm deep, painted a dull blue and
// worn to the wood on its edges, between two wooden counterhoops (painted ochre, scuffed); the vellum head lapped under
// the top hoop and sunk 6 mm inside it; nine V's of pale cord laced between the hoops (each cord a straight taut line
// from a top-hoop point to a bottom-hoop point half a bay round), a leather tug on each V pulled down to its own height;
// a long split in the head from the front rim in toward the middle, its edges lifted and curling, the dark of the drum
// showing in it; a drumstick against the shell's left side, its knob standing above the top hoop, lashed at each hoop:
// three turns of cord round the stick, the cord then running to the hoop and over its top and under its bottom edge.
// Pose {tilt 19, roll -12, yaw 18}: the axis leaned a little to the right, the camera a little above, so the head is a
// narrow ellipse and the shell and its lacing fill the read. Anchors: everything on the drum's axis frame; cords from the
// measured hoop points; tugs on the measured cords; the split laid on the head's own plane from a rim point; the stick
// against the shell's surface at its angle, each lashing's turns round the stick's front as the camera sees it and its
// legs to measured points on the hoop's edges. Layers: shell (front faces) > bottom hoop > the top
// hoop's far inner wall > head > split > top hoop (top face, outer face) > cords (only where they face us) > tugs >
// stick > lashing.
def('rl_drum_of_the_charge', { size: 0.26, Yc: 0.08, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(141), pose = { yaw: 18, tilt: 19, roll: -12 }, W = p => V.rot(p, pose), O = q(0.0, 0.02), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -y * u, z * u]), Rd = 0.075, yB0 = 0.0, yB1 = 0.017, yT0 = 0.113, yT1 = 0.13, yH = 0.1268, Rh = Rd + 0.006;
  const vis = th => W([Math.cos(th), 0, Math.sin(th)])[2] > 0.0;
  // the shell: painted blue, the paint worn through to the wood in patches near the hoops and along a seam
  const PAINT = SO.mat('#3e5a6a', 'matte', { lit: '#8eaab6', shade: '#16242c' }), WOOD = SO.mat('#7a5634', 'matte', { lit: '#c49a68', shade: '#2e1a0c' });
  const shell = psurf((a, b) => L(Rd * Math.cos(a), b, Rd * Math.sin(a)), 0, Math.PI * 2, yB1 - 0.002, yT0 + 0.002, 240, 48, (n, a, b, p) => {
    const l = K.lumOf(n), ed = Math.max(0, Math.abs(b - 0.065) / 0.048 - 0.72), wear = noise2(a * 5, b * 70, 61) * 0.7 + noise2(a * 16, b * 220, 64) * 0.3 + 1.6 * ed * ed - 0.66, grain = noise2(a * 60, b * 8, 63);
    let c = K.celOf(PAINT, clamp(l + (noise2(a * 6, b * 30, 62) - 0.5) * 0.12)); c = mix(c, '#1a2228', 0.35 * clamp(1 - Math.abs(wear + 0.015) * 40)); if (wear > 0) c = mix(c, mix(K.celOf(WOOD, l), grain > 0.5 ? '#d0a46e' : '#3a2412', Math.abs(grain - 0.5) * 0.6), clamp(wear * 25));
    return c; });
  mesh(f, O, shell.quads, { ink: 5.5, blur: SO.w(1.3) });
  // a hoop: an outer face (rounded at its edges) and, for the top hoop, its top face and the far part of its inner wall
  const HOOP = SO.mat('#9a7038', 'matte', { lit: '#e0b66e', shade: '#3a240e' });
  const hoopCol = (n, a, b) => { const sc = noise2(a * 14, b * 90, 71); let c = K.celOf(HOOP, clamp(K.lumOf(n) + (sc - 0.5) * 0.2)); c = mix(c, '#4a2e14', 0.55 * clamp((sc - 0.64) * 8)); return c; };
  const hoopOut = (y0, y1) => psurf((a, b) => { const t = (b - y0) / (y1 - y0), rr = Rh - 0.0025 * Math.pow(Math.abs(2 * t - 1), 3); return L(rr * Math.cos(a), b, rr * Math.sin(a)); }, 0, Math.PI * 2, y0, y1, 260, 12, hoopCol);
  mesh(f, O, hoopOut(yB0, yB1).quads, { ink: 5.5, blur: SO.w(1) });
  // the top hoop's far inner wall (between the head and the hoop's top), the head, the split
  const inner = psurf((a, b) => L((Rd - 0.002) * Math.cos(a), b, (Rd - 0.002) * Math.sin(a)), 0, Math.PI * 2, yH, yT1, 140, 3, (n) => K.celOf(HOOP, K.lumOf(n) * 0.7), { flip: true });
  mesh(f, O, inner.quads, { ink: 3, cull: 0.0 });
  // the head: vellum, pale and a little uneven, darker and greyer toward its rim where it laps over the shell's edge,
  // the stick's dull scuffs near the middle (soft grey blots, not rings)
  const VELL = SO.mat('#cfc0a0', 'matte', { lit: '#f2e8d0', shade: '#6a5e48' });
  const head = psurf((a, b) => L(b * Math.cos(a), yH - 0.0012 * (1 - b / Rd), b * Math.sin(a)), 0, Math.PI * 2, 0, Rd - 0.002, 200, 24, (n, a, b) => { const t = noise2(Math.cos(a) * b * 60, Math.sin(a) * b * 60, 81); let c = K.celOf(VELL, clamp(0.72 + (t - 0.5) * 0.3 - 0.25 * Math.pow(b / Rd, 6))); return mix(c, '#5a4a32', 0.35 * Math.pow(b / Rd, 8)); }, { flip: true });
  mesh(f, O, head.quads, { ink: 3, noInk: true, blur: SO.w(1.2) });
  const hp = (x, z, dy = 0) => P(L(x, yH + dy, z));
  // the split: from the front-right rim in toward the middle, jagged; its two lips lifted and curling, the dark of the
  // drum inside. Built in the head's plane (x, z), then each lip raised a little (dy) where it curls.
  const sp = [[0.0074, 0.0815], [0.0042, 0.07], [0.0025, 0.061], [0.0062, 0.048], [-0.0015, 0.036], [-0.005, 0.023], [-0.013, 0.014], [-0.018, 0.005], [-0.026, 0.001]];
  const gw = i => 0.0085 * Math.pow(1 - i / (sp.length - 1), 0.8) + 0.0004;
  const nrm2 = i => { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(sp.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); return [-d[1] / l, d[0] / l]; };
  const lipA = sp.map(([x, z], i) => { const n = nrm2(i), j = (rn() - 0.5) * 0.0016; return [x + n[0] * (gw(i) + j), z + n[1] * (gw(i) + j)]; });
  const lipB = sp.map(([x, z], i) => { const n = nrm2(i), j = (rn() - 0.5) * 0.0016; return [x - n[0] * (gw(i) + j), z - n[1] * (gw(i) + j)]; });
  const gap = [...lipA.map(([x, z]) => hp(x, z)), ...lipB.slice().reverse().map(([x, z]) => hp(x, z))];
  f.raw(`<path d="${SO.pd(gap)}" fill="#0c0806" stroke="${INK}" stroke-width="${SO.w(2.4)}" stroke-linejoin="round"/>`);
  // the far lip's torn edge seen from above catches the light (a pale curled edge with thickness); the near lip shades
  const lipEdge = (lip, dy, c1, c2) => { const up = lip.map(([x, z], i) => hp(x, z, dy * Math.pow(1 - i / (sp.length - 1), 1.2))), base = lip.map(([x, z]) => hp(x, z));
    return `<path d="${SO.pd([...base, ...up.slice().reverse()])}" fill="${c1}" stroke="${INK}" stroke-width="${SO.w(1.8)}" stroke-linejoin="round"/><path d="${SO.pd(up, false)}" stroke="${c2}" stroke-width="${SO.w(1.6)}" fill="none"/>`; };
  f.raw(lipEdge(lipB, 0.007, '#8a7a5a', '#f6ecd6') + lipEdge(lipA, 0.005, '#e6d8b8', '#fffaf0'));
  // the head's ink round its rim is the hoop's top face's inner edge (drawn next)
  const top = psurf((a, b) => L(b * Math.cos(a), yT1, b * Math.sin(a)), 0, Math.PI * 2, Rd - 0.002, Rh, 140, 3, hoopCol, { flip: true });
  mesh(f, O, top.quads, { ink: 4.5, blur: SO.w(1) });
  mesh(f, O, hoopOut(yT0, yT1).quads, { ink: 5.5, blur: SO.w(1) });
  // the cords: V's between the hoops, each straight and taut, drawn only where they face us
  const S = scene(), cr = 0.0021 * u, CORD = { deep: '#3a3226', lo: '#8a7e64', mid: '#c8bc9c', hi: '#f4ecd4' };
  const NB = 9, top3 = k => { const a = k / NB * Math.PI * 2 + 0.25; return [Rh * 1.02 * Math.cos(a), yT0 + 0.002, Rh * 1.02 * Math.sin(a), a]; }, bot3 = k => { const a = (k + 0.5) / NB * Math.PI * 2 + 0.25; return [Rh * 1.02 * Math.cos(a), yB1 - 0.002, Rh * 1.02 * Math.sin(a), a]; };
  const tugs = [];
  for (let k = 0; k < NB; k++) for (const [A3, B3] of [[top3(k), bot3(k)], [top3(k + 1), bot3(k)]]) {
    const pt = t => [A3[0] + (B3[0] - A3[0]) * t, A3[1] + (B3[1] - A3[1]) * t, A3[2] + (B3[2] - A3[2]) * t];
    let t0 = -1, t1 = -1; for (let i = 0; i <= 40; i++) { const t = i / 40, p = pt(t); if (vis(Math.atan2(p[2], p[0]))) { if (t0 < 0) t0 = t; t1 = t; } }
    if (t0 < 0 || t1 - t0 < 0.05) continue;
    const rp = ropeOf(0.1 * u, cr, u, CORD, { lay: 2.2, ph0: k });
    tube3d(f, S, O, s => L(...pt(t0 + (t1 - t0) * s)), rp.rad, rp.col, { ns: 50, np: 18, ref: () => W([0, -1, 0]), ink: 3.6, back: 10 });
    if (t0 < 0.4 && t1 > 0.9) tugs.push({ pt, k, side: A3 === top3(k) ? 0 : 1 }); }
  S.flush();
  // the tugs: a leather band round both cords of a V, each pulled down to its own height
  const LEA = SO.mat('#6a4428', 'matte', { lit: '#b4824e', shade: '#24140a' });
  const byV = {}; tugs.forEach(t => { (byV[t.k] = byV[t.k] || []).push(t); });
  for (const k of Object.keys(byV)) { const pair = byV[k]; if (pair.length < 2) continue; const t = 0.5 + 0.25 * noise2(+k * 1.7, 0.3, 91);
    const a = P(L(...pair[0].pt(t))), b = P(L(...pair[1].pt(t))), a2 = P(L(...pair[0].pt(t + 0.11))), b2 = P(L(...pair[1].pt(t + 0.11)));
    const ex = SO.w(4), dx = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...dx) || 1, e = [dx[0] / l * ex, dx[1] / l * ex];
    const poly = [[a[0] - e[0], a[1] - e[1]], [b[0] + e[0], b[1] + e[1]], [b2[0] + e[0] * 0.8, b2[1] + e[1] * 0.8], [a2[0] - e[0] * 0.8, a2[1] - e[1] * 0.8]];
    f.raw(`<path d="${SO.sm(poly)}" fill="${LEA.mid}" stroke="${INK}" stroke-width="${SO.w(3)}" stroke-linejoin="round"/><path d="M${f1(poly[0][0])} ${f1(poly[0][1] + SO.w(1.5))} L${f1(poly[1][0])} ${f1(poly[1][1] + SO.w(1.5))}" stroke="${LEA.lit}" stroke-width="${SO.w(2)}"/><path d="M${f1(poly[3][0])} ${f1(poly[3][1] - SO.w(1.5))} L${f1(poly[2][0])} ${f1(poly[2][1] - SO.w(1.5))}" stroke="${LEA.sh}" stroke-width="${SO.w(2)}"/>`); }
  // the stick: turned ash 21 cm long, a round knob at its top, lying against the shell's left front at a slant
  const S2 = scene(), thS = Math.PI * 0.78, sA = [Math.cos(thS) * (Rh + 0.011), 0.0, Math.sin(thS) * (Rh + 0.011)], sB = [Math.cos(thS + 0.28) * (Rh + 0.011), 0.168, Math.sin(thS + 0.28) * (Rh + 0.011)];
  const stk = s => L(sA[0] + (sB[0] - sA[0]) * s, sA[1] + (sB[1] - sA[1]) * s, sA[2] + (sB[2] - sA[2]) * s);
  const ASH = SO.mat('#a07a4a', 'matte', { lit: '#e6c48e', shade: '#3e2a14' });
  const stRad = s => { const k = s > 0.88 ? Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.94) / 0.06, 2))) * 0.0085 : 0.0045 + 0.0015 * s; return Math.max(0.0012, s < 0.03 ? k * (0.6 + 13 * s) : k) * u; };
  tube3d(f, S2, O, stk, s => stRad(s), (n, s, ph, p) => { const g = noise2(ph * 2, s * 26, 95), l = K.lumOf(n), c = l > 0.84 ? ASH.lit : l > 0.5 ? mix(ASH.mid, ASH.lit, (l - 0.5) / 0.34) : mix(ASH.sh, ASH.mid, l / 0.5); return mix(c, g > 0.5 ? '#f2d8a8' : '#4a3018', Math.abs(g - 0.5) * (s > 0.86 ? 0.1 : 0.3)); }, { ns: 140, np: 40, ref: () => W([0, 0, 1]), ink: 5, back: 20 });
  S2.flush();
  // the lashing: at each hoop the stick is bound to the hoop: two turns of cord round the stick (bands across its
  // front, a little slanted, each its own height) whose cord then runs across to the hoop and over its top and under
  // its bottom edge (going behind the hoop there: a dark nick where it tucks out of sight)
  { const S3 = scene(), cw = V.rot(V.rot(V.rot([0, 0, 1], { roll: 12 }), { tilt: -19 }), { yaw: -18 }), cam = V.norm([cw[0], -cw[1], cw[2]]);
    const stickAt = y => { const t = y / 0.168; return [sA[0] + (sB[0] - sA[0]) * t, y, sA[2] + (sB[2] - sA[2]) * t]; }, ax = V.norm(V.sub(sB, sA)), rt = V.norm(V.cross(ax, cam));
    const cordT = (pts, k, dz) => { const A = line3(pts, W, u, 8), rp = ropeOf(A.L, cr * 0.62, u, CORD, { lay: 2.2, ph0: k }); tube3d(f, S3, O, s => A.at(s), (s2, ph) => rp.rad(s2, ph) * (s2 < 0.03 || s2 > 0.97 ? 0.65 : 1), rp.col, { ns: 70, np: 16, ref: () => W([0, -1, 0]), ink: 3, back: 6, dz }); };
    for (const [ya, yb, k0] of [[yT1, yT0, 0], [yB1, yB0, 3]]) { const ym = (ya + yb) / 2, sr = stRad(ym / 0.168) / u + 0.0012, a0 = Math.atan2(stickAt(ym)[2], stickAt(ym)[0]);
      const wrap = (y0, sl) => Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i / 10 * Math.PI; return V.add(V.add(stickAt(y0 + sl * Math.sin(a)), V.mul(rt, Math.sin(a) * sr)), V.mul(cam, Math.cos(a) * sr)); });
      const w1 = wrap(ym + 0.0034, 0.0014), w3 = wrap(ym + 0.0002, 0.0019), w2 = wrap(ym - 0.0031, 0.0016), hp = (dy, ang) => [Math.cos(ang) * (Rh - 0.0006), dy, Math.sin(ang) * (Rh - 0.0006)];
      cordT(w1, k0, 60); cordT(w3, k0 + 5, 60); cordT(w2, k0 + 1, 60);
      // from the wraps' right ends across to the hoop: one over its top edge, one under its bottom edge
      const e1 = w1[10], e2 = w2[10], h1 = hp(ya + 0.0012, a0 - 0.13), h2 = hp(yb - 0.0012, a0 - 0.17);
      cordT([e1, [(e1[0] + h1[0]) / 2 + cam[0] * 0.002, (e1[1] + h1[1]) / 2, (e1[2] + h1[2]) / 2 + cam[2] * 0.002], h1], k0 + 2, 59);
      cordT([e2, [(e2[0] + h2[0]) / 2 + cam[0] * 0.002, (e2[1] + h2[1]) / 2, (e2[2] + h2[2]) / 2 + cam[2] * 0.002], h2], k0 + 4, 59);
      for (const e of [h1, h2]) { const pe = P(L(...e)); S3.add(1e6, () => f.raw(`<ellipse cx="${f1(pe[0])}" cy="${f1(pe[1])}" rx="${f1(cr * 1.2)}" ry="${f1(cr * 0.6)}" fill="${INK}" opacity="0.85"/>`)); } }
    S3.flush(); }
  return { noFx: true };
} });

// a turned surface in metres about the posed axis (L: local metres -> camera px): radius rf(y, a) at height y, a round
// the axis (a = PI/2 faces the camera before the pose). Returns quads whose normals point OUT (o.inner: IN, for the
// inside of a wall), coloured by col(n, a, y).
function lathe3(L, rf, y0, y1, NA, NB, col, o = {}) {
  const F = (a, y) => L(rf(y, a) * Math.cos(a), y, rf(y, a) * Math.sin(a)), Lr = (a, y) => L(Math.cos(a), y, Math.sin(a)), C0 = L(0, 0, 0);
  const s = psurf(F, o.a0 ?? 0, o.a1 ?? Math.PI * 2, y0, y1, NA, NB, () => '#000');
  for (const qd of s.quads) { const rad = V.sub(Lr(qd.a, qd.b), L(0, qd.b, 0)); if ((V.dot(qd.n, rad) < 0) !== !!o.inner) qd.n = V.mul(qd.n, -1); qd.col = col(qd.n, qd.a, qd.b); }
  return s;
}

// ---- LEECH JAR (Common: when a Bleeding foe dies every hero heals 2). A squat glass jar, a cloth lid tied on, two
// dark leeches inside.
// 3D (rule 7): a squat blown-glass jar 9 cm across and 7.5 cm tall (a heavy rounded foot, a full body, a short
// shoulder into a neck 6.4 cm across with a rolled lip); pale green glass 3 mm thick, see-through (the panel shows
// through it), darker where its thickness is seen edge-on at the sides and in the heavy foot, with hard white catch-lights
// on the side toward the key and a dark reflection beside them. Murky green pond water fills it to the shoulder. Two
// medicinal leeches (near black, wet, two broken rust-orange stripes down the back, 5 to 6 cm): one has its rear on the
// floor at the left and rises in a loose S toward the middle; the other clings flat to the inside of the front wall
// at the right, stretched down the glass on a slant. The water is murky pond water, amber-olive. A square of coarse linen is tied over the mouth with twine under
// the lip; above the tie the cloth is pulled taut over the lip (a low dome, gathered into creases toward the tie),
// below it a skirt hangs in uneven folds to a ragged hem. Pose {tilt 18, roll -6, yaw 0}: a little from above, so
// the cloth top is a low narrow dome and the water's surface a narrow ellipse. Anchors: every part on the jar's axis
// frame (the profile is the anchor: water to its inner wall, cloth over its lip, twine round its neck (its front half, its two cut ends thin, limp and frayed,
// where it faces us), the clinging leech's body on the inner wall's surface). Layers: back wall (inside) > water body >
// rising leech > water murk and surface (see-through) > clinging leech > front glass (a dark tint through a mask of
// its edge-on density, one fill) > catch-lights > cloth skirt and top > twine.
def('rl_leech_jar', { size: 0.15, Yc: 0.05, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(173), pose = { yaw: 0, tilt: 18, roll: -6 }, W = p => V.rot(p, pose), O = q(0.0, 0.01), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -y * u, z * u]), mm = 0.001;
  const rOut = curve([[0, 0.034], [0.004, 0.041], [0.012, 0.0455], [0.03, 0.0462], [0.047, 0.0445], [0.056, 0.04], [0.062, 0.034], [0.066, 0.0318], [0.07, 0.0322], [0.0735, 0.0345], [0.0765, 0.0335]]);
  const rIn = y => Math.max(0.001, rOut(y) - 0.003), yBot = 0.009, yW = 0.049, yTie = 0.0685;
  // 1. the back wall's inside, seen through the jar (green glass in its own shade)
  const back = lathe3(L, rIn, yBot, yTie, 120, 20, (n, a, y) => mix('#3e5a48', '#7a9a80', clamp(K.lumOf(n) * 0.8)), { inner: true });
  const backQ = back.quads.filter(qd => qd.n[2] > 0);
  // 2. the water: the inside below the water line (both walls' quads give its outline); murky green, darker low down
  const waterQ = lathe3(L, rIn, yBot, yW, 120, 16, (n, a, y) => mix('#4a4224', '#b0a46a', clamp((y - yBot) / (yW - yBot) * 0.8 + 0.1 + (noise2(a * 3, y * 80, 5) - 0.5) * 0.25))).quads;
  const Pq = qd => SO.pd(qd.p.map(P));
  f.raw(`<g opacity="0.85">${backQ.map(qd => `<path d="${Pq(qd)}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}"/>`).join('')}</g>`);
  const wid = `rl5wc${f.o.seed}`; f.defs.push(`<clipPath id="${wid}">${waterQ.map(qd => `<path d="${Pq(qd)}"/>`).join('')}</clipPath>`);
  const wfill = waterQ.filter(qd => qd.n[2] < 0 || true).sort((a, b) => a.z - b.z).map(qd => `<path d="${Pq(qd)}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}"/>`).join('');
  f.raw(`<g opacity="0.6">${wfill}</g>`);
  // a leech: a soft flattened tube, the head end narrow, the rear sucker wide and round; olive-black with two rust stripes
  const LEECH = (n, s, ph) => { const l = K.lumOf(n), st = Math.min(Math.abs(Math.sin(ph - 1.3)), Math.abs(Math.sin(ph - 1.85))), dash = noise2(s * 26, ph * 2, 9), stripe = st < 0.07 ? clamp((0.07 - st) * 30) * (dash > 0.35 ? 1 : 0.25) : 0;
    // smooth wet skin: dark olive, lighter on the lit back, a hard wet glint
    let c = l > 0.6 ? mix('#14120c', '#3a3626', clamp((l - 0.6) / 0.3)) : mix('#040404', '#14120c', l / 0.6);
    c = mix(c, mix('#6a3a16', '#c27434', l), stripe * 0.75);
    const spot = noise2(s * 40, ph * 3, 19); if (spot > 0.78) c = mix(c, '#0a0806', 0.5);
    if (l > 0.95) c = mix(c, '#d8e0d0', clamp((l - 0.95) * 14)); else if (l > 0.8) c = mix(c, '#3a3a2e', (l - 0.8) * 2); return c; };
  const leechR = (s, w) => 0.8 * w * u * (s < 0.12 ? 0.35 + 0.65 * sstep(s / 0.12) : s > 0.86 ? 0.75 + 0.25 * Math.cos((s - 0.86) / 0.14 * Math.PI / 2) : 1) * (1 + 0.025 * Math.sin(s * 47 + 2 * noise2(s * 9, 0, 3)));
  // 3. the swimming leech: its rear on the floor at the left, its body rising in a loose S toward the middle, the
  // head end (narrow) up
  { const S = scene(), cl = line3([[-0.033, 0.0135, 0.004], [-0.023, 0.013, 0.014], [-0.012, 0.0175, 0.02], [-0.011, 0.025, 0.021], [-0.004, 0.031, 0.02], [0.006, 0.0335, 0.017]], W, u, 12);
    tube3d(f, S, O, s => cl.at(1 - s), (s, ph) => leechR(s, 0.0042) * (1 - 0.3 * Math.pow(Math.abs(Math.sin(ph)), 2)), (n, s, ph) => LEECH(n, s, ph), { ns: 100, np: 26, ref: () => [0, 0, 1], ink: 3.6, back: 20 });
    S.flush(); }
  // the water's murk over the swimming leech (it is in the water) and the water surface
  f.raw(`<g opacity="0.1">${wfill}</g>`);
  const surf = Array.from({ length: 64 }, (_, k) => { const a = k / 64 * Math.PI * 2; return P(L(rIn(yW) * Math.cos(a), yW, rIn(yW) * Math.sin(a))); });
  { const b = K.E.bbox(surf), id = `rl5ws${f.o.seed}`; f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="#d4cc98"/><stop offset="0.55" stop-color="#9a9060"/><stop offset="1" stop-color="#5a5232"/></linearGradient>`);
    f.raw(`<path d="${SO.pd(surf)}" fill="url(#${id})" opacity="0.32"/><path d="${SO.sm(surf.slice(36, 56), false)}" stroke="#e6eccc" stroke-width="${SO.w(2)}" fill="none" opacity="0.8"/>`); }
  // 4. the clinging leech: flat on the inside of the front wall at the right, stretched down the glass on a slant, its
  // rear sucker high and its narrow head low (lying on the wall's curve)
  { const S = scene(), a0 = Math.PI * 0.27, onW = (a, y, off) => [(rIn(y) - off) * Math.cos(a), y, (rIn(y) - off) * Math.sin(a)];
    const cl = line3([onW(a0 + 0.2, 0.041, 0.004), onW(a0 + 0.12, 0.036, 0.0045), onW(a0 + 0.05, 0.028, 0.0045), onW(a0 - 0.02, 0.022, 0.0045), onW(a0 - 0.1, 0.017, 0.0045), onW(a0 - 0.16, 0.01, 0.004)], W, u, 12);
    tube3d(f, S, O, s => cl.at(s), (s, ph) => leechR(s, 0.004) * (1 - 0.25 * Math.pow(Math.abs(Math.cos(ph)), 2)), (n, s, ph) => LEECH(n, s, ph), { ns: 80, np: 24, ref: () => [0, 0, 1], ink: 3.4, back: 20 });
    S.flush(); f.raw(`<g opacity="0.12">${wfill}</g>`); }
  // 5. the front glass: its outer front faces in one see-through group (pale green, darker where seen edge-on), then
  // the heavy foot's green, the hard catch-lights and the dark reflection beside them
  const front = lathe3(L, rOut, 0.0, yTie, 140, 26, (n, a, y) => { const e = 1 - Math.abs(n[2]); return mix('#a8ccb4', '#1e3a2c', clamp(Math.pow(e, 1.6) * 1.1)); });
  const frQ = front.quads.filter(qd => qd.n[2] > 0);
  // glass is clear where we look straight through it and dense where we see its thickness edge-on: a dark green tint
  // through a mask whose grey is that density per facet (one fill, so no seams), and a faint pale sheen over all
  const gm = `rl5gm${f.o.seed}`, sil0 = convexHull(frQ.flatMap(qd => qd.p.map(P)));
  f.defs.push(`<mask id="${gm}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000">${frQ.map(qd => { const e = 1 - Math.abs(qd.n[2]), v = Math.round(255 * clamp(0.08 + Math.pow(e, 1.8) * 0.85)), c = `rgb(${v},${v},${v})`; return `<path d="${Pq(qd)}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.2)}"/>`; }).join('')}</mask>`);
  f.raw(`<path d="${SO.pd(sil0)}" fill="#1e4030" mask="url(#${gm})"/><path d="${SO.pd(sil0)}" fill="#cfe6d8" opacity="0.1"/>`);
  const foot = Array.from({ length: 40 }, (_, k) => { const a = k / 39 * Math.PI; return P(L(rOut(0.004) * Math.cos(a), 0.004, rOut(0.004) * Math.sin(a))); }), foot2 = Array.from({ length: 40 }, (_, k) => { const a = Math.PI - k / 39 * Math.PI; return P(L(rIn(yBot) * Math.cos(a) * 0.98, yBot + 0.002, rIn(yBot) * Math.sin(a) * 0.98)); });
  f.raw(`<path d="${SO.sm([...foot, ...foot2])}" fill="#2a4a38" opacity="0.6"/>`);
  // the catch-lights: where the reflected key meets the curved wall (a tall streak left of centre, broken at the shoulder,
  // a small one on the shoulder and the lip); a dark reflection band beside the big one
  const strk = (a, y0, y1, w, col, op) => { const pts = []; for (let i = 0; i <= 12; i++) { const y = y0 + (y1 - y0) * i / 12; pts.push(P(L(rOut(y) * 1.001 * Math.cos(a), y, rOut(y) * 1.001 * Math.sin(a)))); }
    return `<path d="${SO.sm(pts, false)}" stroke="${col}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round" opacity="${op}"/>`; };
  { const band = (a0, a1, y0, y1) => { const pts = []; for (let i = 0; i <= 14; i++) { const y = y0 + (y1 - y0) * i / 14, w = Math.sin(Math.PI * i / 14); pts.push(P(L(rOut(y) * 1.001 * Math.cos(a0 - (a1 - a0) * 0.5 * w), y, rOut(y) * 1.001 * Math.sin(a0 - (a1 - a0) * 0.5 * w)))); }
      for (let i = 14; i >= 0; i--) { const y = y0 + (y1 - y0) * i / 14, w = Math.sin(Math.PI * i / 14); pts.push(P(L(rOut(y) * 1.001 * Math.cos(a0 + (a1 - a0) * 0.5 * w), y, rOut(y) * 1.001 * Math.sin(a0 + (a1 - a0) * 0.5 * w)))); } return SO.sm(pts); };
    f.raw(`<path d="${band(Math.PI * 0.705, Math.PI * 0.725, 0.013, 0.05)}" fill="#ffffff" opacity="0.85"/><path d="${band(Math.PI * 0.655, Math.PI * 0.664, 0.018, 0.042)}" fill="#ffffff" opacity="0.5"/>` + strk(Math.PI * 0.3, 0.018, 0.036, 2.4, '#e8f4ec', 0.5)); }
  // the outline of the glass (its edge seen) and the lip below the cloth
  const sil = convexHull(frQ.flatMap(qd => qd.p.map(P)));
  f.raw(`<path d="${SO.pd(sil)}" fill="none" stroke="${INK}" stroke-width="${SO.w(5)}" stroke-linejoin="round"/>`);
  // 6. the cloth: a skirt below the tie hanging in uneven folds to a ragged hem, then the taut top over the lip
  const LIN = SO.mat('#b8aa88', 'matte', { lit: '#ece2c8', shade: '#4a4232' });
  const fold = (a) => 0.0022 * Math.sin(a * 7 + 0.6) + 0.0016 * Math.sin(a * 11 + 2.1) + 0.001 * Math.sin(a * 17 + 0.3);
  const hem = a => yTie - 0.0075 - 0.003 * noise2(a * 3, 0.5, 9) - 0.0018 * Math.sin(a * 5 + 1);
  const skirtF = (a, t) => { const y = yTie - (yTie - hem(a)) * t, r = 0.0332 + 0.0078 * Math.pow(t, 0.8) + fold(a) * Math.pow(t, 0.7) + 0.0004; return L(r * Math.cos(a), y, r * Math.sin(a)); };
  const skirt = psurf(skirtF, 0, Math.PI * 2, 0, 1, 160, 10, () => '#000');
  for (const qd of skirt.quads) { const rad = V.sub(L(Math.cos(qd.a), 0, Math.sin(qd.a)), L(0, 0, 0)); if (V.dot(qd.n, rad) < 0) qd.n = V.mul(qd.n, -1); const wv = noise2(qd.a * 20, qd.b * 4, 13); qd.col = mix(smoothM(LIN, K.lumOf(qd.n)), wv > 0.5 ? '#f4ecd6' : '#5a503c', Math.abs(wv - 0.5) * 0.3); }
  mesh(f, O, skirt.quads, { ink: 4.5, blur: SO.w(0.8) });
  // the ragged hem: a few loose threads hanging from it
  { let hg = ''; for (const a of [0.9, 1.35, 1.9, 2.3]) { const p0 = P(skirtF(a, 1)), Ln = SO.w(5 + 6 * rn()); hg += `<path d="M${f1(p0[0])} ${f1(p0[1])} q${f1((rn() - 0.5) * SO.w(3))} ${f1(Ln * 0.6)} ${f1((rn() - 0.5) * SO.w(4))} ${f1(Ln)}" stroke="#9a8c6a" stroke-width="${SO.w(1.2)}" fill="none"/>`; } f.raw(hg); }
  // the top: over the lip a low dome, creased toward the tie
  // the top: a taut, very low dome over the mouth, then over the lip's bead and down a short side to the tie, pleated
  // into gathers that deepen toward the tie (t: 0 at the centre, 0.8 at the lip's edge, 1 at the tie)
  const topF = (a, t) => { const lipR = 0.0362, y = t < 0.8 ? 0.0772 + 0.0012 * (1 - Math.pow(t / 0.8, 2)) : 0.0772 - (t - 0.8) / 0.2 * (0.0772 - yTie), pl = t > 0.6 ? fold(a * 1.25 + 0.4) * Math.pow((t - 0.6) / 0.4, 1.5) * 1.1 : 0;
    const R = t < 0.8 ? lipR * t / 0.8 : lipR + (0.0335 - lipR) * Math.pow((t - 0.8) / 0.2, 1.4); return L((R + pl) * Math.cos(a), y, (R + pl) * Math.sin(a)); };
  const topS = psurf(topF, 0, Math.PI * 2, 0, 1, 220, 22, () => '#000');
  for (const qd of topS.quads) { const cq = qd.p.reduce((a2, p) => V.add(a2, V.mul(p, 0.25)), [0, 0, 0]), out = V.sub(cq, L(0, 0.06, 0)); if (V.dot(qd.n, out) < 0) qd.n = V.mul(qd.n, -1); const wv = noise2(qd.a * 24, qd.b * 10, 15), stn = noise2(Math.cos(qd.a) * qd.b * 4 + 3, Math.sin(qd.a) * qd.b * 4, 17); qd.col = mix(mix(smoothM(LIN, K.lumOf(qd.n)), wv > 0.5 ? '#f4ecd6' : '#5a503c', Math.abs(wv - 0.5) * 0.3), '#8a7a52', clamp((stn - 0.62) * 5) * 0.35); }
  mesh(f, O, topS.quads, { ink: 4.5, blur: SO.w(1.1) });
  // 7. the twine round the neck at the tie, knotted at the front left, two short ends hanging
  { const S = scene(), tr = 0.0016 * u, TW = { deep: '#2a1e10', lo: '#6a5030', mid: '#9a7c4e', hi: '#d4b886' };
    const aV = []; for (let k = 0; k <= 720; k++) { const a = k / 720 * Math.PI * 2; if (W([Math.cos(a), 0, Math.sin(a)])[2] > -0.02) aV.push(a); }
    let h = 0; while (h < Math.PI && W([Math.cos(Math.PI / 2 + h), 0, Math.sin(Math.PI / 2 + h)])[2] > -0.02 && W([Math.cos(Math.PI / 2 - h), 0, Math.sin(Math.PI / 2 - h)])[2] > -0.02) h += 0.01;
    const aS = Math.PI / 2 - h, aE = Math.PI / 2 + h;
    const ring = Array.from({ length: 25 }, (_, k) => { const a = aS + (aE - aS) * k / 24; return [0.0345 * Math.cos(a), yTie + 0.0006 * Math.sin(a * 3), 0.0345 * Math.sin(a)]; });
    const A1 = line3(ring, W, u, 6), rp = ropeOf(A1.L, tr, u, TW, { lay: 2.5 });
    tube3d(f, S, O, s => A1.at(s), rp.rad, rp.col, { ns: 140, np: 16, ref: () => W([0, -1, 0]), ink: 3, back: 10 });
    const kp = [0.0345 * Math.cos(Math.PI * 0.55), yTie, 0.0345 * Math.sin(Math.PI * 0.55) + 0.002];
    // the two cut ends: thin and limp, hanging down over the cloth with a little sag and kink, frayed at their tips
    const ends = [];
    for (const [dx, dy, kx] of [[-0.0045, -0.011, -0.002], [0.0025, -0.0085, 0.0016]]) { const A2 = line3([kp, [kp[0] + dx * 0.25, kp[1] + dy * 0.3, kp[2] + 0.0028], [kp[0] + dx * 0.6 + kx, kp[1] + dy * 0.65, kp[2] + 0.0034], [kp[0] + dx, kp[1] + dy, kp[2] + 0.0036]], W, u, 8), rp2 = ropeOf(A2.L, tr * 0.6, u, TW, { lay: 3.5, r: s => 1 - 0.25 * s });
      tube3d(f, S, O, s => A2.at(s), rp2.rad, rp2.col, { ns: 50, np: 12, ref: () => W([0, 0, 1]), ink: 2, back: 4, dz: 30 }); ends.push([A2.at(1), A2.at(0.92)]); }
    S.add(1e6, () => { const rf = K.rngOf(181); let g = ''; for (const [e, e0] of ends) { const pe = P(e), d = [pe[0] - P(e0)[0], pe[1] - P(e0)[1]]; g += fibres(rf, Array.from({ length: 8 }, () => [pe[0] + (rf() - 0.5) * tr, pe[1] + (rf() - 0.5) * tr, d[0], d[1]]), tr * 2.6, ['#d4b886', '#9a7c4e', '#6a5030'], 1); } f.raw(g); });
    S.flush();
    const kc = P(L(...kp)); f.raw(`<ellipse cx="${f1(kc[0])}" cy="${f1(kc[1])}" rx="${f1(tr * 1.9)}" ry="${f1(tr * 1.5)}" fill="#8a6c42" stroke="${INK}" stroke-width="${SO.w(2.6)}"/><ellipse cx="${f1(kc[0] - tr * 0.5)}" cy="${f1(kc[1] - tr * 0.5)}" rx="${f1(tr * 0.8)}" ry="${f1(tr * 0.5)}" fill="#d4b886"/>`); }
  return { noFx: true };
} });

// a bundle of rushes as a tube: its radius carries the stems as relief (each stem its own width, a dark gap between
// stems), each stem its own tone from green-straw to brown; the stems run along the tube. seed: the bundle's own
// partition. Returns rad(s, ph) and col(n, s, ph, p) for tube3d (rr: px; w(s): the radius's shape along it).
function rushOf(rr, w, seed, o = {}) {
  const rn = K.rngOf(seed), N = o.n || 11, cuts = [0]; for (let i = 1; i < N; i++) cuts.push(cuts[i - 1] + 0.6 + rn()); const tot = cuts[N - 1] + 0.6 + rn();
  const tone = Array.from({ length: N }, () => rn()), stem = ph => { const x = ((ph / (Math.PI * 2)) % 1 + 1) % 1 * tot; let i = N - 1; while (i > 0 && cuts[i] > x) i--; const a = cuts[i], b = i < N - 1 ? cuts[i + 1] : tot; return { i, f: (x - a) / (b - a) }; };
  const rad = (s, ph) => { const st = stem(ph); return rr * w(s) * (1 + 0.07 * Math.sin(Math.PI * st.f) - 0.05); };
  const RU = [['#2e2c12', '#6e6a32', '#a8a25a', '#dcd696'], ['#2e2610', '#6e5a2c', '#a68a50', '#dcc48c'], ['#282a10', '#646a2e', '#9ea054', '#d0d48e']];
  const col = (n, s, ph, p) => { const st = stem(ph), l = K.lumOf(n), t = tone[st.i], r = RU[t < 0.45 ? 0 : t < 0.75 ? 1 : 2];
    let c = l > 0.8 ? mix(r[2], r[3], (l - 0.8) * 5) : l > 0.5 ? mix(r[1], r[2], (l - 0.5) / 0.3) : mix(r[0], r[1], l / 0.5);
    const g = noise2(s * (o.len || 40) + st.i * 7, st.f * 3, seed); c = mix(c, g > 0.5 ? r[3] : r[0], Math.abs(g - 0.5) * 0.35);
    if (st.f < 0.08 || st.f > 0.94) c = mix(c, '#14120a', 0.4);   // the gap between two stems
    return c; };
  return { rad, col };
}

// ---- RUSH POPPET (Common: every foe begins each fight with 2 Hex). A little doll of bound rushes with a pin through
// its chest.
// 3D (rule 7): a hedge-witch's poppet 13 cm tall made the way they are made: a bundle of dried soft rushes folded over
// at the top to make the head (the stems run up from the neck, over the crown and down the back), bound tight under
// it with twine (the neck); a short cross-bundle pushed through the body for the arms, its ends bound at the wrists and
// cut ragged; the body bound again at the waist, below which the bundle is split into two legs bound at the ankles,
// their cut ends splayed. No face (eye rule). A long steel dressmaker's pin with a round head is driven through the
// chest from the front left, its tip coming out at the back right (6 cm long, smooth wire drawn with a hard highlight
// line, its head a polished steel ball). The neck knot's two ends are short, thin and frayed. The rushes: each stem its own width and tone (green
// straw to brown), dark gaps between them, squeezed narrow under each binding. Pose {yaw 28, tilt 8, roll 6}: turned
// a quarter and leaning a little, so the near arm is nearer and longer on screen and the far arm shorter. Anchors: every
// part on the doll's frame: the head's centre over the neck binding, the arms through the chest, the legs from the
// waist binding; each binding a few turns of twine round its bundle at a measured height; the pin's line through the
// chest (its head outside the front, its tip outside the back). Layers: depth-sorted (the pin's tip behind, legs, body,
// arms, bindings), then the head, the neck binding over the head's foot, the pin's shank and head in front.
def('rl_rush_poppet', { size: 0.17, Yc: 0.065, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(203), pose = { yaw: 28, tilt: 8, roll: 6 }, W = p => V.rot(p, pose), O = q(0.0, 0.0), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => W([x * u, -y * u, z * u]), S = scene(), up = () => W([0, -1, 0]), fwd = () => W([0, 0, 1]);
  const yNeck = 0.092, yWaist = 0.056, yArm = 0.077;
  // the body: from inside the head down to the waist, swelling over the chest, squeezed at the neck and waist
  const body = line3([[0, yNeck + 0.006, 0], [0, yArm, 0], [0, yWaist + 0.003, 0]], W, u, 8);
  const rb = rushOf(0.0125 * u, s => 0.62 + 0.38 * Math.sin(Math.PI * clamp(0.08 + s * 0.9)), 21, { n: 24, len: 20 });
  tube3d(f, S, O, s => body.at(s), rb.rad, rb.col, { ns: 70, np: 96, ref: fwd, ink: 5, back: 12 });
  // the legs: from the waist, apart, a little bent at the knee, cut ends splayed
  const legs = [[-1, 0.0], [1, 0.004]].map(([sd, z0]) => { const A = line3([[sd * 0.003, yWaist + 0.004, z0], [sd * 0.008, 0.035, z0 + 0.002], [sd * 0.013, 0.014, z0], [sd * 0.016, 0.002, z0 - 0.001]], W, u, 8);
    const rl = rushOf(0.0068 * u, s => (s < 0.12 ? 0.75 + 0.25 * s / 0.12 : 1) * (Math.abs(s - 0.8) < 0.05 ? 0.78 : 1) * (s > 0.85 ? 1 + (s - 0.85) * 1.6 : 1), 31 + sd, { n: 15, len: 24 });
    tube3d(f, S, O, s => A.at(s), rl.rad, rl.col, { ns: 60, np: 60, ref: fwd, ink: 5, back: 12 }); return A; });
  // the arms: one cross-bundle through the chest, drawn as its two halves outside the body
  const arms = [[-1], [1]].map(([sd]) => { const A = line3([[sd * 0.008, yArm + 0.001, 0], [sd * 0.022, yArm + (sd > 0 ? 0.002 : -0.001), 0.001], [sd * 0.037, yArm + (sd > 0 ? 0.001 : -0.006), 0.002]], W, u, 8);
    const ra = rushOf(0.0058 * u, s => (Math.abs(s - 0.78) < 0.05 ? 0.75 : 1) * (s > 0.84 ? 1 + (s - 0.84) * 1.4 : 1), 41 + sd, { n: 13, len: 24 });
    tube3d(f, S, O, s => A.at(s), ra.rad, ra.col, { ns: 50, np: 52, ref: up, ink: 5, back: 12 }); return A; });
  // the bindings: three or four turns of brown twine round a bundle, each turn its own slant
  const TW = { deep: '#3a2a16', lo: '#6a5030', mid: '#9a7a4c', hi: '#d4b484' }, tr = 0.0011 * u;
  const bind = (A, s0, R, turns, seed) => { const c = A.at(s0), d = V.norm(V.sub(A.at(Math.min(1, s0 + 0.01)), A.at(Math.max(0, s0 - 0.01)))), e1 = V.norm(V.cross(d, [0.3, 0.2, 1])), e2 = V.cross(d, e1), pts = [];
    for (let i = 0; i <= turns * 28; i++) { const t = i / 28, a = t * Math.PI * 2; pts.push(V.add(V.add(c, V.mul(d, (t - turns / 2) * tr * 2.1)), V.add(V.mul(e1, Math.cos(a) * R), V.mul(e2, Math.sin(a) * R)))); }
    const B = arcOf(pts), rp = ropeOf(B.L, tr, u, TW, { lay: 3, ph0: seed }); tube3d(f, S, O, s => B.at(s), rp.rad, rp.col, { ns: turns * 60, np: 14, ref: () => d, ink: 1.8, back: 3, dz: 0.5 }); };
  bind(body, 0.94, 0.0081 * u, 4, 1); arms.forEach((A, i) => bind(A, 0.78, 0.0046 * u, 3, 2 + i)); legs.forEach((A, i) => bind(A, 0.8, 0.0055 * u, 3, 4 + i));
  // the pin: steel, 5 cm, from the front left of the chest through to the back right; its tip (beyond the body) first
  const pc = [0.001, 0.069, 0.0], pd3 = V.norm([0.86, -0.16, -0.48]), pA = V.add(pc, V.mul(pd3, -0.024)), pB = V.add(pc, V.mul(pd3, 0.04)), pinR = 0.0007 * u;
  const pinL = t => L(...V.add(pA, V.mul(V.sub(pB, pA), t)));
  // smooth steel wire: an ink edge, the base, a shade line on its lower side and a hard highlight line on its upper
  // side (no facets, so no ridges); w0..w1 its width along the run (the tip tapers to a point)
  const wire = (a, b, w0, w1) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l], up = n[1] > 0 ? [-n[0], -n[1]] : n;
    const poly = (k, off) => [[a[0] + up[0] * (w0 * k / 2 + off * w0), a[1] + up[1] * (w0 * k / 2 + off * w0)], [b[0] + up[0] * (w1 * k / 2 + off * w1), b[1] + up[1] * (w1 * k / 2 + off * w1)], [b[0] - up[0] * (w1 * k / 2 - off * w1), b[1] - up[1] * (w1 * k / 2 - off * w1)], [a[0] - up[0] * (w0 * k / 2 - off * w0), a[1] - up[1] * (w0 * k / 2 - off * w0)]];
    const ik = SO.w(2.2);
    return `<path d="${SO.pd(poly(1, 0).map((p, i2) => [p[0] + (i2 < 2 ? 1 : -1) * 0, p[1]]))}" fill="${INK}" stroke="${INK}" stroke-width="${f1(ik * 2)}" stroke-linejoin="round"/><path d="${SO.pd(poly(1, 0))}" fill="#8a949c"/><path d="${SO.pd(poly(0.34, -0.3))}" fill="#3a4248"/><path d="${SO.pd(poly(0.26, 0.24))}" fill="#f6fafc"/>`; };
  // the pin's tip, out of the back right of the chest (behind the body), tapering to a point
  S.add(-1e9, () => f.raw(wire(P(pinL(0.4)), P(pinL(1)), pinR * 2.6, pinR * 0.25)));
  S.flush();
  // the head: the stems folded over a knot, a slightly tall ball, the stems running from the neck over the crown
  const rh = curve([[yNeck - 0.002, 0.0072], [yNeck + 0.004, 0.0118], [0.104, 0.0148], [0.113, 0.0128], [0.119, 0.0072], [0.1215, 0.0005]]);
  const hr = rushOf(1, () => 1, 51, { n: 30, len: 30 });
  const head = lathe3(L, (y, a) => rh(y) * (1 + 0.035 * Math.sin(Math.PI * ((a / (Math.PI * 2) * 30) % 1))), yNeck - 0.002, 0.1215, 240, 30, (n, a, y) => hr.col(n, y * 3, a, [0, 0, 0]));
  mesh(f, O, head.quads, { ink: 5 });
  // the neck binding over the head's foot (a few turns, its knot at the front with two short ends)
  { const S2 = scene(), A = line3([[0, yNeck + 0.004, 0], [0, yNeck - 0.004, 0]], W, u, 4); 
    const c = A.at(0.5), d = V.norm(V.sub(A.at(1), A.at(0))), e1 = V.norm(V.cross(d, [0.3, 0.2, 1])), e2 = V.cross(d, e1), pts = [], R = 0.0078 * u;
    for (let i = 0; i <= 4 * 28; i++) { const t = i / 28, a = t * Math.PI * 2; pts.push(V.add(V.add(c, V.mul(d, (t - 2) * tr * 2.1)), V.add(V.mul(e1, Math.cos(a) * R), V.mul(e2, Math.sin(a) * R)))); }
    const B = arcOf(pts), rp = ropeOf(B.L, tr, u, TW, { lay: 3 }); tube3d(f, S2, O, s => B.at(s), rp.rad, rp.col, { ns: 240, np: 14, ref: () => d, ink: 1.8, back: 3 });
    // the two cut ends of the knot hanging from the front
    const fe = []; for (const [dx, dy] of [[-0.0032, -0.0034], [0.0014, -0.0042]]) { const E = line3([[-0.004, yNeck - 0.001, 0.0079], [-0.004 + dx * 0.5, yNeck - 0.001 + dy * 0.6, 0.0086], [-0.004 + dx, yNeck - 0.001 + dy, 0.0089]], W, u, 6), rp2 = ropeOf(E.L, tr * 0.7, u, TW, { lay: 3 });
      tube3d(f, S2, O, s => E.at(s), rp2.rad, rp2.col, { ns: 20, np: 12, ref: fwd, ink: 1.8, back: 3, dz: 40 }); fe.push([E.at(1), E.at(0.85)]); }
    S2.add(1e9, () => { const rf = K.rngOf(209); let g = ''; for (const [e, e0] of fe) { const pe = P(e), p0 = P(e0); g += fibres(rf, Array.from({ length: 7 }, () => [pe[0] + (rf() - 0.5) * tr, pe[1] + (rf() - 0.5) * tr, pe[0] - p0[0], pe[1] - p0[1]]), tr * 2.4, ['#c8a474', '#8a6a40', '#5a4024'], 0.9); } f.raw(g); });
    S2.flush(); }
  // the cut ends: at the wrists and the feet the stems end raggedly, a few splaying (each its own length and angle)
  { let g = ''; for (const [A, rr0, n0] of [[arms[0], 0.0058, 6], [arms[1], 0.0058, 6], [legs[0], 0.0068, 7], [legs[1], 0.0068, 7]]) { const e = A.at(1), d = V.norm(V.sub(A.at(1), A.at(0.97)));
      for (let k = 0; k < n0; k++) { const a = rn() * Math.PI * 2, side = V.norm(V.cross(d, [Math.cos(a), Math.sin(a), 0.3])), b0 = V.add(e, V.mul(side, rr0 * u * (0.2 + 0.7 * rn()))), L2 = rr0 * u * (0.4 + rn() * 0.9), dd = V.norm(V.add(d, V.mul(side, 0.2 + rn() * 0.4)));
        const p0 = P(V.add(b0, V.mul(d, -rr0 * u * 0.3))), p1 = P(V.add(b0, V.mul(dd, L2))), wv = SO.w(2.2 + rn() * 1.6), tc = ['#a8a25a', '#b08a4e', '#96a052', '#dcd696'][Math.floor(rn() * 4)];
        g += `<path d="M${f1(p0[0])} ${f1(p0[1])} L${f1(p1[0])} ${f1(p1[1])}" stroke="${INK}" stroke-width="${f1(wv + SO.w(2.6))}" stroke-linecap="butt"/><path d="M${f1(p0[0])} ${f1(p0[1])} L${f1(p1[0])} ${f1(p1[1])}" stroke="${tc}" stroke-width="${f1(wv)}" stroke-linecap="butt"/>`; } }
    f.raw(g); }
  // the pin's shank in front of the chest and its round head (polished steel)
  { f.raw(wire(P(pinL(0)), P(pinL(0.36)), pinR * 2.6, pinR * 2.6));
    const hc = P(pinL(0)), hR = 0.0034 * u, id = `rl5ph${f.o.seed}`;
    f.defs.push(`<radialGradient id="${id}" cx="0.36" cy="0.32" r="0.75"><stop offset="0" stop-color="#ffffff"/><stop offset="0.18" stop-color="#c8d2da"/><stop offset="0.55" stop-color="#5a646c"/><stop offset="0.82" stop-color="#1a1e22"/><stop offset="1" stop-color="#3e464e"/></radialGradient>`);
    f.raw(`<circle cx="${f1(hc[0])}" cy="${f1(hc[1])}" r="${f1(hR)}" fill="url(#${id})" stroke="${INK}" stroke-width="${SO.w(3)}"/>`); }
  return { noFx: true };
} });

// ---- TOAD-STONE (Common: a foe with 6+ Hex counts as Marked). Look change: a domed brown toadstone in a crude silver
// claw setting on a thong, seen side-on so it reads as a dome, not a stone ringed by metal (eye rule).
// 3D (rule 7): a toadstone (a fossil fish's tooth, smooth and domed like half a ball, 4.3 cm across and 2 cm high, dark
// brown mottled with honey clouds and black freckles, shaded in cel bands like the passed barrel: a lit band upper
// left, a mid tone, a hatched shadow band along its foot next to the rim) sits in a shallow crude silver cup hammered
// up round its foot in nine facets (each its own tone, dark tarnish in the hollows between them and toward the lip; a
// soft reflection, no hard mirror bar; adjacent facets about 25 lum apart in the master, a highlight on the facet facing
// the key); four claws of uneven length at uneven spacing, each a strip of silver 3 mm
// wide, rising flush out of the cup's wall from a rounded root, swelling over the rim, bent smoothly over the lip onto
// the dome and swept sideways round it as it climbs (so it bows with the dome), tapering to a point, its lower edge
// darker, each casting a thin shadow on the stone; the far two break the dome's
// outline at its top and bottom. A wire bail is soldered to the rim. The amulet lies on its side on the ground (its
// axis level, the dome to the left, the bail standing up on top), and a flat leather thong (4 mm wide) is threaded
// through the bail from behind: it lies back over the rim, falls behind the cup to the ground, comes round the left of
// the dome and forward in a loose half-coil on the ground (its own contact shadow), its two runs tied in an overhand
// knot (a twisted lump) in front of the amulet, two short tails cut on a slant. Pose: the stone's frame turned roll
// -90 (axis level, dome left), then the view yaw 9, tilt 30 (from a little above, so the ground the thong lies on
// recedes). The dome's polish is a soft crescent of light along its upper-left edge (never a round spot: eye rule).
// Anchors: every part of the amulet on the stone's axis (the cup's lip under the dome's foot, the claws on the
// measured cup wall, rim and dome surface, the bail on the rim at the top); the thong from behind the bail's measured
// top down to the ground plane (the amulet's lowest point); the knot on the measured runs. Layers: ground shadows >
// the thong (all of it: where it comes round in front it lies clear of the amulet on screen) > cup > dome > hatched
// foot band > freckles > claw shadows > claws > bail (over the thong where it threads through) > knot and tails.
def('rl_toad_stone', { size: 0.12, Yc: 0.03, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const view = { yaw: 9, tilt: 30 }, Wd = p => V.rot(V.rot(p, { roll: -90 }), view), O = q(0.0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  const L = (x, y, z) => Wd([x * u, -y * u, z * u]), k = 1.35, Wv = (x, y, z) => V.rot([x * u, -y * u, z * u], view);   // Wv: world metres (y up)
  const Rs = 0.0158 * k, Hs = 0.015 * k, y0 = 0.0, yRim = 0.0029 * k;
  const domeR = y => Rs * Math.pow(Math.max(0, 1 - Math.pow((y - y0) / Hs, 2)), 0.5) * (1 - 0.04 * (y - y0) / Hs);
  const cupR = curve([[-0.0058, 0.012], [-0.0047, 0.0145], [-0.0027, 0.0164], [0.0, 0.017], [0.002, 0.0166], [0.0029, 0.016]].map(([a, b]) => [a * k, b * k]));
  const AG = { smooth: true, specAt: 0.86, sky: '#b4bec6', sky2: '#eaf0f4', mid: '#7c868e', hor: '#22262a', gnd: '#5a6268', gnd2: '#6e777e', spec: '#ffffff' };
  const gY = -0.017 * k;   // the ground: world y of the amulet's lowest point
  const LEA = SO.mat('#563c26', 'matte', { lit: '#8c6a4a', shade: '#1e1008' }), tw = 0.002 * u, tt = 0.0006 * u;
  const thongCol = (n, s, ph, p) => { const l = K.lumOf(n), g = noise3(p[0] * 0.12, p[1] * 0.12, p[2] * 0.12, 7), edge = Math.pow(Math.abs(Math.sin(ph)), 8);
    let c = l > 0.5 ? mix(LEA.mid, LEA.lit, clamp((l - 0.5) / 0.4)) : mix(LEA.sh, LEA.mid, l / 0.5);
    c = mix(c, g > 0.5 ? '#a8865e' : '#1e1008', Math.abs(g - 0.5) * 0.45); return mix(c, '#2a1a0e', edge * 0.45); };
  const flat = (s, ph) => { const c = Math.cos(ph), sn = Math.sin(ph); return 1 / Math.sqrt(c * c / (tw * tw) + sn * sn / (tt * tt)); };
  const upW = Wv(0, 1, 0), upN = V.norm(upW);
  // the bail: on the rim at local +x (world up)
  const bc = [cupR(yRim) + 0.0004, yRim - 0.0006, 0.0], Rb = 0.0034, bailPt = a => [bc[0] + Math.sin(a) * Rb + 0.001, bc[1] + Math.cos(a) * Rb * 0.9, bc[2]];
  const BT = bailPt(Math.PI / 2), BTw = [-BT[1], BT[0], BT[2]];   // the bail's top in world metres (world = [-y, x, z] of the local frame)
  // the thong's two runs (world metres): from the bail's top back over and down behind the cup to the ground, then along
  // the ground to the right, side by side, to the knot
  // the thong's two runs (world metres): from the bail's top lying flat back over the rim, down behind the cup to the
  // ground, then round the left of the dome and forward in a loose half-coil on the ground, side by side, to the knot
  const run = sd => [[BTw[0] + 0.0004 * sd, BTw[1] - 0.0024, BTw[2] - 0.0012], [BTw[0] + 0.001 * sd, BTw[1] - 0.0008, BTw[2] - 0.005], [0.003 + 0.0012 * sd, 0.011, -0.017], [-0.002 + 0.0012 * sd, gY + 0.004, -0.022],
    [-0.018, gY + 0.0007, -0.025 + 0.0016 * sd], [-0.031 - 0.0014 * sd, gY + 0.0007, -0.014], [-0.035 - 0.0016 * sd, gY + 0.0007, 0.003], [-0.028 - 0.0012 * sd, gY + 0.0007, 0.019 + 0.0008 * sd], [-0.015, gY + 0.0007, 0.028 + 0.0016 * sd], [-0.003, gY + 0.0007, 0.03 + 0.0016 * sd]];
  const knotW = [0.0005, gY + 0.0016, 0.0305];
  // the contact shadow on the ground: under the amulet's resting edge and along the thong where it lies
  { const sid = blurF(f, SO.w(6), 'gs'), sh = Array.from({ length: 32 }, (_, i) => { const a = i / 32 * Math.PI * 2; return P(Wv(-0.004 + Math.cos(a) * 0.022, gY, 0.002 + Math.sin(a) * 0.012)); });
    f.raw(`<path d="${SO.pd(sh)}" fill="#120a04" opacity="0.55" filter="url(#${sid})"/>`); }
  // each run's world path (where it comes round in front it lies clear of the amulet on screen, so it is drawn first)
  const wps = [-1, 1].map(sd => crPath(run(sd), 10));
  // the thong's contact shadow where it lies on the ground
  { const sid = blurF(f, SO.w(5), 'ts'); let g = ''; for (const wp of wps) { const gp = wp.filter(p => p[1] < gY + 0.002).map(p => P(Wv(p[0] + 0.0006, gY, p[2] + 0.0008))); g += `<path d="${SO.sm(gp, false)}" stroke="#0e0804" stroke-width="${f1(tw * 2 + SO.w(16))}" fill="none" opacity="0.62" filter="url(#${sid})"/>`; } f.raw(g); }
  const Sf = scene(); const runs = wps.map(wp => { const A = arcOf(wp.map(p => Wv(...p))); tube3d(f, Sf, O, s => A.at(s), flat, thongCol, { ns: 200, np: 18, ref: () => upW, ink: 3.2, back: 40 }); return A; });
  Sf.flush();
  // the cup
  const AGs = { smooth: true, specAt: 0.95, sky: '#a4aeb6', sky2: '#d0d8de', mid: '#7a848c', hor: '#525a62', gnd: '#5a626a', gnd2: '#666e76', spec: '#eef2f4' };
  // hammered silver: soft reflection (no hard horizon bar) mixed with a matte ramp; facets round the wall, each its own
  // tone, dark tarnish in the hollows where two facets meet and toward the lip
  const NF = 9, fh = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const cup = lathe3(L, (y, a) => cupR(y) * (1 - 0.018 * Math.pow(Math.abs(((a * NF / (Math.PI * 2)) % 1) - 0.5) * 2, 2)), -0.0058 * k, yRim, 208, 16, (n, a, y) => { const l = K.lumOf(n), fi = Math.floor((a / (Math.PI * 2)) * NF + NF) % NF, fr = ((a * NF / (Math.PI * 2)) % 1 + 1) % 1;
    let c = mix(envCol(n, AGs), l > 0.5 ? mix('#5e676e', '#aab2b8', clamp((l - 0.5) / 0.4)) : mix('#1e2328', '#5e676e', l / 0.5), 0.55);
    // each facet its own tone (adjacent facets ~20-30 lum apart), hammer dents as soft blotches within it, grey-brown
    // tarnish in the seams between facets and toward the lip, one soft highlight on the facet that faces the key
    const fo = [0.62, 0.3, 0.78, 0.38, 0.7, 0.22, 0.56, 0.84, 0.34][fi], dent = noise2(a * 22, y * 1400 / k, 9 + fi);
    c = mix(c, fo > 0.5 ? '#d2d8dc' : '#22272c', Math.abs(fo - 0.5) * 0.9); c = mix(c, dent > 0.5 ? '#c0c8ce' : '#2c3136', Math.abs(dent - 0.5) * 0.5);
    if (l > 0.8) c = mix(c, '#e6ecf0', clamp((l - 0.8) * 4) * 0.5);
    const sd = Math.min(fr, 1 - fr); if (sd < 0.1) c = mix(c, '#3a3834', clamp(1 - sd / 0.1) * 0.75);
    return mix(c, '#3a3834', clamp((y + 0.0004 * k) / (0.003 * k)) * 0.6); });
  const botP = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2; return P(L(0.012 * k * Math.cos(a), -0.0058 * k, 0.012 * k * Math.sin(a))); });
  f.raw(`<path d="${SO.pd(botP)}" fill="#5a6268" stroke="${INK}" stroke-width="${SO.w(5)}"/>`);
  mesh(f, O, cup.quads, { ink: 5, blur: SO.w(0.3) });
  // the dome: polished dark brown, mottled; the polish a soft crescent along the upper-left edge (where the surface
  // turns away and faces the key), no spot
  const dome = lathe3(L, (y) => domeR(y), y0, y0 + Hs * 0.999, 200, 44, (n, a, y) => { const p = [domeR(y) * Math.cos(a) / k, y / k, domeR(y) * Math.sin(a) / k], l = K.lumOf(n);
    const cl = noise3(p[0] * 150, p[1] * 150, p[2] * 150, 11);
    const bands = ['#120a06', '#2c1e14', '#4a3626', '#6e5640'], bi = l < 0.4 ? 0 : l < 0.6 ? 1 : l < 0.8 ? 2 : 3, sm = l > 0.5 ? mix('#3a2a1c', '#6e5640', clamp((l - 0.5) / 0.4)) : mix('#120a06', '#3a2a1c', l / 0.5);
    let c = mix(bands[bi], sm, 0.15);
    c = mix(c, '#a08260', clamp((cl - 0.56) * 3) * 0.4);
    const nv = V.norm(n), side = Math.hypot(nv[0], nv[1]), ul = (-nv[0] * 0.6 - nv[1] * 0.8) / Math.max(side, 1e-3);
    const cres = clamp((side - 0.52) / 0.14) * clamp(1 - (side - 0.88) / 0.08) * clamp((ul - 0.4) / 0.3);
    return mix(c, '#f2e4cc', cres * 0.85); });
  mesh(f, O, dome.quads, { ink: 5, blur: SO.w(0.5) });
  // a hatched shadow band along the dome's foot next to the rim (the stone turning down into the cup)
  { const ddh = SO.pd(convexHull(dome.quads.filter(qd => qd.n[2] > 0).flatMap(qd => qd.p.map(P)))), as = Array.from({ length: 25 }, (_, i) => -0.3 + i / 24 * (Math.PI + 0.6));
    const strip = [...as.map(a => P(L(domeR(Hs * 0.2) * Math.cos(a), Hs * 0.2, domeR(Hs * 0.2) * Math.sin(a)))), ...as.slice().reverse().map(a => P(L(domeR(0) * 1.02 * Math.cos(a), 0, domeR(0) * 1.02 * Math.sin(a))))];
    f.raw(`<g ${SO.clipTo(f, ddh)}><path d="${SO.sm(strip)}" fill="${SO.defs(f).hatch}" opacity="0.55"/><path d="${SO.sm(strip)}" fill="#0e0804" opacity="0.25"/></g>`); }
  // freckles: small irregular dark spots on the dome's visible face, each its own size
  { const rf = K.rngOf(229); let g = ''; const dd = convexHull(dome.quads.filter(qd => qd.n[2] > 0).flatMap(qd => qd.p.map(P)));
    for (let i = 0; i < 40; i++) { const a = 0.15 + rf() * 2.85, y = Hs * Math.sqrt(rf()) * 0.95, r0 = domeR(y), sz = 0.0004 * k * (0.5 + rf() * 1.6);
      const pts = Array.from({ length: 7 }, (_, j) => { const b = j / 7 * Math.PI * 2, rv = sz * (0.6 + 0.7 * rf()); return P(L((r0 + 0.0001) * Math.cos(a + rv * Math.cos(b) / r0), y + rv * Math.sin(b), (r0 + 0.0001) * Math.sin(a + rv * Math.cos(b) / r0))); });
      g += `<path d="${SO.sm(pts)}" fill="${rf() > 0.3 ? '#140a04' : '#2e1c0e'}" opacity="${f1(0.55 + rf() * 0.4)}"/>`; }
    f.raw(`<g ${SO.clipTo(f, SO.pd(dd))}>${g}</g>`); }
  // the claws: four, at uneven angles round the axis (a = PI/2 faces us; 0 is up, PI down), none pointing straight at
  // us; each a strip lying on the surface (cup wall t 0..0.3, over the rim, up the dome t 0.3..1), tapering to a point,
  // its cast shadow on the stone first (the claw's outline shifted down-right, dark, clipped to the dome)
  const th = 0.0011 * k, surfR = y => y < yRim ? cupR(y) : Math.max(domeR(y), 0.0005), ddome = SO.pd(convexHull(dome.quads.filter(qd => qd.n[2] > 0).flatMap(qd => qd.p.map(P))));
  [[-0.3, 0.0112, 0.34], [0.62, 0.0122, 0.42], [1.92, 0.0098, -0.4], [2.9, 0.0106, -0.3]].forEach(([a, top, lean]) => {
    if (Wd([Math.cos(a), 0, Math.sin(a)])[2] < -0.3) return;
    const yA = -0.0034 * k, yt = t => t < 0.3 ? yA + (yRim - yA) * t / 0.3 : yRim + (top * k - yRim) * (t - 0.3) / 0.7;
    const hw = t => 0.0016 * k * (t < 0.34 ? 0.3 + 0.7 * sstep(clamp(t / 0.12)) + 0.6 * Math.sin(Math.PI * t / 0.34) : Math.pow(1 - (t - 0.34) / 0.66, 0.75) * 0.94 + 0.06);
    // the claw's bed: flush on the cup wall (rising out of it), bent over the lip onto the dome (a smooth blend, no step)
    const rAt = t => { const y = yt(t); if (t <= 0.3) return cupR(y); const b2 = sstep(clamp((t - 0.3) / 0.16)); return cupR(yRim) * (1 - b2) + Math.max(domeR(y), 0.0005) * b2; }, hk = t => sstep(clamp(t / 0.28));
    const pos = (t, w, h) => { const y = yt(t), r = rAt(t) + h * hk(t), ang = a + lean * t * t + w * hw(t) / Math.max(r, 1e-4); return L(r * Math.cos(ang), y, r * Math.sin(ang)); };
    const radial = t => { const ang = a + lean * t * t; return V.sub(L(Math.cos(ang), 0, Math.sin(ang)), L(0, 0, 0)); };
    const outl = [...Array.from({ length: 30 }, (_, i) => P(pos(i / 29, -1, th))), ...Array.from({ length: 30 }, (_, i) => P(pos(1 - i / 29, 1, th)))];
    f.raw(`<g ${SO.clipTo(f, ddome)}><path d="${SO.pd(outl.map(([x, y]) => [x + SO.w(4), y + SO.w(5)]))}" fill="#0e0804" opacity="0.6"/></g>`);
    const top3 = psurf((t, w) => pos(t, w, th), 0, 1, -1, 1, 90, 6, () => '#000'), lowSd = P(pos(0.7, 1, th))[1] > P(pos(0.7, -1, th))[1] ? 1 : -1;
    for (const qd of top3.quads) { if (V.dot(qd.n, radial(qd.a)) < 0) qd.n = V.mul(qd.n, -1); const lv = K.lumOf(qd.n), c0 = mix(envCol(qd.n, AGs), lv > 0.5 ? mix('#6e7880', '#c4ccd2', clamp((lv - 0.5) / 0.4)) : mix('#22272c', '#6e7880', lv / 0.5), 0.55); qd.col = mix(mix(c0, '#14171a', 0.55 * clamp((qd.b * lowSd - 0.35) / 0.5)), '#1a1e22', 0.4 * clamp(1 - qd.a / 0.35)); }
    const walls = [-1, 1].flatMap(sd => { const ws = psurf((t, h) => pos(t, sd, h * th), 0, 1, 0, 1, 90, 2, () => '#000').quads;
      ws.forEach(qd => { const out = V.sub(pos(qd.a, sd * 1.2, th * 0.5), pos(qd.a, 0, th * 0.5)); if (V.dot(qd.n, out) < 0) qd.n = V.mul(qd.n, -1); qd.col = mix(envCol(qd.n, AGs), '#101316', 0.72); }); return ws; });
    mesh(f, O, [...walls, ...top3.quads], { ink: 3.2, blur: SO.w(0.7) }); });
  // the bail
  { const S2 = scene(), pts = []; for (let i = 0; i <= 40; i++) pts.push(bailPt(-Math.PI * 0.1 + i / 40 * Math.PI * 1.2));
    const A = line3(pts, Wd, u, 4); tube3d(f, S2, O, s => A.at(s), () => 0.0008 * u, n => mix(envCol(n, AGs), '#6e7880', 0.3), { ns: 60, np: 14, ref: () => Wd([0, 0, 1]), ink: 3, back: 3 }); S2.flush(); }
  // the thong starts behind the bail's wire (threaded through it), so the wire is drawn over it
  // the knot: an overhand knot tied in the two runs together, a twisted lump of leather with the strap's turn showing
  // as a crease across it (lit upper left), the runs entering it on the left and the two tails leaving it on the right
  const kc = P(Wv(...knotW)), kr = tw * 2.1, rk = K.rngOf(233);
  const lump = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, rv = kr * (0.8 + 0.25 * Math.sin(a * 2 + 0.7) + 0.12 * rk()); return [kc[0] + Math.cos(a) * rv * 1.2, kc[1] + Math.sin(a) * rv * 0.85]; });
  K.organic(f, lump, LEA, { depth: SO.w(5), ink: 3.4, hatch: 0.25 });
  f.raw(`<path d="M${f1(kc[0] - kr * 0.9)} ${f1(kc[1] + kr * 0.35)} C${f1(kc[0] - kr * 0.2)} ${f1(kc[1] - kr * 0.6)} ${f1(kc[0] + kr * 0.3)} ${f1(kc[1] + kr * 0.55)} ${f1(kc[0] + kr * 1.0)} ${f1(kc[1] - kr * 0.3)}" stroke="${INK}" stroke-width="${SO.w(2)}" fill="none"/><path d="M${f1(kc[0] - kr * 0.75)} ${f1(kc[1] + kr * 0.12)} C${f1(kc[0] - kr * 0.2)} ${f1(kc[1] - kr * 0.75)} ${f1(kc[0] + kr * 0.25)} ${f1(kc[1] + kr * 0.3)} ${f1(kc[0] + kr * 0.8)} ${f1(kc[1] - kr * 0.5)}" stroke="#d4b48c" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.8"/>`);
  // the two tails, out of the knot's right side, diverging, each cut on a slant
  for (const [dz, dx, ln] of [[-0.001, 0.009, 0.0], [0.002, 0.005, 0.009]]) { const T = arcOf(crPath([Wv(knotW[0] + 0.002, gY + 0.0012, knotW[2] + dz), Wv(knotW[0] + dx * 0.55, gY + 0.0008, knotW[2] + dz + ln * 0.5), Wv(knotW[0] + dx, gY + 0.0007, knotW[2] + dz + ln)], 8)), S4 = scene();
    tube3d(f, S4, O, s => T.at(s), flat, thongCol, { ns: 40, np: 18, ref: () => upW, ink: 3.2, back: 4 }); S4.flush();
    const e = P(T.at(1)), e0 = P(T.at(0.94)), d = [e[0] - e0[0], e[1] - e0[1]], l = Math.hypot(...d) || 1, nx = [-d[1] / l, d[0] / l];
    f.raw(`<path d="M${f1(e[0] + nx[0] * tw * 0.8 - d[0] / l * tw * 0.4)} ${f1(e[1] + nx[1] * tw * 0.8 - d[1] / l * tw * 0.4)} L${f1(e[0] - nx[0] * tw * 0.8 + d[0] / l * tw * 0.4)} ${f1(e[1] - nx[1] * tw * 0.8 + d[1] / l * tw * 0.4)}" stroke="#e0c49c" stroke-width="${SO.w(2.4)}" stroke-linecap="round"/>`); }
  return { noFx: true };
} });

// ---- GALLOWS THREAD (Uncommon: whenever a foe dies every other foe gains 2 Doom). A spool of black thread with a scrap
// of gallows rope wound in.
// 3D (rule 7): a turned wooden spool (pale ash, two flanges 5.4 cm across and 6 mm thick with rounded edges, 8 cm tall)
// standing on end on the ground, wound full with black linen thread (a satin sheen, fine uneven lines along the turns,
// never crossing: F10). Wound in over the thread round its middle, one and a half turns of old gallows rope (starting on the far side)
// (three-strand hemp, 7.6 mm thick, near black with grease, a short lay) laid tight on the thread in a steady helix,
// its end leaving the last turn at the front right, falling past the lower flange to the ground and lying out to the
// right, frayed. The black thread's loose end leaves the mass low at the front left, falls past the lower flange and
// lies limp on the ground in a soft irregular curl (fine and matte, no highlight). Standing upright it is not the
// Copper Coil (a spool on its side on a diagonal): an upright H of pale flanges with the dark rope round its waist.
// Pose {yaw 20, tilt 28, roll -7}: seen from a little above and turned, so the top flange's face is an ellipse with a
// straight plank grain across it (no rings, no hole: eye rule) and the spool leans a hair. Anchors: everything on the
// spool's axis (world y up from the ground); the rope's turns on the thread's measured surface; the rope's end from
// the last turn's measured end down to the ground plane; the thread's end from a measured point on the mass. Layers:
// lower flange (rim, top face ring) > thread mass > thread turns (front only) > rope turns (depth-sorted) > upper flange
// (rim, top face, grain) > the rope's frayed end > the thread's loose end > fibres.
def('rl_gallows_thread', { size: 0.13, Yc: 0.045, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(263), yaw = 20, pose = { yaw, tilt: 28, roll: -7 }, W = p => V.rot(p, pose), O = q(0.0, 0.0), P = p => [O[0] + p[0], O[1] + p[1]];
  const Rf = 0.027, ft = 0.006, Hh = 0.034, Rt = 0.0215, h0 = Hh + ft;   // local axis coordinate x in [-Hh - ft, Hh + ft]; height above ground = x + h0
  const L = (x, y, z) => W([x * u, -y * u, z * u]), A3 = (x, r, a) => [r * Math.cos(a), x + h0, r * Math.sin(a)], LA = (x, r, a) => L(...A3(x, r, a));
  const front = a => Math.sin(a - yaw * Math.PI / 180);   // > 0: the side of the spool facing the camera
  const ASH = [[0, '#2a1e12'], [0.3, '#5a4428'], [0.55, '#9a7c52'], [0.8, '#cbb084'], [1, '#ecd8ae']];
  const flange = (x0, x1) => { const s = psurf((a, t) => { const e = Math.abs(2 * t - 1), r = Rf - 0.0016 * Math.pow(e, 3); return LA(x0 + (x1 - x0) * t, r, a); }, 0, Math.PI * 2, 0, 1, 160, 8, () => '#000');
    for (const qd of s.quads) { const rad = V.sub(LA(0, 1, qd.a), LA(0, 0, 0)); if (V.dot(qd.n, rad) < 0) qd.n = V.mul(qd.n, -1); const g = noise2(qd.a * 2, qd.b * 4 + x0 * 90, 61); qd.col = ramp(ASH, 0.3 + 0.7 * K.lumOf(qd.n) + (g - 0.5) * 0.12); } return s; };
  // a flange's upward face at axis coordinate x: plank grain across it (straight lines, uneven), lighter toward the key
  const face = (x, r0, grain) => { const pts = Array.from({ length: 72 }, (_, i) => P(LA(x, r0, i / 72 * Math.PI * 2))), d = SO.sm(pts), base = ramp(ASH, K.lumOf(W([0, -1, 0])));
    let g = `<path d="${d}" fill="${base}"/>`;
    if (grain) for (let k = 0; k < 15; k++) { const off = -Rf + (k + 0.3 + 0.5 * rn()) * (2 * Rf / 15), ln = Array.from({ length: 9 }, (_, i) => { const t = -Rf + i * Rf / 4; return P(L(t, x + h0, off + 0.0006 * Math.sin(t * 150 + k))); });
      g += `<path d="${SO.sm(ln, false)}" stroke="${rn() > 0.6 ? '#6a5030' : '#8a6c44'}" stroke-width="${SO.w(1 + rn() * 1.3)}" fill="none" opacity="0.7"/>`; }
    const b = K.E.bbox(pts), id = `rl5gf${f.o.seed}_${(f._rl5gf = (f._rl5gf || 0) + 1)}`; f.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(b[2])}" y2="${f1(b[3])}"><stop offset="0" stop-color="#fff4dc" stop-opacity="0.3"/><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.3"/></linearGradient>`); g += `<path d="${d}" fill="url(#${id})"/>`;
    return `<g ${SO.clipTo(f, d)}>${g}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${SO.w(4.5)}"/>`; };
  const xB = -Hh, xT = Hh;
  // the lower flange: its rim, then its upper face (seen as a ring round the thread's foot)
  mesh(f, O, flange(xB - ft, xB).quads, { ink: 5, blur: SO.w(0.6) });
  f.raw(face(xB, Rf - 0.0016, false));
  // the thread mass: black linen wound full, bulging a little, a satin sheen
  const tR = (x) => Rt + 0.0012 * (1 - Math.pow(x / Hh, 2)) + 0.0003 * Math.sin(x * 900);
  const th = psurf((a, x) => LA(x, tR(x), a), 0, Math.PI * 2, xB, xT, 200, 40, () => '#000');
  for (const qd of th.quads) { const rad = V.sub(LA(0, 1, qd.a), LA(0, 0, 0)); if (V.dot(qd.n, rad) < 0) qd.n = V.mul(qd.n, -1);
    const l = K.lumOf(qd.n), nv = V.norm(qd.n), rr = [2 * nv[2] * nv[0], 2 * nv[2] * nv[1], 2 * nv[2] * nv[2] - 1], sh = clamp((-rr[0] * 0.8 - rr[1] * 0.2 - 0.1) * 1.4);
    qd.col = mix(mix('#0a0a0c', '#2a2a30', l), '#9a9ca8', sh * 0.5); }
  mesh(f, O, th.quads, { ink: 5, blur: SO.w(1) });
  // the turns of thread: fine lines round the mass's front only, unevenly spaced, never crossing (F10)
  { let g = ''; for (let k = 0; k < 34; k++) { const x = xB + 0.002 + rn() * (xT - xB - 0.004), pts = [];
      for (let i = 0; i <= 30; i++) { const a = yaw * Math.PI / 180 + 0.12 + i / 30 * (Math.PI - 0.24); if (front(a) > 0.05) pts.push(P(LA(x + 0.0003 * Math.sin(a * 3 + k), tR(x) + 0.0001, a))); }
      const dark = rn() < 0.55; if (pts.length > 2) g += `<path d="${SO.sm(pts, false)}" stroke="${dark ? '#000000' : '#8a8c98'}" stroke-width="${SO.w(dark ? 1.4 : 0.9)}" fill="none" opacity="${dark ? 0.55 : 0.4}"/>`; }
    f.raw(g); }
  // the gallows rope: 1.5 turns laid tight (its start on the far side) on the thread round the middle, its end leaving at the front right
  const S = scene(), rr0 = 0.0038, rrp = rr0 * u, ROPE = { deep: '#0a0805', lo: '#2a2218', mid: '#4e4434', hi: '#8a7a5c' };
  const NT = 1.5, aE = yaw * Math.PI / 180 + 0.9, aS = aE - NT * Math.PI * 2, x0 = 0.011, pitch = -0.0145, turns = [];
  for (let i = 0; i <= NT * 40; i++) { const t = i / 40, a = aS + t * Math.PI * 2; turns.push(A3(x0 + pitch * t, tR(x0 + pitch * t) + rr0 * 0.96, a)); }
  const xe = x0 + pitch * NT, ca = Math.cos(aE + 0.15), sa = Math.sin(aE + 0.15);
  const drop = [[(Rf + 0.006) * ca, xe + h0 - 0.008, (Rf + 0.006) * sa], [(Rf + 0.008) * Math.cos(aE + 0.25), rr0 * 1.6, (Rf + 0.008) * Math.sin(aE + 0.25)], [0.04, rr0, 0.024], [0.052, rr0, 0.018]];
  const ropeL = line3([...turns, ...drop], W, u, 6), rp = ropeOf(ropeL.L, rrp, u, ROPE, { lay: 2, seed: 5 });
  const ropeT = tube3d(f, S, O, s => ropeL.at(s), rp.rad, rp.col, { ns: Math.ceil(ropeL.L / (rrp * 0.16)), np: 36, ref: () => W([0, -1, 0]), ink: 4.5, back: 8 });
  S.flush();
  // the upper flange: rim, then its top face with grain
  mesh(f, O, flange(xT, xT + ft).quads, { ink: 5, blur: SO.w(0.6) });
  f.raw(face(xT + ft, Rf - 0.0016, true));
  { const pts = Array.from({ length: 30 }, (_, i) => P(LA(xT + ft, Rf - 0.0018, Math.PI * 0.85 + i / 29 * Math.PI * 0.7))); f.raw(`<path d="${SO.sm(pts, false)}" stroke="#f2e2c0" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.7"/>`); }
  // the rope's frayed end: the strands unlay and splay into fibres
  { const T = ropeT, i = T.NS, F = T.FR[i]; let g = '', fb = '';
    for (let k = 0; k < 3; k++) { const a = 0.4 + k * 2.1, base = T.pt(i - 1, a, -rrp * 0.45), sp = V.add(V.mul(F.N, Math.cos(a)), V.mul(F.B, Math.sin(a))), Lk = rrp * (2 + rn() * 1.2), pts = [];
      for (let j = 0; j <= 8; j++) { const t = j / 8, dir = V.norm(V.add(F.T, V.mul(sp, 0.35 + 0.6 * t))); pts.push(V.add(base, V.mul(dir, Lk * t))); }
      const p2 = pts.map(P), sm = SO.sm(p2, false), wk = rrp * (0.7 - 0.08 * k);
      g += `<path d="${sm}" stroke="${INK}" stroke-width="${f1(wk + SO.w(4))}" fill="none" stroke-linecap="round"/><path d="${sm}" stroke="${['#4e4434', '#3e3424', '#5a4c38'][k]}" stroke-width="${f1(wk)}" fill="none" stroke-linecap="round"/><path d="${sm}" stroke="#8a7a5c" stroke-width="${f1(wk * 0.26)}" fill="none" stroke-linecap="round" transform="translate(${f1(-wk * 0.18)},${f1(-wk * 0.2)})"/>`;
      const e = p2[8], d2 = [p2[8][0] - p2[6][0], p2[8][1] - p2[6][1]]; fb += fibres(rn, Array.from({ length: 14 }, () => [e[0] + (rn() - 0.5) * wk * 0.8, e[1] + (rn() - 0.5) * wk * 0.8, d2[0], d2[1]]), rrp * 1.7, ['#9a8a68', '#6a5c44', '#4a3e2c', '#2e2618'], 1.2); }
    f.raw(g + fb); }
  // the thread's loose end: from low on the mass at the front left, past the lower flange to the ground, then a soft
  // irregular curl on the ground (each bend its own size), fine and matte
  { const S2 = scene(), rq = K.rngOf(271), a1 = yaw * Math.PI / 180 + 2.3, cp = [A3(xB + 0.008, tR(xB + 0.008), a1), A3(xB - 0.002, Rf + 0.0012, a1 + 0.05), [(Rf + 0.004) * Math.cos(a1 + 0.1), 0.004, (Rf + 0.004) * Math.sin(a1 + 0.1)], [(Rf + 0.008) * Math.cos(a1 + 0.15), 0.0005, (Rf + 0.008) * Math.sin(a1 + 0.15)]];
    let p = cp[cp.length - 1], hd = 1.9; for (let k = 0; k < 8; k++) { hd += 0.5 + (rq() - 0.3) * 1.1; const st2 = 0.003 + rq() * 0.003; p = [p[0] + Math.cos(hd) * st2, 0.0005, p[2] + Math.sin(hd) * st2]; cp.push(p); }
    const cur = line3(cp, W, u, 8);
    tube3d(f, S2, O, s => cur.at(s), () => 0.0003 * u, (n) => mix('#060608', '#26262c', clamp(K.lumOf(n))), { ns: 220, np: 8, ref: () => W([0, -1, 0]), ink: 1.2, back: 4 }); S2.flush(); }
  // loose fibres off the rope's silhouette (each its own length and angle)
  { let g = ''; const T = ropeT; for (let k = 0; k < 30; k++) { const i = 1 + Math.floor(rn() * (T.NS - 2)), ph = rn() * Math.PI * 2, n = T.nrm(i, ph); if (Math.abs(n[2]) > 0.25) continue; const p0 = P(T.pt(i, ph)); g += fibres(rn, [[p0[0], p0[1], n[0] + (rn() - 0.5), n[1] + (rn() - 0.5)]], rrp * 0.8, ['#8a7a5c', '#5a4c38'], 1); } f.raw(g); }
  return { noFx: true };
} });
