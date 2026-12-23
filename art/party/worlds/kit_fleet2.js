// World VII, the Icebound Fleet, at the newest standard (2026-12-23): what its redrawn foes share. A new file; no older kit is changed.
// solid()   a form built in the round and drawn from itself. The masses (capsules with their own radii, eggs) run together like flesh;
//           the outline is where that surface meets the paper, so a limb always joins what it grows from and nothing is a tube.
//           The light then falls in five cel tones (kit_rime2 relief), the hatching follows the turn, and the free edges are inked.
//           o.within: regions that cut it (a hem, a cuff, a waterline); o.open(p): where it runs on into its neighbour, no ink.
// cap, egg, ridge, cut, fold(s): masses. fold = a trough with the lit plane beside it.
// arm / leg / trunk: people, dressed or bare, from joints; share() gives one drawing to several bones.
// rind, needles, icicles, floe, crumbs: frost on what faces the wind (drawing +x and up), never cotton wool, never a disc.
'use strict';
const Q = require('./kit_rime2');
const F2 = require('./kit_foe2');
const { K, E, INK, relief, surface, edges, clipDraw, split, side, hand, fist, head, bareShin, dense, inside, seg } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame, lp } = E;
const W = { shadowTint: '#232738', mud: '#36424e', keyTint: '#f4f8ff' };
const base = (seed, h, o = {}) => K.foeBase(seed, Object.assign({}, W, { groundY: h - 30, grimeY: h + 400 }, o));

// tones, light to dark
const T = {
  skin: ['#e6e9e4', '#c3c9c9', '#98a0aa', '#666a82', '#363750'],
  skinF: ['#c4cacc', '#a2a8b0', '#7b8193', '#50536b', '#2c2d44'],
  bite: ['#a9a4b6', '#7e788f', '#565068', '#363147', '#1e1b2c'],
  navy: ['#8c9fb8', '#5b7090', '#3a4c6a', '#243049', '#121929'],
  navyF: ['#5f7088', '#40516c', '#2a3850', '#1a2438', '#0e1421'],
  tar: ['#6d7078', '#444851', '#2c2f38', '#1b1d25', '#0d0e13'],
  canvas: ['#d6d1be', '#afa994', '#857f6e', '#575349', '#2f2d2b'],
  canvasF: ['#a7a292', '#837e70', '#605c52', '#3e3b37', '#232222'],
  wool: ['#bdb8b0', '#908b85', '#676460', '#444345', '#25252b'],
  woolB: ['#ab9a86', '#83725f', '#5e5144', '#3e352f', '#211c1c'],
  linen: ['#eae8dc', '#c6c5bb', '#989a98', '#676b75', '#393d4b'],
  leather: ['#a08468', '#735a45', '#4e3c30', '#332722', '#1a1413'],
  oak: ['#a99a86', '#7f7262', '#5b5147', '#3c3632', '#201d1d'],
  hull: ['#8b8780', '#55524f', '#38373a', '#242429', '#121216'],
  iron: ['#c3cad0', '#7f868e', '#53595f', '#33373d', '#17191d'],
  steel: ['#f2f6f8', '#b9c4cc', '#7f8b96', '#4d5865', '#252c36'],
  ice: ['#ffffff', '#dfebf1', '#adc4d3', '#728ea4', '#3d566e'],
  iceD: ['#d5e4ec', '#9fb9c9', '#6d8a9f', '#476279', '#27394c'],
  hair: ['#a9aaa6', '#75777a', '#4c4f57', '#2f313a', '#17181f'],
  rope: ['#cfc7ae', '#a1987f', '#736b5a', '#4a453d', '#282524'],
  ivory: ['#fbf4de', '#e0d4b4', '#b3a585', '#7a6e5c', '#443c38'],
};
const sk5 = t => ({ h: t[0], l: t[1], b: t[2], s: t[3], d: t[4] });   // for hand, fist, head
const dim = (t, k, c = '#1b2030') => t.map(v => mix(v, c, k));
const tint = (t, c, k) => t.map(v => mix(v, c, k));

// masses
const cap = (p, r, h = 1, x) => Object.assign({ p, r, h }, x), egg = (c, rx, ry, a = 0, h, x) => Object.assign({ c, rx, ry, a, h: h ?? Math.min(rx, ry) }, x);
const ridge = (p, r, h = 0.9) => cap(p, r, h, { add: true }), cut = (p, r, h = 0.9) => cap(p, r, h, { add: true, k: -1 }), bump = (c, rx, ry, a, h) => egg(c, rx, ry, a, h, { add: true });
const taper = (n, w, o = {}) => Array.from({ length: n }, (_, i) => { const t = n > 1 ? i / (n - 1) : 0; return w * (o.open ? 0.35 + 0.65 * t : o.start ? 1 - 0.7 * t : 0.3 + 0.7 * Math.sin(Math.PI * (0.12 + 0.76 * t))); });
// a fold of cloth along p, w its trough's half width; the lit plane lies on the light's side
function fold(p, w = 6, h = 0.8, o = {}) { p = Q.spline(p, 3); const L = o.L || [0.6, -0.8], n = p.length, r = taper(n, w, o), d = norm(sub(p[n - 1], p[0])); let m = [-d[1], d[0]]; if (m[0] * L[0] + m[1] * L[1] > 0) m = mul(m, -1); return [cut(p, r, h), ridge(p.map((q, i) => add(q, mul(m, r[i] * 1.7))), r.map(v => v * 1.5), h * (o.rk ?? 0.34))]; }   // m: away from the light, so the ridge's lit side drops into the trough
const folds = (list, L) => list.flatMap(([p, w, h, o]) => fold(p, w, h, Object.assign({ L }, o || {})));

