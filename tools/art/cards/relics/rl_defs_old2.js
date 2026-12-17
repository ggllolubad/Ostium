// Old relics, group 2 (the second eight of the 24 older icons, redrawn to the new set's bar): Cracked Hourglass,
// Pilgrim's Badge, Mourning Veil, Black Pearl, Anchor Link, Eel-skin Gloves, Censer Chain and Smoked Glass. Each keeps
// the object of its old icon (assets/art/icons/<id>.png, old source art/party/scenes/icons_relics_r2.js and
// icons_relics_redraw.js) and is redrawn fresh as the batch-1 to batch-10 examples are: made real in 3D (camera space px:
// x right, y down, z toward the camera), lit by the key light (upper left, toward us) and projected; polished metal and
// glass coloured by what they reflect (K.envCol); old iron, lead, leather, skin, shell, wood and cloth shaded by their
// real normals with their own grain; rust drawn as ink-grain flakes (F34). Every relic is turned off straight-on. Game
// ids are used as the def ids. Helpers below are copied from the batch-10 file (this file owns its copies).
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
const blurF = (f, sd, tag = 'b') => { const id = `rlo2${tag}${f.o.seed}_${(f._rlo2b = (f._rlo2b || 0) + 1)}`; f.defs.push(`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`); return id; };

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
  if (o.blur) { const id = `rlo2mc${f.o.seed}_${(f._rlo2mc = (f._rlo2mc || 0) + 1)}`, fid = blurF(f, o.blur, 'mb'); f.defs.push(`<clipPath id="${id}">${vis.map(qd => `<path d="${SO.pd(qd.p.map(P))}"/>`).join('')}</clipPath>`); g = `<g clip-path="url(#${id})"><g filter="url(#${fid})">${g}</g></g>`; }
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
  const cid = `rlo2gc${f.o.seed}_${(f._rlo2g = (f._rlo2g || 0) + 1)}`, fid = cid + 'f', fid2 = cid + 'g', bb = K.E.bbox(qs.flatMap(qd => qd.p.map(P)));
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
  const mid = `rlo2pm${f.o.seed}_${(f._rlo2pm = (f._rlo2pm || 0) + 1)}`, P = p => [O[0] + p[0], O[1] + p[1]], zf = th / 2;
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


// ---- more helpers (copied from the old-relics group-1 file)

// ---- more helpers (from the batch-6, batch-7 and batch-8 files)
// the ink outline of a see-through body: a ring of ink just outside the union of its faces (a mask: the faces stroked
// wide in white, then filled in black), so the glass inside stays clear; pts: screen polygons
function outlineOf(f, polys, w) { const id = `rlo2ol${f.o.seed}_${(f._rlo2ol = (f._rlo2ol || 0) + 1)}`, d = polys.map(pp => SO.pd(pp)), bb = K.E.bbox(polys.flat());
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

// ---- helpers for this group
const PI = Math.PI;
// the zero contour of a field d(i, j) on an NX x NY grid of nodes (marching squares, linear crossings), chained into
// closed loops of grid coordinates [i, j] (fractional)
function contourLoops(d, NX, NY) {
  const segs = [], key = p => `${Math.round(p[0] * 1000)},${Math.round(p[1] * 1000)}`;
  const X = (i0, j0, i1, j1) => { const a = d(i0, j0), b = d(i1, j1), t = a / (a - b); return [i0 + (i1 - i0) * t, j0 + (j1 - j0) * t]; };
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const c = [d(i, j) < 0, d(i + 1, j) < 0, d(i + 1, j + 1) < 0, d(i, j + 1) < 0], m = c[0] * 1 + c[1] * 2 + c[2] * 4 + c[3] * 8; if (m === 0 || m === 15) continue;
    const e = [() => X(i, j, i + 1, j), () => X(i + 1, j, i + 1, j + 1), () => X(i, j + 1, i + 1, j + 1), () => X(i, j, i, j + 1)];
    const T = { 1: [[0, 3]], 2: [[0, 1]], 3: [[1, 3]], 4: [[1, 2]], 5: [[0, 1], [2, 3]], 6: [[0, 2]], 7: [[2, 3]], 8: [[2, 3]], 9: [[0, 2]], 10: [[0, 3], [1, 2]], 11: [[1, 2]], 12: [[1, 3]], 13: [[0, 1]], 14: [[0, 3]] }[m];
    for (const [a, b] of T) segs.push([e[a](), e[b]()]); }
  const adj = new Map(); segs.forEach((sg, k) => { for (const p of sg) { const kk = key(p); if (!adj.has(kk)) adj.set(kk, []); adj.get(kk).push(k); } });
  const used = new Array(segs.length).fill(false), loops = [];
  for (let k0 = 0; k0 < segs.length; k0++) { if (used[k0]) continue; used[k0] = true; const loop = [segs[k0][0], segs[k0][1]]; let cur = segs[k0][1];
    for (;;) { const nx = (adj.get(key(cur)) || []).find(k => !used[k]); if (nx === undefined) break; used[nx] = true; const sg = segs[nx], o = key(sg[0]) === key(cur) ? sg[1] : sg[0]; loop.push(o); cur = o; }
    if (loop.length > 8) loops.push(loop); }
  return loops; }
// a chain link with ONE ink underlay for the whole link, drawn behind all its slices (per-slice ink on small links paints
// over the neighbour's ends): from the group-1 file's link3 oneInk option
function link3b(f, S, O, c, d, pn, hl, hw, wr, col, o = {}) {
  const e = V.norm(V.cross(pn, d)), st = hl - hw, per = 4 * st + 2 * PI * hw;
  const C = s => { let x = ((s % 1) + 1) % 1 * per;
    if (x < 2 * st) return V.add(c, V.add(V.mul(d, -st + x), V.mul(e, hw))); x -= 2 * st;
    if (x < PI * hw) { const a = x / hw; return V.add(c, V.add(V.mul(d, st + Math.sin(a) * hw), V.mul(e, Math.cos(a) * hw))); } x -= PI * hw;
    if (x < 2 * st) return V.add(c, V.add(V.mul(d, st - x), V.mul(e, -hw))); x -= 2 * st;
    const a = x / hw; return V.add(c, V.add(V.mul(d, -st - Math.sin(a) * hw), V.mul(e, -Math.cos(a) * hw))); };
  const T = tube3d(f, S, O, C, s => wr * (o.rad ? o.rad(s) : 1), col, { ns: o.ns || 64, np: o.np || 14, ref: () => pn, noInk: true, flake: o.flake });
  S.add(Math.min(...T.FR.map(F => F.c[2])) - wr * 1.2, () => tubeInk(f, T, o.ink || 2.2)); return T; }
