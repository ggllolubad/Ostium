// Drawing tools for the Storm Foundry's foes at the newest standard (2026-12-23, art/process/GRADING.md). Everything draws into
// the current bone. Canvas is built facing right; light comes from the upper right before the flip.
//   crust()   what fire makes of a surface: a hot bed laid first, dark plates laid over it with gaps between, so every glowing
//             seam is the gap between two real pieces and widens where heat(p) says it is hotter. Slag, char, fired clay, coke.
//   bronze()  a beaten plate: a fill, a dark plane with an edge, hammer facets, a rolled rim, soot in its low places.
//   rivets()  heads that hold a seam: in a row along an edge, each with its shadow; seam(): two sheets lapped.
//   heatOn()  what glows lights what is near it: a hard-edged warm plane, never an airbrushed ball.
//   coat()    fur as tufts of ink, lying along the body or standing off it. fern(): the branching scar lightning leaves.
'use strict';
const K = require('../kit');
const F3 = require('./kit_flesh3');
const F2 = require('./kit_foe2');
const V2 = require('./kit_vessel2');
const { E, INK } = K;
const { add, sub, mul, lerp, rot, mix, ell, norm, smooth, lp } = E;
const { split, side } = require('../dirAC');
const { clip, plane, hatch, seeded } = F3;

const HOT = { bed: '#6e2c0e', deep: '#a04a16', mid: '#d97a24', hot: '#f6b650', white: '#fff0c4' };
const P = {   // c base, d shade, dd core, l light, h the hard glint
  bronze: { c: '#8f6c35', d: '#4c3621', dd: '#22170f', l: '#c99d52', h: '#f5dc98' },
  brass: { c: '#a78340', d: '#5c4322', dd: '#2a1c10', l: '#dfba6a', h: '#fdeebc' },
  sootbronze: { c: '#5f4a2c', d: '#33261a', dd: '#17100b', l: '#96764a', h: '#e0c184' },
  copper: { c: '#9a5a34', d: '#542c1c', dd: '#26130d', l: '#d18c58', h: '#ffd0a2' },
  iron: { c: '#4e4d50', d: '#2b2a2e', dd: '#131216', l: '#87878a', h: '#d8d8d4' },
  slag: { c: '#38312f', d: '#201a1a', dd: '#0f0b0b', l: '#6b605a', h: '#b5aca4' },
  hide: { c: '#6a4a30', d: '#382619', dd: '#1a110b', l: '#a07850', h: '#d6b183' },
  clay: { c: '#4b413b', d: '#2a2321', dd: '#141010', l: '#7f7066', h: '#b8a797' },
};
const poly = p => typeof p === 'string' ? p : smooth(p, true);
const bb = E.bbox;
const inside = (p, q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = q[i], b = q[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const dseg = (p, a, b) => { const d = sub(b, a), l = d[0] * d[0] + d[1] * d[1] || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l)); return E.len(sub(p, add(a, mul(d, t)))); };
const dline = (p, l) => { let m = 1e9; for (let i = 0; i < l.length - 1; i++) m = Math.min(m, dseg(p, l[i], l[i + 1])); return m; };