// ---- the outline of a surface
const reg = poly => { const D = poly.length > 50 ? poly : dense(poly, 5); return (x, y) => { const s = seg(D, [x, y]); return inside(D, [x, y]) ? s : -s; }; };
const under = line => reg([...line, [line[line.length - 1][0] + 4000, line[line.length - 1][1]], [4000, -4000], [-4000, -4000], [line[0][0] - 4000, line[0][1]]].map(p => [...p.slice(0, 2), 1]));   // keeps what is above the line (left to right)
function contour(H, bb, g) {
  const nx = Math.ceil((bb[2] - bb[0]) / g), ny = Math.ceil((bb[3] - bb[1]) / g), V = []; for (let j = 0; j <= ny; j++) { const r = new Float32Array(nx + 1); for (let i = 0; i <= nx; i++) r[i] = H(bb[0] + i * g, bb[1] + j * g) || 1e-6; V.push(r); }
  const N = new Map(), P = new Map(), key = (i, j, v) => (j * (nx + 1) + i) * 2 + v, link = (a, b) => { (N.get(a) || N.set(a, []).get(a)).push(b); (N.get(b) || N.set(b, []).get(b)).push(a); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = V[j][i], b = V[j][i + 1], c = V[j + 1][i + 1], d = V[j + 1][i], x = bb[0] + i * g, y = bb[1] + j * g, e = [];
    if ((a > 0) !== (b > 0)) { const k = key(i, j, 0); P.set(k, [x + g * a / (a - b), y]); e.push(k); } if ((b > 0) !== (c > 0)) { const k = key(i + 1, j, 1); P.set(k, [x + g, y + g * b / (b - c)]); e.push(k); }
    if ((c > 0) !== (d > 0)) { const k = key(i, j + 1, 0); P.set(k, [x + g * d / (d - c), y + g]); e.push(k); } if ((d > 0) !== (a > 0)) { const k = key(i, j, 1); P.set(k, [x, y + g * a / (a - d)]); e.push(k); }
    if (e.length === 2) link(e[0], e[1]); else if (e.length === 4) { if ((a + b + c + d > 0) === (a > 0)) { link(e[0], e[1]); link(e[2], e[3]); } else { link(e[0], e[3]); link(e[1], e[2]); } } }
  const seen = new Set(), L = []; for (const k0 of N.keys()) { if (seen.has(k0)) continue; const l = []; let k = k0, prev = null; while (k != null && !seen.has(k)) { seen.add(k); l.push(P.get(k)); const n = N.get(k).find(q => q !== prev && !seen.has(q)); prev = k; k = n; } if (l.length > 5) L.push(l); }
  return L.sort((a, b) => b.length - a.length).map(l => l.map((p, i) => { const a = l[(i - 1 + l.length) % l.length], b = l[(i + 1) % l.length], u = norm(sub(p, a)), v = norm(sub(b, p)); return u[0] * v[0] + u[1] * v[1] < 0.35 ? [...p, 1] : [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; }));
}
const reach = M => { let b = [1e9, 1e9, -1e9, -1e9]; const put = (p, r) => { b = [Math.min(b[0], p[0] - r), Math.min(b[1], p[1] - r), Math.max(b[2], p[0] + r), Math.max(b[3], p[1] + r)]; }; for (const m of M) if (!m.add) { if (m.c) put(m.c, Math.max(m.rx, m.ry)); else m.p.forEach((p, i) => put(p, m.r[i])); } return b.map((v, i) => v + (i < 2 ? -8 : 8)); };
const dOf = L => L.map(l => 'M' + l.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z').join('');
// o: step (3 for a man), soft, th, hatch, hw, hl, within, open, after(info), tex [name, opacity], iw, ih, cast, noise, ro: more for relief
function solid(f, M, tones, o = {}) {
  const g = o.step || 3, H = surface(M, o.soft ?? 14), wi = (o.within || []).map(w => typeof w === 'function' ? w : reg(w)), H2 = wi.length ? (x, y) => { let h = H(x, y); for (const w of wi) h = Math.min(h, w(x, y)); return h; } : H;
  const L = contour(H2, reach(M), g); if (!L.length) return null; const S = L.filter((l, i) => i === 0 || (o.parts !== false && l.length > 14)), d = dOf(S), bb = E.bbox(S.flat()), s = o.pen || g / 3;
  f.part(d, { bb, fill: tones[2], shade: 0.1, inkW: 0, hatch: false, cast: o.cast ?? false, castOp: 0.45, gritOp: 0.2 });
  const lam = relief(f, d, bb, H, tones, Object.assign({ step: g, th: o.th || [0.93, 0.75, 0.46, 0.17], hatch: o.hatch ?? 8.5 * s, hw: 1.5 * s, hl: 17 * s, hop: 0.5, noise: 0.035 }, o.ro || {})), info = { S: S[0], all: S, d, bb, lam, H };
  clipDraw(f, d, () => { if (o.tex) f.raw(`<rect x="${bb[0]}" y="${bb[1]}" width="${bb[2] - bb[0]}" height="${bb[3] - bb[1]}" fill="url(#${o.tex[0]}${f.o.seed})" opacity="${o.tex[1]}"/>`); if (o.after) o.after(info); f.raw(`<rect x="${bb[0]}" y="${bb[1]}" width="${bb[2] - bb[0]}" height="${bb[3] - bb[1]}" fill="url(#grit${f.o.seed})" opacity="${o.grit ?? 0.3}"/>`); });
  if (o.ink !== false) for (const l of S) edges(f, l, o.open || (() => false), (o.iw || 1.7) * s, (o.ih || 3.8) * s);
  return info;
}
// lay other tones on a part of a form already drawn (a white patch, a stain, another cloth): same surface, same light. region: outline
function repaint(f, info, region, tones, o = {}) { const d = E.smooth(region), g = o.step || 3; relief(f, d, E.bbox(region), info.H, tones, Object.assign({ step: g, th: o.th || [0.93, 0.75, 0.46, 0.17], hatch: o.hatch ?? 9 * g / 3, hw: 1.5 * g / 3, hl: 17 * g / 3, hop: 0.5, noise: 0.035 }, o.ro || {})); if (o.line !== false) f.line([...region, region[0]], o.lw || 1.4, INK, { op: o.lop ?? 0.55 }); }
// fur over a form drawn with solid(): locks that lie along flow(p), toned by the light on the form itself, thick where a tone turns and in
// the shade, few in the light; tufts stand off the outline where the coat runs out over it. o.g spacing, o.len, o.w, o.edge length of tufts,
// o.keep(p) 0..1, o.quiet share of the lit locks left out, o.free(p): the outline may be tufted here
function fur(f, info, tones, flow, o = {}) {
  const { S, bb, lam } = info, g = o.g || 18, th = o.th || [0.93, 0.75, 0.46, 0.17], A = [], len = o.len || 40, w = o.w || 12, idx = v => (v > th[0] ? 0 : v > th[1] ? 1 : v > th[2] ? 2 : v > th[3] ? 3 : 4);
  clipDraw(f, info.d, () => { for (let y = bb[1]; y < bb[3]; y += g * 0.8) for (let x = bb[0]; x < bb[2]; x += g) { const p = [x + (f.r() - 0.5) * g * 1.4, y + (f.r() - 0.5) * g * 1.4]; if (!inside(S, p) || (o.keep && f.r() > o.keep(p))) continue; A.push(p); } const m = flow([(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2]); A.sort((a, b) => (b[0] * m[0] + b[1] * m[1]) - (a[0] * m[0] + a[1] * m[1]));
    for (const p of A) { const v = lam(p[0], p[1]), t = idx(v), near = Math.min(...th.map(q => Math.abs(q - v))) < 0.06; if (!near && t < 3 && f.r() < (o.quiet ?? 0.6)) continue; const d = rot(norm(flow(p)), (f.r() - 0.5) * (o.stray ?? 0.45)), l = len * (0.6 + f.r() * 0.8), up = f.r(), c = tones[Math.max(0, Math.min(4, t + (up < 0.3 ? -1 : up > 0.82 ? 1 : 0)))]; Q.lock(f, p, d, l, w * (0.6 + f.r() * 0.7), (f.r() - 0.5) * l * 0.3, c, near || t > 2 || f.r() < 0.25 ? (o.ink || 2) * (0.7 + f.r() * 0.6) : 0, { inkOp: 0.75, lit: t && f.r() < 0.4 ? tones[Math.max(0, t - 1)] : null }); } });
  const n = S.length, e = o.edge ?? len * 0.55; if (e) for (let i = 0; i < n; i += Math.max(1, Math.round((o.eg || g * 0.7) / 4))) { const p = S[i]; if (o.free && !o.free(p)) continue; const a = S[(i - 3 + n) % n], b = S[(i + 3) % n], t = norm(sub(b, a)); let m = [t[1], -t[0]]; if (inside(S, add(p, mul(m, 5)))) m = mul(m, -1); const d = norm(flow(p)), k = d[0] * m[0] + d[1] * m[1]; if (k < -0.35) continue; const q = norm(add(d, mul(m, 0.35 - Math.min(0, k)))), l = e * (0.45 + f.r() * 0.9), v = lam(p[0] - m[0] * 6, p[1] - m[1] * 6); const r = add(p, mul(m, -4)), wd = w * (0.7 + f.r() * 0.6); f.stroke([r, add(add(r, mul(q, l * 0.55)), mul(m, 2)), add(r, mul(q, l))], wd + 3.4, INK, { taper: 'start' }); f.stroke([add(r, mul(q, -4)), add(add(r, mul(q, l * 0.5)), mul(m, 1)), add(r, mul(q, l * 0.94))], wd, tones[idx(v)], { taper: 'start' }); }
}
// wet fur frozen into a rope where it hung, an icicle for its point. (x, y): root, l: length, w: width
function tag(f, x, y, l, w, tones, o = {}) { const t = o.t ?? 2, n = f.r() < 0.5 ? 2 : 1, up = o.root ?? w * 0.9; for (let q = 0; q < n; q++) { const k = q ? 0.62 : 1, x0 = x + (q ? w * 0.6 * (f.r() < 0.5 ? 1 : -1) : 0), L = l * (q ? 0.45 + f.r() * 0.3 : 1), b = (f.r() - 0.5) * L * 0.16, c = (f.r() - 0.5) * w * 0.5; f.stroke([[x0, y - up], [x0 + c, y + L * 0.35], [x0 + b, y + L * 0.7], [x0 + b * 0.6, y + L * 1.02]], w * 1.12 * k + 4.4, INK, { taper: 'start' }); f.stroke([[x0, y - up], [x0 + c, y + L * 0.35], [x0 + b, y + L * 0.7], [x0 + b * 0.6, y + L]], w * 1.12 * k, tones[t], { taper: 'start' }); f.stroke([[x0 - w * 0.2 * k, y - up * 0.8], [x0 + c - w * 0.22 * k, y + L * 0.35], [x0 + b * 0.8 - w * 0.06, y + L * 0.86]], w * 0.42 * k, tones[Math.min(4, t + 1)], { op: 0.9 }); f.stroke([[x0 + w * 0.22 * k, y - up * 0.6], [x0 + c + w * 0.2 * k, y + L * 0.3], [x0 + b + w * 0.05, y + L * 0.74]], w * 0.24 * k, tones[Math.max(0, t - 1)], { op: 0.95 }); f.stroke([[x0, y - up * 0.5], [x0 + c, y + L * 0.4], [x0 + b * 0.8, y + L * 0.8]], 2, tones[4], { op: 0.7 }); if (o.ice !== false && f.r() < (o.p ?? 0.6)) icicle(f, x0 + b * 0.6, y + L * 0.93, L * (0.18 + f.r() * 0.3), w * 0.5 * k); } }
// a net of frozen cord. A, B: its top edge; rows deep; cell size; gone(i, j): torn away. Knots iced, ends hanging
function net(f, A, B, rows, cell, o = {}) {
  const n = Math.max(2, Math.round(E.len(sub(B, A)) / cell)), d = norm(sub(B, A)), P = (i, j) => { const x = i / n, sag = (o.sag ?? 0.12) * E.len(sub(B, A)) * 4 * x * (1 - x) * (0.4 + 0.6 * j / rows); return add(lerp(A, B, x), [(o.dx || 0) * j + Math.sin(i * 2.1 + j * 1.7) * cell * 0.13 + (j % 2 ? cell * 0.5 * d[0] : 0), j * cell * 0.62 + sag + Math.sin(i * 1.3 - j * 2.2) * cell * 0.1]); }, c = o.col || '#9aa3a0', w = o.w || 3.4, gone = o.gone || ((i, j) => j > rows * (0.55 + 0.45 * Math.sin(i * 1.9 + 0.7) ** 2)), seg2 = (a, b) => { const m = add(lerp(a, b, 0.5), [0, cell * 0.06]); f.line([a, m, b], w + 2.2, INK); f.line([a, m, b], w, c); f.line([a, m, b].map(p => add(p, [w * 0.2, -w * 0.28])), w * 0.34, '#e6edee', { op: 0.75 }); }, K_ = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i <= n; i++) { if (gone(i, j)) continue; const p = P(i, j); K_.push(p); for (const e of j % 2 ? [i, i + 1] : [i - 1, i]) { if (e < 0 || e > n) continue; if (!gone(e, j + 1) && j + 1 < rows) seg2(p, P(e, j + 1)); else if (f.r() < 0.6) { const q = lerp(p, P(e, j + 1), 0.4 + f.r() * 0.3); seg2(p, [q[0] * 0.5 + p[0] * 0.5, q[1] + cell * 0.12]); } } }
  for (const p of K_) { f.flat(ell(p, w * 0.95, w * 0.85, 0.4, 7), c, { stroke: INK, sw: 1.2 }); if (f.r() < (o.ice ?? 0.45)) needles(f, [add(p, [-w, -w * 0.6]), p, add(p, [w, -w * 0.5])], w * 1.8, { gap: 1.4, sw: 1.7 }); if (f.r() < (o.drip ?? 0.2)) icicle(f, p[0], p[1] + w * 0.6, cell * (0.3 + f.r() * 0.5), w * 1.2); }
  if (o.head !== false) { const l = [A, ...Array.from({ length: n - 1 }, (_, i) => P(i + 1, 0)), B]; F2.rope(f, l, w * 1.9, c, { cast: false }); }
}
// a hole of black water in the ice: an uneven sheet with a rim of broken floe behind and in front. x0..x1 at y
function lead(f, x0, x1, y, h, o = {}) { const n = 26, w = x1 - x0, m = (x0 + x1) / 2, P = k => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [m + Math.cos(a) * w / 2 * k * (0.93 + f.r() * 0.13), y + Math.sin(a) * h / 2 * k * (0.86 + f.r() * 0.26)]; }); f.flat(P(1.07), '#8fa9ba', { stroke: INK, sw: 2.2 }); f.flat(P(1.05).map(p => add(p, [0, -2])), '#dfebf1'); f.flat(P(1), '#0a1019', { stroke: INK, sw: 2 }); f.flat(P(0.8).map(p => add(p, [0, 1])), '#121d2a'); for (let i = 0; i < (o.rip ?? 12); i++) { const p = [x0 + w * (0.08 + f.r() * 0.8), y + (f.r() - 0.5) * h * 0.62], l = 20 + f.r() * 70; f.stroke([p, add(p, [l * 0.5, -1.6]), add(p, [l, 0.6])], 2.6, i % 3 ? '#4d6b82' : '#b9d0dd', { op: 0.8 }); } }
// the outline a set of masses would have, without drawing it: to lay things under a form before it is drawn
const outlineOf = (M, o = {}) => { const H = surface(M, o.soft ?? 14), wi = (o.within || []).map(w => typeof w === 'function' ? w : reg(w)); return contour((x, y) => wi.reduce((h, w) => Math.min(h, w(x, y)), H(x, y)), reach(M), o.step || 6)[0]; };
// give one drawing to bones: cuts [[bone, region or list of regions]..]; joint(at, dir): the half plane on dir's side, lapping by r
const share = split, half = (P, d, r = 10) => side(add(P, mul(norm(d), -Math.min(18, r * 0.4))), d, r);
// a form that grows out of another with no edge: nothing at a, whole at b
function fade(f, a, b, draw) { const i0 = f.out.length, v = draw(), g = f.out.splice(i0).join('\n'), id = f.id('fd'); f.defs.push(`<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-500" y="-500" width="4000" height="4000"><rect x="-500" y="-500" width="4000" height="4000" fill="url(#${id}g)"/></mask>`); f.raw(`<g mask="url(#${id})">${g}</g>`); return v; }