// an acorn barnacle built in 3D (from the batch-1 signet): ten wall plates, each two half-faces meeting at a ridge, rising
// from a wide foot to a narrow flat top closed by its plates with a jagged slit (no open hole: eye rule). base: camera
// px point on the surface, a: the surface normal (unit camera), rb: foot radius px, P: camera px -> screen. Returns svg.
const SHELLM = SO.mat('#9ea4a2', 'matte', { lit: '#e2e6e0', shade: '#3e4442' });
function barnacle3(P, base, a, rb, seed = 1, shellM = SHELLM) { const SHELLM = shellM;
  const e1 = V.norm(V.cross(a, Math.abs(a[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), e2 = V.cross(a, e1), NP = 10, rj = K.rngOf(seed);
  const jit = Array.from({ length: NP * 2 }, () => 0.9 + rj() * 0.2), prof = [[1, 0], [0.86, 0.32], [0.66, 0.62], [0.5, 0.7]].map(([k, h]) => [k * rb, h * rb * (0.95 + rj() * 0.2)]);
  const pt3 = (i, th, k) => V.add(V.add(base, V.mul(a, prof[k][1])), V.add(V.mul(e1, Math.cos(th) * prof[k][0] * jit[i % (NP * 2)]), V.mul(e2, Math.sin(th) * prof[k][0] * jit[i % (NP * 2)])));
  const facets = [];
  for (let i = 0; i < NP * 2; i++) { const th0 = i / (NP * 2) * PI * 2, th1 = (i + 1) / (NP * 2) * PI * 2, ridge = i % 2 ? -0.35 : 0.35;
    for (let k = 0; k < prof.length - 1; k++) { const P4 = [pt3(i, th0, k), pt3(i + 1, th1, k), pt3(i + 1, th1, k + 1), pt3(i, th0, k + 1)], thm = (th0 + th1) / 2 + ridge * PI / NP;
      const radial = V.add(V.mul(e1, Math.cos(thm)), V.mul(e2, Math.sin(thm))), slope = (prof[k][0] - prof[k + 1][0]) / Math.max(1e-6, prof[k + 1][1] - prof[k][1]);
      const nn = V.norm(V.add(radial, V.mul(a, slope))); if (nn[2] < -0.02) continue;
      facets.push({ z: P4.reduce((s, pp) => s + pp[2], 0) / 4, pts: P4.map(P), col: K.celOf(SHELLM, K.lumOf(nn)), seam: i % 2 === 0 }); } }
  const hull = convexHull(facets.flatMap(fc => fc.pts));
  let g = `<path d="${SO.pd(hull)}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(4)}" stroke-linejoin="round"/>`;
  facets.sort((x, y) => x.z - y.z).forEach(fc => { g += `<path d="${SO.pd(fc.pts)}" fill="${fc.col}" stroke="${fc.col}" stroke-width="${SO.w(0.8)}"/>`; if (fc.seam) g += `<path d="M${f1(fc.pts[0][0])} ${f1(fc.pts[0][1])} L${f1(fc.pts[3][0])} ${f1(fc.pts[3][1])}" stroke="${INK}" stroke-width="${SO.w(1.1)}" opacity="0.55"/>`; });
  if (a[2] > -0.05) { const topR = Array.from({ length: 20 }, (_, i) => P(pt3(i, i / 20 * PI * 2, prof.length - 1))), tc = P(V.add(base, V.mul(a, prof[3][1])));
    let best = [topR[0], topR[10]], bd = 0; for (let i = 0; i < 10; i++) { const dd = Math.hypot(topR[i][0] - topR[i + 10][0], topR[i][1] - topR[i + 10][1]); if (dd > bd) { bd = dd; best = [topR[i], topR[i + 10]]; } }
    const v1 = [(best[1][0] - best[0][0]) / 2, (best[1][1] - best[0][1]) / 2], nv = [-v1[1] * 0.12, v1[0] * 0.12];
    g += `<path d="${SO.pd(topR)}" fill="${mix(K.celOf(SHELLM, K.lumOf(a)), SHELLM.mid, 0.4)}" stroke="#2a2e2e" stroke-width="${SO.w(1.2)}"/><path d="M${f1(tc[0] - v1[0] * 0.75)} ${f1(tc[1] - v1[1] * 0.75)} L${f1(tc[0] - v1[0] * 0.2 + nv[0])} ${f1(tc[1] - v1[1] * 0.2 + nv[1])} L${f1(tc[0] + v1[0] * 0.25 - nv[0])} ${f1(tc[1] + v1[1] * 0.25 - nv[1])} L${f1(tc[0] + v1[0] * 0.75)} ${f1(tc[1] + v1[1] * 0.75)}" stroke="#22262a" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
  return g;
}

// ---- ANCHOR LINK (Uncommon: every hero begins each fight with 1 Armor). One heavy stud link off a ship's anchor
// cable, pulled up from the sea: crusted with rust, a cluster of acorn barnacles on its upper end. Kept one link (never a
// chain: the Martyr's Chain is round links; never the Anchor status).
// 3D (rule 7): world metres, x right, y up, z toward the camera. A stud link of 1.9 cm round iron: its centre line an
// oval 11.2 cm long and 6.4 cm wide (a superellipse, exponent 2.6, its sides pinched 7% at the waist by the stud), a
// stud across the waist (a bar 1.5 cm thick swelling to 2.3 cm where it is welded to each side). It lies on the sand, its
// long axis turned 14 degrees off the screen's x (the right end toward us), so the stub standing on edge at
// its left end is seen side-on as an upright D; its right end rests on the table and
// its left end lies lifted on the stub's lower side, tilting it 16.6 degrees (asin of B / 2A). Camera tilt 34, roll -24 (the pair leans across the square): the link's two openings are slanted, foreshortened D shapes of different size and the
// stub's upright D stands across them, never a level pair (no goggles, no face).
// Old sea iron (F30): soft broken tone with a broken hard pale line along the crests facing the key and a darker
// reflection on the undersides; rust in ragged crusty patches drawn as clustered ink flakes (F34), bare dark iron between;
// bare iron rubbed bright only where the link bore on its neighbours (the inner faces of its two ends).
// Anchors: the centre line from the superellipse in the link's own plane; the stud's ends on that line at the waist;
// each barnacle stood on the wire's surface (centre line + wire radius along the measured normal) on the far end's upper
// outer face, sizes 2.5 to 9 mm, none in rows.
// The stub: the next link (same section and size) standing on edge in the vertical plane along the chain, its lower side
// on the table, its end bend's centre of curvature on this link's lifted end wire (so the bend arches up through this
// link's opening and over its end); both sides snapped off 4.5 cm back, short of its stud (rough grey breaks). Its own heavy ink outline, and
// a contact shadow cast on this link's wire beside it. and lifted so it rests on the table and the wire; broken at both ends.
// Layers: wire, stud and stub slices and the stub's two break faces depth-sorted in one scene (ink underlay per slice)
// > rust flakes per facet > calcareous film > barnacles (each at its base's depth, far to near, after the scene).
def('rl_anchor_link', { size: 0.13, Yc: 0.03, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(2101), pose = { yaw: 0, tilt: 34, roll: -24 }, { Cw, Dw } = camOf(u, pose), O = q(0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  const k = 1 / (0.012 * u), A = 0.056, B = 0.032, r = 0.0094, ya = -14 * PI / 180, tip = 0, nE = 2.6;
  // the link rests with its right end on the table and its left end lifted onto the stub link's lower side (the stub
  // stands on edge, as alternate links of a chain lie): tilted th up from the right end
  const dAh = [Math.cos(ya), 0, -Math.sin(ya)], th = Math.asin(B / (2 * A)), dA = V.norm(V.sub(V.mul(dAh, Math.cos(th)), [0, Math.sin(th), 0])), dB0 = V.cross([0, 1, 0], dAh), dB = dB0, pn = V.norm(V.cross(dA, dB));
  const C0 = [0, r + A * Math.sin(th), 0];
  const sp = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), 2 / e);
  const pinch = a => 1 - 0.07 * Math.exp(-Math.pow(a / A, 2) * 6);
  const lineW = t => { const a = A * sp(Math.cos(t), nE), b = B * sp(Math.sin(t), nE) * pinch(a); return V.add(C0, V.add(V.mul(dA, a), V.mul(dB, b))); };
  const S = scene();
  const pnC = Dw(pn), cC = Cw(C0), dAC = Dw(dA);
  // bare where it bore on its neighbours: the inner faces of the two ends
  const io = { k, rust: 0.3, seed: 2103, rustLift: 0.16, rustHi: '#7e4c30', stain: 0.09, ragged: 0.06, dark: 0.3, lift: 0.15 };
  const endIn = (n, p) => { const rel = V.sub(p, cC), along = V.dot(rel, dAC) / (A * u); return clamp((Math.abs(along) - 0.72) / 0.2) * clamp(-V.dot(n, V.mul(dAC, Math.sign(along))) * 1.6 - 0.3); };
  const lio = Object.assign({}, io, { rustBias: (pp, nn) => -0.6 * endIn(nn, pp) });
  // old iron's light (F30, softened but legible): a broken hard pale line along the crests that face the key, and a
  // darker reflection of the table on the undersides
  const crest = () => '';
  // the crest line drawn as one continuous broken stroke per tube: for each slice the facet that best mirrors the key,
  // kept where that point is bare iron and the line is not broken by noise
  const crestLine = (T, o2, sd) => { const HVc = V.norm(V.add(K.L3, [0, 0, 1])); let g = '', run = [];
    const flush = () => { if (run.length > 4) g += `<path d="${SO.sm(run, false)}" stroke="#c4c9ce" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.85"/>`; run = []; };
    for (let i = 0; i <= T.NS; i += 2) { let best = -2, bp = 0; for (let j = 0; j < 48; j++) { const ph = j / 48 * PI * 2, d = V.dot(T.nrm(Math.min(i, T.NS), ph), HVc); if (d > best) { best = d; bp = ph; } }
      const p3 = T.pt(Math.min(i, T.NS), bp), n = T.nrm(Math.min(i, T.NS), bp), ok = best > 0.9 && rustAt(p3, n, o2) < -0.02 && noise3(p3[0] * k * 2.2, p3[1] * k * 2.2, p3[2] * k * 2.2, sd) > 0.4;
      if (ok) run.push(T.P(T.pt(Math.min(i, T.NS), bp, -0.3))); else flush(); }
    flush(); return g; };
  const under = (c, n) => n[1] > 0.25 ? mix(c, '#0c0d0e', clamp((n[1] - 0.25) / 0.5) * 0.45) : c;
  const col = (n, s, ph, p) => { let c = ironCol(n, p, lio); const w = endIn(n, p); if (w > 0) c = mix(c, ironCol(n, p, { k, rust: 0, bare: true, seed: 2109 }), w * 0.8); return under(c, n); };
  const ro = Object.assign({ rng: rn, flakes: 0.05, flakeSize: 1.7, cluster: 3, edgePits: true, lifting: true }, lio);
  const T1 = tube3d(f, S, O, s => Cw(lineW(s * PI * 2)), (s, ph) => r * u * (1 + 0.05 * (noise2(s * 16, ph * 1.3, 4) - 0.5)), col,
    { ns: 460, np: 96, ref: () => pnC, ink: 5.5, flake: (pts2, n, p) => rustFlakes(pts2, n, p, ro) + crest(pts2, n, p, lio, 2151) });
  // the stud: across the waist, its ends welded into the two sides
  const bS = B * pinch(0) - r * 0.4;
  tube3d(f, S, O, s => Cw(V.add(C0, V.mul(dB, (s * 2 - 1) * bS))), (s) => r * u * (0.82 + 0.4 * Math.pow(Math.abs(2 * s - 1), 5)) * (1 + 0.04 * Math.sin(s * 9)), (n, s, ph, p) => under(ironCol(n, p, Object.assign({}, io, { seed: 2111, ragged: 0.45 })), n),
    { ns: 60, np: 40, ref: () => pnC, ink: 5, flake: (pts2, n, p) => rustFlakes(pts2, n, p, Object.assign({}, ro, { seed: 2111, ragged: 0.45 })) + crest(pts2, n, p, Object.assign({}, io, { seed: 2111, ragged: 0.45 }), 2153) });
  let stubT = null;
  // the snapped stub of the next link: its end bend threaded through this link's near end (standing on edge,
  // its sides snapped), both its side wires broken off just past the bend (pale crystalline breaks)
  { const E = lineW(PI), up = [0, 1, 0], w2 = up;
    // the stub stands on edge in the vertical plane along the chain: its lower side on the table, its end bend's centre of
    // curvature on this link's (lifted) end wire, so the bend wraps it; its sides snapped 4.5 cm back
    const C2 = V.add([E[0], B + r * 0.2, E[2]], V.mul(dAh, -(A - B))); const line2 = t => { const a = A * sp(Math.cos(t), nE), b = B * sp(Math.sin(t), nE); return V.add(C2, V.add(V.mul(dAh, a), V.mul(w2, b))); };
    const t0 = -1.68, t1 = 1.58;
    const sio = Object.assign({}, io, { seed: 2131, rust: 0.45, dark: 0.34, rustLift: 0.26, ragged: 0.3 });
    const T2 = tube3d(f, S, O, s => Cw(line2(t0 + (t1 - t0) * s)), (s, ph) => r * u * (1 + 0.05 * (noise2(s * 9, ph * 1.3, 6) - 0.5)), (n, s, ph, p) => under(ironCol(n, p, sio), n),
      { ns: 200, np: 56, ref: () => Dw(V.cross(dAh, w2)), noInk: true, flake: (pts2, n, p) => rustFlakes(pts2, n, p, Object.assign({}, ro, sio, { flakes: 0.04, cluster: 3 })) + crest(pts2, n, p, sio, 2155) });
    // its own ink outline, one underlay for the whole stub at its farthest depth (so the link's end wire, where nearer,
    // still runs whole over it); a contact shadow on the link's end wire under the stub's crossing
    S.add(Math.min(...T2.FR.map(F => F.c[2])) - r * u * 1.2, () => tubeInk(f, T2, 6));
    S.add(Math.max(...T2.FR.map(F => F.c[2])) + r * u * 0.5, () => f.raw(crestLine(T2, sio, 2155)));
    stubT = T2;
    for (const [i, sg, sd] of [[0, -1, 2133], [T2.NS, 1, 2135]]) { const bq = breakFace(T2, i, sg, 0.0022 * u, sd), vis = bq.filter(x => x.n[2] > -0.05);
      S.add(T2.FR[i].c[2] + 0.004 * u, () => { inkUnder(f, O, vis, 3.2); for (const qd of vis) { const l = K.lumOf(qd.n), pp = qd.p[0], gn = noise3(pp[0] * 0.5, pp[1] * 0.5, pp[2] * 0.5, sd); qd.col = mix(mix('#2a2c30', '#6a6e74', clamp(l * 1.2 - 0.15)), gn > 0.5 ? '#8a8e94' : '#16181a', Math.abs(gn - 0.5) * 0.9); if (qd.r > 0.75) qd.col = mix(qd.col, '#4a2e1c', 0.65); } fills(f, O, vis); ashGrain(f, O, vis, rn, 0.12, { dark: 0.6, size: 0.7 }); }); } }
  S.flush();
  // the link's crest line, drawn after the scene (the stub crosses it only at its far end, under the link)
  f.raw(`<g ${SO.clipTo(f, (() => { const vv = []; for (let i = 0; i < T1.NS; i += 2) for (let j = 0; j < 24; j++) { const a0 = j / 24 * PI * 2, a1 = (j + 1) / 24 * PI * 2; if (T1.nrm(i, (a0 + a1) / 2)[2] > 0) vv.push(SO.pd([T1.pt(i, a0), T1.pt(i + 2 > T1.NS ? T1.NS : i + 2, a0), T1.pt(i + 2 > T1.NS ? T1.NS : i + 2, a1), T1.pt(i, a1)].map(T1.P))); } return vv.join(' '); })())}>${crestLine(T1, lio, 2151)}</g>`);
  // the contact shadow the stub casts on the link's end wire: a soft dark band just down-right of the stub, clipped to the
  // link's own silhouette (coarse facets of the wire)
  if (stubT) { const sil = []; for (let i = 0; i < 120; i++) for (let j = 0; j < 16; j++) { const t0 = i / 120 * PI * 2, t1 = (i + 1) / 120 * PI * 2, a0 = j / 16 * PI * 2, a1 = (j + 1) / 16 * PI * 2;
      const ring = (t, a) => { const c = lineW(t), tg = V.norm(V.sub(lineW(t + 0.01), lineW(t - 0.01))), nn = V.norm(V.cross(tg, pn)), bb = V.cross(tg, nn); return P(Cw(V.add(c, V.add(V.mul(nn, Math.cos(a) * r), V.mul(bb, Math.sin(a) * r))))); };
      sil.push(SO.pd([ring(t0, a0), ring(t1, a0), ring(t1, a1), ring(t0, a1)])); }
    const mid = stubT.P(stubT.FR[Math.round(stubT.NS / 2)].c), bl = blurF(f, SO.w(5), 'ss');
    const sh = stubT.FR.filter((F, i) => i % 6 === 0).map(F => stubT.P(F.c)).map(([x, y]) => [x + SO.w(9), y + SO.w(11)]);
    f.raw(`<g ${SO.clipTo(f, sil.join(' '))}><path d="${SO.sm(sh, false)}" stroke="#0a0806" stroke-width="${SO.w(16)}" fill="none" opacity="0.6" stroke-linecap="round" filter="url(#${bl})"/></g>`);
    // redraw the stub over its own shadow? no: the stub was drawn in the scene; the shadow only falls on the link where
    // the stub does not cover it (it is offset away from the light)
  }
  // barnacles on the far end's upper outer face: [t round the oval (0 = far end), lean from up toward outward, foot radius m]
  const bs = [[0.05, 0.4, 0.0082], [-0.3, 0.55, 0.006], [0.34, 0.5, 0.0055], [-0.1, 0.9, 0.0042], [0.21, 0.1, 0.0038], [0.56, 0.65, 0.0034], [-0.52, 0.3, 0.0031], [0.15, 0.8, 0.0028], [-0.22, 0.12, 0.0025], [0.72, 0.4, 0.0026], [-0.7, 0.6, 0.0022], [0.45, 0.95, 0.002], [-0.4, 0.95, 0.0024], [0.9, 0.7, 0.0018]];
  const SEAM = SO.mat('#7c827c', 'matte', { lit: '#b8bcb2', shade: '#2c302c' });
  // the calcareous film the barnacles sit in: a dull grey-green crust on the far end's upper face, ragged edged
  { const T = 70, up = [], dn = []; for (let i = 0; i <= T; i++) { const t = -0.95 + 1.95 * i / T, e = Math.sin(PI * i / T), c = lineW(t), out = V.norm(V.sub(V.sub(c, C0), V.mul(pn, V.dot(V.sub(c, C0), pn)))), upn = pn[1] > 0 ? pn : V.mul(pn, -1);
      const w0 = (0.3 + 0.7 * e) * (0.75 + 0.5 * noise2(t * 6, 1, 2161)), a0 = -0.25 * w0, a1 = 0.95 * w0;
      const ring = a => V.add(c, V.mul(V.norm(V.add(V.mul(upn, Math.cos(a * 1.2)), V.mul(out, Math.sin(a * 1.2)))), r * 1.02));
      up.push(P(Cw(ring(a0)))); dn.push(P(Cw(ring(a1)))); }
    const d = SO.sm([...up, ...dn.reverse()]); f.raw(`<path d="${d}" fill="#5e645c" opacity="0.7"/><g ${SO.clipTo(f, d)}><path d="${d}" fill="none" stroke="#2a2e28" stroke-width="${SO.w(3)}" opacity="0.6"/></g>`); }
  const items = bs.map(([t, lean, rb], i) => { const c = lineW(t), out = V.norm(V.sub(V.sub(c, C0), V.mul(pn, V.dot(V.sub(c, C0), pn)))), up = pn[1] > 0 ? pn : V.mul(pn, -1);
    const nW = V.norm(V.add(V.mul(up, 1 - lean * 0.7), V.mul(out, lean))), base = V.add(c, V.mul(nW, r * 0.92)); return { base: Cw(base), a: Dw(nW), rb: rb * u, i }; });
  items.sort((x, y) => x.base[2] - y.base[2]).forEach(b => f.raw(barnacle3(P, b.base, b.a, b.rb, 2120 + b.i, SEAM)));
  return { noFx: true };
} });

// a soft fractal mottle laid over a clip path d (soot, film, bloom): dark specks (cols dk) and pale specks (lt), each
// [r, g, b] 0..1; freq: noise per px; op: opacity of each. Returns svg.
function mottle(f, d, bb, o = {}) { const id = `rlo2mt${f.o.seed}_${(f._rlo2mt = (f._rlo2mt || 0) + 1)}`, dk = o.dk || [0.05, 0.04, 0.03], lt = o.lt || [0.7, 0.66, 0.6];
  f.defs.push(`<filter id="${id}a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${o.freq || 0.05}" numOctaves="${o.oct || 3}" seed="${o.seed || 3}"/><feColorMatrix values="0 0 0 0 ${dk[0]}  0 0 0 0 ${dk[1]}  0 0 0 0 ${dk[2]}  0 0 0 ${-(o.ka || 3)} ${o.kb || 1.6}"/></filter>`);
  f.defs.push(`<filter id="${id}b" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${o.freq || 0.05}" numOctaves="${o.oct || 3}" seed="${(o.seed || 3) + 17}"/><feColorMatrix values="0 0 0 0 ${lt[0]}  0 0 0 0 ${lt[1]}  0 0 0 0 ${lt[2]}  0 0 0 ${-(o.ka || 3)} ${o.kb || 1.6}"/></filter>`);
  const R = `x="${f1(bb[0])}" y="${f1(bb[1])}" width="${f1(bb[2] - bb[0])}" height="${f1(bb[3] - bb[1])}"`;
  return `<g ${SO.clipTo(f, d)}><rect ${R} filter="url(#${id}a)" opacity="${o.opD ?? 0.5}"/><rect ${R} filter="url(#${id}b)" opacity="${o.opL ?? 0.25}"/></g>`; }

// ---- SMOKED GLASS (Common: every hero begins each fight with 1 Dodge). A palm-sized disc of soot-blackened glass in a
// lead rim, a thumb's wipe cleared through the soot, a chip out of its edge where the lead tore, a leather thong through
// a loop on the rim. Eye rule (house rule: a round lens is a ring-round-a-centre risk): it lies flat and is seen at a
// slant, so it is an ellipse leaning across the square; the rim is broken at the chip, and the glass is split into two
// fields (the rubbed-clean half pale with the room's light, the sooted half dark), so no dark pupil in a pale ring reads.
// 3D (rule 7): world metres, x right, y up, z toward the camera. Glass 6.2 cm across, 3 mm thick, lying flat on the
// table; a lead came (an H-section rim, 7 mm tall over the glass's edge, 6 mm across) wraps its edge, its centre line
// on the glass's edge circle; the came is torn away for 32 degrees at the chip (its last 3 cm each side squashed into a
// flat pointed flap, splayed out off the glass), where a conchoidal bite 6 mm deep is out of the glass (a shallow scar 4.5 mm in on the
// top face with ripple ridges, the bitten edge inked). A small lead loop (1.6 mm wire, 9 mm across) stands off the rim at the
// far left, lying flat on the table; a 2.4 mm round leather thong is hitched round its outer wire, both strands rising
// over the wire and lying in low curves on the table (the short tail back, the long tail curling toward us), each with a
// faint contact shadow. Camera tilt 42, roll -26 (the picture
// leaned), yaw 0.
// Glass: the soot a matte grey-black film with uneven density (thickest toward the rim); the left half of the disc rubbed
// clean by a thumb, bounded by a wavering edge running rim to rim, its glass glossy so it mirrors the room's pale sky in
// a soft gradient with one hard window glint, dragged through with thin soot streaks along the rubbing (each its own
// width and length); soot pushed into a low ridge along the rubbed field's wavering edge, smudged across it both ways. Lead: dull blue-grey, soft broken tone, a pale lit arris, white oxide bloom in the channel.
// Anchors: every part placed on the disc's frame (centre, radius, angle); the rubbed field's edge in disc coordinates;
// the chip at the rim's gap; the loop at its angle on the rim; the thong through the loop's measured centre, then on the
// table plane.
// Layers: thong (on the table) > glass face (soot, edge soot, mottle, ridge, rubbed field, streaks, glint, sheen) > chip
// facets > came and loop (one depth-sorted scene).
def('rl_smoked_glass', { size: 0.1, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(2201), pose = { yaw: 0, tilt: 66, roll: -12 }, { Cw, Dw } = camOf(u, pose), O = q(0.004, 0.024), P = p => [O[0] + p[0], O[1] + p[1]];
  const R = 0.031, th = 0.0015, cH = 0.0029, cW = 0.0023, C0 = [0, cH, 0];
  const D = (a, rr, h = 0) => [C0[0] + Math.cos(a) * rr, C0[1] + h, C0[2] + Math.sin(a) * rr];
  const aChip = 0.35, chipW = 0.085, aLoop = PI + 0.25, lr = 0.0036;
  const dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  // the glass's outline: the edge circle with the chip bitten out of it (a scalloped conchoidal notch)
  const notch = a => { const x = dA(a, aChip) / (chipW * 1.8); return Math.abs(x) < 1 ? 0.0042 * Math.pow(1 - x * x, 0.6) * (0.9 + 0.1 * Math.sin(a * 37)) : 0; };
  const faceP = Array.from({ length: 240 }, (_, i) => { const a = i / 240 * PI * 2; return P(Cw(D(a, R - notch(a), th))); });
  const faceD = SO.pd(faceP), bb = K.E.bbox(faceP);
  // ---- the thong under everything near the loop: through the loop (its centre lc), short tail and long tail on the table
  // the loop lies flat on the table off the rim (its plane level); the thong is hitched round its outer wire: both
  // strands rise over the wire and drop to the table, then lie in low curves (the long tail curling toward us)
  const lc = D(aLoop, R + cW + lr * 0.85, 0.0009 - cH), out = [Math.cos(aLoop), 0, Math.sin(aLoop)], side = [-Math.sin(aLoop), 0, Math.cos(aLoop)];
  const T0 = 0.0012, THONG = SO.mat('#3a2618', 'matte', { lit: '#6e5038', shade: '#120a04' }), Lc = (dx, h, dz) => [lc[0] + dx, h, lc[2] + dz];
  const longT = [Lc(0.0015, 0.0012, 0.0016), Lc(-lr * 0.95, 0.0031, 0.0012), Lc(-lr - 0.004, T0, 0.0018), Lc(-0.013, T0, 0.006), Lc(-0.017, T0, 0.016), Lc(-0.012, T0, 0.026), Lc(-0.002, T0, 0.031)];
  const shortT = [Lc(0.0015, 0.0012, -0.0016), Lc(-lr * 0.95, 0.0031, -0.0014), Lc(-lr - 0.004, T0, -0.0024), Lc(-0.011, T0, -0.006), Lc(-0.016, T0, -0.011)];
  // their faint contact shadows on the table (down-right of each strand, soft)
  { let g = ''; for (const pts of [longT, shortT]) { const c = crPath(pts.slice(2), 8).map(pp => P(Cw([pp[0] + 0.0012, 0, pp[2] + 0.0012]))); g += `<path d="${SO.sm(c, false)}" stroke="#0c0806" stroke-width="${SO.w(9)}" fill="none" stroke-linecap="round" opacity="0.4"/>`; }
    f.raw(`<g filter="url(#${blurF(f, SO.w(2.2), 'th')})">${g}</g>`); }
  const thongS = scene();
  const thongs = [[longT, 2203], [shortT, 2207]].map(([pts, sd]) => { const c = arcOf(crPath(pts, 12)), C = s => Cw(c.at(s));
    return tube3d(f, thongS, O, C, (s, ph) => 0.0012 * u * (1 + 0.1 * (noise2(s * 26, ph, sd) - 0.5)), (n, s, ph, p) => leatherCol(n, p, { k: 1 / (0.0025 * u), seed: sd, m: THONG }), { ns: 140, np: 20, ref: () => Dw([0, 1, 0]), ink: 3.2 }); });
  thongS.flush();
  // cut ends of the thong (paler flesh side)
  for (const T of thongs) { const i = T.NS, ring = Array.from({ length: 16 }, (_, j) => T.P(T.pt(i, j / 16 * PI * 2))); if (T.FR[i].T[2] > -0.2) f.raw(`<path d="${SO.pd(ring)}" fill="#a07a56" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }
  // ---- the glass face
  f.raw(`<path d="${faceD}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>`);
  // soot: matte brown-black, denser toward the far side where the flame licked
  { const gid = `rlo2sg${f.o.seed}`, far = P(Cw(D(-PI / 2, R))), near = P(Cw(D(PI / 2, R)));
    f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(far[0])}" y1="${f1(far[1])}" x2="${f1(near[0])}" y2="${f1(near[1])}"><stop offset="0" stop-color="#202228"/><stop offset="0.5" stop-color="#2e3038"/><stop offset="1" stop-color="#3c3e46"/></linearGradient>`);
    f.raw(`<path d="${faceD}" fill="url(#${gid})"/>`);
    // soot gathers thick toward the edge (the flame's lick dies there): a dark soft band inside the outline
    f.raw(`<g ${SO.clipTo(f, faceD)}><path d="${faceD}" fill="none" stroke="#2a241e" stroke-width="${SO.w(22)}" opacity="0.55" filter="url(#${blurF(f, SO.w(7), 'se')})"/></g>`);
    f.raw(mottle(f, faceD, bb, { freq: 0.06, seed: 2211, dk: [0.03, 0.025, 0.02], lt: [0.4, 0.34, 0.28], opD: 0.55, opL: 0.22 })); }
  // the wipe: the near-left half of the glass rubbed with a thumb, a field (never a figure) bounded by a wavering edge that
  // runs rim to rim across the disc; inside it clean glass mirroring the room (pale toward the key, dark toward the
  // right), dragged through with soot streaks along the rubbing, each its own width, length and density; soot pushed into
  // a low ridge along the field's edge
  const toS = ([x, z]) => P(Cw([C0[0] + x, C0[1] + th, C0[2] + z])), toS0 = (a, rr) => P(Cw(D(a, rr, th)));
  const bnd = Array.from({ length: 41 }, (_, i) => { const t = i / 40, d = (-1.25 + 2.5 * t) * R, w = ((noise2(t * 5, 3, 2241) - 0.5) * 0.26 + (noise2(t * 13, 5, 2242) - 0.5) * 0.1) * R - 0.08 * R; return [d * 0.707 - w * 0.707, d * 0.707 + w * 0.707]; });
  const dragDir = [0.707, 0.707], dragN = [-0.707, 0.707];
  const field = [...bnd, [-1.8 * R, 1.8 * R]];
  const wipeD = SO.sm(field.map(toS));
  { const cid = SO.clipTo(f, faceD), gid = `rlo2wg${f.o.seed}`, a = toS([-0.7 * R, -0.2 * R]), b = toS([0.1 * R, 0.9 * R]);
    f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"><stop offset="0" stop-color="#7a828c"/><stop offset="0.45" stop-color="#626a74"/><stop offset="1" stop-color="#454b54"/></linearGradient>`);
    f.raw(`<g ${cid}><path d="${SO.sm(bnd.map(toS), false)}" fill="none" stroke="#14100c" stroke-width="${SO.w(9)}" opacity="0.75" stroke-linecap="round" filter="url(#${blurF(f, SO.w(2.2), 'wr')})"/><path d="${wipeD}" fill="url(#${gid})"/><path d="${SO.sm(bnd.map(toS), false)}" fill="none" stroke="#6a6a72" stroke-width="${SO.w(2.2)}" opacity="0.7" stroke-linecap="round" transform="translate(${SO.w(2.5)},0)"/>`);
    // soot streaks dragged along the rubbing inside the field: [offset from the edge (R), start, end (along, R), width, opacity]
    let st = ''; const sk = [[0.1, -1.3, 0.9, 5, 0.55], [0.26, -1.2, 0.3, 2.2, 0.5], [0.4, -0.6, 1.2, 3.4, 0.4], [0.62, -1.3, -0.1, 1.6, 0.45], [0.75, 0.1, 1.3, 2.6, 0.35], [0.95, -0.9, 0.6, 1.4, 0.3], [1.2, -1.2, 1.2, 4, 0.25]];
    const mid = [(bnd[0][0] + bnd[40][0]) / 2, (bnd[0][1] + bnd[40][1]) / 2];
    for (const [o0, t0, t1, w, op] of sk) { const pts = []; for (let i = 0; i <= 20; i++) { const t = (t0 + (t1 - t0) * i / 20) * R, wob = (noise2(i * 0.3, o0 * 7, 2243) - 0.5) * 0.06 * R; pts.push(toS([mid[0] + dragDir[0] * t + dragN[0] * (o0 * R + wob), mid[1] + dragDir[1] * t + dragN[1] * (o0 * R + wob)])); }
      st += `<path d="${SO.sm(pts, false)}" stroke="#4a4a50" stroke-width="${SO.w(w)}" fill="none" opacity="${op}" stroke-linecap="round" filter="url(#${blurF(f, SO.w(0.8), 'ws')})"/>`; }
    // smudges across the field's edge: pale smears of half-rubbed soot pushed out into the soot, and dark soot tongues
    // dragged back into the clean glass, each its own length, width and place along the edge
    { const rs = K.rngOf(2245); for (let k2 = 0; k2 < 11; k2++) { const j = Math.floor(2 + rs() * 36), b0 = bnd[j], outS = k2 % 2 ? 1 : -1, len = (0.12 + rs() * 0.22) * R, wd = 2 + rs() * 5, skew = (rs() - 0.5) * 0.5;
        const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8, d = outS * len * t; return toS([b0[0] - d * (0.95) + dragDir[0] * (skew * len * t + (rs() - 0.5) * 0.01 * R), b0[1] + d * 0.3 + dragDir[1] * skew * len * t]); });
        st += `<path d="${SO.sm(pts, false)}" stroke="${outS > 0 ? '#6e7078' : '#1a1816'}" stroke-width="${SO.w(wd)}" fill="none" opacity="${f1((0.35 + rs() * 0.25) * 100) / 100}" stroke-linecap="round" filter="url(#${blurF(f, SO.w(1.6), 'sm')})"/>`; } }
    // the room's reflection on the clean glass: one diagonal pale streak (soft edges, a brighter core), lying in the
    // clean half parallel to the wipe
    { const st0 = [-0.95 * R, -0.42 * R], st1 = [0.28 * R, 0.78 * R], pts = Array.from({ length: 12 }, (_, i) => { const t = i / 11; return toS([st0[0] + (st1[0] - st0[0]) * t, st0[1] + (st1[1] - st0[1]) * t]); });
      st += `<path d="${SO.sm(pts, false)}" stroke="#b8c0ca" stroke-width="${SO.w(13)}" fill="none" opacity="0.55" stroke-linecap="round" filter="url(#${blurF(f, SO.w(3), 'gs')})"/><path d="${SO.sm(pts.slice(2, 9), false)}" stroke="#dfe5ec" stroke-width="${SO.w(3.2)}" fill="none" opacity="0.8" stroke-linecap="round"/>`; }
    f.raw(st + '</g>'); }
  // a faint sheen of the room over the matte soot on the side toward the key (soft, broad)
  { const a = toS([-R * 0.5, -R * 0.6]), bl = blurF(f, SO.w(16), 'sh'); f.raw(`<g ${SO.clipTo(f, faceD)}><ellipse cx="${f1(a[0])}" cy="${f1(a[1])}" rx="${f1((bb[2] - bb[0]) * 0.2)}" ry="${f1((bb[3] - bb[1]) * 0.22)}" fill="#8a8680" opacity="0.16" filter="url(#${bl})"/></g>`); }
  // ---- the chip: a plain broken glass edge where the came tore away: the bitten outline inked, the glass's 1.5 mm
  // broken thickness a thin pale line along it (lit where it faces the key)
  { const aa = Array.from({ length: 25 }, (_, i) => aChip - chipW * 1.8 + 3.6 * chipW * i / 24), edge = aa.map(a => toS0(a, R - notch(a))), lo = aa.map(a => P(Cw(D(a, R - notch(a) + 0.0003, -th))));
    f.raw(`<path d="${SO.sm([...edge, ...lo.slice().reverse()])}" fill="#7a808a" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><path d="${SO.sm(edge.slice(3, 22), false)}" stroke="#c4cad2" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.7"/>`); }
  // ---- the came (lead rim) and the loop: one depth-sorted scene
  const S = scene(), k = 1 / (0.006 * u);
  const LEADP = { smooth: true, specAt: 0.97, sky: '#4a525c', sky2: '#5c646e', mid: '#343a42', hor: '#101216', gnd: '#20242a', gnd2: '#282c32', spec: '#8a929c' };
  const lead = (n, p, sd) => { const l = K.lumOf(n); let c = mix(envCol(n, LEADP), l > 0.5 ? mix('#343a44', '#58606c', (l - 0.5) * 2) : mix('#0e1014', '#343a44', l * 2), 0.85);
    const g = noise3(p[0] * k, p[1] * k, p[2] * k, sd), bl = noise3(p[0] * k * 2.6, p[1] * k * 2.6, p[2] * k * 2.6, sd + 3);
    const pt = noise3(p[0] * k * 0.35, p[1] * k * 0.35, p[2] * k * 0.35, sd + 9); c = mix(c, g > 0.5 ? '#5a6068' : '#0c0e10', Math.abs(g - 0.5) * 0.35); c = mix(c, pt > 0.5 ? '#4e545c' : '#16181c', Math.abs(pt - 0.5) * 0.7); if (bl > 0.72) c = mix(c, '#7a7e7c', (bl - 0.72) * 1.2); return c; };
  const a0 = aChip + chipW, a1 = aChip - chipW + PI * 2;
    // the came's section: an H (two flanges either side of the glass, a heart between), each end torn: squashed flat and
  // splayed out from the glass over its last 2.5 cm
  const tear = s => { const e = Math.min(s, 1 - s) / 0.012; return e < 1 ? Math.pow(1 - e, 0.8) : 0; };
  const cameR = (s, ph) => { const c = Math.cos(ph), sn = Math.sin(ph), tr = tear(s), w = cW * (1 + 0.55 * tr), h = cH * (1 - 0.6 * tr);
    const sq = Math.pow(Math.pow(Math.abs(c) / w, 4) + Math.pow(Math.abs(sn) / h, 4), -0.25), waist = 1 - 0.16 * Math.exp(-Math.pow(c / 0.35, 2)) * (Math.abs(sn) > 0.5 ? 1 : 0);
    const e2 = Math.min(s, 1 - s) / 0.002, pinch = e2 < 1 ? 0.8 + 0.2 * e2 : 1; return sq * waist * pinch * (1 + 0.07 * (noise2(s * 40, ph, 2231) - 0.5)) * (1 + 0.55 * tr * (noise2(ph * 2.5, s * 300, 2237) - 0.5) * 2) * u; };
  const cameT = tube3d(f, S, O, s => Cw(D(a0 + (a1 - a0) * s, R + 0.0004 + 0.001 * Math.pow(tear(s), 1.4), -0.0006 * tear(s))), cameR, (n, s, ph, p) => lead(n, p, 2233), { ns: 320, np: 48, ref: () => Dw([0, 1, 0]), ink: 4.6,
    });
  // the loop: a ring of lead wire cast on the rim at aLoop, lying flat on the table
  tube3d(f, S, O, s => { const t = s * PI * 2; return Cw(V.add(lc, V.add(V.mul(out, Math.cos(t) * lr), V.mul(side, Math.sin(t) * lr)))); }, () => 0.0009 * u, (n, s, ph, p) => lead(n, p, 2235), { ns: 60, np: 14, ref: () => Dw([0, 1, 0]), ink: 2.6 });
  S.flush();
  // soft dents in the lead: shallow dishes (a shaded upper-left wall, a dull lit lower-right one), each its own size
  { const rd = K.rngOf(2261); let g = ''; for (let m2 = 0; m2 < 7; m2++) { const i = Math.floor(cameT.NS * (0.08 + 0.84 * rd())), ph = PI * (0.3 + 0.9 * rd()), n = cameT.nrm(i, ph); if (n[2] < 0.3) continue; const c = cameT.P(cameT.pt(i, ph)), rr = SO.w(5 + 5 * rd());
      g += `<ellipse cx="${f1(c[0] - rr * 0.2)}" cy="${f1(c[1] - rr * 0.2)}" rx="${f1(rr)}" ry="${f1(rr * 0.6)}" fill="#050608" opacity="0.35"/><ellipse cx="${f1(c[0] + rr * 0.25)}" cy="${f1(c[1] + rr * 0.2)}" rx="${f1(rr * 0.6)}" ry="${f1(rr * 0.35)}" fill="#7a828c" opacity="0.3"/>`; }
    const vq = []; for (let i = 0; i < cameT.NS; i += 2) for (let j = 0; j < 24; j++) { const b0 = j / 24 * PI * 2, b1 = (j + 1) / 24 * PI * 2; if (cameT.nrm(i, (b0 + b1) / 2)[2] > 0) vq.push(SO.pd([cameT.pt(i, b0), cameT.pt(i + 2, b0), cameT.pt(i + 2, b1), cameT.pt(i, b1)].map(cameT.P))); }
    f.raw(`<g ${SO.clipTo(f, vq.join(' '))}><g filter="url(#${blurF(f, SO.w(1.2), 'dt')})">${g}</g></g>`); }
  // the came's inner flange lapping over the glass: a dark shadow line on the glass just inside it, and the flange's
  // lit lip (dull) along its inner edge
  { const run = (rr, h) => Array.from({ length: 120 }, (_, i) => toS0(a0 + (a1 - a0) * (0.03 + 0.94 * i / 119), rr)).map(p => p);
    const inE = run(R - cW * 0.92), sh = run(R - cW * 1.35);
    f.raw(`<g ${SO.clipTo(f, faceD)}><path d="${SO.sm(sh, false)}" stroke="#08080a" stroke-width="${SO.w(4)}" fill="none" opacity="0.55" filter="url(#${blurF(f, SO.w(1.2), 'cl')})"/></g><path d="${SO.sm(inE, false)}" stroke="#1a1c20" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.8"/>`); }
  return { noFx: true };
} });

