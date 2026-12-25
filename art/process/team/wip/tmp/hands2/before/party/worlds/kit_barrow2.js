// The Hollow Barrow's foes at the newest standard (2026-12-23): what cold and plague do, drawn once for all of them. Everything draws
// into the current bone, facing right, light from the upper right.
//   rime()    hoar frost lying on an upper edge: a lumpy crust with its own thickness, crystals standing out of it
//   mould()   a colony of small furred cushions, the old grey ones under the young green: never a ring
//   bubo()    a gland blown tight: a hard lit crown, a dark foot, vessels creeping over it from its root
//   hoar()    frost ferns creeping in from an edge; soil(): the frozen earth they stand on; rags(): a torn edge
'use strict';
const G = require('./kit_forge2');
const W3 = require('./kit_foe3');
const { E, INK, F2, F3, V2, pal, clip, split, side } = G;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm, Fig } = E;
const C = {
  skin: pal('#a9b0a4', { d: '#65716d', dd: '#343d40', l: '#dce2d4' }), skinF: pal('#828b83', { d: '#4c5856', dd: '#282f33', l: '#aeb7ab' }),
  linen: pal('#aaa48f', { d: '#69675b', dd: '#363632', l: '#ddd8c2' }), linenD: pal('#837e6d', { d: '#4e4c44', dd: '#292926', l: '#b5af99' }),
  moss: pal('#525845', { d: '#2f352d', dd: '#181c1a', l: '#838a6d' }), black: pal('#3b3c3a', { d: '#232527', dd: '#121315', l: '#686a64' }),
  umber: pal('#5f4a38', { d: '#362b24', dd: '#1a1514', l: '#957b5e' }), rust: pal('#7a4c34', { d: '#452c23', dd: '#201615', l: '#ae7a55' }),
  wood: pal('#75614a', { d: '#40352a', dd: '#1e1916', l: '#a8926f' }), iron: G.P.iron, steel: { c: '#676c6c', d: '#363b3f', dd: '#17191c', l: '#a2a8a6', h: '#e6ebe6' },
  silver: { c: '#8b908a', d: '#4b5152', dd: '#22262a', l: '#c3c8bd', h: '#f2f4ea' }, bone: F2.BONE,
};
const MO = ['#5c6b4c', '#75845c', '#93a078', '#aeb594', '#4a5842'];
const RI = { c: '#c3d0d0', d: '#839aa2', l: '#f0f6f3' };
const rnd = (f, a, b) => a + (b - a) * f.r();
const fig = (seed, o = {}, k = 1) => G.big(new Fig(G.foeBase(seed, Object.assign({ inkW: 1.8, inkHeavy: 3.8, shadowTint: '#1b2226', mud: '#20241f' }, o))), k);
const CL = (f, p, o = {}) => F3.cloth(f, p, Object.assign({ inkW: 1.8, inkHeavy: 3.6, shade: 0.12, maxShade: 9, hatch: false }, o));
const LE = (f, p, o = {}) => F3.leather(f, p, Object.assign({ inkW: 1.8, inkHeavy: 3.6, shade: 0.2, maxShade: 9, hatch: false }, o));
const SK = (f, p, o = {}) => F3.flesh(f, p, Object.assign({ inkW: 1.8, inkHeavy: 3.4, shade: 0.16, maxShade: 10, hatch: false }, o));
// a shape and what is drawn inside it
function form(f, pts, look, inside) { const d = f.part(pts, look); if (inside) clip(f, d, inside); return d; }
// points resampled along a line, st apart
function walk(l, st) { const o = [l[0]]; for (let i = 1; i < l.length; i++) { const L = E.len(sub(l[i], l[i - 1])), n = Math.max(1, Math.round(L / st)); for (let k = 1; k <= n; k++) o.push(lerp(l[i - 1], l[i], k / n)); } return o; }
// hoar on an upper edge. pts: the edge, left to right; h how deep it lies; it thins to nothing at both ends
function rime(f, pts, h = 9, o = {}) {
  const P = walk(F2.spline(pts, 4), h * 0.8), n = P.length - 1, up = [], dn = [], N = P.map((p, i) => { const d = norm(sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])); return d[0] >= 0 ? [d[1], -d[0]] : [-d[1], d[0]]; });
  P.forEach((p, i) => { const t = i / n, w = Math.min(1, Math.sin(Math.PI * (0.03 + 0.94 * t)) * 1.7); up.push(add(p, mul(N[i], h * w * rnd(f, 0.3, 0.8)))); dn.push(add(p, mul(N[i], -h * w * rnd(f, 0.15, i % 3 ? 0.65 : 1.5)))); });
  const q = [...up, ...dn.slice().reverse()]; f.flat(q.map(p => add(p, [-1, h * 0.35])), '#10181c', { op: 0.35 }); f.flat(q, RI.c, { stroke: '#28343a', sw: o.sw ?? 1.2 });
  f.flat([...P.map((p, i) => add(p, mul(N[i], -h * 0.12))), ...dn.slice().reverse()], RI.d, { op: 0.75 }); f.line(up.slice(1, -1).map((p, i) => add(p, mul(N[i + 1], -h * 0.22))), h * 0.24, RI.l, { op: 0.95 });
  for (let i = 1; i < n; i++) if (f.r() < 0.5) { const p = up[i], a = Math.atan2(N[i][1], N[i][0]) + rnd(f, -0.7, 0.7), l = h * rnd(f, 0.35, 0.9); f.line([add(p, rot([-1, 0], a)), add(p, rot([l, 0], a))], Math.max(1, h * 0.12), i % 2 ? RI.l : RI.c, { straight: true }); }
}
// frost ferns from points inward: [x, y, angle, length]
function hoar(f, L, w = 1.7) { for (const [x, y, a, l] of L) G.fern(f, [x, y], a, l, w, { col: '#dbe7e6', under: '#4c6066', depth: 3 }); }
// frost dust: tiny pale grains and ticks inside a region, thickest toward the line `to`
function dust(f, region, n, to, o = {}) { const b = E.bbox(region), T = to || null, D = (b[3] - b[1]) * (o.reach ?? 0.5); for (let i = 0; i < n; i++) { const p = [rnd(f, b[0], b[2]), rnd(f, b[1], b[3])]; if (!G.inside(p, region)) continue; if (T && f.r() < G.dline(p, T) / D) continue; const r = rnd(f, 1, 2.8) * (o.k ?? 1); if (i % 4) f.flat([[p[0] - r, p[1]], [p[0], p[1] - r * 0.7], [p[0] + r, p[1]], [p[0], p[1] + r * 0.6]], i % 3 ? RI.l : RI.c, { op: rnd(f, 0.5, 0.95) }); else f.line([add(p, [-r * 1.6, r * 0.5]), add(p, [r * 1.6, -r * 0.8])], r * 0.6, RI.l, { op: 0.7, straight: true }); } }
// cold breath: slow S strokes, each swelling and dying, never crossing hard
function breath(f, L) { for (const [x, y, h, sw, w] of L) { const l = F2.spline([[x, y], [x + sw * 0.7, y - h * 0.26], [x - sw * 0.5, y - h * 0.58], [x + sw * 0.4, y - h]], 6); f.stroke(l, w * 1.8, '#c9d6d4', { op: 0.3 }); f.stroke(l.map(q => add(q, [w * 0.2, 0])), w * 0.8, '#e9f0ec', { op: 0.55 }); } }
// a colony of furred cushions round c; rx, ry its reach
function mould(f, c, rx, ry, o = {}) {
  const n = o.n ?? Math.round(5 + rx * ry / 60), k = o.k ?? 1, L = Array.from({ length: n }, () => { const a = f.r() * 6.283, r = Math.pow(f.r(), 0.6); return [c[0] + Math.cos(a) * rx * r, c[1] + Math.sin(a) * ry * r, (1.1 - r * 0.6) * rnd(f, 3.4, 6.4) * k]; }).sort((a, b) => a[1] - b[1]);
  f.flat(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283; return [c[0] + Math.cos(a) * rx * rnd(f, 0.8, 1.15), c[1] + Math.sin(a) * ry * rnd(f, 0.8, 1.2) + 1.5 * k]; }), '#20281f', { op: 0.55 });
  L.forEach(([x, y, r], i) => { const col = MO[Math.floor(f.r() * 5)], q = Array.from({ length: 9 }, (_, j) => { const a = j / 9 * 6.283; return [x + Math.cos(a) * r * rnd(f, 0.9, 1.3), y + Math.sin(a) * r * rnd(f, 0.6, 0.9)]; });
    f.flat(q, col, { stroke: '#1b2119', sw: 0.9 * k }); f.flat([[x - r * 0.9, y + r * 0.1], [x, y + r * 0.2], [x + r * 0.9, y + r * 0.1], [x + r * 0.4, y + r * 0.7], [x - r * 0.5, y + r * 0.7]], mix(col, '#12180f', 0.55), { op: 0.65 });
    for (let j = 0; j < 7; j++) { const a = -2.8 + j * 0.42 + rnd(f, -0.15, 0.15), l = r * rnd(f, 1.15, 1.75); f.line([[x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.4], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.9]], 0.9 * k, j % 2 ? mix(col, '#eef0d8', 0.55) : mix(col, '#1a2016', 0.4)); }
    if (i % 4 === 1) { const e = [x + rnd(f, -3, 3) * k, y - r * 2.1]; f.line([[x, y - r * 0.5], e], 1 * k, '#c9ccb2'); f.flat(ell(e, 1.5 * k, 1.3 * k, 0, 6), '#d9dabf', { stroke: '#1b2119', sw: 0.6 * k }); } });
}
// a swollen gland. c middle, rx ry, a tilt. The skin over it is stretched thin: a hard light on the crown, vessels from the root (at angle ra)
function bubo(f, c, rx, ry, a = 0, p = C.skin, o = {}) {
  const q = pal(o.c || mix(p.c, '#5f6f4a', 0.4), { d: o.d || '#46523f', dd: '#1f2824', l: '#cfd6b2' }), F = z => z.map(v => { const r = add(c, rot([v[0] * rx, v[1] * ry], a)); return v[2] ? [...r, 1] : r; });
  const out = [[1.0, 0.02], [0.82, 0.62], [0.3, 0.98], [-0.32, 0.95], [-0.86, 0.6], [-1.02, 0.0], [-0.8, -0.62], [-0.28, -0.97], [0.36, -0.94], [0.84, -0.56]].map(v => mul(v, rnd(f, 0.95, 1.05)));
  form(f, F(out), SK(f, q, { cast: true, castOp: 0.5, inkW: o.inkW ?? 1.7, inkHeavy: o.inkHeavy ?? 3.4, shade: 0.1 }), () => {
    const S = z => ell(add(c, mul(f.L, z[0] * Math.min(rx, ry))), rx * z[1], ry * z[1], a, 14), R = v => lerp(c, v, 1);
    f.flat([...F(ell([0, 0], 1.2, 1.2, 0, 14))], q.d, { op: 0.9 }); f.flat(S([0.26, 0.86]), q.c); f.flat(S([0.44, 0.5]), q.l, { op: 0.45 }); f.flat(S([-1.32, 0.86]), q.dd, { op: 0.55 });
    const ra = o.ra ?? 2.4; for (let i = 0; i < (o.veins ?? 5); i++) { const t = ra + (i - 2) * 0.5, s = add(c, [Math.cos(t) * rx, Math.sin(t) * ry]); F3.marbling(f, s, Math.atan2(c[1] - s[1], c[0] - s[0]) + rnd(f, -0.4, 0.4), Math.min(rx, ry) * rnd(f, 0.5, 0.8), '#262b2c', Math.max(1.6, rx * 0.05)); }
    const h = add(c, mul(f.L, Math.min(rx, ry) * 0.6)); f.flat(ell(h, rx * 0.17, ry * 0.08, a + 0.7, 9), '#f3f6e4', { op: 0.9 }); f.flat(ell(add(h, [-rx * 0.2, -ry * 0.02]), rx * 0.05, ry * 0.04, a, 7), '#f3f6e4', { op: 0.8 });
    if (o.sores !== false) for (let i = 0; i < 3; i++) { const p0 = add(c, [rnd(f, -0.45, 0.4) * rx, rnd(f, 0, 0.6) * ry]), r = Math.max(2, rx * rnd(f, 0.05, 0.1)); f.flat([[p0[0] - r * 1.3, p0[1]], [p0[0] - r * 0.2, p0[1] - r], [p0[0] + r * 1.4, p0[1] - r * 0.2], [p0[0] + r * 0.4, p0[1] + r * 0.9]], '#5a2f2c', { op: 0.85 }); f.line([[p0[0] - r, p0[1] + r * 0.9], [p0[0] + r * 0.6, p0[1] + r * 1.3]], 1.2, '#d6d8b8', { op: 0.7 }); }
  });
}
// a torn edge from pts: long strips and shallow bites, no two alike. d: how deep, dir: the way it hangs
function rags(f, pts, d, dir = [0, 1], st = 13) { const P = walk(pts, st), o = []; P.forEach((p, i) => { const k = i % 2 ? rnd(f, 0.35, 1) * (f.r() < 0.25 ? 1.5 : 1) : rnd(f, -0.25, 0.1); o.push([...add(add(p, mul(dir, d * k)), [rnd(f, -2, 2), 0]), i % 2 && f.r() < 0.8 ? 1 : 0]); }); return o; }
// frozen ground: a contact shadow, plates of rime, clods
function soil(f, c, rx, ry = 13, o = {}) {
  f.flat(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.283; return [c[0] + Math.cos(a) * rx * rnd(f, 0.9, 1.08), c[1] + Math.sin(a) * ry * rnd(f, 0.7, 1.1)]; }), '#0b0e10', { op: 0.45 }); f.flat(ell(add(c, [0, -1]), rx * 0.76, ry * 0.58, 0, 18), '#0b0e10', { op: 0.42 });
  for (let i = 0; i < (o.n ?? 14); i++) { const x = c[0] + rnd(f, -1.02, 1.02) * rx, y = c[1] + rnd(f, -0.5, 0.7) * ry, w = rnd(f, 4, 13); if (i % 3) f.flat([[x - w, y, 1], [x - w * 0.3, y - w * 0.26], [x + w, y - 1, 1], [x + w * 0.2, y + w * 0.16]], i % 2 ? RI.c : RI.d, { op: 0.75 }); else f.flat([[x - w * 0.6, y + 2, 1], [x - w * 0.5, y - w * 0.4], [x + w * 0.1, y - w * 0.6, 1], [x + w * 0.6, y - w * 0.1], [x + w * 0.5, y + 2, 1]], ['#38392f', '#4c4a3c', '#2b2d28'][i % 9 / 3 | 0], { stroke: INK, sw: 1.4 }); }
}
const ice = (f, L) => { for (const [x, y, l, w] of L) W3.icicle(f, [x, y], l, w); };
// grain that follows a board from a to b, w its width: long broken strokes, a knot or two
function grain(f, a, b, w, P = C.wood, n = 22, sw = 2) { const u = norm(sub(b, a)), v = [-u[1], u[0]], L = E.len(sub(b, a)); for (let i = 0; i < n; i++) { const s = rnd(f, 0, L * 0.85), t = rnd(f, -0.46, 0.46) * w, l = rnd(f, 0.08, 0.26) * L, p = x => add(add(a, mul(u, s + l * x)), mul(v, t + rnd(f, -1, 1))); f.stroke([p(0), p(0.5), p(1)], sw * rnd(f, 0.7, 1.4), i % 3 ? P.dd : P.l, { op: i % 3 ? 0.6 : 0.5 }); } }
// a board: a, b its ends' middles, w wide; lit upper edge, grain, broken ends if o.rough
function plank(f, a, b, w, P = C.wood, o = {}) { const u = norm(sub(b, a)), v = [-u[1], u[0]], h = w / 2, q = (p, s) => add(p, mul(v, s * h)), e = (p, d) => o.rough ? [q(p, 1), add(add(p, mul(v, h * 0.4)), mul(u, d * rnd(f, 3, 12))), add(add(p, mul(v, -h * 0.2)), mul(u, -d * rnd(f, 1, 6))), q(p, -1)] : [q(p, 1), q(p, -1)]; const B = e(b, 1), A = e(a, -1).reverse(), pts = [...B, ...A].map(p => [...p, 1]); return form(f, pts, { fill: P.c, shadow: P.d, light: P.l, shade: 0.2, maxShade: o.ms ?? 8, inkW: o.inkW ?? 1.8, inkHeavy: o.inkHeavy ?? 3.6, hatch: false, cast: o.cast ?? true, texOp: 0 }, () => { grain(f, a, b, w, P, o.n ?? Math.round(8 + w * E.len(sub(b, a)) / 900), o.sw ?? 2); if (o.inside) o.inside(); }); }
module.exports = { C, MO, RI, rnd, fig, CL, LE, SK, form, walk, rime, hoar, dust, breath, mould, bubo, rags, soil, ice, grain, plank, G, W3, E, INK, F2, F3, V2, pal, clip, split, side, HOT: G.HOT };