// ---------------------------------------------------------------- frost
// needles of rime growing out of an edge into the wind. pts: the edge; w their length; o.dir; o.gap; o.keep
function needles(f, pts, w = 9, o = {}) {
  const C = Q.spline(pts, 5), S = Q.arcLen(C), L = S[S.length - 1], dir = norm(o.dir || [0.75, -0.65]), g = o.gap || 2.6, ph = f.r() * 6;
  for (let i = 0; i < L / g; i++) { const t = (i + f.r()) / (L / g), k = (0.35 + 0.65 * Math.abs(Math.sin(t * 9 + ph) * Math.sin(t * 23 + ph * 2))) * Math.min(1, t * 7, (1 - t) * 7); if (k < 0.12) continue; const q = Q.at(C, S, L * t), p = add(q.p, [(f.r() - 0.5) * 2, (f.r() - 0.5) * 2]), d = norm(add(dir, [(f.r() - 0.5) * 0.9, (f.r() - 0.5) * 0.7])), l = w * k * (0.5 + f.r() * 0.8);
    f.stroke([add(p, mul(d, -l * 0.35)), add(p, mul(d, l * 0.4)), add(p, mul(d, l))], (o.sw || 2.6) * (0.6 + f.r() * 0.8), f.r() < 0.68 ? '#f3f8fa' : f.r() < 0.6 ? '#c4d8e3' : '#7f9bb0', { op: 0.95 }); }
}
// a rind: frost packed on an upward or windward surface: a thin bright line on the edge, needles standing off it into the wind, and
// feathers of hoar running in over the surface, long and short, so it has no lower edge
function rind(f, pts, w = 8, o = {}) {
  const C = Q.spline(pts, 6), S = Q.arcLen(C), L = S[S.length - 1], ph = f.r() * 9, sg = o.side || 1, g = Math.max(1.7, w * 0.17); if (C.length < 4) return;
  const at = t => { const q = Q.at(C, S, L * t), a = Q.at(C, S, Math.max(0, L * t - 3)).p, b = Q.at(C, S, Math.min(L, L * t + 3)).p, d = norm(sub(b, a)); return [q.p, mul([d[1], -d[0]], sg), d]; }, amt = t => Math.min(1, t * 5, (1 - t) * 5) * (0.45 + 0.35 * Math.sin(t * L * 0.045 + ph) + 0.25 * Math.sin(t * L * 0.13 + ph * 2));
  for (const [k, c, op] of [[1.25, '#6e8ba1', 0.6], [1, '#c9dbe6', 0.95], [0.72, '#f7fbfd', 0.98]]) for (let i = 0; i < L / g; i++) { const t = (i + f.r()) / (L / g), a = amt(t); if (a < 0.1) continue; const [p, m, d] = at(t), l = w * k * a * (0.7 + f.r() * 1.0), v = norm(add(mul(m, -1), add(mul(d, (f.r() - 0.5) * 1.1), [0, 0.25]))), r = add(p, mul(m, w * 0.12)); f.stroke([r, add(r, mul(v, l * 0.5)), add(r, mul(v, l * 1.25))], w * (0.3 + f.r() * 0.22), c, { op, taper: 'start' }); }
  const A = []; for (let i = 0; i <= L / 7; i++) { const t = i / (L / 7), [p, m] = at(Math.min(1, t)); A.push([add(p, mul(m, w * 0.16)), Math.max(0, amt(t))]); }
  f.flat([...A.map(([p, a]) => add(p, [0, -w * 0.12 * a])), ...A.slice().reverse().map(([p, a]) => add(p, [0, w * 0.34 * a]))], '#fbfdfe');
  if (o.needles !== false) needles(f, A.map(q => q[0]), w * (o.nl ?? 0.62), { sw: Math.max(1.5, w * 0.17), gap: Math.max(2.2, w * 0.24), dir: o.dir });
}
// the run of a drawn form's own outline between the points nearest a and b, left to right: where rime, stitches or a hem must lie
function rim(info, a, b, o = {}) { const S = info.S, n = S.length, near = p => { let k = 0, m = 1e9; S.forEach((q, i) => { const d = E.len(sub(q, p)); if (d < m) { m = d; k = i; } }); return k; }, i = near(a), j = near(b), f1 = (j - i + n) % n, back = f1 > n / 2, L = back !== !!o.long ? n - f1 : f1, st = back !== !!o.long ? -1 : 1, R = []; for (let k = 0; k <= L; k += o.every || 3) R.push(S[(i + st * k + n * 4) % n].slice(0, 2)); return R.length > 3 ? R : [a, lerp(a, b, 0.33), lerp(a, b, 0.66), b]; }
const rimeOn = (f, info, a, b, w, o = {}) => rind(f, rim(info, a, b, o), w, o);
// icicles hanging plumb: each a drawn-out drop with a core of shade and one lit edge. pts: roots [x, y, length, width]
function icicle(f, x, y, l, w) { const b = (f.r() - 0.5) * w * 0.3; f.flat([[x - w * 0.62, y - w * 0.25, 1], [x + w * 0.62, y - w * 0.25, 1], [x + w * 0.34 + b, y + l * 0.3], [x + w * 0.16 + b, y + l * 0.68], [x + b * 0.5, y + l, 1], [x - w * 0.13 + b, y + l * 0.62], [x - w * 0.36 + b, y + l * 0.26]], '#b4cad8', { stroke: '#1b2836', sw: Math.max(1, w * 0.14) }); f.stroke([[x - w * 0.26, y], [x - w * 0.2 + b, y + l * 0.36], [x, y + l * 0.8]], w * 0.3, '#5f7f97', { op: 0.75 }); f.stroke([[x + w * 0.28, y], [x + w * 0.16 + b, y + l * 0.3], [x + w * 0.05 + b, y + l * 0.62]], w * 0.24, '#ffffff', { op: 0.95 }); }
function icicles(f, pts, n, l0, l1, w = 6) { const C = Q.spline(pts, 5), S = Q.arcLen(C), L = S[S.length - 1]; const R = Array.from({ length: n }, () => f.r()).sort((a, b) => a - b); R.forEach((t, i) => { const q = Q.at(C, S, L * (0.03 + 0.94 * (t * 0.6 + (i + 0.5) / n * 0.4))), k = f.r(), l = l0 + (l1 - l0) * k * k; icicle(f, q.p[0], q.p[1], l, w * (0.55 + 0.6 * (l / l1))); }); }
// a block of broken sea ice: top face, two or three side faces, a snow lip, bubbles and one crack that starts at an edge
function floe(f, c, w, h, o = {}) {
  // sea ice breaks in sheets: each block is a slab with a top, a thickness that shows its layers, and a tilt; now and then one stands on its edge
  const R = (a, b) => a + (b - a) * f.r(), Z = v => v.map(p => [p[0], p[1], 1]), T5 = o.t || ['#f4f9fb', '#c9dae4', '#93afc1', '#5b7a91', '#2f475d'], up = h > w * 1.05 || (o.up ?? f.r() < 0.18), m = f.r() < 0.5 ? 1 : -1;
  const P = (x, y) => add(c, [x * w * m, y * h]), J = (x, y, k = 0.12) => P(x + R(-k, k), y + R(-k, k));
  let top, rim_, lit;
  if (up) { top = [J(-0.62, 0.3), J(-0.5, -0.55), J(-0.12, -1.02), J(0.2, -0.86), J(0.3, 0.42)]; rim_ = [top[4], top[3], J(0.62, -0.62), J(0.86, 0.1), J(0.7, 0.46)]; lit = m < 0; }
  else { const t = R(-0.16, 0.2); top = [J(-1.0, -0.1 + t), J(-0.45, -0.72 + t * 0.6), J(0.3, -0.78), J(0.96, -0.42 - t), J(0.6, -0.08 - t * 0.6), J(-0.3, 0.12 + t * 0.4)]; rim_ = [top[0], top[5], top[4], top[3], J(0.92, 0.16, 0.06), J(0.5, 0.5, 0.06), J(-0.3, 0.52, 0.06), J(-0.86, 0.34, 0.06)]; lit = m > 0; }
  const all = up ? [top[0], top[1], top[2], top[3], rim_[2], rim_[3], rim_[4], top[4], J(-0.2, 0.5, 0.05)] : [top[0], top[1], top[2], top[3], ...rim_.slice(4)]; f.flat(Z(all), T5[2], { stroke: INK, sw: o.sw || 2.4 });
  if (up) { f.flat(Z([top[0], top[1], top[2], top[3], top[4], all[8]]), lit ? T5[3] : T5[1]); f.flat(Z(rim_), lit ? T5[1] : T5[3]); const g = [lerp(top[1], top[3], 0.15), top[2], top[3], lerp(top[3], top[4], 0.4), lerp(top[2], top[0], 0.45)]; f.flat(Z(g), lit ? T5[2] : T5[0]); f.line(Z([top[2], top[3], top[4]]), 1.8, '#ffffff', { op: 0.9 }); for (let i = 0; i < 4; i++) { const a = lerp(top[3], top[4], (i + 0.6) / 4.4), b = lerp(rim_[2], rim_[4], (i + 0.6) / 4.4); f.line([a, add(lerp(a, b, 0.5), [0, R(-3, 3)]), b], 1.6, i % 2 ? T5[4] : '#f4f9fb', { op: 0.6 }); } }
  else { const [a, , , d] = [top[0], 0, 0, top[3]], e = top[5], g = top[4]; f.flat(Z([a, e, rim_[6], rim_[7]]), lit ? T5[3] : T5[1]); f.flat(Z([e, g, rim_[5], rim_[6]]), lit ? T5[2] : T5[3]); f.flat(Z([g, d, rim_[4], rim_[5]]), lit ? T5[1] : T5[4]); f.flat(Z(top), T5[1]); f.flat(Z([lerp(top[0], top[1], 0.6), top[1], top[2], lerp(top[2], top[3], 0.55), lerp(top[4], top[2], 0.35), lerp(top[5], top[1], 0.4)]), T5[0]); f.line(Z([a, e, g, d]), 1.8, '#ffffff', { op: 0.95 });
    for (const k of [0.34, 0.66]) f.line([lerp(a, rim_[7], k), lerp(e, rim_[6], k), lerp(g, rim_[5], k), lerp(d, rim_[4], k)], 1.5, k > 0.5 ? T5[4] : '#e3eef4', { op: 0.55 }); f.line(Z([e, lerp(e, rim_[6], 0.9)]), 1.4, INK, { op: 0.5 }); f.line(Z([g, lerp(g, rim_[5], 0.9)]), 1.4, INK, { op: 0.5 }); const k = lerp(top[1], top[2], R(0.2, 0.8)); f.line(Z([k, lerp(k, g, 0.45), lerp(k, e, 0.9)]), 1.4, T5[3], { op: 0.7 }); for (let i = 0; i < 4; i++) { const q = lerp(lerp(top[0], top[3], R(0.15, 0.8)), lerp(top[1], top[2], 0.5), R(0, 0.7)), l = w * R(0.08, 0.2); f.stroke([q, add(q, [l * 0.5, -1]), add(q, [l, 0.5])], 1.6, T5[2], { op: 0.7 }); } }
  if (o.needles !== false && w > 18) needles(f, up ? [top[1], top[2], top[3]] : [top[1], top[2], lerp(top[2], top[3], 0.6)], Math.min(9, h * 0.16), { gap: 4 });
}
// the ice he stands on: a thin shadow and scattered chips, no disc
function footing(f, c, rx, o = {}) { const n = 22; f.flat(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return add(c, [Math.cos(a) * rx * (0.9 + f.r() * 0.16), Math.sin(a) * (o.ry || 10) * (0.75 + f.r() * 0.4)]); }), '#101824', { op: 0.42 }); f.flat(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return add(c, [Math.cos(a) * rx * 0.72 * (0.9 + f.r() * 0.16), -1 + Math.sin(a) * (o.ry || 10) * 0.55]); }), '#0b1019', { op: 0.4 });
  for (let i = 0; i < (o.chips ?? 14); i++) { const p = add(c, [(f.r() * 2 - 1) * rx * 1.05, (f.r() - 0.2) * 7]), s = (o.cs || 5) * (0.5 + f.r()); f.flat([[p[0] - s, p[1] + s * 0.3, 1], [p[0] - s * 0.3, p[1] - s * 0.7, 1], [p[0] + s * 0.8, p[1] - s * 0.35, 1], [p[0] + s, p[1] + s * 0.3, 1]], '#bfd3df', { stroke: INK, sw: 1.2 }); f.flat([[p[0] - s * 0.3, p[1] - s * 0.6, 1], [p[0] + s * 0.8, p[1] - s * 0.3, 1], [p[0], p[1] + s * 0.05, 1]], '#ffffff'); } }