// ---- BLACK PEARL (Uncommon: every hero begins each fight with Regen 2). A black pearl fresh from the oyster: the rough
// oyster lies behind it with its valves just gaping, a lip of nacre showing in the gape, the pearl on the table against
// the lower valve's lip. Eye rule (house rule: a pearl is a ring-round-a-centre risk): the pearl is lit as a mirror ball
// (peacock bands by the reflected ray's height: violet-grey sky over its upper half, green at the horizon across its
// middle, deep violet below), so its tones run in bands across it, never in rings; one small hard glint up toward the key; the oyster
// behind is a frilled grey mass, never a ring round it.
// 3D (rule 7): world metres, x right, y up, z toward the camera. The oyster: 8 cm long, 5.5 cm wide, a teardrop with its
// beak (the hinge) back-left and its broad lip front-right, its outline wavering and frilled; the lower valve a cup
// 1.6 cm deep sitting on the table, the upper valve a lumpy dome 1.1 cm high whose outer third is stepped in five frilled
// growth lamellae (each a terrace with a pale lip and a broken dark undercut, each its own width round the shell), swung
// up 6.5 degrees about the hinge, so a dark gape opens along
// the lip with the nacre of both valves showing in it. The pearl: 2.2 cm, a little off-round (squashed 6% top to
// bottom), resting on the table touching the lower valve's lip at the front right. Camera tilt 27, roll 8.
// Shell: chalky grey with purple-brown blotches (noise on its surface, never radial ribs), paler on the lamellae lips, a
// fleck grain; nacre a
// pale silver with a faint rose and green sheen. Pearl: dark charcoal with a peacock (green-violet) cast, by reflection.
// Anchors: both valves from one outline in the oyster's own frame (axis from beak to lip); the upper valve's rim sits on
// the lower valve's rim and turns about the beak; the gape between the two rims' front arcs; the pearl's centre from the
// lower valve's lip point (one pearl radius out along the axis, at the table plus its radius).
// Layers: lower valve's outer wall > gape (dark) and both nacre lips > upper valve (stepped dome) > shell grain > pearl.
def('rl_black_pearl', { size: 0.1, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(2301), pose = { yaw: 0, tilt: 27, roll: 8 }, { Cw, Dw } = camOf(u, pose), O = q(0.0, 0.02), P = p => [O[0] + p[0], O[1] + p[1]];
  const yo = -34 * PI / 180, AX = [Math.cos(yo), 0, -Math.sin(yo)], BX = [Math.sin(yo), 0, Math.cos(yo)], UP = [0, 1, 0], CEN = [-0.014, 0, -0.008];
  // the outline in the oyster's frame: (a along the axis, b across), the beak at theta = PI, frilled
  const shp = th => { const cs = Math.cos(th), sn = Math.sin(th), k = 1 + 0.2 * (noise2(cs * 0.9 + 3, sn * 0.9 + 3, 2303) - 0.5) * 2 + 0.035 * (noise2(cs * 7 + 9, sn * 7 + 9, 2304) - 0.5) * 2 + 0.02 * (noise2(cs * 20 + 5, sn * 20 + 5, 2306) - 0.5) * 2; const c = Math.cos(th);
    return [c * 0.04 * k, Math.sin(th) * 0.029 * (0.45 + 0.55 * Math.pow((1 + c) / 2, 0.45)) * k]; };
  const Dl = 0.016, Du = 0.011, gape = 6.5 * PI / 180, beak = V.add(CEN, V.mul(AX, -0.04));
  const at = (a, b, y) => V.add(CEN, V.add(V.mul(AX, a), V.add(V.mul(BX, b), [0, y, 0])));
  const lowF = (rho, th) => { const [a, b] = shp(th); return at(a * rho, b * rho, Dl - Dl * Math.pow(Math.max(0, 1 - rho * rho), 0.55)); };
  const rhoK = [0.6, 0.71, 0.8, 0.88, 0.95].map((r0, i) => th => r0 + 0.035 * (noise2(Math.cos(th) * 1.4 + i * 3, Math.sin(th) * 1.4 + i, 2305) - 0.5) * 2);
  const terr = (rho, th) => rhoK.reduce((s, rk, i) => s + 0.0012 * (1 - sstep(clamp((rho - rk(th)) / 0.025 + 0.5))), 0) + 0.0042 * (fbm3(Math.cos(th) * rho * 3, Math.sin(th) * rho * 3, 0.5, 2313) - 0.5) * (1 - rho * rho);
  const upRaw = (rho, th) => { const [a, b] = shp(th); return at(a * rho * 1.01, b * rho * 1.01, Dl + Du * Math.pow(Math.max(0, 1 - rho * rho), 0.7) + terr(rho, th) - 0.0065 * 0 ); };
  const turnUp = p => V.add(beak, rotAx(V.sub(p, beak), BX, gape));   // the lip rises (rotation about the hinge axis)
  const upF = (rho, th) => turnUp(upRaw(rho, th));
  // shell colour: matte, chalky grey with purple-brown radial streaks, pale on the lamellae lips
  const SH = [[0, '#100c0e'], [0.25, '#2a2226'], [0.5, '#4a4044'], [0.72, '#6e6462'], [0.9, '#948a82'], [1, '#b4ac9e']];
  const shellCol = (n, rho, th, p, lipK) => { const l = K.lumOf(n); let c = ramp(SH, clamp(l * 0.86));
    const st = noise3(p[0] * 0.03, p[1] * 0.03, p[2] * 0.03, 2307) * 0.7 + noise3(p[0] * 0.09, p[1] * 0.09, p[2] * 0.09, 2308) * 0.3; c = mix(c, '#3a2230', clamp((st - 0.5) * 2.6) * 0.65);
    const lump = noise3(p[0] * 0.025, p[1] * 0.025, p[2] * 0.025, 2315); c = mix(c, lump > 0.5 ? '#a49a8e' : '#1e1a1c', Math.abs(lump - 0.5) * 0.5); const ch = noise3(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05, 2309); if (ch > 0.62) c = mix(c, '#b4aea2', (ch - 0.62) * 1.4 * l);
    if (lipK > 0) c = mix(c, l > 0.5 ? '#c8c2b6' : '#6a6460', lipK * 0.45); return c; };
  // ---- the lower valve's outer wall (seen below the upper valve's rim on the near side)
  const lowS = psurf((rho, th) => Cw(lowF(rho, th)), 0.55, 1, 0, PI * 2, 14, 140, () => '#000');
  for (const qd of lowS.quads) { const pc = lowF(qd.a, qd.b), out = V.sub(pc, at(0, 0, Dl)); if (V.dot(qd.n, Dw([out[0], out[1] - 0.02, out[2]])) < 0) qd.n = V.mul(qd.n, -1); qd.col = shellCol(qd.n, qd.a, qd.b, qd.p[0], 0); }
  const lowV = lowS.quads.filter(qd => qd.n[2] > 0); inkUnder(f, O, lowV, 5.5); fills(f, O, lowV);
  // ---- the gape: dark between the lower rim and the turned-up upper rim along the front, both nacre lips
  { const front = Array.from({ length: 61 }, (_, i) => -1.75 + 3.5 * i / 60), lo = front.map(th => P(Cw(lowF(1, th)))), hi = front.map(th => P(Cw(upF(1, th))));
    f.raw(`<path d="${SO.sm([...lo, ...hi.slice().reverse()])}" fill="#100c0e" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
    const loIn = front.map(th => P(Cw(lowF(0.94, th)))), hiIn = front.map(th => P(Cw(V.add(upF(0.95, th), [0, -0.0016, 0]))));
    const nac = (pts, sd) => { const gid = `rlo2nc${f.o.seed}_${sd}`, a = pts[0], b = pts[pts.length - 1];
      f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"><stop offset="0" stop-color="#8a8a96"/><stop offset="0.3" stop-color="#d8d0d6"/><stop offset="0.5" stop-color="#c8d8d0"/><stop offset="0.7" stop-color="#e8dcd8"/><stop offset="1" stop-color="#9a98a4"/></linearGradient>`); return gid; };
    const g1 = nac(lo, 1), g2 = nac(hi, 2);
    f.raw(`<path d="${SO.sm([...lo, ...loIn.slice().reverse()])}" fill="url(#${g1})" stroke="${INK}" stroke-width="${SO.w(1.4)}"/><path d="${SO.sm([...hi, ...hiIn.slice().reverse()])}" fill="url(#${g2})" opacity="0.9"/>`); }
  // ---- the upper valve: a stepped dome; the lamellae lips pale
  const upS = psurf((rho, th) => Cw(upF(rho, th)), 0.02, 1, 0, PI * 2, 220, 300, () => '#000');
  for (const qd of upS.quads) { if (qd.n[1] > 0 && qd.n[2] < 0.2) {} const pc = upF(qd.a, qd.b), nn = V.norm(qd.n); if (V.dot(nn, Dw([0, 1, 0])) < 0) qd.n = V.mul(qd.n, -1);
    const lipK = rhoK.reduce((s, rk) => Math.max(s, sstep(clamp(1 - Math.abs(qd.a - rk(qd.b)) / 0.03))), 0); qd.col = shellCol(qd.n, qd.a, qd.b, qd.p[0], clamp(lipK)); }
  const upV = upS.quads.filter(qd => qd.n[2] > 0); inkUnder(f, O, upV, 5.5); fills(f, O, upV, { blur: SO.w(0.9) });
  // the lamellae's frilled edges: a dark undercut line just outside each terrace lip, broken, each its own length
  { let g = ''; rhoK.forEach((rk, i) => { let run = []; for (let j = 0; j <= 160; j++) { const th = j / 160 * PI * 2, on = noise2(th * 4, i * 5, 2311) > 0.48; const p3 = Cw(upF(rk(th) + 0.02, th)), n = upS.nrm(rk(th) + 0.02, th);
      if (on && (n[2] > 0 || V.dot(n, Dw([0, 1, 0])) > 0)) run.push(P(p3)); else { if (run.length > 3) g += `<path d="${SO.sm(run, false)}" stroke="#1a1416" stroke-width="${SO.w(1.4 + i * 0.3)}" fill="none" opacity="${0.25 + i * 0.1}" stroke-linecap="round"/>`; run = []; } }
    if (run.length > 3) g += `<path d="${SO.sm(run, false)}" stroke="#1a1416" stroke-width="${SO.w(1.6 + i * 0.25)}" fill="none" opacity="0.6" stroke-linecap="round"/>`; });
    f.raw(`<g ${SO.clipTo(f, upV.map(qd => SO.pd(qd.p.map(P))).join(' '))}>${g}</g>`); }
  ashGrain(f, O, upV.concat(lowV), rn, 0.012, { dark: 0.4, size: 0.8 });
  // ---- the pearl: a mirror ball in a dark peacock palette, a little squashed, on the table against the lip
  const rp = 0.011, lip = lowF(1, 0.15), pc = V.add(V.add(lip, V.mul(AX, rp * 0.92)), [0, rp * 0.94 - lip[1], 0]);
  const PRL = { smooth: true, specAt: 0.94, sky: '#7c7a90', sky2: '#b8b6c6', mid: '#3a3a4a', hor: '#08080c', gnd: '#1a2a26', gnd2: '#263a34', spec: '#ffffff' };
  const sph = psurf((a, b) => Cw(V.add(pc, [rp * Math.cos(a) * Math.sin(b), rp * 0.94 * Math.cos(b), rp * Math.sin(a) * Math.sin(b)])), 0, PI * 2, 0, PI, 120, 80, () => '#000');
  // the pearl's lustre: a dark charcoal body, the sky mirrored softly over its upper half (no hard horizon band), a violet
  // and green iridescence where its surface turns away (fresnel), a faint green bounce from below, one hard glint
  const HV = V.norm(V.add(K.L3, [0, 0, 1]));
  for (const qd of sph.quads) { if (V.dot(qd.n, V.sub(V.mul(qd.p.reduce((s, p) => V.add(s, p), [0, 0, 0]), 0.25), Cw(pc))) < 0) qd.n = V.mul(qd.n, -1);
    const n = V.norm(qd.n), l = K.lumOf(n), r = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1], e = -r[1];
    // peacock bands by the reflected view ray's height: violet-grey sky above, green at the room's horizon, deep violet
    // below; the lit half lifted; the fresnel edge iridescent; one small hard glint
    let c = mix('#1a1a22', '#4a4a5a', clamp(l * 1.15)); const band = e;
    c = mix(c, band > 0.3 ? mix('#5a5274', '#a8a2c0', clamp((band - 0.3) / 0.5)) : band > -0.05 ? mix('#2a4a40', '#5a5274', clamp((band + 0.05) / 0.35)) : mix('#1c1426', '#2a4a40', clamp((band + 0.6) / 0.55)), 0.6);
    const fr = Math.pow(1 - Math.abs(n[2]), 2.2); c = mix(c, n[0] + n[1] * 0.4 > 0 ? '#3e6a56' : '#6e5a96', fr * 0.55);
    const sp = V.dot(n, HV); if (sp > 0.985) c = mix(c, '#ffffff', clamp((sp - 0.985) / 0.008)); qd.col = c; }
  const sv = sph.quads.filter(qd => qd.n[2] > 0); inkUnder(f, O, sv, 5); mesh(f, O, sv, { noInk: true, blur: SO.w(1.2) });
  return { noFx: true };
} });