// ---------------------------------------------------------------- crust
// jittered seeds over a region, `d` apart
function seeds(f, region, d, j = 0.75) { const b = bb(region), S = []; let r = 0; for (let y = b[1] - d; y < b[3] + d; y += d * 0.86, r++) for (let x = b[0] - d + (r % 2) * d * 0.5; x < b[2] + d; x += d) S.push([x + (f.r() - 0.5) * d * j * 1.4, y + (f.r() - 0.5) * d * j * 1.4]); return S; }
// the cell of each seed: a square cut back by the line half way to every near neighbour, less half the gap there
function cells(S, d, gap) {
  return S.map((s, i) => { let c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(q => add(s, mul(q, d * 1.9)));
    S.forEach((o, k) => { if (k === i) return; const v = sub(o, s), l = E.len(v); if (l > d * 4.2) return; const n = mul(v, 1 / l), m = lerp(s, o, 0.5), h = l / 2 - gap(m) / 2, out = [];
      for (let a = 0; a < c.length; a++) { const p = c[a], q = c[(a + 1) % c.length], dp = (p[0] - s[0]) * n[0] + (p[1] - s[1]) * n[1] - h, dq = (q[0] - s[0]) * n[0] + (q[1] - s[1]) * n[1] - h; if (dp <= 0) out.push(p); if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) out.push(lerp(p, q, dp / (dp - dq))); } c = out; });
    return { s, c }; }).filter(q => q.c.length > 2);
}
// region: outline (canvas points); o.size: plate size; o.heat(p) 0..1: how hot the bed is there; o.col: palette of the plates;
// o.lit(p) -1..1: how the surface faces the light there (default: by the light's direction over the region's box)
function crust(f, region, o = {}) {
  const c = o.col || P.slag, d = o.size || 15, heat = o.heat || (() => 0), b = bb(region), L = f.L, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, rx = (b[2] - b[0]) / 2 || 1, ry = (b[3] - b[1]) / 2 || 1;
  const lit = o.lit || (p => (p[0] - cx) / rx * L[0] + (p[1] - cy) / ry * L[1]), g0 = o.gap ?? 1.6, g1 = o.gapHot ?? d * 0.32, S = seeds(f, region, d, o.jit).filter(() => f.r() > (o.thin ?? 0.24));
  const draw = () => {
    f.flat(region, o.bed || c.dd, { k: o.k });
    const C = cells(S, d, m => g0 + (g1 - g0) * Math.min(1, heat(m)));
    // the bed: orange where hot, white only at its heart
    for (const { s, c: q } of C) { const h = heat(s); if (h > 0.05) f.flat(q.map(p => [...add(s, mul(sub(p, s), 1.5)), 1]), h > 0.66 ? HOT.mid : h > 0.34 ? HOT.deep : HOT.bed); }
    for (const { s, c: q } of C) { const h = heat(s); if (h > 0.5) f.flat(q.map(p => [...add(s, mul(sub(p, s), 1.22)), 1]), h > 0.8 ? HOT.hot : HOT.mid, { op: 0.9 }); if (h > 0.86) f.flat(q.map(p => [...add(s, mul(sub(p, s), 1.1)), 1]), HOT.white, { op: 0.9 }); }
    for (const { s, c: q } of C) { if (o.skip && f.r() < o.skip(s)) continue;
      const n = []; q.forEach((p, i) => { const z = q[(i + 1) % q.length], l = E.len(sub(z, p)); n.push([...add(p, [(f.r() - 0.5) * 1.4, (f.r() - 0.5) * 1.4]), 1]); if (l > d * 0.3) n.push([...add(lerp(p, z, 0.35 + f.r() * 0.3), mul(norm(sub(s, p)), f.r() * d * 0.1)), 1]); });
      const v = lit(s), w = (f.r() - 0.5) * 0.5, base = v + w > 0.35 ? mix(c.c, c.l, 0.45) : v + w < -0.35 ? c.d : c.c, h = heat(s);
      f.flat(n, base, { stroke: INK, sw: o.ink ?? 1 });
      const F = (k, a) => add(s, mul(rot(sub(q[Math.floor(k * q.length) % q.length], s), a || 0), 1)), up = q.filter(p => (p[0] - s[0]) * L[0] + (p[1] - s[1]) * L[1] > 0), dn = q.filter(p => (p[0] - s[0]) * L[0] + (p[1] - s[1]) * L[1] <= 0);
      if (up.length > 1 && v + w > -0.5) f.flat([...up.map(p => lerp(s, p, 0.88)), add(s, mul(L, -d * 0.02)), lerp(s, up[0], 0.3)].map(p => [...p, 1]), c.l, { op: 0.28 + 0.3 * Math.max(0, v) });
      if (dn.length > 1) f.flat([...dn.map(p => lerp(s, p, 0.95)), add(s, mul(L, -d * 0.16))].map(p => [...p, 1]), c.dd, { op: 0.45 });
      if (h > 0.3) { const e = q.filter((p, i) => i % 2 === 0).slice(0, 2); if (e.length > 1) f.line(e.map(p => lerp(s, p, 0.93)), 1.2, HOT.mid, { op: 0.6 * h }); }
      if (up.length > 1 && v + w > 0.1 && f.r() < 0.55) f.line(up.slice(0, 2).map(p => lerp(s, p, 0.86)), 1.1, c.h, { op: 0.55, straight: true });
    }
    if (o.after) o.after();
  };
  clip(f, region, draw);
  if (o.edge !== false) f.line([...region, region[0], region[1]], o.edgeW ?? 1.9, INK, { k: o.k });
}
// lumps of slag that landed molten and froze: each a low dome with a flat glassy facet, a dark foot, sometimes still hot below
function blobs(f, list, o = {}) {
  const c = o.col || P.slag;
  for (const [x, y, r, h = 0] of list) { const n = 6, a0 = f.r() * 6, tl = (f.r() - 0.5) * 1.2, q = Array.from({ length: n }, (_, i) => { const a = a0 + (i + (f.r() - 0.5) * 0.6) / n * Math.PI * 2, k = r * (0.72 + f.r() * 0.6), z = rot([Math.cos(a) * k * 1.35, Math.sin(a) * k * 0.8], tl); return [x + z[0], y + z[1], 1]; });
    if (h > 0) f.flat(q.map(p => add(add([x, y], mul(sub(p, [x, y]), 1.22)), mul(f.L, -r * 0.14))), h > 0.6 ? HOT.mid : HOT.deep, { op: 0.95 });
    f.flat(q, c.c, { stroke: INK, sw: Math.max(1, r * 0.13) }); f.flat(q.map(p => add([x, y], mul(sub(p, [x, y]), 0.86))).filter(p => (p[0] - x) * f.L[0] + (p[1] - y) * f.L[1] < r * 0.1), c.dd, { op: 0.6 });
    f.flat([[-0.1, -0.5], [0.45, -0.42], [0.6, 0.02], [0.18, 0.06]].map(([u, v]) => [x + (f.L[0] > 0 ? u : -u) * r, y + v * r]), c.l, { op: 0.75 }); if (r > 3) f.line([[0.12, -0.44], [0.46, -0.34]].map(([u, v]) => [x + (f.L[0] > 0 ? u : -u) * r, y + v * r]), Math.max(0.9, r * 0.12), c.h, { op: 0.8, straight: true }); }
}
// frozen runs hanging plumb from an edge, thick at the root, a bead at the end; hot > 0: the tip still molten
function drips(f, pts, o = {}) {
  const c = o.col || P.slag;
  for (const [x, y, l, w = 5, h = 0] of pts) { const s = (f.r() - 0.5) * 2, q = [[x - w, y - 3], [x - w * 0.5, y + l * 0.3], [x - w * 0.26 + s, y + l * 0.72], [x - w * 0.42 + s, y + l * 0.92], [x + s, y + l + w * 0.2], [x + w * 0.42 + s, y + l * 0.92], [x + w * 0.24 + s, y + l * 0.7], [x + w * 0.5, y + l * 0.26], [x + w, y - 3]];
    f.flat(q, c.c, { stroke: INK, sw: 1.4 }); f.line([[x - w * 0.34 * Math.sign(f.L[0]), y + 1], [x - w * 0.12 * Math.sign(f.L[0]) + s, y + l * 0.8]], w * 0.34, c.dd, { op: 0.7 }); f.line([[x + w * 0.3 * Math.sign(f.L[0]), y], [x + w * 0.1 * Math.sign(f.L[0]) + s, y + l * 0.6]], w * 0.2, c.h, { op: 0.6 });
    if (h) { f.flat(ell([x + s, y + l * 0.94], w * 0.42, w * 0.55, 0, 9), HOT.mid); f.flat(ell([x + s, y + l * 0.92], w * 0.2, w * 0.3, 0, 7), HOT.white); } }
}
// ---------------------------------------------------------------- heat
// a crack that burns: char along its lips, orange in it, a broken white core. pts in canvas, w its width
function burn(f, pts, w = 4, k = 1) {
  const n = pts.length; f.stroke(pts, w * 2.1, '#120b09', { op: 0.75 }); f.stroke(pts, w * 1.35, HOT.deep); f.stroke(pts, w * 0.85, HOT.mid); if (k > 0.5) { f.stroke(pts.slice(0, Math.max(2, n - 1)), w * 0.42, HOT.hot); if (n > 2) f.stroke(pts.slice(0, Math.max(2, Math.ceil(n * 0.6))), w * 0.24, HOT.white); }
}
// a burning crack that forks as it goes
function burnTree(f, p, a, l, w, o = {}, d = 0) {
  if (d > (o.depth ?? 2) || l < 5) return; const m = add(p, rot([l * 0.5, (f.r() - 0.5) * l * 0.4], a)), q = add(p, rot([l, (f.r() - 0.5) * l * 0.2], a)); burn(f, [p, m, q], w, d ? 0.4 : 1);
  burnTree(f, q, a + 0.35 + f.r() * 0.5, l * 0.66, w * 0.68, o, d + 1); if (f.r() < 0.8) burnTree(f, m, a - 0.5 - f.r() * 0.5, l * 0.5, w * 0.55, o, d + 1);
}
// warm light thrown on a form from something hot: planes with edges. Two values, the inner brighter
const heatOn = (f, pts, op = 0.5, inner) => { f.flat(pts, HOT.deep, { op }); if (inner) f.flat(inner, HOT.mid, { op: op * 0.8 }); };
// a soft breath of light round something white-hot, small; the figure's own blur
const aura = (f, c, r, op = 0.3, col = HOT.mid) => { const id = f.id('au'); f.defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="0.45" stop-color="${col}" stop-opacity="${(op * 0.42).toFixed(3)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`); f.raw(`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}" fill="url(#${id})"/>`); };
// sparks thrown: short bright dashes along their flight, cooling as they go. c: origin, a: main direction, spread
function sparks(f, c, a, spread, n, r0, r1, s = 1) { for (let i = 0; i < n; i++) { const t = a + (f.r() - 0.5) * spread, d = r0 + (r1 - r0) * Math.pow(f.r(), 0.7), p = add(c, rot([d, 0], t)), l = (3 + f.r() * 8) * s, q = add(p, rot([l, 0.12 * l], t)), far = (d - r0) / (r1 - r0); f.line([p, q], (far > 0.6 ? 1.2 : 1.9) * s, far > 0.6 ? HOT.mid : HOT.hot, { straight: true }); if (far < 0.75) f.line([lerp(p, q, 0.45), q], 1.1 * s, HOT.white, { straight: true }); } }
// the branching scar of lightning, pale and fine, in skin; metal: scorched dark with a bright fused core
function fern(f, p, a, l, w = 1.7, o = {}, d = 0) {
  if (d > (o.depth ?? 3) || l < 4) return; const m = add(p, rot([l * 0.5, (f.r() - 0.5) * l * 0.34], a)), q = add(p, rot([l, 0], a));
  if (o.metal) { f.line([p, m, q], w * 2.3, '#120c0a', { op: 0.65 }); f.line([p, m, q], w * 0.62, o.col || '#f2dca4', { op: 0.85 }); } else { f.line([p, m, q], w * 1.5, o.under || '#5c2a22', { op: 0.5 }); f.line([p, m, q], w * 0.72, o.col || '#ecd2ba', { op: 0.85 }); }
  fern(f, q, a + (f.r() - 0.5) * 0.4, l * 0.74, w * 0.82, o, d + 1); for (const s of [1, -1]) if (f.r() < 0.72) fern(f, lerp(m, q, f.r()), a + s * (0.55 + f.r() * 0.5), l * 0.5, w * 0.68, o, d + 1);
}
// ---------------------------------------------------------------- metal
// a beaten plate. o: col palette, facets how many per 1000 px2, rim width (0: none), soot 0..1, patina, s pen scale, ink
function bronze(f, pts, o = {}) {
  const c = o.col || P.bronze, s = o.s || 1, b = bb(pts), w = b[2] - b[0], h = b[3] - b[1], L = f.L;
  const d = f.part(pts, Object.assign({ fill: c.c, shadow: c.d, light: c.l, shade: o.shade ?? 0.24, maxShade: o.maxShade ?? 16 * s, hi: 0.05, inkW: 1.7 * s, inkHeavy: 3.4 * s, hatch: o.hatch ?? true, tex: 'mottle' + f.o.seed, texOp: 0.22, gritOp: 0.3, k: o.k ?? 0.9, castOp: 0.4, mat: 'bronze' }, o.look || {}));
  if (E.Fig.surfDir || E.Fig.surfCollect) return d;   // the surface pass has beaten and lit it
  clip(f, d, () => {
    const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, F = o.lit || (p => (p[0] - cx) / (w / 2 || 1) * L[0] + (p[1] - cy) / (h / 2 || 1) * L[1]), g = (o.facet || 15) * s;
    // hammer facets: each blow left a shallow dish: a dark crescent on the light's side of it, a lit one on the far side
    if (o.facets !== 0) for (const p of seeds(f, pts, g, 1)) { if (p[0] < b[0] || p[0] > b[2] || p[1] < b[1] || p[1] > b[3] || f.r() < 0.3) continue; const v = F(p), r = g * (0.34 + f.r() * 0.26), q = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + f.r() * 0.5; return add(p, [Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.85]); });
      f.flat(q, v > 0.05 ? c.l : v > -0.4 ? c.d : c.dd, { op: 0.2 + f.r() * 0.2 }); if (v > -0.35 && f.r() < 0.62) f.line([add(p, mul(rot(L, 2.5), r * 0.8)), add(p, mul(L, -r * 0.86)), add(p, mul(rot(L, -2.5), r * 0.8))], 1.1 * s, v > 0.2 ? c.h : c.l, { op: 0.5 }); }
    if (o.after) o.after(c, d);
    if (o.rim !== 0) { const m = (o.rim || 4) * s, z = [...pts, pts[0], pts[1]]; f.line(z, m * 2.5, c.dd, { op: 0.62, k: o.k ?? 0.9 }); f.line(z.map(p => add(p, mul(L, -0.4 * s))), m * 1.7, c.c, { k: o.k ?? 0.9 }); f.line(z.map(p => add(p, mul(L, -m * 0.55))), m * 0.42, c.h, { op: 0.62, k: o.k ?? 0.9 }); }
    if (o.soot) for (let i = 0; i < 9 * o.soot; i++) { const p = [b[0] + f.r() * w, b[3] - f.r() * h * 0.5], r = (5 + f.r() * 12) * s; f.flat(ell(p, r * 1.5, r * 0.7, f.r() * 3, 7).map(q => add(q, [(f.r() - 0.5) * r, (f.r() - 0.5) * r * 0.6])), '#140d0a', { op: 0.3 }); }
  });
  if (o.rim !== 0) f.line([...pts, pts[0], pts[1]], 1.7 * s, INK, { k: o.k ?? 0.9 });
  return d;
}
// rivet heads: domed, each with the shadow it throws and one glint; [[x, y]..] or a line with n of them along it
const alongLine = (l, n, a = 0, b = 1) => { const D = [0]; for (let i = 1; i < l.length; i++) D.push(D[i - 1] + E.len(sub(l[i], l[i - 1]))); const T = D[D.length - 1]; return Array.from({ length: n }, (_, k) => { const s = T * (a + (b - a) * (n > 1 ? k / (n - 1) : 0.5)); let i = D.findIndex(v => v >= s - 1e-6); if (i < 1) i = 1; return lerp(l[i - 1], l[i], (s - D[i - 1]) / (D[i] - D[i - 1] || 1)); }); };
function rivets(f, list, r = 3, c = P.bronze) {
  for (const p of list) { const q = add(p, [(f.r() - 0.5) * r * 0.3, (f.r() - 0.5) * r * 0.3]); f.flat(ell(add(q, mul(f.L, -r * 0.7)), r * 1.15, r * 1.05, 0, 9), '#0c0806', { op: 0.6 }); f.flat(ell(q, r, r * 0.94, 0, 10), c.c, { stroke: INK, sw: Math.max(1, r * 0.3) }); f.flat(ell(add(q, mul(f.L, -r * 0.32)), r * 0.62, r * 0.5, Math.atan2(f.L[1], f.L[0]) + Math.PI / 2, 8), c.d, { op: 0.8 }); f.flat(ell(add(q, mul(f.L, r * 0.38)), r * 0.4, r * 0.28, Math.atan2(f.L[1], f.L[0]) + Math.PI / 2, 7), c.h, { op: 0.95 }); }
}
// two sheets lapped: the upper one's edge, its thickness, the dark under it
function seam(f, l, c = P.bronze, s = 1, out = 1) { const d = norm(sub(l[l.length - 1], l[0])), n = mul([-d[1], d[0]], out); f.line(l.map(q => add(q, mul(n, 2.6 * s))), 4.6 * s, '#0e0907', { op: 0.6 }); f.line(l, 2.6 * s, INK); f.line(l.map(q => add(q, mul(n, -1.9 * s))), 1.3 * s, c.h, { op: 0.65 }); }
// a rod or bar seen from its side, round: ink, body, a dark underside, a hard glint
function bar(f, l, w, c = P.iron, o = {}) { f.line(l, w + 2.6, INK, o); f.line(l, w, c.c, o); f.line(l.map(q => add(q, mul(f.L, -w * 0.26))), w * 0.42, c.dd, Object.assign({ op: 0.6 }, o)); f.line(l.map(q => add(q, mul(f.L, w * 0.24))), w * 0.2, c.h, Object.assign({ op: 0.75 }, o)); }
// chain along a line: links seen by turns flat and on edge, each its own ink
function links(f, l, sz = 8, c = P.iron, o = {}) {
  const D = [0]; for (let i = 1; i < l.length; i++) D.push(D[i - 1] + E.len(sub(l[i], l[i - 1]))); const T = D[D.length - 1], step = sz * 1.36, n = Math.max(2, Math.round(T / step)), at = s => { let i = D.findIndex(v => v >= s - 1e-6); if (i < 1) i = 1; const t = (s - D[i - 1]) / (D[i] - D[i - 1] || 1); return [lerp(l[i - 1], l[i], t), Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0])]; };
  const J = Array.from({ length: n }, (_, k) => at(T * (k + 0.5) / n));
  J.forEach(([p, a], k) => { if (k % 2 === 0) return; f.line([add(p, rot([-sz * 0.86, 0], a)), add(p, rot([sz * 0.86, 0], a))], sz * 0.52, INK); f.line([add(p, rot([-sz * 0.78, 0], a)), add(p, rot([sz * 0.78, 0], a))], sz * 0.27, c.c); f.line([add(p, rot([-sz * 0.5, -sz * 0.05], a)), add(p, rot([sz * 0.4, -sz * 0.05], a))], sz * 0.1, c.h, { op: 0.8 }); });
  J.forEach(([p, a], k) => { if (k % 2) return; const e = ell(p, sz * 0.94, sz * 0.54, a, 14), z = [...e, e[0], e[1]]; f.line(z, sz * 0.46, INK); f.line(z, sz * 0.25, c.c); f.line(e.filter(q => (q[0] - p[0]) * f.L[0] + (q[1] - p[1]) * f.L[1] > sz * 0.12), sz * 0.12, c.h, { op: 0.8 }); if (o.rust && k % 4 === 0) f.line(e.slice(2, 6), sz * 0.16, '#7a4422', { op: 0.8 }); });
}
// ---------------------------------------------------------------- coat
// tufts: list of [x, y], dir(p) -> angle it lies, len(p), col(p) palette; drawn from the far side of the list forward, each a
// clump of three points with a shaded root and a few hairs. o.w width of a tuft against its length
function coat(f, list, dir, len, col, o = {}) {
  for (const p of list) { const a = dir(p) + (f.r() - 0.5) * (o.mess ?? 0.5), l = len(p) * (0.72 + f.r() * 0.56), w = l * (o.w ?? 0.34) * (0.8 + f.r() * 0.5), c = col(p), G = q => add(p, rot(q, a)), bow = (f.r() - 0.5) * l * 0.24 + (o.bow || 0) * l;
    const t = [G([-l * 0.2, -w * 0.1]), G([l * 0.04, -w * 0.42]), G([l * 0.3, -w * 0.62 + bow * 0.3]), [...G([l * (0.78 + f.r() * 0.1), -w * 0.52 + bow]), 1], G([l * 0.56, -w * 0.16 + bow * 0.5]), [...G([l, bow * 1.1]), 1], G([l * 0.54, w * 0.26 + bow * 0.5]), [...G([l * (0.7 + f.r() * 0.12), w * 0.62 + bow * 0.8]), 1], G([l * 0.26, w * 0.6 + bow * 0.3]), G([l * 0.0, w * 0.4]), G([-l * 0.2, w * 0.08])];
    f.flat(t, c.c, { stroke: o.ink || INK, sw: o.sw ?? 0.9 });
    const up = rot([0, -1], a), s = up[0] * f.L[0] + up[1] * f.L[1] > 0 ? -1 : 1;
    f.flat([G([-l * 0.1, s * w * 0.05]), G([l * 0.4, s * w * 0.1 + bow * 0.3]), G([l * 0.84, bow * 0.9]), G([l * 0.3, s * w * 0.5 + bow * 0.3]), G([-l * 0.1, s * w * 0.4])].map(q => q), c.l, { op: 0.6 });
    f.stroke([G([-l * 0.12, -s * w * 0.3]), G([l * 0.3, -s * w * 0.36 + bow * 0.3]), G([l * 0.66, -s * w * 0.3 + bow * 0.7])], w * 0.34, c.dd, { op: 0.55 });
  }
}
// points scattered in a region no nearer than d, sorted so later ones lie over earlier (key: smaller first)
function strew(f, region, d, key, keep) { const S = seeds(f, region, d, 0.9).filter(p => inside(p, region) && (!keep || f.r() < keep(p))); return key ? S.sort((a, b) => key(a) - key(b)) : S; }
// the light on a leather or cloth form by hand: dark plane, core, lit plane, with a hatch across the border
function cel(f, dark, core, lit, c, o = {}) { if (dark) { f.flat(dark, c.d, { op: o.dOp ?? 0.8 }); } if (core) f.flat(core, c.dd, { op: o.ddOp ?? 0.5 }); if (lit) f.flat(lit, c.l, { op: o.lOp ?? 0.5 }); }
const fold = (f, l, w, c) => V2.fold(f, l, w, c);
// a TROUSER LEG over its knee in one outline, hip H, knee J, end A: dark side, lit thigh and shin, folds that start in the crotch, break
// at the back of the knee and slump at the foot. fw: +1 the knee points to +x. o.after(T): more inside
function leg(f, H, J, A, ws, c, bones, o = {}) {
  const T = F2.tube([H, J, A], ws, { curve: true, bp: o.bp || [[0, 0.3, 0.1, 0.25], [1, 0.3, 0.12, 0.22]], bq: o.bq || [[0, 0.4, 0.1, 0.25]] }), u = norm(sub(H, J)), v = norm(sub(A, J)), r = ws[1] * 0.8, n = T.normal(1), ls = n[0] * f.L[0] + n[1] * f.L[1] > 0 ? 1 : -1, back = n[0] > 0 ? -1 : 1, k = ws[1] / 40;
  split(f, () => { f.part(T.poly, F3.cloth(f, c, { inkW: 0, inkHeavy: 0, shade: 0.1, maxShade: 5, hatch: false, tex: (o.tex || 'weave') + f.o.seed }));
    clip(f, T.poly, () => { F2.shadeForm(f, T, ls, c, { edge: 0.26, bounce: false, dOp: 0.6, ddOp: 0.4 }); const at = T.at;
      fold(f, [at(0.02, back * 0.2), at(0.26, back * 0.1), at(0.5, -back * 0.5)], 6 * k, c); fold(f, [at(0.12, back * 0.95), at(0.4, back * 0.5), at(0.66, back * 0.1)], 6 * k, c);
      for (const [t, e, w] of [[0.86, 0.5, 6], [0.98, 0.2, 7], [1.1, 0.45, 5.5]]) fold(f, [at(t, back * 1.02), at(t + 0.02, back * 0.4), at(t - 0.03 + (t > 1 ? 0.08 : 0), -back * e)], w * k, c);
      fold(f, [at(1.3, back * 0.9), at(1.5, back * 0.2), at(1.72, -back * 0.5)], 5 * k, c); if (o.slump !== false) for (const t of [1.78, 1.9]) fold(f, [at(t, -back * 0.95), at(t + 0.05, -back * 0.1), at(t + 0.01, back * 0.8)], 5 * k, c);
      if (o.after) o.after(T); });
    const m = T.poly.length / 2; f.line(T.poly.slice(0, m), ls > 0 ? 1.8 : 3.2, INK); f.line(T.poly.slice(m), ls > 0 ? 3.2 : 1.8, INK); }, [[bones[0], side(J, u, r)], [bones[1], side(J, v, r)]]);
  return T;
}
// strips wound round a shin from a to b: each turn laps the last, bows round the limb, its edge fraying; wa, wb widths
function windings(f, a, b, wa, wb, n, c, o = {}) {
  for (let k = n - 1; k >= 0; k--) { const t0 = k / n - 0.02, t1 = (k + 1) / n + 0.05, w = t => (wa + (wb - wa) * t) / 2 * (1.03 + 0.03 * (k % 2)), tl = (o.tilt ?? 0.05) * (k % 2 ? 1 : 0.5), bow = 0.035; const q = [lp(a, b, t0 - tl, w(t0)), lp(a, b, t0 + bow, w(t0) * 0.4), lp(a, b, t0 + bow, -w(t0) * 0.4), lp(a, b, t0 + tl, -w(t0)), lp(a, b, t1 + tl, -w(t1)), lp(a, b, t1 + bow, -w(t1) * 0.4), lp(a, b, t1 + bow, w(t1) * 0.4), lp(a, b, t1 - tl, w(t1))];
    f.part(q, F3.cloth(f, c, { fill: k % 3 ? c.c : mix(c.c, c.d, 0.3), shade: 0.4, maxShade: 7, inkW: 1.2, inkHeavy: 2.2, cast: false, hatch: false })); f.line([lp(a, b, t1 - 0.03 - tl, w(t1) * 0.8), lp(a, b, t1 - 0.03 + bow, 0), lp(a, b, t1 - 0.03 + tl, -w(t1) * 0.8)], 1, c.l, { op: 0.5 }); if (f.r() < 0.6) { const u = lp(a, b, t1 + bow * 0.6, (f.r() - 0.5) * w(t1)); f.line([u, add(u, [2, 5]), add(u, [1, 9])], 1, c.d); } }
}
// cut nails welded on by the head, points out: [x, y, angle, length]; each a square taper with a lit face and a dark one, a bead of weld at
// its root, now and then still hot there. Give them outermost first
function nails(f, list, o = {}) { for (const [x, y, a, l] of list) { const G = q => add([x, y], rot(q, a)), w = (o.w || 2.5) * (0.85 + f.r() * 0.3), up = rot([0, -1], a), s = up[0] * f.L[0] + up[1] * f.L[1] > 0 ? -1 : 1, b = (f.r() - 0.5) * l * 0.1;
  f.flat([[...G([-2, -w]), 1], [...G([l * 0.55, -w * 0.62 + b]), 0], [...G([l, b * 1.6]), 1], [...G([l * 0.55, w * 0.62 + b]), 0], [...G([-2, w]), 1]], P.iron.d, { stroke: INK, sw: 1.3 }); f.flat([[...G([-1, 0]), 1], G([l * 0.55, b]), [...G([l * 0.96, b * 1.5]), 1], G([l * 0.5, s * w * 0.55 + b]), [...G([-1, s * w * 0.85]), 1]], f.r() < 0.5 ? P.iron.l : '#a9a8a4'); if (l > 13) f.line([G([l * 0.2, s * w * 0.5]), G([l * 0.7, s * w * 0.3 + b])], 0.8, '#e8e6de', { op: 0.8 });
  if (o.weld !== false) { const hot = f.r() < (o.hot ?? 0.07); f.flat(ell(G([0.6, 0]), w * 1.15, w * 1.0, a, 7).map(q => [q[0] + (f.r() - 0.5), q[1] + (f.r() - 0.5)]), hot ? HOT.deep : '#2c2628', { stroke: INK, sw: 0.7 }); if (hot) f.flat(ell(G([0.6, 0]), w * 0.8, w * 0.7, a, 6), HOT.hot); } } }
// cut capitals, as strokes in a box -1..1: figures here are drawn facing right and turned over for the game, so text is written backwards
const ABC = { A: [[-0.7, 1], [0, -1], [0.7, 1], [0.35, 0.2], [-0.35, 0.2]], B: [[-0.6, 0], [0.4, 0], [0.6, 0.5], [0.4, 1], [-0.6, 1], [-0.6, -1], [0.3, -1], [0.5, -0.5], [0.3, 0]], C: [[0.6, -0.7], [0, -1], [-0.6, -0.5], [-0.6, 0.5], [0, 1], [0.6, 0.7]], D: [[-0.6, -1], [-0.6, 1], [0.1, 1], [0.6, 0.4], [0.6, -0.4], [0.1, -1], [-0.6, -1]], E: [[0.6, -1], [-0.6, -1], [-0.6, 0], [0.3, 0], [-0.6, 0], [-0.6, 1], [0.6, 1]], F: [[0.6, -1], [-0.6, -1], [-0.6, 0], [0.3, 0], [-0.6, 0], [-0.6, 1]], I: [[0, -1], [0, 1]], L: [[-0.5, -1], [-0.5, 1], [0.6, 1]], M: [[-0.8, 1], [-0.6, -1], [0, 0.4], [0.6, -1], [0.8, 1]], N: [[-0.6, 1], [-0.6, -1], [0.6, 1], [0.6, -1]], O: [[0, -1], [-0.7, -0.4], [-0.7, 0.4], [0, 1], [0.7, 0.4], [0.7, -0.4], [0, -1]], R: [[-0.6, 1], [-0.6, -1], [0.3, -1], [0.55, -0.5], [0.3, 0], [-0.5, 0], [0.6, 1]], S: [[0.55, -0.75], [0, -1], [-0.55, -0.6], [0.5, 0.35], [0.2, 1], [-0.6, 0.75]], T: [[-0.7, -1], [0.7, -1], [0, -1], [0, 1]], V: [[-0.7, -1], [0, 1], [0.7, -1]], X: [[-0.6, -1], [0, 0], [0.6, -1], [0, 0], [-0.6, 1], [0, 0], [0.6, 1]] };
// word: capitals and spaces; place(u) -> [x, y, narrow] along the line, u 0..1 from its left as the player reads it
function letters(f, word, place, w, h, draw) { const n = word.length; [...word].forEach((ch, i) => { if (!ABC[ch]) return; const [x, y, k] = place((i + 0.5) / n); draw(ABC[ch].map(([a, b]) => [x - a * w * (k ?? 1), y + b * h]), i); }); }
// a smith's ankle BOOT pointing +x, A the ankle, k its scale (1 for a man): shaft open at the top, a rolled lip, vamp creased, a thick sole. o.spats: iron toe
function boot(f, A, k, c, gy, o = {}) { const F = q => q.map(([x, y, z]) => [A[0] + x * k, gy + y * k, z]), h = o.h ?? 74; const d = f.part(F([[-26, -h], [24, -h + 1], [25, -46], [34, -32], [60, -22], [82, -14], [88, -5], [86, 0], [-28, 0], [-30, -14], [-24, -40]]), F3.leather(f, c, { inkW: 1.8, inkHeavy: 3.6, maxShade: 11, hatch: false }));
  clip(f, d, () => { f.flat(F([[-36, -h - 6], [-8, -h - 4], [-6, -44], [-2, -16], [6, 4], [-36, 4]]), c.d, { op: 0.8 }); f.flat(F([[-36, -h], [-19, -h], [-16, -40], [-14, 4], [-36, 4]]), c.dd, { op: 0.45 }); f.flat(F([[8, -h + 6], [19, -h + 6], [20, -48], [10, -44]]), c.l, { op: 0.5 }); f.flat(F([[32, -29], [56, -20], [76, -12], [50, -14], [30, -22]]), c.l, { op: 0.5 }); for (const y of [-52, -40, -28]) fold(f, F([[-25, y], [2, y + 7], [24, y - 2]]), 6 * k, c); for (const x of [40, 48]) f.stroke(F([[x, -28], [x - 4, -18], [x - 12, -10]]), 2.6 * k, c.dd, { op: 0.7 }); });
  const l = F([[-27, -h + 4], [-2, -h + 9], [25, -h + 4]]); f.line(l, 8.4 * k, INK); f.line(l, 5 * k, c.c); f.line(l.map(q => add(q, [0, -1.4])), 1.3 * k, c.l, { op: 0.9 }); const so = F([[-29, -3], [30, -2.4], [87, -4]]); f.line(so, 7 * k, INK); f.line(so.map(q => add(q, [0, -1])), 1.4 * k, c.l, { op: 0.6 });
  if (o.toe) { bronze(f, F([[56, -22], [82, -14], [89, -4], [88, 0], [58, 0], [52, -10]]), { col: P.iron, facet: 7, rim: 2 }); rivets(f, F([[58, -14], [58, -5]]), 1.8, P.iron); } }
// hair stood on end by the storm: wires with a kink in them, out of the skull hF from angle a0 to a1
function shock(f, hF, ha, a0, a1, n, R, l, c, o = {}) { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1) + (f.r() - 0.5) * 0.18, p = hF([[Math.cos(a) * R - 0.06, Math.sin(a) * R - 0.07]])[0], L = l * (0.7 + f.r() * 0.6), d = rot([L, 0], a + ha), w = [(f.r() - 0.5) * 6, (f.r() - 0.5) * 6], q = [p, add(p, add(mul(d, 0.35), w)), add(p, add(mul(d, 0.7), mul(w, -0.6))), add(p, d)]; f.stroke(q, (o.w || 4) + 2.2, INK); f.stroke(q, o.w || 4, f.r() < 0.35 ? c.l : c.c); if (o.lit && f.r() < 0.2) f.flat(ell(q[3], 1.7, 1.7, 0, 6), HOT.hot); } }
// a wooden CLOG pointing +x, iron-shod, the ankle A standing in it; s its length
function clog(f, A, s, gy, c, o = {}) {
  const x = A[0] - s * 0.3, F = q => q.map(z => [x + z[0] * s, gy + z[1] * s, z[2]]), b = F([[0.0, -0.04], [-0.03, -0.2], [0.03, -0.32], [0.2, -0.33], [0.4, -0.26], [0.52, -0.31], [0.72, -0.29], [0.9, -0.24], [1.0, -0.2], [1.02, -0.09], [0.92, -0.03], [0.62, -0.035], [0.5, -0.1], [0.36, -0.1], [0.3, -0.01], [0.04, 0.0]]);
  const d = f.part(b, { fill: c.c, shadow: c.d, light: c.l, shade: 0.34, maxShade: 9, inkW: 1.7, inkHeavy: 3.2, tex: 'wood' + f.o.seed, texOp: 0.4 });
  clip(f, d, () => { f.flat(F([[0.0, -0.13], [0.3, -0.16], [0.56, -0.13], [0.9, -0.1], [1.1, -0.1], [1.1, 0.05], [-0.1, 0.05]]), c.dd, { op: 0.42 }); f.flat(F([[0.5, -0.28], [0.7, -0.26], [0.9, -0.19], [0.74, -0.18], [0.54, -0.21]]), c.l, { op: 0.6 }); for (const u of [0.06, 0.12, 0.18]) f.line(F([[0.42, -0.24 + u], [0.66, -0.2 + u], [0.92, -0.14 + u * 0.7]]), 0.9, c.dd, { op: 0.6 }); });
  f.line(F([[0.03, -0.012], [0.29, -0.014]]), 3.4, INK, { straight: true }); f.line(F([[0.6, -0.04], [0.9, -0.035], [1.02, -0.11]]), 3.4, INK); f.line(F([[0.62, -0.05], [0.89, -0.045], [1.0, -0.11]]), 1.2, P.iron.l, { op: 0.8 });
}
// a ruler is drawn three times a man's size and shown at the same height on the screen: its pen, hatching and grain grow with it
function big(f, S) { const sd = f.sharedDefs.bind(f); f.sharedDefs = () => sd().replace(/patternTransform="rotate\((-38|42|90|45)\)"/g, (m, a) => `patternTransform="rotate(${a}) scale(${S})"`).replace(/(<pattern id="(?:weave|mail|mottle)\d+" patternUnits="userSpaceOnUse" width="\d+" height="\d+")>/g, `$1 patternTransform="scale(${S})">`); return f; }
// run a drawing made for a man's scale with every pen in it k times as heavy
const heavy = (f, k, draw) => { const o = { line: f.line, stroke: f.stroke, part: f.part, flat: f.flat };
  f.line = function (p, w = 1.4, c, x) { return o.line.call(this, p, w * k, c, x && x.dash ? Object.assign({}, x, { dash: x.dash.split(' ').map(v => v * k).join(' ') }) : x); }; f.stroke = function (p, w = 3, c, x) { f.flat = o.flat; const v = o.stroke.call(this, p, w * k, c, x); f.flat = F; return v; };
  const F = f.flat = function (p, c, x) { return o.flat.call(this, p, c, x && x.sw ? Object.assign({}, x, { sw: x.sw * k }) : x); }; f.part = function (p, x = {}) { return o.part.call(this, p, Object.assign({}, x, { inkW: x.inkW == null ? undefined : x.inkW * k, inkHeavy: x.inkHeavy == null ? undefined : x.inkHeavy * k, maxShade: x.maxShade ? x.maxShade * k : x.maxShade })); };
  const v = draw(); for (const n of Object.keys(o)) delete f[n]; return v; };
// an armoured limb from A to B as lapped bands: each runs round the limb (so its edges bow), the upper lying over the lower.
// ws: [wA, wB] widths, n bands; o.bow, o.lap, o.flare; o.hot(k): light in the gap under band k; o.riv: rivets at its edges
function lames(f, A, B, ws, n, o = {}) {
  const s = o.s || 1, L = E.len(sub(B, A)), W = t => (ws[0] + (ws[1] - ws[0]) * t) / 2 * (o.swell ? 1 + o.swell * Math.sin(Math.PI * Math.max(0, Math.min(1, t))) : 1), bow = (o.bow ?? 0.16) * W(0.5) * 2 / L, Pt = (t, x, k = 1) => lp(A, B, t + bow * (1 - x * x), W(t) * x * k), X = [-1, -0.72, -0.35, 0, 0.35, 0.72, 1];
  for (let k = n - 1; k >= 0; k--) { const t0 = k / n, t1 = (k + 1) / n + (o.lap ?? 0.16) / n; const fl = o.flare ?? 1.05, pts = [...X.map((x, i) => [...Pt(t0, x, k ? 1.0 : 1), i === 0 || i === 6 ? 1 : 0]), ...X.slice().reverse().map((x, i) => [...Pt(t1, x, fl), i === 0 || i === 6 ? 1 : 0])];
    const h = o.hot ? o.hot(k) : 0; if (h > 0) { const g = X.map(x => Pt(t1 + 0.012, x, fl)); f.line(g, 9 * s, '#140c08'); f.line(g.slice(1, 6), 5.4 * s, HOT.deep); f.line(g.slice(1, 6), 3 * s, HOT.mid); if (h > 0.5) f.line(g.slice(2, 5), 1.5 * s, HOT.white); }
    bronze(f, pts, Object.assign({ s, col: o.col, facet: o.facet, soot: o.soot, rim: o.rim ?? 3.4, shade: 0.12, maxShade: 9 * s, after: c => { const q = (a, b) => [...[0, 0.5, 1].map(t => Pt(t0 + (t1 - t0) * t, a)), ...[1, 0.5, 0].map(t => Pt(t0 + (t1 - t0) * t, b))], nn = norm(sub(Pt(0.5, 1), Pt(0.5, -1))), z = nn[0] * f.L[0] + nn[1] * f.L[1] > 0 ? 1 : -1; f.flat(q(-z * 0.3, -z * 1.2), c.d, { op: 0.75 }); f.flat(q(-z * 0.68, -z * 1.2), c.dd, { op: 0.6 }); f.flat(q(z * 0.36, z * 0.72), c.l, { op: 0.5 }); f.flat(q(z * 0.48, z * 0.58), c.h, { op: 0.5 }); f.line([Pt(t0 + 0.02, -z * 0.92), Pt(t1 - 0.02, -z * 0.92)], 2 * s, c.l, { op: 0.35 }); if (o.after) o.after(k, Pt, t0, t1, c); } }, o.plate || {}));
    if (o.riv !== 0) rivets(f, [-0.84, -0.3, 0.3, 0.84].map(x => Pt(t1 - (o.rin ?? 0.24) / n, x, fl)), (o.riv || 3) * s, o.col || P.bronze); }
  return Pt;
}
// a plated FIST. F: its frame (x along the knuckles, y from the wrist to the fingers; one unit = its breadth), the back of the hand to us.
// thumb: which end of the knuckles it lies at (+1 / -1). o.open 0..1 how far the finger plates run on
function plateFist(f, F, o = {}) {
  const s = o.s || 1, c = o.col || P.bronze, th = o.thumb ?? 1, B = (p, x = {}) => bronze(f, F(p), Object.assign({ s, col: c, rim: 3, facet: 12, shade: 0.3, maxShade: 9 * s, castOp: 0.5 }, x)), dark = P.iron;
  // thumb: two plates and the ball, crossing at the side
  B([[th * 0.34, -0.42], [th * 0.6, -0.34], [th * 0.7, -0.08], [th * 0.6, 0.1], [th * 0.42, 0.04], [th * 0.36, -0.2]]); B([[th * 0.44, 0.0], [th * 0.68, 0.02], [th * 0.66, 0.26], [th * 0.5, 0.36], [th * 0.4, 0.22]]);
  for (const i of [0, 1, 2, 3]) { const x = -0.48 + i * 0.25, w = 0.24, e = [0.02, 0.05, 0.04, -0.02][th > 0 ? i : 3 - i]; // the folded finger, then the knuckle plate over it
    B([[x, 0.3], [x + w, 0.3], [x + w * 0.94, 0.56 + e], [x + w * 0.5, 0.62 + e], [x + w * 0.06, 0.56 + e]], { after: k => f.flat(F([[x - 0.05, 0.44 + e], [x + w + 0.05, 0.44 + e], [x + w, 0.7], [x, 0.7]]), k.dd, { op: 0.62 }) });
    B([[x - 0.005, 0.02], [x + w * 0.5, -0.05], [x + w + 0.005, 0.02], [x + w + 0.01, 0.24 + e], [x + w * 0.5, 0.36 + e], [x - 0.01, 0.24 + e]], { after: k => f.flat(F([[x + w * 0.2, 0.04], [x + w * 0.7, 0.02], [x + w * 0.76, 0.14], [x + w * 0.3, 0.16]]), k.l, { op: 0.6 }) }); }
  B([[-0.52, -0.56], [0, -0.62], [0.5, -0.56], [0.54, -0.2], [0.5, 0.06], [0.26, 0.12], [0, 0.14], [-0.26, 0.12], [-0.5, 0.06], [-0.55, -0.2]], { after: k => { for (let i = 0; i < 4; i++) { const x = -0.36 + i * 0.245; f.stroke(F([[x * 0.6, -0.5], [x * 0.84, -0.22], [x, 0.08]]), 0.05 * E.len(sub(F([[1, 0]])[0], F([[0, 0]])[0])), k.d, { op: 0.8 }); } if (o.after) o.after(k); } });
  B([[-0.5, -0.86], [0, -0.92], [0.5, -0.86], [0.6, -0.56], [0.3, -0.48], [0, -0.46], [-0.3, -0.48], [-0.6, -0.56]]); rivets(f, F([[-0.44, -0.6], [-0.15, -0.55], [0.15, -0.55], [0.44, -0.6]]), 3.2 * s, c);
}
// the floor under a figure: a contact shadow in two values with an uneven edge, and what falls off him lying on it
function floor(f, c, rx, ry = 12, o = {}) { f.flat(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2; return [c[0] + Math.cos(a) * rx * (0.94 + f.r() * 0.12), c[1] + Math.sin(a) * ry * (0.85 + f.r() * 0.3)]; }), '#0c0908', { op: 0.42 }); f.flat(ell(add(c, [0, -1]), rx * 0.74, ry * 0.6, 0, 18), '#0c0908', { op: 0.4 }); for (let i = 0; i < (o.bits ?? 10); i++) blobs(f, [[c[0] + (f.r() - 0.5) * rx * 1.9, c[1] + (f.r() - 0.4) * ry * 0.8, 1.6 + f.r() * 3, f.r() < 0.2 ? 0.5 : 0]]); }
module.exports = { boot, shock, letters, nails, heavy, big, lames, plateFist, leg, windings, clog, K, E, INK, F2, F3, V2, HOT, P, pal: F3.pal, clip, plane, hatch, seeded, split, side, inside, dline, seeds, cells, crust, blobs, drips, burn, burnTree, heatOn, aura, sparks, fern, bronze, alongLine, rivets, seam, bar, links, coat, strew, cel, fold, floor, foeBase: K.foeBase, tube: F2.tube, shadeForm: F2.shadeForm };