// a crack in frozen skin or ice, from one place, forking
function crack(f, p, a, L, w = 2, col = '#241f33', d = 0) { let q = p, t = a; const n = 4, run = [p]; for (let i = 0; i < n; i++) { t += (f.r() - 0.5) * 0.9; q = add(q, rot([L / n, 0], t)); run.push([...q, 1]); if (d < 2 && i > 0 && f.r() < 0.5) crack(f, q, t + (f.r() < 0.5 ? 0.8 : -0.8), L * 0.4, w * 0.6, col, d + 1); } f.stroke(run, w, col, { op: 0.85, taper: 'start' }); f.line(run.map(v => add(v, [1, -1.2])), 0.8, '#eef5f7', { op: 0.5 }); }

// ---------------------------------------------------------------- people
// a dressed or bare limb over two bones. J: [root, joint, end]; r: radii at root, mid upper, joint, mid lower, end. o.f: more masses;
// o.cloth: auto folds at the joint with this strength; o.lap; other options go to solid(). in_: which way the inside of the bend lies.
function limb(f, J, r, tones, bones, o = {}) {
  const [A, B, C] = J, u = norm(sub(B, A)), v = norm(sub(C, B)), nu = [-u[1], u[0]], nv = [-v[1], v[0]], z = u[0] * v[1] - u[1] * v[0], s = z > 0 ? 1 : -1, a = (t, k = 0) => add(lerp(A, B, t), mul(nu, k * s * r[1])), b = (t, k = 0) => add(lerp(B, C, t), mul(nv, k * s * r[3]));   // k > 0: the inside of the bend
  const M = [cap([A, a(0.45, o.sw?.[0] || 0), B], [r[0], r[1], r[2]], 1), cap([B, b(0.36, o.sw?.[1] || 0), C], [r[2] * 0.98, r[3], r[4]], 1)];
  if (o.cloth) { const w = r[2] * 0.2 * o.cloth, L = f.L, bent = Math.min(1, Math.abs(Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])))) / 1.2); M.push(...folds([[[add(B, mul(add(mul(u, -1), v), r[2] * 0.62)), a(0.86, 0.2), a(0.74, -0.62)], w * 1.2, 0.9 * (0.5 + bent)], [[add(B, mul(add(mul(u, -1), v), r[2] * 0.6)), b(0.12, 0.1), b(0.2, -0.7)], w * 1.2, 0.9 * (0.5 + bent)], [[a(0.9, 0.8), a(0.66, 0.35), a(0.46, -0.5)], w, 0.8], [[b(0.14, 0.8), b(0.36, 0.3), b(0.55, -0.55)], w, 0.8], [[a(0.14, -0.8), a(0.34, -0.1), a(0.56, 0.5)], w, 0.7], [[b(0.62, 0.75), b(0.76, 0), b(0.82, -0.8)], w * 0.8, 0.7]], L)); }
  if (o.f) M.push(...o.f({ a, b, u, v }));
  const m = norm(add(u, v)), lap = Math.max(o.lap || 0, r[2] * 1.08), cutA = side(B, mul(m, -1), lap), cutB = side(B, m, lap); let I; share(f, () => { I = solid(f, M, tones, Object.assign({ open: p => E.len(sub(p, A)) < r[0] * (o.root ?? 0.75), soft: r[2] * 0.5 }, o)); }, [[bones[0], cutA], [bones[1], cutB]]);
  return { a, b, u, v, I };
}
// a cuff or roll of cloth round a limb at P, across it (dir d), half width r, height h
function cuff(f, P, d, r, h, tones, o = {}) { const n = [-d[1], d[0]], q = (x, y) => add(P, add(mul(n, x * r), mul(d, y * h))); return solid(f, [cap([q(-0.86, 0), q(0, (o.bow ?? 0.35)), q(0.86, 0)], [h * 0.5, h * 0.56, h * 0.5], 1), ...folds([[[q(-0.5, -0.5), q(-0.44, 0.1), q(-0.52, 0.7)], h * 0.1, 0.9], [[q(0.3, -0.4), q(0.38, 0.2), q(0.3, 0.8)], h * 0.1, 0.9]], f.L)], tones, Object.assign({ step: 2.4, pen: 0.9, soft: 4 }, o)); }
// a sea boot: shaft top at the knee or calf (Kp), ankle A, sole at gy, toe to +x (o.dir). r: calf radius, l: length of foot
function boot(f, Kp, A, gy, r, l, tones, bones, o = {}) {
  const s = o.dir || 1, X = (x, y) => [A[0] + x * l * s, gy - y * l], hy = (gy - A[1]) / l, d = norm(sub(A, Kp)), M = [cap([Kp, lerp(Kp, A, 0.5), lerp(Kp, A, 0.9)], [r, r * 0.86, r * 0.66]), cap([A, X(-0.06, 0.2)], [r * 0.68, l * 0.2]), cap([X(-0.02, hy * 0.55), X(0.34, 0.22), X(0.6, 0.13)], [l * 0.22, l * 0.17, l * 0.125]), ...folds([[[X(-0.24, hy * 0.8), X(0.0, hy * 0.72), X(0.24, hy * 0.86)], l * 0.03, 1], [[X(-0.22, hy * 1.1), X(0.02, hy), X(0.22, hy * 1.16)], l * 0.03, 1], [[X(0.26, 0.4), X(0.36, 0.26), X(0.32, 0.1)], l * 0.022, 1], [[X(0.38, 0.34), X(0.46, 0.22), X(0.42, 0.08)], l * 0.02, 1]], f.L)];
  const cu = norm(add(d, [s * 0.5, 0.3])); share(f, () => solid(f, M, tones, Object.assign({ within: [[X(-0.6, 9), X(1.2, 9), [...X(1.2, 0.03), 1], [...X(-0.6, 0.0), 1]]], open: p => E.len(sub(p, Kp)) < r * 0.8 && o.shaft !== true, soft: 8 }, o)), [[bones[0], half(A, mul(cu, -1), r * 0.4)], [bones[1], half(A, cu, r * 0.4)]]);
  f.bone(bones[1]); f.flat([X(-0.2, 0.05), X(0.2, 0.05), X(0.68, 0.06), X(0.7, 0.01), [...X(0.2, 0.0), 1], [...X(0.16, 0.014), 1], [...X(0.06, 0.014), 1], [...X(0.05, 0.0), 1], X(-0.2, 0.005)], '#17141a', { stroke: INK, sw: 1.4 }); f.line([X(-0.18, 0.055), X(0.2, 0.058), X(0.66, 0.068)], 1.1, tones[0], { op: 0.6 }); return { X };
}
// stripes round a form: at(t) centre point, n(t) across, r(t) half width
function bands(f, at, n, r, ts, w, col, o = {}) { for (const t of ts) { const p = at(t), m = n(t), k = r(t) * 1.25, bow = (o.bow ?? 0.3) * r(t), d = [-m[1], m[0]]; f.stroke([-1, -0.6, 0, 0.6, 1].map(x => add(add(p, mul(m, x * k)), mul(d, bow * (1 - x * x) + (f.r() - 0.5) * 1.6))), w, col, { op: o.op ?? 0.8 }); } }
const hairs = (f, F, list, w, col, op = 0.9) => { for (const l of list) f.stroke(Q.spline(F(l), 4), w, col, { op }); };
// a mass of beard or hair: outline in the frame's units, strands down it. o.lines: strand guides
function shock(f, F, pts, tones, lines, o = {}) { const p = F(pts), d = f.part(p, { fill: tones[2], shadow: tones[4], light: tones[1], shade: 0.35, maxShade: o.ms || 9, inkW: o.iw || 1.4, inkHeavy: o.ih || 2.8, hatch: false, cast: false, k: 0.85 }); clipDraw(f, d, () => { for (let q = 0; q < lines.length - 1; q++) for (const t of [0.3, 0.62]) { const a = Q.spline(F(lines[q]), 4), b = Q.spline(F(lines[q + 1]), 4), m = 7, c = Array.from({ length: m }, (_, i) => lerp(a[Math.round(i / (m - 1) * (a.length - 1))], b[Math.round(i / (m - 1) * (b.length - 1))], t)); f.stroke(c, (o.w || 5) * 0.7, t < 0.5 ? tones[4] : tones[1], { op: 0.75 }); } lines.forEach((l, i) => { const c = Q.spline(F(l), 4); f.stroke(c, (o.w || 5), tones[3 + (i % 2)], { op: 0.8 }); f.stroke(c.map(q => add(q, [2.2, -1.2])), (o.w || 5) * 0.5, tones[i % 3 ? 1 : 0], { op: 0.75 }); }); }); return d; }
module.exports = Object.assign({}, Q, { F2, W, base, T, sk5, dim, tint, cap, egg, ridge, cut, bump, taper, fold, folds, reg, under, contour, outlineOf, solid, share, half, fade, repaint, fur, tag, net, lead, needles, rind, rim, rimeOn, icicle, icicles, floe, footing, crack, limb, cuff, boot, bands, hairs, shock, rope: F2.rope, chain: F2.chain, tube: F2.tube, lp });