// ---- CRACKED HOURGLASS (Common: every hero draws 1 more card on the first round). An hourglass fallen on its side: two
// turned oak end plates, three turned spindles, the glass between them; the near bulb cracked, its sand running out
// through the crack into a small heap on the table. Lying down keeps it apart from the Doom status's upright glass.
// 3D (rule 7): world metres, x right, y up, z toward the camera. The hourglass is 12.4 cm long: end plates 7.2 cm across
// and 1.2 cm thick (a chamfered edge and a turned bead on the outer face), the glass 10 cm long (bulbs 5.2 cm across,
// the waist 0.8 cm), three spindles 1.1 cm thick at 2.9 cm from the axis (a bead and cove at each end, a swelling in the
// middle). It lies on its plates' rims, the axis level at 3.6 cm and turned 28 degrees (the right end farther away);
// it is rolled 40 degrees about its axis so no spindle lies on the table. Camera tilt 20, roll -4. Sand (gravity: world
// down) lies in the low side of each bulb: the far bulb holds most; the near bulb's level is low, its sand pouring out
// through a crack on its lower front (the crack an open, jagged gap with a lit edge, two short branch cracks) in a
// thin stream of grains (broad at the crack, thinning down: F35) onto a low cone of sand on the table under it.
// Oak: brown, matte, the long grain drawn as wavering lines across the plates' faces and as streaks along the spindles. Glass: thin, near clear, a faint
// green, darker where seen edge-on, hard catch-lights toward the key.
// Anchors: everything in the hourglass's axis frame (D along the axis, E1/E2 across); the plates rest on the table (their
// lowest rim point at y 0); the sand by the world level in each bulb; the crack from a measured point on the near bulb;
// the stream from the crack's lowest point straight down to the heap's crest on the table.
// Layers: far plate > spindles behind the glass > back inner glass and sand > crack's inner face > front glass >
// catch-lights > glass outline > stream and heap > spindles in front > near plate.
def('rl_hourglass', { size: 0.15, Yc: 0.03, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(2401), pose = { yaw: 0, tilt: 20, roll: -4 }, { Cw, Dw } = camOf(u, pose), O = q(0.004, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  const yw = 28 * PI / 180, D = [Math.cos(yw), 0, -Math.sin(yw)], rollA = 40 * PI / 180;
  const E1a = V.cross([0, 1, 0], D), E1 = V.norm(rotAx([0, 1, 0], D, rollA)), E2 = V.norm(V.cross(D, E1));
  const Rp = 0.036, Lh = 0.124, B0 = V.add(V.mul(D, -Lh / 2), [0, Rp, 0]);
  const Wf = (x, y, z) => V.add(B0, V.add(V.mul(D, y), V.add(V.mul(E1, x), V.mul(E2, z))));
  const L = (x, y, z) => Cw(Wf(x, y, z));
  const k = 1 / (0.01 * u), Pq = qd => SO.pd(qd.p.map(P));
  // oak: matte brown by its normal, long grain as streaks along a direction g (world)
  const OAK = [[0.1, '#160d06'], [0.3, '#36220f'], [0.5, '#5c3c20'], [0.72, '#86603a'], [0.92, '#a8845a']];
  const oakCol = (n, p3w, g, sd) => { const l = K.lumOf(n); let c = ramp(OAK, l); const along = V.dot(p3w, g), acr = V.dot(p3w, V.norm(V.cross(g, [0.3, 0.9, 0.1])));
    const gr = noise2(acr * 1500 + 3 * noise2(along * 60, acr * 90, sd), along * 6, sd + 1), fl = noise2(acr * 260, along * 14, sd + 2); if (gr > 0.64) c = mix(c, '#1a0e06', 0.14 + (gr - 0.64) * 1.1); else if (gr < 0.24) c = mix(c, '#b08a60', (0.24 - gr) * 1.2);
    return c; };
  // ---- end plates: turned discs, chamfered edges, a bead on the outer face
  const plate = (y0, sgn) => { const pr = curve([[0, 0.012], [0.08, 0.031], [0.18, 0.0352], [0.82, 0.0358], [0.92, 0.0335], [1, 0.0255]]);
    const yAt = t => sgn > 0 ? y0 + t * 0.012 : y0 - t * 0.012;
    const s = lathe3((x, t, z) => L(x, yAt(t), z), t => (sgn > 0 ? pr(t) : pr(1 - t)), 0, 1, 160, 24, () => '#000');
    const cap = psurf((a, r) => L(r * Math.cos(a), yAt(sgn > 0 ? 0 : 1) , r * Math.sin(a)), 0, PI * 2, 0, sgn > 0 ? pr(0) : pr(1), 260, 44, () => '#000');
    for (const qd of cap.quads) if (V.dot(qd.n, Cw(V.mul(D, -sgn)).map((v, i) => v - Cw([0, 0, 0])[i])) < 0) qd.n = V.mul(qd.n, -1);
    const all = s.quads.concat(cap.quads); for (const qd of all) qd.col = oakCol(qd.n, Wf(0, 0, 0).map((v, i) => v), E1, 2403);
    for (const qd of s.quads) qd.col = (sgn > 0 ? qd.b < 0.09 : qd.b > 0.91) ? ramp(OAK, K.lumOf(qd.n) * 0.92) : oakCol(qd.n, [qd.p[0][0] / u, qd.p[0][1] / u, qd.p[0][2] / u], D, 2403 + y0 * 100);
    // the outer face: a smooth tone (the long grain is drawn on it as lines afterwards)
    for (const qd of cap.quads) qd.col = ramp(OAK, K.lumOf(qd.n) * 0.92);
    const v = all.filter(qd => qd.n[2] > 0); v.cap = { y: yAt(sgn > 0 ? 0.04 : 0.96), r: 0.0336, vis: cap.quads.some(qd => qd.n[2] > 0.05) }; return v; };
  // the long grain across a plate's outer face: wavering lines along E1, each its own spacing, waver and weight, a few
  // darker figure lines; clipped to the face
  const grainLines = (cp, sd) => { if (!cp.vis) return; cp.vis = true; const rj = K.rngOf(sd), rim = Array.from({ length: 90 }, (_, i) => { const a = i / 90 * PI * 2; return P(L(Math.cos(a) * cp.r, cp.y, Math.sin(a) * cp.r)); }); let g = '';
    for (let z = -cp.r; z < cp.r; z += 0.0014 + rj() * 0.0024) { const pts = [], ph = rj() * 6, amp = 0.0003 + rj() * 0.0007, dark = rj() < 0.25; for (let i = 0; i <= 30; i++) { const x = -cp.r + 2 * cp.r * i / 30; pts.push(P(L(x, cp.y, z + amp * Math.sin(x * 140 + ph) + 0.0012 * Math.exp(-Math.pow((x - 0.006) / 0.008, 2)) * Math.sign(z - 0.003)))); }
      g += `<path d="${SO.sm(pts, false)}" stroke="${dark ? '#24140a' : '#4a2e16'}" stroke-width="${SO.w(dark ? 1.6 : 0.9 + rj() * 0.6)}" fill="none" opacity="${f1((dark ? 0.6 : 0.3 + rj() * 0.25) * 100) / 100}"/>`; }
    f.raw(`<g ${SO.clipTo(f, SO.pd(rim))}>${g}</g>`); };
  // the outer plates (outer faces at y 0 and Lh)
  const plA = plate(0, 1), plB = plate(Lh, -1);
  // ---- glass profile
  const gP = curve([[0.012, 0.011], [0.016, 0.019], [0.024, 0.025], [0.034, 0.026], [0.044, 0.023], [0.054, 0.0125], [0.059, 0.0055], [0.062, 0.004], [0.065, 0.0055], [0.07, 0.0125], [0.08, 0.023], [0.09, 0.026], [0.1, 0.025], [0.108, 0.019], [0.112, 0.011]]);
  const gI = y => Math.max(0.002, gP(y) - 0.0012);
  // ---- spindles: at radius 0.029 from the axis, three at 120 degrees
  const spP = curve([[0.012, 0.0056], [0.016, 0.0074], [0.02, 0.0046], [0.026, 0.0046], [0.04, 0.0058], [0.062, 0.0064], [0.084, 0.0058], [0.098, 0.0046], [0.104, 0.0046], [0.108, 0.0074], [0.112, 0.0056]]);
  const spins = [0.5, 0.5 + PI * 2 / 3, 0.5 + PI * 4 / 3].map((a, i) => { const cx = Math.cos(a) * 0.0295, cz = Math.sin(a) * 0.0295;
    const s = lathe3((x, y, z) => L(x + cx, y, z + cz), y => spP(y), 0.012, 0.112, 40, 90, () => '#000');
    for (const qd of s.quads) qd.col = oakCol(qd.n, [qd.p[0][0] / u, qd.p[0][1] / u, qd.p[0][2] / u], D, 2411 + i);
    return { quads: s.quads.filter(qd => qd.n[2] > 0), z: L(cx, 0.062, cz)[2] }; });
  const cz = L(0, 0.062, 0)[2];
  const drawSolid = (qs, w = 5, bl = 0) => { inkUnder(f, O, qs, w); fills(f, O, qs, bl ? { blur: SO.w(bl) } : {}); };
  // far plate first (the one at the far end: larger y is farther since D points away)
  const zA = L(0, 0.006, 0)[2], zB = L(0, Lh - 0.006, 0)[2];
  const [farP, nearP] = zA < zB ? [plA, plB] : [plB, plA];
  drawSolid(farP, 5.5, 0.9); grainLines(farP.cap, 2443);
  spins.filter(s => s.z < cz).forEach(s => drawSolid(s.quads, 4.5));
  // ---- the glass: back inner wall, the sand (inner-wall quads under each bulb's world level), the crack, front glass
  const wy = (a, y) => Wf(Math.cos(a) * gI(y), y, Math.sin(a) * gI(y))[1];
  const inAll = lathe3(L, gI, 0.0125, 0.1115, 140, 120, () => '#000');
  const backQ = inAll.quads.filter(qd => qd.n[2] > 0);   // inner normals point in: the back wall faces us
  f.raw(`<g opacity="0.35">${backQ.map(qd => { const c = mix('#4a5a52', '#9aaea4', clamp(K.lumOf(qd.n) * 0.9)); return `<path d="${Pq(qd)}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.2)}"/>`; }).join('')}</g>`);
  // the near bulb is the one nearer the camera
  const yNearB = zA > zB ? 0.034 : 0.09, yFarB = zA > zB ? 0.09 : 0.034;
  const lvl = y => (Math.abs(y - yFarB) < 0.03 ? Rp - 0.004 : Rp - 0.019);
  const sandQ = inAll.quads.filter(qd => { const y = qd.b; return (y < 0.059 || y > 0.065) && wy(qd.a, y) < lvl(y); });
  const SAND = [[0, '#3a2a16'], [0.35, '#7a5e36'], [0.6, '#a8885a'], [0.85, '#c8ac7c'], [1, '#dcc49a']];
  const sandCol = (n, p, deep) => { let c = ramp(SAND, clamp(0.55 + 0.4 * (K.lumOf(n) - 0.5) - deep * 0.5)); const g = noise3(p[0] * 0.4, p[1] * 0.4, p[2] * 0.4, 2421); return mix(c, g > 0.5 ? '#ecdcb8' : '#4a3620', Math.abs(g - 0.5) * 0.5); };
  f.raw(sandQ.sort((a, b) => a.z - b.z).map(qd => { const y = qd.b, dp = clamp((lvl(y) - wy(qd.a, y)) / 0.02), c = sandCol([0, -0.3, 0.95], qd.p[0], dp); return `<path d="${Pq(qd)}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.2)}"/>`; }).join(''));
  // the sand's level surface in each bulb: a flat top (lit) where the level meets the inner wall, seen through the glass
  for (const yb of [yNearB, yFarB]) { const pts = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * PI * 2; for (let y = yb - 0.024; y <= yb + 0.024; y += 0.0004) { const h = wy(a, y); } }
    const top = []; for (let y = yb - 0.026; y <= yb + 0.026; y += 0.0008) { if (y > 0.058 && y < 0.066) continue; for (const sg of [1, -1]) { let lo = 0, hi = PI; const g = a => wy(sg * a, y) - lvl(y); if (g(lo) * g(hi) > 0) continue; for (let it = 0; it < 30; it++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } top.push({ p: P(L(Math.cos(sg * lo) * gI(y), y, Math.sin(sg * lo) * gI(y))), y, sg }); } }
    const a1 = top.filter(t => t.sg > 0).sort((a, b) => a.y - b.y), a2 = top.filter(t => t.sg < 0).sort((a, b) => b.y - a.y);
    if (a1.length > 3 && a2.length > 3) { const d = SO.sm([...a1.map(t => t.p), ...a2.map(t => t.p)]); f.raw(`<path d="${d}" fill="#c8ac7c"/>`); f.raw(mottle(f, d, K.E.bbox([...a1, ...a2].map(t => t.p)), { freq: 0.5, oct: 1, seed: 2425, dk: [0.3, 0.2, 0.1], lt: [0.95, 0.9, 0.78], opD: 0.45, opL: 0.4 })); } }
  // ---- the crack: on the near bulb's lower front, a jagged open gap, two branches
  const crA = 1.25, crY = yNearB + 0.004;
  const onG = (a, y, k2 = 1) => L(Math.cos(a) * gP(y) * k2, y, Math.sin(a) * gP(y) * k2);
  const cr = [[-0.42, -0.02], [-0.3, -0.012], [-0.2, -0.014], [-0.1, -0.004], [0.0, 0.0], [0.1, 0.009], [0.2, 0.011], [0.3, 0.019], [0.38, 0.021]].map(([da, dy]) => [crA + da, crY + dy]);
  // ---- front glass: one tinted fill through a density mask (dense where seen edge-on)
  const front = lathe3(L, gP, 0.012, 0.112, 160, 120, () => '#000');
  const frQ = front.quads.filter(qd => qd.n[2] > 0);
  const gm = `rlo2hg${f.o.seed}`; f.defs.push(`<mask id="${gm}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000">${frQ.map(qd => { const e = 1 - Math.abs(qd.n[2]), v = Math.round(255 * clamp(0.08 + Math.pow(e, 1.8) * 0.8)), c = `rgb(${v},${v},${v})`; return `<path d="${Pq(qd)}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.2)}"/>`; }).join('')}</mask>`);
  const bbF = K.E.bbox(frQ.flatMap(qd => qd.p.map(P)));
  f.raw(`<rect x="${f1(bbF[0] - 4)}" y="${f1(bbF[1] - 4)}" width="${f1(bbF[2] - bbF[0] + 8)}" height="${f1(bbF[3] - bbF[1] + 8)}" fill="#1e3a30" mask="url(#${gm})"/><g opacity="0.07">${frQ.map(qd => `<path d="${Pq(qd)}" fill="#d4ece0" stroke="#d4ece0" stroke-width="${SO.w(1.2)}"/>`).join('')}</g>`);
  // the crack drawn on the front glass: a dark open gap with a lit lower lip (F16), and two short branches
  { const pts = cr.map(([a, y]) => P(onG(a, y, 1.003))), up = pts.map(([x, y], i) => [x, y - SO.w(1.4 + 1.2 * Math.sin(i * 1.7) ** 2)]), dn = pts.map(([x, y], i) => [x + SO.w(0.6), y + SO.w(1.2 + Math.cos(i * 2.1) ** 2)]);
    const br1 = [cr[3], [cr[3][0] + 0.05, cr[3][1] - 0.009], [cr[3][0] + 0.07, cr[3][1] - 0.016]].map(([a, y]) => P(onG(a, y, 1.003)));
    const br2 = [cr[5], [cr[5][0] - 0.01, cr[5][1] + 0.01], [cr[5][0] + 0.03, cr[5][1] + 0.017]].map(([a, y]) => P(onG(a, y, 1.003)));
    f.raw(`<path d="${SO.pd([...up, ...dn.reverse()])}" fill="#0e1410" stroke="${INK}" stroke-width="${SO.w(1)}"/><path d="${SO.pd(dn.slice().reverse(), false)}" stroke="#e8f4ee" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.85"/>`);
    for (const b of [br1, br2]) f.raw(`<path d="${SO.pd(b, false)}" stroke="#16201a" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round"/><path d="${SO.pd(b.map(([x, y]) => [x + SO.w(0.8), y + SO.w(0.8)]), false)}" stroke="#dcece4" stroke-width="${SO.w(0.9)}" fill="none" opacity="0.7"/>`); }
  // catch-lights toward the key on both bulbs, and the pale lit edge
  { const nAt = (a, y) => { const e = 1e-4, p0 = onG(a, y), pa = onG(a + 0.01, y), py = onG(a, y + e); let n = V.norm(V.cross(V.sub(pa, p0), V.sub(py, p0))); if (V.dot(n, V.sub(p0, L(0, y, 0))) < 0) n = V.mul(n, -1); return n; };
    const surf = (a, y) => onG(a, y, 1.002);
    specStreak(f, O, surf, nAt, 0.018, 0.05, 4.4, { min: 0.72, col: '#ffffff', op: 0.85 }); specStreak(f, O, surf, nAt, 0.074, 0.106, 4.4, { min: 0.72, col: '#ffffff', op: 0.85 }); }
  outlineOf(f, frQ.map(qd => qd.p.map(P)), SO.w(4.4));
  // ---- the stream and the heap: from the crack's lowest point straight down to a low heap on the table
  { let lowI = 0; cr.forEach(([a, y], i) => { if (Wf(Math.cos(a) * gP(y), y, Math.sin(a) * gP(y))[1] < Wf(Math.cos(cr[lowI][0]) * gP(cr[lowI][1]), cr[lowI][1], Math.sin(cr[lowI][0]) * gP(cr[lowI][1]))[1]) lowI = i; });
    const [a0, y0] = cr[lowI], src = Wf(Math.cos(a0) * gP(y0), y0, Math.sin(a0) * gP(y0)), foot = [src[0], 0, src[2]];
    // the heap: a low cone 3.4 cm across, 0.9 cm high, crest under the stream, its foot ragged
    const hR = 0.012, hH = 0.011, heap = psurf((a, r) => { const rr = r * hR * (1 + 0.12 * (noise2(a * 2, 1, 2431) - 0.5)); return Cw([foot[0] + Math.cos(a) * rr * 1.25, hH * Math.pow(Math.max(0, 1 - r), 1.15) * (1 + 0.1 * (noise2(a * 3, r * 4, 2433) - 0.5)), foot[2] + Math.sin(a) * rr]); }, 0, PI * 2, 0.01, 1, 72, 14, () => '#000');
    for (const qd of heap.quads) { if (qd.n[1] > 0) qd.n = V.mul(qd.n, -1); qd.col = sandCol(qd.n, qd.p[0], 0); }
    const hv = heap.quads.filter(qd => qd.n[2] > 0); inkUnder(f, O, hv, 3.5); fills(f, O, hv); ashGrain(f, O, hv, rn, 0.05, { dark: 0.2, size: 0.6 });
    // the stream: broad where it leaves the crack, thinning as it falls, a few grains beside it
    const s0 = P(Cw(src)), s1 = P(Cw([foot[0], hH * 0.92, foot[2]])), w0 = SO.w(5), w1 = SO.w(1.8);
    const nn = [s1[1] - s0[1], -(s1[0] - s0[0])], ln = Math.hypot(...nn); nn[0] /= ln; nn[1] /= ln;
    const st = [[s0[0] - nn[0] * w0, s0[1] - nn[1] * w0], [s1[0] - nn[0] * w1, s1[1] - nn[1] * w1], [s1[0] + nn[0] * w1, s1[1] + nn[1] * w1], [s0[0] + nn[0] * w0, s0[1] + nn[1] * w0]];
    // the stream drawn as falling grains: a thin translucent core, broad where it leaves the crack and thinning as it
    // falls (F35), with grains of varied size crowding it, a few strays beside it
    f.raw(`<path d="${SO.pd(st)}" fill="#c4a678" opacity="0.55"/>`);
    let gr = ''; for (let i = 0; i < 70; i++) { const t = Math.pow(rn(), 0.8), wd = w0 + (w1 - w0) * t, off = (rn() - 0.5) * 2 * wd * 0.9, x = s0[0] + (s1[0] - s0[0]) * t + nn[0] * off, y = s0[1] + (s1[1] - s0[1]) * t + nn[1] * off, rr = SO.w(0.6 + rn() * 1.1);
      gr += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${rn() < 0.55 ? '#e2cc9c' : rn() < 0.6 ? '#8a6a40' : '#3a2a16'}"/>`; }
    for (let i = 0; i < 8; i++) { const t = rn(), x = s0[0] + (s1[0] - s0[0]) * t + (rn() - 0.5) * SO.w(18), y = s0[1] + (s1[1] - s0[1]) * t; gr += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(SO.w(0.6 + rn() * 0.6))}" fill="${rn() < 0.5 ? '#d8c094' : '#6a5030'}"/>`; } f.raw(gr); }
  spins.filter(s => s.z >= cz).forEach(s => drawSolid(s.quads, 4.5));
  drawSolid(nearP, 5.5, 0.9); grainLines(nearP.cap, 2441);
  return { noFx: true };
} });

// ---- PILGRIM'S BADGE (Common: gain 25% more gold). A cast lead pilgrim's badge from a shrine: a scallop shell in relief
// inside a pointed-oval border, three sewing loops cast on its edge, its lower point bent back, white bloom in its hollows.
// Kept lead (as its old icon), never gold. Eye rule: the pointed oval lies at a slant with its point bent away, and the
// shell is a fan of ribs from a hinge at its foot (never a round boss in an oval).
// 3D (rule 7): local metres, x right, y up along the badge, z out of its face. A vesica 3.6 cm wide and 5.2 cm tall
// (two arcs of radius 2.78 cm whose centres are 0.98 cm either side), cast 1.5 mm thick with a raised bead border 1.2 mm
// high inside its edge. The scallop fills the oval inside the border: its hinge 1.46 cm below the centre, eleven ribs
// fanning 80 degrees up to a margin 2.15 to 3.05 cm from the hinge, scalloped over each rib's end (inked), a straight
// hinge foot with flared ends at its base (each rib its own width and height, the ribs worn low on the lit high spots), a low dome
// under them, no ears (two round bosses at the hinge read as eyes). The lower 0.85 cm of the point is bent up 42 degrees
// (toward the viewer), folding on a soft crease. Three wire loops (1 mm lead, 3.5 mm across) are cast on the edge: one at the top
// point and one on each side a little above the middle, standing in the badge's plane. It lies on the table, seen from
// above at a slant (pose yaw 22, tilt 26, roll 18).
// Lead: a matte blue-grey (a little of the room reflected), the shell in cel bands (lit ribs pale, hollows dark), the low
// field darkened, chalky white bloom in the grooves between the ribs, a few dents, a broken hard spec on the border
// bead's lit crest. The bent point shaded darker, its crease inked with a lit lip, the lifted tip's shadow cast on the
// table along the key's direction.
// Anchors: the relief is one height field over the vesica (border bead from the distance to the edge, shell from the hinge
// point); the bend rotates every point below its crease about the crease line; the loops on measured edge points with
// the edge's outward normal.
// Layers: tip shadow > edge wall > face (height field, depth-sorted, softened) > shell margin, grooves, foot and crease
// ink > dents > border spec > loops.
def('rl_pilgrim_badge', { size: 0.07, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(2501), O = q(0, 0.024), P = p => [O[0] + p[0], O[1] + p[1]];
  const W = p => V.rot(V.rot(p, { yaw: 0, tilt: 0, roll: 0 }), { yaw: 22, tilt: 26, roll: 18 });
  const Rv = 0.02778, cv = 0.00978, Yt = 0.026, hw = y => Math.max(0, Math.sqrt(Math.max(0, Rv * Rv - y * y)) - cv);
  const th = 0.0015, yCr = -0.0175, bend = 42 * PI / 180;
  // edge distance (approx) from a point to the vesica's outline
  const edgeD = (x, y) => { const d1 = Rv - Math.hypot(x - cv, y), d2 = Rv - Math.hypot(x + cv, y); return Math.min(d1, d2); };
  const hinge = [0, -0.0146], AS = 40 * PI / 180, ribs = Array.from({ length: 11 }, (_, i) => ({ a: (-AS + 2 * AS * i / 10) + (i % 10 ? (rn() - 0.5) * 0.04 : 0), w: 0.8 + rn() * 0.45, h: 0.8 + rn() * 0.4 }));
  // the shell's outline: a fan from the hinge, longest up the middle, its margin scalloped (bulging over each rib's end)
  const ribPh = a => (a + AS) / (2 * AS) * 10, shellR = a => 0.0215 + 0.009 * Math.cos(clamp(Math.abs(a) / AS) * PI / 2) - 0.0017 * Math.pow(Math.abs(Math.sin(PI * ribPh(a))), 1.4);
  const inShell = (x, y) => { const dx = x - hinge[0], dy = y - hinge[1], a = Math.atan2(dx, dy); return Math.abs(a) <= AS + 0.06 && Math.hypot(dx, dy) < shellR(clamp(a, -AS, AS)); };
  const ribAt = (x, y) => { const dx = x - hinge[0], dy = y - hinge[1], r = Math.hypot(dx, dy), a = Math.atan2(dx, dy); let rb = 0; for (const R0 of ribs) { const da = (a - R0.a) * r / 0.0016 / R0.w; rb = Math.max(rb, R0.h * Math.exp(-da * da)); } return rb; };
  const relief = (x, y) => { let h = th;
    const ed = edgeD(x, y); h += 0.0012 * Math.exp(-Math.pow((ed - 0.0019) / 0.0008, 2));   // the border bead
    const dx = x - hinge[0], dy = y - hinge[1], r = Math.hypot(dx, dy), a = Math.atan2(dx, dy);
    const ac = clamp(a, -AS, AS), sideK = sstep(clamp((AS + 0.06 - Math.abs(a)) / 0.06));
    if (Math.abs(a) < AS + 0.06 && r < shellR(ac)) { const t = r / shellR(ac), edge = sstep(clamp((1 - t) / 0.07));
      h += edge * sideK * (0.0026 * Math.sqrt(Math.max(0, 1 - t * t * 0.8)) + 0.0017 * ribAt(x, y) * clamp(t * 4)); }
    // the hinge foot: a straight bar across the shell's base, its ends flared (no round bosses: eye rule)
    { const fy = hinge[1] + 0.0002, fw = 0.0036 + 0.0016 * clamp((fy - y) / 0.0018); if (Math.abs(y - fy) < 0.0013 && Math.abs(x) < fw) h += 0.0018 * sstep(clamp((0.0013 - Math.abs(y - fy)) / 0.0005)) * sstep(clamp((fw - Math.abs(x)) / 0.0006)); }
    return h; };
  // a local point (x, y, z) -> bent (the point folded back below the crease) -> posed camera px
  const bendP = ([x, y, z]) => { if (y >= yCr) return [x, y, z]; const d = yCr - y, a = bend * clamp(d / 0.003); const c = Math.cos(a), s = Math.sin(a); return [x, yCr - d * c - z * s, z * c + d * s]; };
  const T = ([x, y, z]) => W(bendP([x, y, z]).map((v, i) => i === 1 ? -v * u : v * u));
  const F = (sx, ty) => { const y = ty * Yt * 0.995, x = sx * hw(y) * 0.995; return T([x, y, relief(x, y)]); };
  const face = psurf(F, -1, 1, -1, 1, 150, 220, () => '#000');
  const LEADP = { smooth: true, specAt: 0.94, sky: '#6a7280', sky2: '#8e96a2', mid: '#3e4652', hor: '#12161c', gnd: '#242a32', gnd2: '#2e343c', spec: '#eef2f6' };
  const leadCol = (n, x, y, bloom, hi = 0, cel = false) => { let l = K.lumOf(n); if (cel) l = l > 0.78 ? 0.95 : l > 0.6 ? 0.68 : l > 0.42 ? 0.44 : 0.16; let c = mix(envCol(n, LEADP), l > 0.5 ? mix('#5c646e', '#c4ccd6', (l - 0.5) * 2) : mix('#0e1116', '#5c646e', l * 2), cel ? 0.94 : 0.86); if (hi > 0 && l > 0.45) c = mix(c, '#c4cad2', hi * (l - 0.45) * 1.6);
    const g = noise2(x * 2600, y * 2600, 2503); c = mix(c, g > 0.5 ? '#b4bac2' : '#14171c', Math.abs(g - 0.5) * 0.16);
    if (bloom > 0) c = mix(c, '#d8dad4', bloom); return c; };
  for (const qd of face.quads) { if (qd.n[2] < 0 && V.dot(qd.n, W([0, 0, 1])) < 0) qd.n = V.mul(qd.n, -1); const y = qd.b * Yt, x = qd.a * hw(y), h = relief(x, y) - th;
    const ins = inShell(x, y), rb = ins ? ribAt(x, y) : 0, bl = noise2(x * 900, y * 900, 2505) * 0.7 + noise2(x * 3000, y * 3000, 2506) * 0.3;
    const bloom = ins ? clamp((0.35 - rb) * 3) * clamp((bl - 0.35) * 2.5) * 0.75 * clamp((Math.hypot(x - hinge[0], y - hinge[1]) - 0.004) / 0.004) : clamp(1 - h / 0.0003) * (edgeD(x, y) > 0.0032 ? 0.25 : 0) * clamp((bl - 0.5) * 3);
    qd.col = leadCol(qd.n, x, y, bloom, ins ? 0 : clamp((h - 0.0032) / 0.0008) * (noise2(x * 500, y * 500, 2507) > 0.35 ? 1 : 0.3), ins); if (ins && rb < 0.2) qd.col = mix(qd.col, '#0c0e12', 0.3 * (1 - bloom));
    const fieldK = (h - th) < 0.0002 && edgeD(x, y) > 0.0032 ? 1 : 0; if (fieldK) qd.col = mix(qd.col, '#22262c', 0.5);
    if (y < yCr) qd.col = mix(qd.col, '#1a1e24', 0.22); }
  // the edge wall: the band between the back (z 0) and the face's rim (z th), outward normals
  const NE = 220, wall = [];
  for (let i = 0; i < NE; i++) { const pt = k => { const a = k / NE * PI * 2, y = Math.sin(a) * Yt * 0.995, sx = Math.cos(a) >= 0 ? 1 : -1; return [sx * hw(y) * 0.995, y]; };
    const [x0, y0] = pt(i), [x1, y1] = pt(i + 1), p = [T([x0, y0, 0]), T([x1, y1, 0]), T([x1, y1, relief(x1, y1)]), T([x0, y0, relief(x0, y0)])];
    let n = V.norm(V.cross(V.sub(p[1], p[0]), V.sub(p[3], p[0]))); const out = V.sub(T([x0 * 1.1, y0 * 1.1, 0]), T([x0, y0, 0])); if (V.dot(n, out) < 0) n = V.mul(n, -1);
    wall.push({ p, n, z: p.reduce((s, v) => s + v[2], 0) / 4, col: leadCol(n, x0, y0, 0) }); }
  const vis = face.quads.filter(qd => qd.n[2] > -0.01), wv = wall.filter(w => w.n[2] > 0);
  // the lifted tip's shadow on the table: each tip outline point cast from its bent position along the key's direction
  // onto the table plane (local z 0), soft
  { const tipO = []; for (let i = 0; i <= 40; i++) { const y = yCr - (yCr + Yt) * i / 40, x = hw(y) * 0.99; tipO.push([x, y]); } const tip = [...tipO, ...tipO.slice().reverse().map(([x, y]) => [-x, y])];
    const sh = tip.map(([x, y]) => { const [bx, by, bz] = bendP([x, y, 0]); return P(T([bx + bz * 0.55, by - bz * 0.85, 0])); });
    f.raw(`<path d="${SO.pd(sh)}" fill="#0a0806" opacity="0.55" filter="url(#${blurF(f, SO.w(3), 'ts')})"/>`); }
  inkUnder(f, O, vis.concat(wv), 5);
  fills(f, O, wv); fills(f, O, vis, { blur: SO.w(0.7) });
  // the shell's inked margin (scalloped round its rib ends, down its two sides to the hinge), the grooves between the ribs
  // (dark, widening toward the margin, each its own weight) and the hinge foot's edge
  { const mg = []; for (let i = 0; i <= 160; i++) { const a = -AS + 2 * AS * i / 160, r = shellR(a); mg.push([hinge[0] + Math.sin(a) * r, hinge[1] + Math.cos(a) * r]); }
    const side = sg => Array.from({ length: 12 }, (_, i) => { const a = sg * AS, r = 0.004 + (shellR(a) - 0.004) * i / 11; return [hinge[0] + Math.sin(a) * r, hinge[1] + Math.cos(a) * r]; });
    const outline = [...side(-1), ...mg, ...side(1).reverse()], toP = ([x, y]) => P(T([x, y, relief(x, y) + 0.00015]));
    let g = `<path d="${SO.sm(outline.map(toP), false)}" stroke="#0a0c10" stroke-width="${SO.w(2.6)}" fill="none" stroke-linejoin="round"/>`;
    const rg = K.rngOf(2511); for (let k2 = 0; k2 < 10; k2++) { const a = (ribs[k2].a + ribs[k2 + 1].a) / 2 + (rg() - 0.5) * 0.02, r1 = shellR(a) - 0.0004, r0 = 0.0042 + rg() * 0.002, pts = Array.from({ length: 10 }, (_, i) => { const r = r0 + (r1 - r0) * i / 9; return toP([hinge[0] + Math.sin(a) * r, hinge[1] + Math.cos(a) * r]); });
      const w0 = 0.7 + rg() * 0.6; for (let i = 0; i < 9; i++) g += `<path d="M${f1(pts[i][0])} ${f1(pts[i][1])} L${f1(pts[i + 1][0])} ${f1(pts[i + 1][1])}" stroke="#0c0e12" stroke-width="${SO.w(w0 + 1.4 * i / 9)}" stroke-linecap="round" opacity="0.75"/>`; }
    const fy = hinge[1] + 0.0002; g += `<path d="${SO.pd([[-0.0052, fy - 0.0013], [0.0052, fy - 0.0013], [0.0036, fy + 0.0013], [-0.0036, fy + 0.0013]].map(toP))}" fill="none" stroke="#0a0c10" stroke-width="${SO.w(1.8)}" stroke-linejoin="round"/>`;
    // the crease where the point is bent up: an inked fold line across the badge, a lit lip above it
    const cr = Array.from({ length: 21 }, (_, i) => { const x = -hw(yCr) * 0.97 + 2 * hw(yCr) * 0.97 * i / 20; return P(T([x, yCr, relief(x, yCr) + 0.0001])); });
    g += `<path d="${SO.sm(cr, false)}" stroke="#08090c" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(cr.map(([x, y]) => [x - SO.w(1), y - SO.w(1.6)]), false)}" stroke="#c8ced6" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.6"/>`;
    f.raw(g); }
  // dents: a few soft dishes in the field, each its own size
  { let g = ''; for (const [x, y, r] of [[0.009, 0.012, 0.0014], [-0.008, 0.004, 0.001], [0.004, -0.02, 0.0012]]) { const c = P(T([x, y, relief(x, y)])), rr = r * u; g += `<ellipse cx="${f1(c[0] - rr * 0.15)}" cy="${f1(c[1] - rr * 0.15)}" rx="${f1(rr)}" ry="${f1(rr * 0.7)}" fill="#0c0e12" opacity="0.22"/><ellipse cx="${f1(c[0] + rr * 0.25)}" cy="${f1(c[1] + rr * 0.2)}" rx="${f1(rr * 0.6)}" ry="${f1(rr * 0.4)}" fill="#c8ced6" opacity="0.25"/>`; }
    f.raw(`<g ${SO.clipTo(f, vis.map(qd => SO.pd(qd.p.map(P))).join(' '))}><g filter="url(#${blurF(f, SO.w(1), 'dn')})">${g}</g></g>`); }
  // a hard spec along the border bead's crest where it faces the key (the upper left), broken where the lead is dulled
  { let g = '', run = []; for (let i = 0; i <= 80; i++) { const y = -0.004 + 0.0285 * i / 80, x = -(hw(y) - 0.0019), on = noise2(i * 0.18, 1, 2509) > 0.3 && y < Yt - 0.003;
      if (on) run.push(P(T([x, y, relief(x, y) + 0.0001]))); else { if (run.length > 2) g += `<path d="${SO.sm(run, false)}" stroke="#f2f4f6" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.85"/>`; run = []; } }
    if (run.length > 2) g += `<path d="${SO.sm(run, false)}" stroke="#f2f4f6" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round" opacity="0.85"/>`; f.raw(g); }
  // the sewing loops on the edge: [angle round the outline], each standing out along the edge's outward normal
  const S = scene();
  for (const [a, sd] of [[PI / 2, 1], [PI * 0.93, 2], [PI * 0.06, 3]]) { const y = Math.sin(a) * Yt * 0.99, x = (Math.cos(a) >= 0 ? 1 : -1) * hw(y) * 0.99;
    let on = a === PI / 2 ? [0, 1] : [x - Math.sign(x) * cv, y]; const ol = Math.hypot(...on); on = [on[0] / ol, on[1] / ol]; const tg = [-on[1], on[0]], lr = 0.0018;
    tube3d(f, S, O, s => { const t = PI * (0.05 + 0.9 * s); return T([x + on[0] * (Math.sin(t) * lr * 1.2 - 0.0004) + tg[0] * Math.cos(t) * lr, y + on[1] * (Math.sin(t) * lr * 1.2 - 0.0004) + tg[1] * Math.cos(t) * lr, th * 0.5]); }, () => 0.0005 * u, (n, s, ph, p) => leadCol(n, p[0] / u, p[1] / u, 0), { ns: 40, np: 14, ref: () => W([0, 0, 1]), ink: 2.6 }); }
  S.flush();
  return { noFx: true };
} });

// ---- CENSER CHAIN (Common: each hero's first card of a fight costs 1 less). The chains of a thurible with no censer on
// them: three gilt brass chains gathered into the turned chain-head (the little bell the chains hang from) with its pull
// ring, lying loose on the table, their last third black with soot from the coals, each ending in an empty hook.
// Gilt (holy church plate: gold allowed, Cole 2026-12-17), never red. Every link its own size, lean and wear (house
// rule: chain links vary), never an edge-on pill.
// 3D (rule 7): world metres, x right, y up, z toward the camera; everything lies on the table (y 0). The chain-head: a
// turned bell 2.4 cm across and 2.4 cm long tipped onto its mouth, its axis leaned so the mouth faces down, right and away
// onto the table (its rim's lowest point on the table), its knop up and to the left; seen side-on as a bell, no open
// mouth faces the camera (eye rule); its pull ring (2.4 cm across, 3 mm wire) through the knop at its far end, standing up behind the bell (leaned 20 degrees
// back over it, held by the knop's eye) and turned 51 degrees off the bell's axis, so it shows as an open upright oval. The three chains (oval links 1.24 cm by 0.82 cm of 2.5 mm wire, each link 0.92 to 1.08
// of that, threaded through the next) leave the bell's mouth together and part: the left one runs down and curls to
// the right, the middle one loops once round on itself, the right one runs out to the right; link planes alternate
// flat and leaning 55 to 65 degrees (never on edge), each with its own small turn. Each ends in an open S-hook of 2.2 mm
// wire. Soot: the last third of each chain (where it hung in the coals' smoke) is black-brown and matte, blending over
// three links, the hooks blackest. Camera tilt 52 (looking down), roll -6.
// Anchors: the bell placed so its rim's lowest point is on the table; each chain's path is a curve on the table from
// under the bell's mouth (the bell is drawn at its near rim's depth, so links under it are hidden and those out past
// the rim cross over); links are centred on it one inner length
// apart (each link's long axis along the curve's tangent); the hook from the last link's far end along the curve's end
// tangent; the ring through the knop's measured eye.
// Layers: every link, the bell, the ring and the hooks in one depth-sorted scene (ink underlay per slice).
def('rl_censer_chain', { size: 0.16, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(2601), pose = { yaw: 0, tilt: 52, roll: -6 }, { Cw, Dw } = camOf(u, pose), O = q(0.0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  const S = scene(), k = 1 / (0.006 * u);
  const GILT = { smooth: true, specAt: 0.9, sky: '#d4b470', sky2: '#f2e0aa', mid: '#8a6a34', hor: '#2a1c0a', gnd: '#5a4420', gnd2: '#6a5228', spec: '#fff8e4' };
  const gilt = (n, p, soot, sd = 1) => { const l = K.lumOf(n); let c = mix(envCol(n, GILT), l > 0.5 ? mix('#a8843e', '#f2d690', (l - 0.5) * 2) : mix('#3a280e', '#a8843e', l * 2), 0.22);
    const w = noise3(p[0] * k, p[1] * k, p[2] * k, sd); c = mix(c, w > 0.5 ? '#f0dca8' : '#3a2810', Math.abs(w - 0.5) * 0.35);
    if (soot > 0) { const sc = l > 0.6 ? mix('#1e1814', '#463c34', (l - 0.6) * 2.5) : mix('#070505', '#1e1814', l / 0.6); const gr = noise3(p[0] * k * 2, p[1] * k * 2, p[2] * k * 2, sd + 5); c = mix(c, mix(sc, gr > 0.5 ? '#6a5a4a' : '#060504', Math.abs(gr - 0.5) * 0.5), soot); }
    return c; };
  // ---- the chain-head: a turned bell tipped onto its mouth, the mouth facing down and away onto the table, its rim
  // resting on the table; the chains spill out from under its near rim
  const ax = V.norm([0.62, -0.5, -0.6]), E1 = V.norm(V.cross(ax, [0, 0, 1])), E2 = V.cross(ax, E1);
  const bP = curve([[-0.013, 0.0016], [-0.0115, 0.0034], [-0.0105, 0.0026], [-0.0092, 0.0036], [-0.008, 0.0062], [-0.004, 0.0088], [0.002, 0.0104], [0.007, 0.0116], [0.0098, 0.012], [0.0106, 0.0114], [0.011, 0.0098]]);
  const bC = [-0.006, 0, -0.05]; { let mn = 1e9; for (let y = -0.013; y <= 0.011; y += 0.0005) for (let a = 0; a < PI * 2; a += 0.05) { const p = V.add(V.mul(ax, y), V.add(V.mul(E1, Math.cos(a) * bP(y)), V.mul(E2, Math.sin(a) * bP(y)))); mn = Math.min(mn, p[1]); } bC[1] = -mn; }
  const Lw = (x, y, z) => V.add(bC, V.add(V.mul(ax, y), V.add(V.mul(E1, x), V.mul(E2, z)))), Lb = (x, y, z) => Cw(Lw(x, y, z));
  const bell = lathe3(Lb, y => bP(y), -0.013, 0.011, 90, 50, (n, a, y) => gilt(n, Lb(Math.cos(a) * bP(y), y, Math.sin(a) * bP(y)), 0, 2603));
  let zRim = -1e9; for (let a = 0; a < PI * 2; a += 0.05) zRim = Math.max(zRim, Lb(Math.cos(a) * 0.0105, 0.0105, Math.sin(a) * 0.0105)[2]);
  S.add(zRim, () => { const v = bell.quads.filter(qd => qd.n[2] > 0); inkUnder(f, O, v, 5); fills(f, O, v);
    // the rim's lit lip where it meets the table, and the bell's contact shadow is cast by the grade
    specStreak(f, O, (a, y) => Lb(Math.cos(a) * bP(y) * 1.002, y, Math.sin(a) * bP(y) * 1.002), (a, y) => { const e = 1e-4, p0 = Lb(Math.cos(a) * bP(y), y, Math.sin(a) * bP(y)), pa = Lb(Math.cos(a + 0.01) * bP(y), y, Math.sin(a + 0.01) * bP(y)), py = Lb(Math.cos(a) * bP(y + e), y + e, Math.sin(a) * bP(y + e)); let n = V.norm(V.cross(V.sub(pa, p0), V.sub(py, p0))); if (V.dot(n, V.sub(p0, Lb(0, y, 0))) < 0) n = V.mul(n, -1); return n; }, -0.006, 0.009, 4, { min: 0.8 }); });
  // the pull ring through the knop's eye, flopped over to the back left, lying leaned 25 degrees off the table
  { const eye = Lw(0, -0.0145, 0), rr = 0.0118, e1 = V.norm([-0.75, -0.42, -0.5]), e2 = V.norm(V.cross(e1, [0, 1, 0])), cen = V.add(eye, V.mul(e1, rr * 0.92));
    tube3d(f, S, O, s => Cw(V.add(cen, V.add(V.mul(e1, Math.cos(s * PI * 2) * rr), V.mul(e2, Math.sin(s * PI * 2) * rr)))), (s, ph) => 0.0015 * u * (1 + 0.04 * Math.sin(s * 30)), (n, s, ph, p) => gilt(n, p, 0, 2605), { ns: 120, np: 18, ref: () => Dw(V.cross(e1, e2)), ink: 3.6, flake: (pts2, n) => specSeg(pts2, n, 0.95, '#fffaea', 1.8) }); }
  // ---- the three chains: curves on the table (x, z), from under the bell's mouth
  const mouth = [Lw(0, 0.011, 0)[0] - 0.006, 0, Lw(0, 0.011, 0)[2] + 0.008];
  const paths = [
    [[-0.006, -0.002], [-0.022, 0.02], [-0.036, 0.05], [-0.036, 0.078], [-0.018, 0.094], [0.006, 0.092]],
    [[0.0, 0.0], [0.006, 0.03], [0.016, 0.058], [0.036, 0.072], [0.052, 0.06], [0.046, 0.038], [0.026, 0.044], [0.022, 0.07], [0.03, 0.094]],
    [[0.006, -0.004], [0.028, 0.008], [0.05, 0.012], [0.07, 0.022], [0.086, 0.04]]];
  paths.forEach((pp, ci) => {
    const c3 = pp.map(([x, z]) => [mouth[0] + x, 0, mouth[2] + z]), cA = arcOf(crPath(c3, 12));
    const links = []; let sPos = 0, i = 0;
    while (true) { const sz = 0.92 + rn() * 0.16, hl = 0.0062 * sz, hw = 0.0041 * sz, wr = 0.00125 * (0.92 + rn() * 0.14), inner = hl - wr;
      const sC = sPos + inner * 0.98; if (sC > cA.L - inner) break;
      const c = cA.at(sC / cA.L), a = cA.at(Math.max(0, sC / cA.L - 0.01)), b = cA.at(Math.min(1, sC / cA.L + 0.01)), d = V.norm(V.sub(b, a));
      const side = V.norm(V.cross(d, [0, -1, 0])), ang = ((i % 2 ? 60 : 0) + (rn() - 0.5) * 14) * PI / 180, pn = V.norm(V.add(V.mul([0, -1, 0], Math.cos(ang)), V.mul(side, Math.sin(ang))));
      const lift = Math.abs(Math.cos(ang)) * wr + Math.abs(Math.sin(ang)) * hw * 0.9;
      links.push({ c: [c[0], lift, c[2]], d, pn, hl, hw, wr, s: sC / cA.L, i }); sPos = sC + inner * 0.98 - 0.0004; i++; }
    links.forEach(Lk => { const soot = clamp((Lk.s - 0.68) / 0.12) * 0.92; const sd = 2611 + ci * 50 + Lk.i;
      link3b(f, S, O, Cw(Lk.c), V.norm(Dw(Lk.d)), V.norm(Dw(Lk.pn)), Lk.hl * u, Lk.hw * u, Lk.wr * u, (n, s, ph, p) => gilt(n, p, soot, sd), { ns: 64, np: 16, ink: 1.8, rad: s => 1 + 0.06 * Math.sin(s * 12.6 + Lk.i),
        flake: soot < 0.5 ? (pts2, n) => specSeg(pts2, n, 0.955, '#fff6dc', 1.6) : undefined }); });
    // the empty S-hook from the last link's far end, along the curve's end tangent, lying on the table
    const Lk = links[links.length - 1], d = Lk.d, sd2 = V.norm(V.cross(d, [0, 1, 0])), st0 = V.add([Lk.c[0], 0.0011, Lk.c[2]], V.mul(d, Lk.hl - Lk.wr)), turn = ci === 1 ? -1 : 1;
    const hk = [[0, 0], [0.002, 0], [0.006, 0.0005 * turn], [0.0085, 0.0028 * turn], [0.0078, 0.0052 * turn], [0.0055, 0.006 * turn], [0.0042, 0.0046 * turn]].map(([a, b]) => V.add(st0, V.add(V.mul(d, a), V.mul(sd2, b))));
    const hA = arcOf(crPath(hk, 10)); tube3d(f, S, O, s => Cw(hA.at(s)), s => 0.0011 * u * (s > 0.92 ? 0.75 : 1), (n, s, ph, p) => gilt(n, p, 1, 2690 + ci), { ns: 50, np: 14, ref: () => Dw([0, 1, 0]), ink: 2.8 });
  });
  S.flush();
  return { noFx: true };
} });

// ---- MOURNING VEIL (Common: heroes gain 15% less stress). A widow's black veil of silk tulle, its gathered head sewn to
// a jet-beaded mourning comb, lying spread on the table in low soft folds out to a scalloped lace hem.
// 3D (rule 7): world metres, x right, y up, z toward the camera. The veil lies FLAT on the table: its gathered head runs
// along the comb at the back (7.4 cm, along x), heaped 0.9 cm high under it; from there it spills toward us and out to
// both sides in a fan to a rippled hem arc about 28 cm across and 11 cm deep, a little longer on the right (about 2:1 on
// screen). Six long low folds (each its own width and height, up to 6 mm) radiate from the gather and die out toward the
// hem; the hem lies on the table (1 mm). The hem is a 1.5 cm band of lace: a scalloped edge (scallops of uneven width)
// with open-work sprigs. The comb (a horn back-comb 8.4 cm wide, about a third of the veil's width; an arched upright bar
// 1.7 cm tall, leaned back 12 degrees, a crest of jet beads on it) stands on the gather; its teeth go down (and a little
// toward us) into the gather. Camera yaw 14, tilt 50, roll -5.
// Behind the comb the gathered head is bunched back on itself in a low ruffled puff (1 to 1.5 cm, tucked under the
// comb's span), so the comb sits inside the cloth; the veil's two side edges are rumpled (waves along them), the folds vary in
// width and length. Silk tulle: dark violet-grey and semi-transparent (alpha about 0.46 to 0.82, sheerest toward the
// hem), matte; lit through a normal with the folds' slopes exaggerated 3.5x, its tones set by rank and eased between stops
// (crest grey on the key side, then a mid tone, then a near-black trough); the hem an irregular sheer edge (alpha about
// 0.45 to 0.6) of scallops of varied width and depth, some folded under (a darker doubled crescent), no pale border. Horn: smooth (one softened solid),
// near-black and warm, a lighter lit rim along the bar's top arc, faint amber under it, one small hard highlight upper
// left. Jet beads: round and glossy, nine sizes, each a tight white catch-light and a dull reflection low on it. Teeth:
// six at uneven spacing, dark horn tapering from the root to a point, a short lit edge near the root, the tulle over
// their lower halves.
// Anchors: the veil is one height field between its head (a line under the comb) and its hem (a measured arc on the
// table); the comb stands on the gather's crest; the teeth root on the bar's lower edge; the faint contact shadow follows
// the veil's footprint and its hem; the lace band follows the measured outer edge.
// Layers: faint contact shadow > veil (fill through a density mask) > outline ink > net grain > lace hem > teeth, the
// tulle over their lower halves, their lit edges > comb bar, its amber top edge and highlight > jet beads.
def('rl_mourning_veil', { size: 0.15, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(2701), pose = { yaw: 14, tilt: 50, roll: -5 }, { Cw, Dw } = camOf(u, pose), O = q(0.0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  // folds: each starts in the gather (or forks off another partway), wanders across the veil and dies out by mid-length
  const folds = [[0.1, 0, 0.75], [0.26, 0, 1.15], [0.4, 0.12, 0.6], [0.55, 0, 0.95], [0.72, 0, 1.2], [0.9, 0.05, 0.55]].map(([c, t0, t1], i) => ({ c, t0, t1, w: [0.028, 0.06, 0.03, 0.045, 0.07, 0.035][i], h: 0.7 + rn() * 0.4, wa: 0.05 + rn() * 0.05, sd: 2720 + i }));
  const ES = [0, 0, 1], CD = [1, 0, 0], headC = [0, 0, -0.045];
  const head = v => V.add(headC, V.mul(CD, (v - 0.5) * 0.074));
  // the hem: a wide arc in front of the comb (radiating spill), a little longer on the right, gently rippled
  const hemP = v => { const th = (v - 0.5) * 2.7, k = 1 + 0.1 * Math.sin(th * 1.3 + 0.5) + 0.03 * (noise2(v * 5, 2, 2709) - 0.5) * 2; return [headC[0] + 0.13 * Math.sin(th) * k, 0, headC[2] + 0.004 + 0.105 * Math.cos(th) * k + 0.004 * Math.sin(v * 23)]; };
  const foldH = (t, v) => { let fd = 0; for (const F of folds) { if (t < F.t0) continue; const cc = F.c + F.wa * (noise2(t * 3.2, F.c * 10, F.sd) - 0.5) * 2 + 0.04 * (t - F.t0) * Math.sin(F.sd); const w = F.w * (0.5 + 0.9 * t), life = sstep(clamp((t - F.t0) / 0.1)) * (1 - sstep(clamp((t - F.t1 * 0.75) / (F.t1 * 0.5)))); fd += F.h * life * Math.exp(-Math.pow((v - cc) / w, 2)); } return fd; };
  const H = (t, v) => { const gath = 0.009 * Math.exp(-t / 0.09), amp = 0.0075 * clamp(t * 6), edge = sstep(clamp(Math.min(v, 1 - v) / 0.07)), lump = 0.0006 * (noise2(t * 5, v * 6, 2731) - 0.4) * clamp((t - 0.3) * 3), rip = 0.0011 * Math.max(0, Math.sin(v * 31 + 1.3)) * sstep(clamp((t - 0.8) / 0.15));
    const ruf = 0.0032 * Math.exp(-t / 0.12) * Math.max(0, Math.sin(v * 37 + 2 * noise2(v * 6, 1, 2733)));
    return (gath + ruf + amp * foldH(t, v) + Math.max(0, lump) + rip) * (0.3 + 0.7 * edge) + 0.001; };
  const pos = (t, v) => { const a = head(v), b = hemP(v), tt = Math.pow(t, 0.9), ed = Math.pow(Math.abs(v - 0.5) * 2, 6), wv = ed * Math.sin(PI * t) * (0.009 * Math.sin(t * 11 + v * 3) + 0.005 * Math.sin(t * 23 + 1));
    const dv = V.norm([b[0] - a[0], 0, b[2] - a[2]]), nx = [-dv[2], 0, dv[0]]; return [a[0] + (b[0] - a[0]) * tt + nx[0] * wv, H(t, v) + ed * Math.max(0, wv) * 0.25, a[2] + (b[2] - a[2]) * tt + nx[2] * wv]; };
  const surf = psurf((t, v) => Cw(pos(t, v)), 0, 0.85, 0, 1, 150, 320, () => '#000');
  const lF = K.lumOf(V.norm(Dw([0, 1, 0])));
  const silk = (n, t, v) => { const l = K.lumOf(n) - lF; let c = l > 0.0 ? mix('#2c2a36', '#a8a6be', Math.pow(clamp(l / 0.028), 0.9)) : mix('#030305', '#2c2a36', clamp(1 + l / 0.04));
    return c; };
  // the folds' light read through an exaggerated normal (their slopes x3.5), so the low ridges still show a lit crest, a
  // mid tone and a dark trough on the side away from the key
  const u0 = V.norm(Dw([0, 1, 0])), ex = n => { const d = V.dot(n, u0); return V.norm(V.add(u0, V.mul(V.sub(n, V.mul(u0, d)), 3.5))); };
  for (const qd of surf.quads) { if (V.dot(qd.n, Dw([0, 1, 0])) < 0) qd.n = V.mul(qd.n, -1); qd.l = K.lumOf(ex(V.norm(qd.n))) - lF; }
  // the tones by rank, eased (smoothstep between stops, so each ridge runs crest -> mid -> trough without steps): the
  // shaded fifth near black, the middle a dark violet-grey, the crests on the key side lifting to a soft grey
  { const ls = surf.quads.map(qd => qd.l).sort((a, b) => a - b), pc = q2 => ls[Math.floor(q2 * (ls.length - 1))], st = [[pc(0.08), '#060509'], [pc(0.35), '#1e1c26'], [pc(0.62), '#363442'], [pc(0.82), '#7a788e'], [pc(0.94), '#cac8de']];
    const tone = l => { if (l <= st[0][0]) return st[0][1]; for (let k2 = 0; k2 < st.length - 1; k2++) if (l <= st[k2 + 1][0]) return mix(st[k2][1], st[k2 + 1][1], sstep(clamp((l - st[k2][0]) / Math.max(1e-6, st[k2 + 1][0] - st[k2][0])))); return st[st.length - 1][1]; };
    for (const qd of surf.quads) qd.col = tone(qd.l); }
  const hem = psurf((t, v) => Cw(pos(t, v)), 0.85, 1, 0, 1, 12, 200, () => '#000');
  for (const qd of hem.quads) { if (V.dot(qd.n, Dw([0, 1, 0])) < 0) qd.n = V.mul(qd.n, -1); qd.col = mix(silk(V.norm(qd.n), qd.a, qd.b), '#4e4c5c', 0.6); }
  const vis = surf.quads.filter(qd => qd.n[2] > -0.01), hv = hem.quads.filter(qd => qd.n[2] > -0.01);
  const scal = [], under = []; { let v = 0, k3 = 0; while (v < 1) { const w = 0.012 + rn() * rn() * 0.05, dp = 0.025 + rn() * 0.04, n = 8, fold = (k3 % 4 === 2) || rn() < 0.12, sc = []; for (let i = 0; i <= n; i++) { const vv = Math.min(1, v + w * i / n), b = Math.sin(PI * i / n); sc.push(P(Cw(pos(1 - dp + dp * Math.pow(b, 0.7) * (fold ? 0.45 : 1), vv)))); } scal.push(...sc); if (fold) under.push(sc); v += w; k3++; } }
  const inner = Array.from({ length: 101 }, (_, i) => P(Cw(pos(0.85, 1 - i / 100))));
  const hemD = SO.sm([...scal, ...inner]);
  const foot = [...Array.from({ length: 41 }, (_, i) => P(Cw([...head(i / 40)].map((x, k) => k === 1 ? 0 : x)))), ...scal.slice().reverse()];
  const veilD = vis.map(qd => SO.pd(qd.p.map(P))).join(' ');
  // ---- the contact shadow on the table: the veil's footprint darkened (seen through the tulle), and a tight soft line
  // along the hem where the lace lies on the table
  { const bl = blurF(f, SO.w(5), 'vs'), bl2 = blurF(f, SO.w(2), 'vh');
    f.raw(`<path d="${SO.sm(foot)}" fill="#120e0c" opacity="0.18" filter="url(#${bl})"/><path d="${SO.sm(scal, false)}" fill="none" stroke="#0e0a08" stroke-width="${SO.w(6)}" opacity="0.5" transform="translate(${SO.w(2)},${SO.w(3)})" filter="url(#${bl2})"/>`); }
  // ---- the cloth bunched up behind and left of the comb (the veil's gathered head turned back on itself): a ruffled
  // puff from the head line back 2 to 3 cm, highest at the comb and running out past its left end, its back edge rumpled
  { const bx = v => headC[0] - 0.036 + 0.074 * v, BP = (t, v) => { const back = 0.011 + 0.004 * Math.sin(v * 5 + 1) + 0.002 * Math.sin(v * 17), x = bx(v) + 0.003 * Math.sin(t * 7 + v * 9), z = headC[2] + 0.004 - back * t;
      const hgt = (0.008 * (1 - t * t) * (0.5 + 0.5 * Math.sin(PI * v))) + 0.0022 * Math.max(0, Math.sin(v * 31 + t * 4)) * (1 - t) + 0.001; return [x, hgt, z]; };
    const pf = psurf((t, v) => Cw(BP(t, v)), 0, 1, 0, 1, 24, 90, () => '#000');
    for (const qd of pf.quads) { if (V.dot(qd.n, Dw([0, 1, 0])) < 0) qd.n = V.mul(qd.n, -1); const l = K.lumOf(V.norm(qd.n)) - lF; qd.col = mix('#060509', '#5a586a', clamp(0.4 + l / 0.06)); }
    const pv = pf.quads.filter(qd => qd.n[2] > -0.01); inkUnder(f, O, pv, 2.6);
    const mid = `rlo2pm${f.o.seed}`; f.defs.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000">${pv.map(qd => { const v = Math.round(255 * (0.9 - 0.25 * qd.a)); return `<path d="${SO.pd(qd.p.map(P))}" fill="rgb(${v},${v},${v})" stroke="rgb(${v},${v},${v})" stroke-width="${SO.w(1.3)}"/>`; }).join('')}</mask>`);
    f.raw(`<g mask="url(#${mid})">`); fills(f, O, pv, { blur: SO.w(0.8) }); f.raw('</g>'); }
  // ---- the comb: spine, teeth and beads in the comb's own frame on the gather's crest
  const top = pos(0.0, 0.5), up = V.norm([0, 1, -0.22]), cc = V.add(top, V.mul(up, 0.008)), nC = V.norm(V.cross(CD, up));
  const sp = s => { const x = (s - 0.5) * 0.084; return V.add(cc, V.add(V.mul(CD, x), V.mul(up, -0.011 * Math.pow(2 * (s - 0.5), 2)))); };
  const HORN = (n, p, thin = 0) => { const l = K.lumOf(n); let c = l > 0.5 ? mix('#0c0a0a', '#221a16', clamp((l - 0.5) * 2)) : mix('#030202', '#0c0a0a', l * 2); const hs = V.dot(n, V.norm(V.add(K.L3, [0, 0, 1]))); if (hs > 0.988) c = mix(c, '#d8ccc0', clamp((hs - 0.988) / 0.008));
    
    if (thin > 0) c = mix(c, '#9a5a22', thin * 0.7); return c; };
  // ---- the veil: an opaque fill through a density mask (thin = see-through), the ink just outside its union
  { const mid = `rlo2vm${f.o.seed}`, Pq = qd => SO.pd(qd.p.map(P));
    f.defs.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000">${vis.map(qd => { const p3 = pos(qd.a, qd.b), th = clamp((p3[1] - 0.001) / 0.008), a = 0.78 + 0.12 * th + 0.1 * clamp(1 - qd.a / 0.16) - 0.18 * sstep(clamp((qd.a - 0.55) / 0.3)), v = Math.round(255 * a), c = `rgb(${v},${v},${v})`; return `<path d="${Pq(qd)}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.3)}"/>`; }).join('')}</mask>`);
    f.raw(`<g mask="url(#${mid})">`); fills(f, O, vis, { blur: SO.w(2) }); f.raw('</g>'); }
  outlineOf(f, vis.map(qd => qd.p.map(P)), SO.w(4.2));
  // net grain: fine dark and pale specks over the tulle (the mesh at this size), a few soft crumples
  f.raw(mottle(f, veilD, K.E.bbox(vis.flatMap(qd => qd.p.map(P))), { freq: 0.95, oct: 1, seed: 2707, dk: [0.0, 0.0, 0.01], lt: [0.42, 0.42, 0.48], opD: 0.22, opL: 0.06 }));
  // the lace
  { const mid = `rlo2lc${f.o.seed}`; let holes = ''; for (let v = 0.02; v < 0.98; v += 0.03 + rn() * 0.025) { const t = 0.88 + rn() * 0.06, c = P(Cw(pos(t, v))), sz = SO.w(4 + rn() * 3), rot = rn() * 180;
      for (let k = 0; k < 3 + Math.floor(rn() * 2); k++) { const a = (rot + k * (110 + rn() * 40)) * PI / 180, d = sz * (0.8 + rn() * 0.6); holes += `<ellipse cx="${f1(c[0] + Math.cos(a) * d)}" cy="${f1(c[1] + Math.sin(a) * d * 0.7)}" rx="${f1(sz * (0.45 + rn() * 0.3))}" ry="${f1(sz * 0.22)}" transform="rotate(${f1(a * 180 / PI)} ${f1(c[0] + Math.cos(a) * d)} ${f1(c[1] + Math.sin(a) * d * 0.7)})" fill="#000"/>`; } }
    f.defs.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><path d="${hemD}" fill="#fff"/>${holes}</mask>`);
    f.raw(`<g mask="url(#${mid})" opacity="0.4">${hv.map(qd => `<path d="${SO.pd(qd.p.map(P))}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}"/>`).join('')}</g>`);
    // scallops folded under: the doubled tulle a darker crescent at the edge
    f.raw(`<g ${SO.clipTo(f, hemD)}>${under.map(sc => `<path d="${SO.sm(sc)}" fill="#0c0b10" opacity="0.45"/>`).join('')}</g>`);
    f.raw(`<g ${SO.clipTo(f, hemD)}><g transform="translate(${-SO.w(0.9)},${-SO.w(0.9)})" opacity="0.55">${holes.replace(/fill="#000"/g, 'fill="none" stroke="#6a6878" stroke-width="' + SO.w(1) + '"')}</g></g>`);
    f.raw(`<path d="${SO.sm(scal, false)}" stroke="${INK}" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.55"/>`); }
  // ---- six teeth rooted on the comb's lower edge at uneven spacing, in the comb's plane, going down (and a little toward
  // us) into the gather: dark horn tapering from the root to a point; the tulle passes over their lower halves; only a
  // short lit edge on the visible upper part
  { const S = scene(), td = V.norm(V.add(V.mul(up, -1), V.mul(nC, 0.55))), TE = [];
    for (const [s2, lk] of [[0.12, 0.9], [0.21, 1.1], [0.42, 0.8], [0.52, 1.05], [0.73, 0.95], [0.87, 1.0]]) { const b0 = V.add(sp(s2), V.mul(up, -0.0082)), len = 0.017 * lk;
      TE.push({ b0, len }); tube3d(f, S, O, t => Cw(V.add(b0, V.mul(td, len * t))), t => 0.0017 * u * (1 - 0.72 * t), (n, s3, ph, p) => HORN(n, p, 0), { ns: 14, np: 14, ref: () => Dw(CD), ink: 2.6 }); }
    S.flush();
    let g = ''; for (const T of TE) { const pts = Array.from({ length: 8 }, (_, i) => P(Cw(V.add(T.b0, V.mul(td, T.len * (0.5 + 0.55 * i / 7)))))); g += `<path d="${SO.sm(pts, false)}" stroke="#2c2a36" stroke-width="${SO.w(10)}" fill="none" stroke-linecap="round" opacity="0.72"/>`; }
    f.raw(`<g filter="url(#${blurF(f, SO.w(1.6), 'tt')})">${g}</g>`);
    let e = ''; for (const T of TE) { const pts = Array.from({ length: 3 }, (_, i) => P(Cw(V.add(V.add(T.b0, V.mul(CD, -0.001)), V.mul(td, T.len * (0.04 + 0.28 * i / 2)))))); e += `<path d="${SO.sm(pts, false)}" stroke="#7c7068" stroke-width="${SO.w(1.5)}" fill="none" stroke-linecap="round" opacity="0.8"/>`; }
    f.raw(e); }
  // ---- the comb's bar: smooth polished horn (one solid, softened, no grain), even near-black warm body, a lighter lit
  // rim along its top arc (it separates the bar from the cloth), faint amber in the thin top edge, one small hard
  // highlight upper left
  { const bw = s2 => (s2 < 0.04 || s2 > 0.96 ? 0.6 + 0.4 * sstep(Math.min(s2, 1 - s2) / 0.04) : 1);
    const BF = (s2, ph) => V.add(sp(s2), V.add(V.mul(nC, Math.cos(ph) * 0.0024 * bw(s2)), V.mul(up, Math.sin(ph) * 0.0085 * bw(s2))));
    const bar = psurf((s2, ph) => Cw(BF(s2, ph)), 0, 1, 0, PI * 2, 90, 36, () => '#000');
    const HVb = V.norm(V.add(K.L3, [0, 0, 1]));
    for (const qd of bar.quads) { const out = V.sub(Cw(BF(qd.a, qd.b)), Cw(sp(qd.a))); if (V.dot(qd.n, out) < 0) qd.n = V.mul(qd.n, -1); const n = V.norm(qd.n), l = K.lumOf(n);
      let c = l > 0.5 ? mix('#141010', '#3a302a', clamp((l - 0.5) * 2)) : mix('#060404', '#141010', l * 2); const top = Math.sin(qd.b);
      if (top > 0.82) c = mix(c, '#8a7666', clamp((top - 0.82) / 0.14) * clamp(l * 1.4));
      const hs = V.dot(n, HVb); if (hs > 0.985 && qd.a < 0.4) c = mix(c, '#f4eee8', clamp((hs - 0.985) / 0.008)); qd.col = c; }
    const bv = bar.quads.filter(qd => qd.n[2] > 0); inkUnder(f, O, bv, 4.2); fills(f, O, bv, { blur: SO.w(1.2) });
    const tp = Array.from({ length: 40 }, (_, i) => P(Cw(BF(0.04 + 0.92 * i / 39, PI / 2 - 0.25)))); f.raw(`<path d="${SO.sm(tp, false)}" stroke="#a08a76" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.9"/><path d="${SO.sm(tp.map(([x, y]) => [x, y + SO.w(1.6)]), false)}" stroke="#6a3e1c" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.45"/>`);
    const hl = Array.from({ length: 6 }, (_, i) => P(Cw(BF(0.14 + 0.09 * i / 5, PI * 0.2)))); f.raw(`<path d="${SO.sm(hl, false)}" stroke="#f4eee8" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/>`); }
  // ---- the jet beads on the crest: round, glossy, near black, each its own size; one tight white catch-light upper left
  // and a dull reflection of the cloth low on the far side
  { const bd = [[0.5, 0.0062], [0.38, 0.0042], [0.62, 0.0046], [0.28, 0.003], [0.72, 0.0034], [0.2, 0.0022], [0.8, 0.0025], [0.44, 0.0026, 1], [0.56, 0.0024, 1]];
    let g = ''; bd.sort((x, y) => (y[2] || 0) - (x[2] || 0)).forEach(([s2, br, back]) => { const c3 = V.add(V.add(sp(s2), V.mul(up, 0.0085 + br * 0.75)), V.mul(nC, back ? -0.0022 : 0.0006)), c = P(Cw(c3)), r = br * u * 0.9;
      g += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="#0c0b10" stroke="${INK}" stroke-width="${SO.w(1.8)}"/><path d="M${f1(c[0] - r * 0.75)} ${f1(c[1] + r * 0.2)} A${f1(r * 0.8)} ${f1(r * 0.8)} 0 0 0 ${f1(c[0] + r * 0.6)} ${f1(c[1] + r * 0.5)}" stroke="#4a4858" stroke-width="${f1(r * 0.28)}" fill="none" opacity="0.85"/><circle cx="${f1(c[0] - r * 0.35)}" cy="${f1(c[1] - r * 0.38)}" r="${f1(Math.max(SO.w(1.6), r * 0.2))}" fill="#ffffff"/>`; });
    f.raw(g); }
  return { noFx: true };
} });

// ---- EEL-SKIN GLOVES (Common: every hero begins each fight with 1 Momentum). A pair of gloves of eel skin, slick and
// wet-looking, mottled olive-black over a paler belly tone, lying one across the other on the table.
// 3D (rule 7): world metres, x right, y up, z toward the camera; both gloves lie flat on the table. Each glove is one
// solid: its outline a smooth union (signed distances) of a gauntlet cuff 9.4 cm wide and 5.5 cm long, a palm 7.4 cm
// wide, four fingers (2.1 to 1.7 cm wide at the root, narrowing 20% to blunt, slightly squared tips; 7.6, 8.4, 7.8 and
// 6.2 cm long, fanned a few degrees each and each bent a little) and a thumb angled 38 degrees out from the palm's side;
// its thickness a soft pillow (1.1 cm through the palm, rounding over 0.8 cm at every edge, the fingers as thick as
// they are wide allows), with shallow creases across each finger at its knuckles (each crease its own place and depth)
// and a turned, stitched hem roll round the cuff's open mouth (where a mouth faces us its dark inside shows under the
// lifted top layer). Inside the palm the thickness follows the palm's own edge (no valleys run back from the finger gaps). The right glove lies back up, turned 24 degrees; the left lies
// under it palm up (mirror-shaped), turned the other way and shifted down-left, so its cuff and three fingers show; the
// upper glove's surface rides up over the lower one where they cross (its base is the lower glove's surface there).
// Camera tilt 50, roll -4.
// Eel skin: olive-black, blotched with fine irregular darker mottles (noise on the glove's own surface); a paler belly
// tone only on the lower glove's palm; wet: a hard white sheen where the surface mirrors the key, broken into streaks;
// a fine skin grain.
// Anchors: each glove's height field over its own plane, posed on the table; the upper glove's base from the lower
// glove's measured height; the cuff stitches along the hem line measured from the cuff's edge distance.
// Layers: lower glove (ink underlay, facets) > its stitches > upper glove (ink underlay, facets) > its stitches and sheen.
def('rl_eel_skin', { size: 0.21, Yc: 0.02, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const rn = K.rngOf(2801), pose = { yaw: 0, tilt: 50, roll: -4 }, { Cw, Dw } = camOf(u, pose), O = q(0.0, 0.03), P = p => [O[0] + p[0], O[1] + p[1]];
  const len2 = (x, y) => Math.hypot(x, y), smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return b * (1 - h) + a * h - k * h * (1 - h); };
  const rbox = (x, y, cx, cy, hx, hy, r) => { const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r; return len2(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
  const cap = (x, y, ax, ay, bx, by, ra, rb) => { const vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy, t = clamp(((x - ax) * vx + (y - ay) * vy) / L2), r = ra + (rb - ra) * t; return len2(x - ax - vx * t, y - ay - vy * t) - r; };
  // the glove's fingers: [root x, root y, length, root half-width, angle (deg from +y), bend]
  const FG = [[-0.026, 0.088, 0.076, 0.0102, 7, 0.004], [-0.0085, 0.092, 0.084, 0.0106, 1, 0.003], [0.0095, 0.09, 0.078, 0.01, -4, -0.002], [0.026, 0.082, 0.062, 0.0088, -11, -0.004]];
  const fingerD = (x, y, F) => { const [rx, ry, L, hw, ang, bend] = F, a = ang * PI / 180, dx = Math.sin(-a), dy = Math.cos(a);
    // a bent finger as two tapered segments
    const mx = rx + dx * L * 0.5 + dy * bend, my = ry + dy * L * 0.5 - dx * bend, tx = rx + dx * L, ty = ry + dy * L;
    const sq = 1 + 0.25 * clamp((((x - rx) * dx + (y - ry) * dy) / L - 0.85) / 0.15);   // a slightly squared tip
    return Math.min(cap(x, y, rx, ry - 0.01, mx, my, hw, hw * 0.9), cap(x, y, mx, my, tx - dx * hw * 0.8, ty - dy * hw * 0.8, hw * 0.9, hw * 0.8 * sq)); };
  const gloveD = (x, y) => { let d = rbox(x, y, 0, 0.05, 0.037, 0.044, 0.016);
    d = smin(d, rbox(x, y, 0, -0.012, 0.047 - 0.006 * clamp((y + 0.04) / 0.03), 0.03, 0.006), 0.006);
    for (const F of FG) d = smin(d, fingerD(x, y, F), 0.005);
    d = smin(d, cap(x, y, -0.03, 0.035, -0.07, 0.072, 0.0125, 0.0098), 0.008);
    return d; };
  const creaseH = (x, y, mirror) => { let c = 0; FG.forEach((F, i) => { const [rx, ry, L, hw, ang] = F, a = ang * PI / 180, dx = Math.sin(-a), dy = Math.cos(a), along = ((x - rx) * dx + (y - ry) * dy) / L, across = ((x - rx) * dy - (y - ry) * dx);
      if (Math.abs(across) > hw * 1.1) return; for (const k of [0.36 + 0.04 * Math.sin(i * 3), 0.64 + 0.03 * Math.cos(i * 5)]) { const w = 0.012 + 0.006 * Math.sin(i + k * 9); c += (0.0012 + 0.0004 * Math.sin(i * 7 + k * 20)) * Math.exp(-Math.pow((along - k - 0.04 * across / hw) * L / w * 4, 2)); } }); return c; };
  const T = 0.011, RR = 0.012;
  // inside the palm the thickness follows the palm's own edge, so the gaps between the fingers do not run back into it
  const palmD = (x, y) => Math.max(rbox(x, y, 0, 0.05, 0.037, 0.044, 0.016), -(y - 0.082));
  const height = (x, y) => { let d = gloveD(x, y); if (d > 0) return -1; const dp = palmD(x, y); if (dp < 0) d = Math.min(d, Math.max(dp, d - 0.004 * clamp(-dp / 0.006)));
    let h = T * Math.pow(Math.max(0, 1 - Math.pow(1 - clamp(-d / RR), 2)), 0.62);
    // the cuff's turned hem: a raised roll 0.7 cm in from the cuff's mouth
    if (y < -0.025) h += 0.0022 * Math.exp(-Math.pow((y + 0.0365) / 0.003, 2)) * clamp(-d / 0.003);
    return Math.max(0.0004, h - creaseH(x, y) * clamp(-d / 0.004)); };
  // placement: local (x, y) -> table (x, z), each glove its turn and offset; B mirrored
  const G = [{ ang: -112 * PI / 180, ox: 0.018, oz: -0.012, mir: 1, back: true, seed: 2803 }, { ang: -64 * PI / 180, ox: -0.022, oz: 0.024, mir: -1, back: false, seed: 2809 }];
  const toTab = (g, x, y) => { const xx = x * g.mir, c = Math.cos(g.ang), s = Math.sin(g.ang); return [g.ox + xx * c - y * s, g.oz + xx * s + y * c]; };
  const fromTab = (g, X, Z) => { const c = Math.cos(g.ang), s = Math.sin(g.ang), dx = X - g.ox, dz = Z - g.oz; return [(dx * c + dz * s) * g.mir, -dx * s + dz * c]; };
  const lower = G[1], upper = G[0];
  const hOf = (g, x, y) => { const h = height(x, y); if (h < 0) return -1; if (g === upper) { const [X, Z] = toTab(g, x, y), [bx, by] = fromTab(lower, X, Z), hb = height(bx, by); return h + (hb > 0 ? hb : 0); } return h; };
  const HV = V.norm(V.add(K.L3, [0, 0, 1])), nUp = V.norm(Dw([0, 1, 0])), lFg = K.lumOf(nUp);
  const eel = (n, x, y, g) => { const l = K.lumOf(n); const belly = g.back ? 0 : 0.6 * clamp(-palmD(x, y) / 0.01);
    const lr = l - lFg; let c = lr > 0 ? mix('#3a3e2a', '#747a58', clamp(lr / 0.18)) : mix('#080906', '#3a3e2a', clamp(1 + lr / 0.3)); c = mix(c, lr > -0.1 ? '#8e8862' : '#2e2a1a', belly);
    const m = noise2(x * 260, y * 140, g.seed) * 0.6 + noise2(x * 620, y * 360, g.seed + 1) * 0.4; if (m > 0.5) c = mix(c, '#060704', clamp((m - 0.5) * 4) * (0.8 - belly * 0.6));
    const gr = noise2(x * 1400, y * 1400, g.seed + 2); c = mix(c, gr > 0.5 ? '#7a8064' : '#060805', Math.abs(gr - 0.5) * 0.16);
    const sp = V.dot(n, HV), curv = clamp((0.985 - V.dot(n, nUp)) / 0.05), brk = noise2(x * 380, y * 70, g.seed + 7); if (sp > 0.93) c = mix(c, '#e8ecdc', Math.pow(clamp((sp - 0.93) / 0.06), 1.3) * curv * clamp((brk - 0.32) * 3) * 0.9);
    return c; };
  const drawGlove = (g) => { const st = 0.0007, quads = []; const NX = Math.round(0.2 / st), NY = Math.round(0.3 / st);
    const hgrid = new Map(); const H = (i, j) => { const key = i * 10000 + j; if (!hgrid.has(key)) { const x = -0.1 + i * st, y = -0.05 + j * st; hgrid.set(key, hOf(g, x, y)); } return hgrid.get(key); };
    const W3 = (i, j, h) => { const x = -0.1 + i * st, y = -0.05 + j * st, [X, Z] = toTab(g, x, y); return Cw([X, h, Z]); };
    const base = (i, j) => { const x = -0.1 + i * st, y = -0.05 + j * st; if (g !== upper) return 0.0004; const [X, Z] = toTab(g, x, y), [bx, by] = fromTab(lower, X, Z), hb = height(bx, by); return 0.0004 + (hb > 0 ? hb : 0); };
    const Hc = (i, j) => { const h = H(i, j); return h < 0 ? base(i, j) : h; };
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const hs = [H(i, j), H(i + 1, j), H(i + 1, j + 1), H(i, j + 1)]; if (hs.every(h => h < 0)) continue;
      const p = [W3(i, j, Hc(i, j)), W3(i + 1, j, Hc(i + 1, j)), W3(i + 1, j + 1, Hc(i + 1, j + 1)), W3(i, j + 1, Hc(i, j + 1))]; let n = V.norm(V.cross(V.sub(p[2], p[0]), V.sub(p[3], p[1]))); if (V.dot(n, Dw([0, 1, 0])) < 0) n = V.mul(n, -1);
      const x = -0.1 + (i + 0.5) * st, y = -0.05 + (j + 0.5) * st; quads.push({ p, n, z: (p[0][2] + p[2][2]) / 2, col: eel(n, x, y, g), x, y }); }
    // the smooth outline: the zero contour of the glove's distance field, raised to its base where it lies on the other glove
    const loops = contourLoops((i, j) => gloveD(-0.1 + i * st, -0.05 + j * st), NX, NY).map(lp => lp.map(([i, j]) => P(W3(i, j, base(i, j)))));
    const od = loops.map(lp => SO.pd(lp)).join(' ');
    const vis = quads.filter(qd => qd.n[2] > -0.05);
    f.raw(`<path d="${od}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(11)}" stroke-linejoin="round"/>`);
    f.raw(`<g ${SO.clipTo(f, od)}>`); fills(f, O, vis, { blur: SO.w(0.7) }); f.raw('</g>');
    // the cuff's open mouth: a flattened slit at the cuff's end. Its upper lip is the top layer's hem roll lifted 3 mm off
    // the lower layer; under it a dark crescent of the inside, a glimpse of the paler lining at its back, and the lower
    // layer's lip below. Drawn as a lens: upper lip (on the top surface, a little in from the end) over a lower lip (at
    // the base plus 1 mm, at the end), pinched to nothing at the cuff's two corners.
    { const N = 30, xs = Array.from({ length: N + 1 }, (_, i) => -0.029 + 0.058 * i / N), pin = x => Math.pow(Math.max(0, 1 - Math.pow(x / 0.029, 2)), 0.85);
      const PT = (x, y, h) => P(W3((x + 0.1) / st, (y + 0.05) / st, h)), bz = (x, y) => base(Math.round((x + 0.1) / st), Math.round((y + 0.05) / st)), hS = (x, y) => { const h = hOf(g, x, y); return h > 0 ? h : bz(x, y); };
      // a lens: both lips meet at the corners on the surface; the upper (the hem roll) lifted, the lower lip pushed out
      const upL = xs.map(x => { const k2 = pin(x), y = -0.0392 + 0.0065 * k2; return PT(x, y, hS(x, y) + 0.004 * k2); });
      const loL = xs.map(x => { const k2 = pin(x), y = -0.0392 - 0.004 * k2; return PT(x, y, hS(x, y) + 0.0002); });
      const mid = (t) => xs.map((x, i) => { const a = upL[i], b = loL[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; });
      const lens = SO.sm([...upL, ...loL.slice().reverse()]);
      f.raw(`<path d="${lens}" fill="#050604" stroke="${INK}" stroke-width="${SO.w(1.6)}" stroke-linejoin="round"/>`);
      // the inside graded: darkest under the upper lip, a little of the lower layer's inner face lit toward the lower lip
      f.raw(`<g ${SO.clipTo(f, lens)}><path d="${SO.sm(mid(0.75), false)}" stroke="#24261a" stroke-width="${SO.w(5)}" fill="none" opacity="0.8" filter="url(#${blurF(f, SO.w(1.4), 'cm')})"/><path d="${SO.sm(mid(0.55).slice(11, 20), false)}" stroke="#7a6a48" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.55" stroke-linecap="round"/></g>`);
      f.raw(`<path d="${SO.sm(upL.slice(1, 30), false)}" stroke="#9aa080" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.75" stroke-linecap="round"/>`); }
    // the cuff hem's stitches: short dark stitches along the roll's lower edge, each its own length and gap
    { let g2 = '', x = -0.044; while (x < 0.044) { const len = 0.0024 + rn() * 0.0012, y = -0.0395 + (rn() - 0.5) * 0.0006, h1 = hOf(g, x, y), h2 = hOf(g, x + len, y); if (h1 > 0 && h2 > 0) { const a = P(W3((x + 0.1) / st, (y + 0.05) / st, h1 + 0.0002)), b = P(W3((x + len + 0.1) / st, (y + 0.05) / st, h2 + 0.0002)); g2 += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="#0a0c08" stroke-width="${SO.w(1.6)}" stroke-linecap="round" opacity="0.75"/><path d="M${f1(a[0] - SO.w(0.5))} ${f1(a[1] - SO.w(0.6))} L${f1(b[0] - SO.w(0.5))} ${f1(b[1] - SO.w(0.6))}" stroke="#b4b890" stroke-width="${SO.w(0.7)}" stroke-linecap="round" opacity="0.5"/>`; } x += len + 0.0016 + rn() * 0.0012; }
      f.raw(g2); }
    return vis; };
  drawGlove(lower); drawGlove(upper);
  return { noFx: true };
} });
