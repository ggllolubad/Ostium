// Drawing tools for the foes redrawn to art/process/GRADING.md (2026-12-22): barnacle_knight, anchor_brute, kraken_arm,
// bell_below and the tutorial crypt's five. New functions only; the older kits are left as they are.
//   tube()    one limb or body as a centre line with a width on each side; at(t, v) is a point on it (t: joints 0, 1, 2 ..,
//             v: -1..1 across), band() a strip of it: every fold, plane, vein and crust is placed from the form itself.
//   shadeForm the light on a round form by hand: a turned-away side with an edge, a core line, a lit plane. No airbrush.
//   barn, reef, worms, musselClump, weed: what grows on a thing that has lain in the sea.
//   gripBack / gripFront: a closed hand round a bar, seen from the back of the hand or from the fingers' side.
//   crease, fold: from kit_vessel2.js.
'use strict';
const K = require('../kit');
const V2 = require('./kit_vessel2');
const KI = require('./kit_I_c');
const { unmade } = require('./unmade');
const { split, side } = require('../dirAC');
const { E, INK } = K;
const { add, sub, mul, lerp, rot, mix, ell, norm, smooth, frame } = E;
const { spline } = KI;

function clip(f, region, draw) {
  const i0 = f.out.length, res = draw(), body = f.out.splice(i0).join('\n'), id = f.id('fk');
  f.defs.push(`<clipPath id="${id}"><path d="${typeof region === 'string' ? region : smooth(region)}"/></clipPath>`);
  f.raw(`<g clip-path="url(#${id})">${body}</g>`); return res;
}
// ---- a form with a centre line. pts: joints, ws: full width at each, o.bp / o.bq: [[segment, t, amount, spread]] swellings on
// the + (left of travel) and - side; o.curve: run a smooth line through the joints instead of straight bones
function tube(pts, ws, o = {}) {
  const S = [], n = o.steps || 10, bump = (arr, s, t) => (arr || []).reduce((a, [bs, bt, amp, sg]) => a + amp * Math.exp(-(((s + t) - (bs + bt)) ** 2) / (2 * (sg || 0.2) ** 2)), 0);
  const P0 = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let s = 0; s < pts.length - 1; s++) for (let i = 0; i <= n; i++) {
    if (s && !i) continue; const t = i / n; let c;
    if (o.curve) { const a = P0(s - 1), b = P0(s), d = P0(s + 1), e = P0(s + 2), t2 = t * t, t3 = t2 * t; c = [0, 1].map(j => 0.5 * (2 * b[j] + (-a[j] + d[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (-a[j] + 3 * b[j] - 3 * d[j] + e[j]) * t3)); }
    else c = lerp(pts[s], pts[s + 1], t);
    const u = o.curve ? t * t * (3 - 2 * t) : t, w = (ws[s] + (ws[s + 1] - ws[s]) * u) / 2;
    S.push({ T: s + t, c, p: w * (1 + bump(o.bp, s, t)), q: w * (1 + bump(o.bq, s, t)) });
  }
  const N = S.map((q, i) => { const a = S[Math.max(0, i - 1)].c, b = S[Math.min(S.length - 1, i + 1)].c, d = norm(sub(b, a)); return [-d[1], d[0]]; });
  const at = (t, v) => { t = Math.max(0, Math.min(pts.length - 1, t)); let i = S.findIndex(q => q.T >= t - 1e-6); if (i < 1) i = 1; const a = S[i - 1], b = S[i], k = (t - a.T) / (b.T - a.T || 1), c = lerp(a.c, b.c, k), m = norm(lerp(N[i - 1], N[i], k)), w = v >= 0 ? a.p + (b.p - a.p) * k : a.q + (b.q - a.q) * k; return add(c, mul(m, w * v)); };
  const poly = [...S.map((q, i) => add(q.c, mul(N[i], q.p))), ...S.map((q, i) => add(q.c, mul(N[i], -q.q))).reverse()];
  const val = (v, t) => typeof v === 'function' ? v(t) : v;
  const band = (t0, t1, v0, v1, m = 14) => { const A = [], B = []; for (let i = 0; i <= m; i++) { const t = t0 + (t1 - t0) * i / m; A.push(at(t, val(v0, t))); B.push(at(t, val(v1, t))); } return [...A, ...B.reverse()]; };
  const run = (t0, t1, v, m = 8) => Array.from({ length: m + 1 }, (_, i) => { const t = t0 + (t1 - t0) * i / m; return at(t, val(v, t)); });
  const normal = t => { const a = at(t, 0), b = at(t, 1); return norm(sub(b, a)); };
  return { poly, at, band, run, normal, S, N, len: pts.length - 1 };
}
// light on a round form, call inside its clip. lit: +1 if the + side faces the light. c: {c, d, l, dd}
function shadeForm(f, T, lit, c, o = {}) {
  const t0 = o.t0 ?? -0.02, t1 = o.t1 ?? T.len, w = (t, k) => 0.07 * Math.sin(t * 5.1 + k) + 0.04 * Math.sin(t * 13 + k * 2), e = o.edge ?? 0.28;
  f.flat(T.band(t0, t1, t => -lit * (e + w(t, 1)), -lit * 1.3), c.d, { op: o.dOp ?? 0.8 });
  f.flat(T.band(t0, t1, t => -lit * (e + 0.34 + w(t, 2)), -lit * 1.3), c.dd, { op: o.ddOp ?? 0.55 });
  if (o.bounce !== false) f.flat(T.band(t0, t1, -lit * 0.93, -lit * 0.8), mix(c.d, '#8ea4b8', 0.3), { op: 0.35 });
  if (o.lit !== false) f.flat(T.band(t0, t1, t => lit * (0.32 + w(t, 3)), t => lit * (0.78 + w(t, 4) * 0.4)), c.l, { op: o.lOp ?? 0.42 });
  // the edge between light and shade broken by short pen strokes that follow the round
  const n = o.ticks ?? Math.round(9 * (t1 - t0)); for (let i = 0; i < n; i++) { const t = t0 + (t1 - t0) * (i + 0.2 + f.r() * 0.6) / n, a = e - 0.12 - f.r() * 0.12; f.stroke([T.at(t, -lit * a), T.at(t + 0.015, -lit * (a + 0.16)), T.at(t + 0.01, -lit * (a + 0.36))], 1.7, INK, { op: 0.4 }); }
}
const tone = (c, o = {}) => ({ c, d: o.d || mix(c, '#1c2034', 0.5), l: o.l || mix(c, '#fff6e0', 0.38), dd: o.dd || mix(c, '#0e1020', 0.78) });

// ---------------------------------------------------------------- what the sea grows
const BARN = ['#a8a190', '#968f80', '#7f796d', '#b8b09c', '#8c8375', '#746f66'];
// an acorn barnacle from the side: a ribbed cone of shell plates with a slit at the top. a: the way it points
function barn(f, c, r, a = -Math.PI / 2, col) {
  const F = p => { const q = rot([p[1], p[0]], a); return add(c, mul(q, r)); }; // p: [across, along]
  col = col || BARN[Math.floor(f.r() * BARN.length)]; const h = 0.62 + f.r() * 0.42, s = 0.4 + f.r() * 0.2, j = () => (f.r() - 0.5) * 0.12;
  const L = f.L, up = rot([0, 1], a), lit = (up[0] * L[0] + up[1] * L[1]) > 0 ? 1 : -1;
  const body = [F([-1 + j(), -0.12]), F([-0.8, h * 0.45]), [...F([-s, h + j()]), 1], F([0, h + 0.1 + j()]), [...F([s, h + j()]), 1], F([0.8, h * 0.45]), F([1 + j(), -0.12]), F([0, -0.3])];
  f.flat(body, col, { stroke: INK, sw: Math.max(1.1, r * 0.16) });
  f.flat([F([-lit * 0.12, h]), F([-lit * s, h]), F([-lit * 0.82, h * 0.45]), F([-lit, -0.1]), F([-lit * 0.2, -0.26])], mix(col, '#22202e', 0.62), { op: 0.72 });
  f.flat([F([lit * 0.2, h * 0.92]), F([lit * s * 0.9, h * 0.92]), F([lit * 0.78, h * 0.3]), F([lit * 0.42, h * 0.1])], mix(col, '#fffaf0', 0.55), { op: 0.7 });
  if (r > 3.6) for (const x of [-0.5, 0.06, 0.5]) f.line([F([x * s * 1.5, h * 0.86]), F([x * 1.3, h * 0.3]), F([x * 1.55, -0.12])], Math.max(0.7, r * 0.07), INK, { op: 0.6 });
  f.flat([F([-s * 0.8, h - 0.02]), F([0, h - 0.16]), F([s * 0.8, h - 0.02]), F([0, h + 0.08])], '#15121a');
}
// a colony: many of them crowding outward from the middle of a patch, the big old ones over the small. pts: where the patch
// lies (canvas points), r: size, dir(p): the way the surface faces there
function reef(f, list, r, dir, o = {}) {
  const P = list.map(p => [p, r * (0.45 + f.r() * 0.75) * (p[2] || 1)]).sort((a, b) => a[0][1] - b[0][1]);
  // the young ones first, filling the ground between the old
  if (o.young !== false) for (const p of list) if (f.r() < 0.75) { const q = add(p, [(f.r() - 0.5) * r * 1.3, (f.r() - 0.3) * r * 1.2]); barn(f, q, r * (0.26 + f.r() * 0.2), (dir ? (typeof dir === 'number' ? dir : dir(q)) : -Math.PI / 2) + (f.r() - 0.5), o.col && o.col()); }
  for (const [p, s] of P) { const d = dir ? (typeof dir === 'number' ? dir : dir(p)) : -Math.PI / 2; barn(f, p, s, d + (f.r() - 0.5) * 0.7, o.col && o.col()); }
}
// points scattered in a polygon with none nearer than d to another; ragged(p) in 0..1 thins them
function scatter(f, poly, n, d, keep) {
  const b = E.bbox(poly), out = [], inside = p => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], q = poly[j]; if ((a[1] > p[1]) !== (q[1] > p[1]) && p[0] < (q[0] - a[0]) * (p[1] - a[1]) / (q[1] - a[1]) + a[0]) c = !c; } return c; };
  for (let k = 0; k < n * 12 && out.length < n; k++) { const p = [b[0] + f.r() * (b[2] - b[0]), b[1] + f.r() * (b[3] - b[1])]; if (!inside(p) || (keep && f.r() > keep(p)) || out.some(q => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 < d * d)) continue; out.push(p); }
  return out;
}
// the crust the colony sits on: old shell bases grown together, a raised scab with a broken edge, pitted, its own thickness
function scab(f, pts, col = '#827c70', o = {}) {
  const rag = []; const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], L = E.len(sub(b, a)), d = norm(sub(b, a)), nn = [d[1], -d[0]], m = Math.max(1, Math.round(L / (o.step || 13))); for (let k = 0; k < m; k++) rag.push(add(lerp(a, b, k / m), mul(nn, (f.r() - 0.45) * (o.amp || 7)))); }
  const d = f.part(rag, Object.assign({ fill: col, shadow: mix(col, '#20202e', 0.62), light: mix(col, '#fff6e6', 0.3), shade: 0.22, maxShade: 12, inkW: 1.3, inkHeavy: 2.4, cast: true, castOp: 0.5, hatch: false, k: 0.8 }, o.look || {}));
  clip(f, d, () => { const S = scatter(f, rag, o.n || Math.round(((b) => (b[2] - b[0]) * (b[3] - b[1]))(E.bbox(rag)) / 170), 9); S.forEach((p, i) => { const r = 3 + f.r() * 4; f.flat([add(p, [-r, r * 0.5]), add(p, [-r * 0.4, -r * 0.5]), add(p, [r * 0.5, -r * 0.4]), add(p, [r, r * 0.4]), add(p, [0, r * 0.7])], i % 3 ? mix(col, '#fff6e6', 0.16 + f.r() * 0.14) : mix(col, '#1a1822', 0.4), { op: 0.65 }); if (i % 2) f.line([add(p, [-r, r * 0.6]), add(p, [0, r]), add(p, [r, r * 0.55])], 1, INK, { op: 0.5 }); }); });
  return { d, rag };
}
// tube worms: chalky tubes crawling over a surface, each with its growth rings and a dark open end
function worm(f, pts, w = 5) {
  const C = spline(pts, 4); f.line(C.map(q => add(q, mul(f.L, -2.2))), w + 1, '#141018', { op: 0.4 }); f.line(C, w + 2.2, INK); f.line(C, w, '#a39b8a'); f.line(C.map(q => add(q, mul(f.L, w * 0.22))), w * 0.3, '#cfc6b0', { op: 0.6 }); f.line(C.map(q => add(q, mul(f.L, -w * 0.28))), w * 0.3, '#5e5a5c', { op: 0.7 });
  for (let i = 2; i < C.length - 1; i += 2) { const d = norm(sub(C[i + 1], C[i - 1])), n = [-d[1], d[0]]; f.line([add(C[i], mul(n, w * 0.45)), add(add(C[i], mul(n, -w * 0.45)), mul(d, 1))], 0.8, INK, { op: 0.45 }); }
  const e = C[C.length - 1]; f.flat(ell(e, w * 0.34, w * 0.42, 0.4, 7), '#120e14');
}
// a clump of mussels hanging by their threads, points down, overlapping like slates
function musselClump(f, c, n, sx, sy, s = 1, a0 = 1.2) {
  const L = Array.from({ length: n }, () => [c[0] + (f.r() - 0.5) * sx * 2, c[1] + (f.r() - 0.5) * sy * 2]).sort((a, b) => a[1] - b[1]);
  for (const p of L) { const a = a0 + (f.r() - 0.5) * 1.1, k = s * (0.8 + f.r() * 0.5), F = q => add(p, mul(rot(q, a), k)); const sh = [F([-9, -1]), F([-4, -5]), F([5, -5.4]), F([10, -1.6]), F([9, 3]), F([2, 4.6]), F([-6, 2.4])];
    f.flat(sh, '#191e2a', { stroke: INK, sw: 1.4 }); f.flat([F([-7, -1.6]), F([-3, -4]), F([5, -4.4]), F([8, -1.8]), F([0, -1.4])], '#3c4a64', { op: 0.75 }); f.line([F([-5, -2.6]), F([1, -3.6]), F([6, -3])], 1.1, '#98a6b8', { op: 0.7 }); f.line([F([-6, 1.4]), F([2, 2.6]), F([8, 1.6])], 0.8, '#6d7c9a', { op: 0.5 }); }
}
// wrack hanging plumb: a hank of thin forking strands with small bladders, one flat ruffled blade among them. w: the hank's width
function weed(f, p, l, w, sway = 0, col = '#2e3216') {
  const n = 3 + Math.round(w / 6); f.flat([add(p, [-w * 0.45, 2]), add(p, [-w * 0.2, -5]), add(p, [w * 0.25, -5]), add(p, [w * 0.5, 3]), add(p, [w * 0.2, 11]), add(p, [-w * 0.2, 12])], mix(col, '#0e1008', 0.4), { stroke: INK, sw: 1.3 });
  const blade = () => { const L = l * 0.86, C = spline([p, add(p, [sway * 0.4 + 3, L * 0.34]), add(p, [sway * 1.2 - 2, L * 0.7]), add(p, [sway * 0.6 + 2, L])], 4), m = C.length, A = [], B = [];
    C.forEach((q, i) => { const t = i / (m - 1), h = w * 0.27 * Math.sin(Math.PI * (0.1 + 0.86 * t)); A.push(add(q, [-h * (1 + 0.35 * Math.sin(i * 1.05)), 0])); B.push(add(q, [h * (1 + 0.35 * Math.sin(i * 0.9 + 2)), 0])); });
    f.flat([...A, ...B.slice().reverse()], mix(col, '#59501e', 0.3), { stroke: INK, sw: 1.3 }); for (let i = 1; i < m - 2; i += 2) f.line([lerp(C[i], A[i], 0.9), C[Math.min(m - 1, i + 1)]], 1.2, i % 4 === 1 ? '#8c8a4a' : '#15170a', { op: 0.55 }); f.line(C.slice(0, -1), 1.1, '#15170a', { op: 0.7 }); };
  for (let k = 0; k < n; k++) { const u = (k + 0.5) / n - 0.5, L = l * (0.5 + 0.5 * f.r()), x = u * w * 1.1, e = sway * (0.6 + f.r()) + u * w * 0.7, C = spline([add(p, [x * 0.5, 0]), add(p, [x + e * 0.3 - 2, L * 0.35]), add(p, [x + e + 2, L * 0.7]), add(p, [x + e * 0.7, L])], 5), W = 2.4 + f.r() * 1.8;
    f.stroke(C, W + 2.4, INK); f.stroke(C, W, k % 2 ? col : mix(col, '#7a6e34', 0.35)); f.line(C.slice(1, -3), 0.8, '#a6a765', { op: 0.55 });
    for (let j = 3; j < C.length - 2; j += 4 + Math.floor(f.r() * 4)) { const s = f.r() > 0.5 ? 1 : -1, q = C[j]; if (f.r() > 0.45) { f.line([q, add(q, [s * 4, 5]), add(q, [s * 5, 11])], 2.6, INK); f.line([q, add(q, [s * 4, 5]), add(q, [s * 5, 11])], 1.4, col); } else f.flat(ell(add(q, [s * 1.6, 0]), 2.2, 3, 0, 8), '#5b5a2a', { stroke: INK, sw: 0.9 }); }
    if (k === n >> 1) blade();
    if (k % 2) f.flat(ell(add(C[C.length - 1], [0, 5]), 1.4, 2.6, 0, 7), '#a9c8d6', { op: 0.75 }); }
}
// a run of verdigris or rust from a point, broken, down the fall of the surface
function stain(f, p, l, col, w = 3, dx = 0) { f.stroke([p, add(p, [dx * 0.4 + (f.r() - 0.5) * 2, l * 0.5]), add(p, [dx, l])], w, col, { op: 0.6, taper: 'start' }); if (l > 22) f.stroke([add(p, [w, 2]), add(p, [w + dx * 0.4, l * 0.3]), add(p, [w + dx * 0.6, l * 0.55])], w * 0.6, col, { op: 0.5, taper: 'start' }); }

// ---------------------------------------------------------------- hands
// a CLOSED HAND round a bar. G: the middle of the grip, ha: the bar's angle on the canvas toward the thumb's end, W: the
// wrist, s: the length from the wrist crease to the knuckles. The bar itself is drawn before the hand. `back`: we see the
// back of the hand (the near hand of a figure turned from us); otherwise the fingers come round the bar toward us.
function grip(f, G, ha, W, s, look, o = {}) {
  const u = [Math.cos(ha), Math.sin(ha)]; let v = [-u[1], u[0]]; const fw = sub(G, W); if (v[0] * fw[0] + v[1] * fw[1] < 0) v = mul(v, -1); // v: from the wrist across the bar
  const P = (a, b) => add(G, add(mul(v, a * s), mul(u, b * s))), Lk = (x = {}) => Object.assign({}, look, { cast: false, inkW: 1.2, inkHeavy: 2, shade: 0.4, maxShade: 5, hatch: false }, x);
  const c = o.tone || tone(look.fill), wd = o.wrist || s * 0.34, wn = norm(sub(G, W)), wp = [-wn[1], wn[0]], sg = (wp[0] * u[0] + wp[1] * u[1]) > 0 ? 1 : -1, WA = add(W, mul(wp, sg * wd)), WB = add(W, mul(wp, -sg * wd));
  const ys = [0.42, 0.14, -0.14, -0.4], fwd = [0.31, 0.32, 0.3, 0.26]; // index .. little along the bar
  if (o.back) {
    // fingers first: they leave the knuckles, cross the bar and turn out of sight behind it
    ys.forEach((y, i) => { const h = fwd[i] / 2, e = [0.62, 0.68, 0.63, 0.52][i], d = f.part([P(0.02, y + h), P(0.3, y + h * 1.12), P(e, y + h * 0.8), P(e + 0.07, y), P(e, y - h * 0.8), P(0.3, y - h * 1.08), P(0.02, y - h)], Lk()); clip(f, d, () => { f.flat([P(e - 0.16, y + h * 1.3), P(e + 0.2, y + h * 1.3), P(e + 0.2, y - h * 1.3), P(e - 0.12, y - h * 1.3)], c.d, { op: 0.6 }); }); f.line([P(0.34, y + h * 0.7), P(0.38, y), P(0.34, y - h * 0.7)], 1, INK, { op: 0.5 }); });
    const th = [P(-0.34, 0.5), P(-0.1, 0.72), P(0.2, 0.78), P(0.42, 0.7), P(0.44, 0.58), P(0.2, 0.55), P(-0.04, 0.46), P(-0.26, 0.3)]; f.part(th, Lk()); f.flat([P(0.3, 0.75), P(0.42, 0.68), P(0.42, 0.6), P(0.32, 0.62)], mix(look.fill, '#e8dcc4', 0.45), { op: 0.8 });
    const bp = [WA, lerp(WA, P(-0.3, 0.56), 0.6), P(-0.26, 0.58), P(0.02, 0.58), P(0.13, 0.43), P(0.1, 0.28), P(0.16, 0.14), P(0.11, 0), P(0.14, -0.14), P(0.08, -0.28), P(0.09, -0.41), P(-0.04, -0.54), P(-0.34, -0.5), lerp(WB, P(-0.36, -0.46), 0.6), WB], bd = f.part(bp, Object.assign({}, look, { cast: false, inkW: 0, inkHeavy: 0, shade: 0.26, maxShade: 8, hatch: false })); f.line(bp, 2.3, INK);
    clip(f, bd, () => { for (const y of ys) { f.stroke([P(-0.62, y * 0.45), P(-0.3, y * 0.75), P(0.02, y)], s * 0.05, c.d, { op: 0.7 }); f.flat(ell(P(0.03, y), s * 0.09, s * 0.075, ha, 8), c.l, { op: 0.55 }); f.line([P(0.1, y + 0.12), P(0.12, y), P(0.1, y - 0.12)], 1.1, INK, { op: 0.55 }); } });
  } else {
    // the heel of the hand and the ball of the thumb lie behind the bar's near side; fingers wrap toward us, tips turned back
    const inl = Math.abs(sub(W, G)[0] * u[0] + sub(W, G)[1] * u[1]) > 0.8 * E.len(sub(W, G)); // the bar runs on in line with the forearm (a chain, a rope)
    const pp = inl ? [add(W, mul(v, -wd)), P(-0.5, 0.34), P(-0.5, -0.36), P(-0.2, -0.56), P(0.1, -0.46), P(0.16, 0.36), add(W, mul(v, wd))] : [WA, P(-0.44, 0.46), P(-0.2, 0.56), P(0.06, 0.52), P(0.1, -0.46), P(-0.16, -0.56), P(-0.42, -0.44), WB], pm = f.part(pp, Object.assign({}, look, { cast: false, inkW: 0, inkHeavy: 0, shade: 0.3, maxShade: 9, hatch: false }));
    f.line(pp, 2.3, INK); clip(f, pm, () => { f.stroke([P(-0.6, 0.12), P(-0.3, 0.2), P(-0.06, 0.02)], s * 0.09, c.d, { op: 0.6 }); });
    if (o.bar) o.bar();
    ys.slice().reverse().forEach((y, k) => { const i = 3 - k, h = fwd[i] / 2 * 1.03, e = [-0.22, -0.28, -0.25, -0.16][i], d = f.part([P(0.36, y + h * 0.9), P(0.12, y + h * 1.1), P(e + 0.08, y + h * 0.86), P(e, y + h * 0.1), P(e + 0.06, y - h * 0.8), P(0.12, y - h * 1.05), P(0.36, y - h * 0.9), P(0.43, y)], Lk()); clip(f, d, () => { f.flat([P(0.27, y + h * 1.4), P(0.5, y + h * 1.4), P(0.5, y - h * 1.4), P(0.3, y - h * 1.4)], c.d, { op: 0.55 }); }); f.line([P(0.16, y + h * 0.75), P(0.2, y), P(0.16, y - h * 0.7)], 1, INK, { op: 0.55 }); f.line([P(0.0, y + h * 0.6), P(0.03, y), P(0.0, y - h * 0.55)], 0.9, INK, { op: 0.4 }); if (o.nails !== false) f.flat([P(e + 0.02, y + h * 0.5), P(e + 0.13, y + h * 0.52), P(e + 0.14, y - h * 0.44), P(e + 0.03, y - h * 0.42)], o.nail || mix(look.fill, '#e8dcc4', 0.5), { op: 0.85 }); });
    const th = [P(-0.5, 0.4), P(-0.3, 0.6), P(0.0, 0.7), P(0.26, 0.6), P(0.33, 0.5), P(0.26, 0.42), P(0.04, 0.45), P(-0.2, 0.34), P(-0.36, 0.18)]; const d = f.part(th, Lk({ inkHeavy: 2.2 })); f.line([P(-0.02, 0.66), P(0.02, 0.57), P(-0.02, 0.47)], 1, INK, { op: 0.5 }); if (o.nails !== false) f.flat([P(0.17, 0.6), P(0.29, 0.54), P(0.26, 0.46), P(0.16, 0.5)], o.nail || mix(look.fill, '#e8dcc4', 0.5), { op: 0.85 });
  }
  return { P, u, v };
}
// ---------------------------------------------------------------- heads
// a head seen from the side, turned a little to us, facing +x. F: its frame (one unit = the head's height, middle at 0,0).
// One outline from brow to nape, then planes: socket, cheekbone, hollow, jaw. o.out: replaces named outline points;
// o.eye: colour of the eyeball; o.lid 0..1 how far shut; o.mouth: 'shut' | 'slack' | 'sing'; o.gaunt, o.old 0..1; o.ear
const PROFILE = { crown: [0.06, -0.51], fore: [0.29, -0.43], fore2: [0.375, -0.28], brow: [0.42, -0.125], nas: [0.375, -0.055], bridge: [0.445, 0.03], tip: [0.525, 0.125], under: [0.475, 0.17], sept: [0.4, 0.18], ulip: [0.425, 0.235], mouth: [0.39, 0.268], llip: [0.412, 0.305], dip: [0.37, 0.35], chin: [0.4, 0.425], chin2: [0.345, 0.492], jaw: [0.2, 0.5], angle: [-0.05, 0.4], angle2: [-0.13, 0.3], nape: [-0.26, 0.33], occ: [-0.43, 0.14], occ2: [-0.49, -0.09], back: [-0.42, -0.33], top: [-0.22, -0.48] };
function head(f, F, c, o = {}) {
  const q = Object.assign({}, PROFILE, o.out || {}), out = Object.keys(PROFILE).map(k => q[k]), H = E.len(sub(F([[1, 0]])[0], F([[0, 0]])[0])), w = H / 100, ga = o.gaunt ?? 0.5, old = o.old ?? 0.5;
  const d = f.part(F(out), Object.assign({ fill: c.c, shadow: c.d, light: c.l, shade: 0.16, maxShade: 10 * w, inkW: 1.5, inkHeavy: 3, hatch: false, tex: 'mottle' + f.o.seed, texOp: 0.22, k: 0.9 }, o.look || {}));
  const L = (p, wd, col, op) => f.stroke(F(p), wd * w, col || INK, { op: op ?? 0.85 }), S = (p, col, op) => f.flat(F(p), col, { op });
  clip(f, d, () => {
    S([[-0.6, -0.6], [-0.3, -0.52], [-0.33, -0.2], [-0.26, 0.1], [-0.12, 0.28], [0.04, 0.4], [0.24, 0.5], [0.1, 0.62], [-0.6, 0.6]], c.d, 0.72); S([[-0.6, -0.4], [-0.44, -0.3], [-0.42, 0], [-0.3, 0.26], [-0.1, 0.42], [-0.2, 0.6], [-0.6, 0.6]], c.dd, 0.5);
    S([[0.02, -0.46], [0.22, -0.42], [0.32, -0.28], [0.34, -0.17], [0.16, -0.2], [0.0, -0.3]], c.l, 0.5);
    S([[0.13, 0.02], [0.27, 0.03], [0.34, 0.09], [0.3, 0.15], [0.17, 0.12], [0.02, 0.06]], c.l, 0.55);                                 // cheekbone
    if (ga > 0) { S([[0.0, 0.12], [0.14, 0.16], [0.26, 0.2], [0.24, 0.32], [0.12, 0.36], [0.02, 0.28]], c.d, 0.65 * ga); S([[-0.06, -0.24], [0.08, -0.22], [0.12, -0.08], [0.02, 0.0], [-0.08, -0.08]], c.d, 0.4 * ga); } // under the cheekbone; the temple
    S([[0.1, -0.13], [0.24, -0.135], [0.385, -0.1], [0.37, -0.03], [0.33, 0.035], [0.2, 0.045], [0.11, -0.01]], c.d, 0.8); S([[0.15, -0.105], [0.28, -0.115], [0.36, -0.075], [0.31, -0.035], [0.2, -0.045]], c.dd, 0.75); // the socket
    S([[0.39, 0.0], [0.44, 0.05], [0.49, 0.115], [0.45, 0.125], [0.4, 0.07]], c.l, 0.6); S([[0.395, 0.135], [0.445, 0.145], [0.46, 0.17], [0.4, 0.178], [0.37, 0.16]], c.dd, 0.45);        // nose: lit side, the wing in shade
    S([[0.24, 0.42], [0.34, 0.385], [0.37, 0.43], [0.32, 0.465]], c.l, 0.5); S([[0.18, 0.44], [0.3, 0.485], [0.36, 0.56], [0.1, 0.56]], c.dd, 0.55);
    if (o.under) o.under(L, S);
  });
  // the eye: ball, lids, a heavy fold
  const lid = o.lid ?? 0.35, y0 = -0.062 + 0.03 * lid;
  S([[0.185, -0.03], [0.24, y0 - 0.012], [0.3, y0 - 0.008], [0.338, -0.032], [0.29, -0.008], [0.235, -0.006]], o.eye || '#c9ccc0', 1); if (o.pupil) { S(ell([0.302, -0.032], 0.017, 0.022, 0, 8), o.pupil, 1); }
  L([[0.17, -0.026], [0.235, y0 - 0.018], [0.3, y0 - 0.014], [0.35, -0.034]], 2.8); L([[0.2, -0.012], [0.265, 0.004], [0.33, -0.018]], 1.3, INK, 0.7); L([[0.15, -0.068], [0.23, -0.098], [0.33, -0.082]], 1.6, INK, 0.5); if (o.brow === 'grief') for (const x of [0.3, 0.33]) L([[x, -0.25], [x + 0.02, -0.19], [x + 0.03, -0.14]], 1.4, INK, 0.5);
  if (o.brow !== false) L(o.brow === 'grief' ? [[0.11, -0.085], [0.22, -0.14], [0.31, -0.17], [0.38, -0.2]] : [[0.12, -0.115], [0.24, -0.155], [0.34, -0.14], [0.415, -0.112]], o.browW ?? 3.6, o.browCol || c.dd, 0.9);
  L([[0.385, 0.155], [0.37, 0.12], [0.395, 0.1]], 1.7, INK, 0.75); S(ell([0.435, 0.163], 0.018, 0.009, 0.1, 7), INK, 0.85);
  L([[0.355, 0.155], [0.31, 0.21], [0.29, 0.275]], 1.9, INK, 0.45 + 0.3 * old);                                                                                     // nose to mouth
  const m = o.mouth || 'shut'; if (m === 'shut') { L([[0.275, 0.285], [0.33, 0.268], [0.392, 0.268]], 2.6); S([[0.31, 0.285], [0.36, 0.28], [0.405, 0.29], [0.37, 0.322], [0.32, 0.312]], o.lip || mix(c.c, '#6a4a54', 0.35), 0.8); L([[0.31, 0.336], [0.35, 0.344], [0.375, 0.342]], 1.3, INK, 0.45); }
  else { const g = o.gape ?? (m === 'sing' ? 0.13 : 0.075); f.flat(F([[0.285, 0.262], [0.34, 0.244], [0.4, 0.25], [0.396, 0.25 + g * 0.6], [0.36, 0.265 + g], [0.31, 0.26 + g * 0.9], [0.28, 0.285]]), '#0d0b12', { stroke: INK, sw: 1.8 * w }); if (o.teeth !== false) S([[0.315, 0.256], [0.392, 0.252], [0.388, 0.272], [0.32, 0.276]], '#b5ad92', 0.9); for (const x of [0.335, 0.355, 0.374]) L([[x, 0.252], [x, 0.274]], 0.9, INK, 0.7); L([[0.29, 0.275 + g], [0.345, 0.288 + g], [0.392, 0.268 + g]], 2.4, o.lip || mix(c.c, '#6a4a54', 0.4), 0.9); }
  if (old > 0.3) { for (const k of [0, 1, 2]) L([[0.1, -0.31 + k * 0.05], [0.22, -0.33 + k * 0.05], [0.35, -0.29 + k * 0.045]], 1.2, INK, 0.4 * old + 0.1); L([[0.19, 0.02], [0.25, 0.045], [0.31, 0.035]], 1.2, INK, 0.5 * old); for (const a of [-0.05, 0, 0.05]) L([[0.13, -0.03 + a * 0.4], [0.07, -0.03 + a * 1.6]], 1.1, INK, 0.45 * old); L([[0.2, 0.3], [0.17, 0.37], [0.2, 0.43]], 1.4, INK, 0.4 * old); }
  if (o.ear !== false) { const e = [[-0.045, -0.09], [-0.1, -0.11], [-0.155, -0.07], [-0.155, 0.0], [-0.125, 0.06], [-0.09, 0.12], [-0.045, 0.11], [-0.035, 0.04]]; f.part(F(e), { fill: c.c, shadow: c.d, light: c.l, shade: 0.35, maxShade: 4 * w, inkW: 1.2, inkHeavy: 2, cast: false, hatch: false }); L([[-0.055, -0.06], [-0.105, -0.075], [-0.13, -0.03], [-0.105, 0.04], [-0.07, 0.07]], 1.8, INK, 0.7); S([[-0.06, -0.02], [-0.09, -0.015], [-0.085, 0.03], [-0.055, 0.035]], c.dd, 0.9); }
  return { F, H, w, L, S, d, out: F(out) };
}
// a chain along a line: open links seen flat and links seen on edge by turns, forged, pitted, orange where they rub
function chain(f, pts, s, col = '#4a423e', o = {}) {
  const C = spline(pts, 2), S = [0]; for (let i = 1; i < C.length; i++) S.push(S[i - 1] + E.len(sub(C[i], C[i - 1]))); const at = d => { let i = S.findIndex(v => v >= d); if (i < 1) i = i < 0 ? C.length - 1 : 1; const a = C[i - 1], b = C[i]; return [lerp(a, b, (d - S[i - 1]) / (S[i] - S[i - 1] || 1)), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  const st = s * 1.42, n = Math.floor(S[S.length - 1] / st), lt = mix(col, '#d9cdbd', 0.5), rs = '#8a5030';
  const flat = i => { const [c, a] = at((i + 0.5) * st), r = ell(c, s * 1.02, s * 0.62, a, 16), q = r.concat([r[0]]), w = s * 0.4; f.line(q, w + 3, INK); f.line(q, w, col); f.line(ell(add(c, mul(f.L, w * 0.24)), s * 1.02, s * 0.62, a, 20).slice(0, 20).filter(p => { const v = sub(p, c); return v[0] * f.L[0] + v[1] * f.L[1] > 0.1 * s; }), w * 0.28, lt, { op: 0.7 }); for (const e of [-1, 1]) f.flat(ell(add(c, rot([e * s * 0.95, 0], a)), w * 0.42, w * 0.5, a, 7), rs, { op: 0.75 }); };
  const edge = i => { const [c, a] = at((i + 0.5) * st), F = frame(c, a, s), up = rot([0, -1], a), l = up[0] * f.L[0] + up[1] * f.L[1] > 0 ? -1 : 1; f.flat(F([[-1.05, -0.2], [-0.8, -0.3], [0.8, -0.3], [1.05, -0.2], [1.05, 0.2], [0.8, 0.3], [-0.8, 0.3], [-1.05, 0.2]]), mix(col, '#0c0a0c', 0.1), { stroke: INK, sw: 1.7 }); f.line(F([[-0.8, l * 0.14], [0.8, l * 0.14]]), s * 0.13, lt, { op: 0.7 }); f.line(F([[-0.8, -l * 0.16], [0.8, -l * 0.16]]), s * 0.14, '#15100f', { op: 0.6 }); };
  for (let i = 0; i < n; i += 2) flat(i); for (let i = 1; i < n; i += 2) edge(i);
  return C;
}
// a CLOSED FIST at the end of a hanging arm, seen on the back of the hand: metacarpals to a row of big knuckles, the fingers
// folded away under them, the thumb along the front. W: wrist, a: the way the arm runs, s: wrist to knuckles
function hangFist(f, W, a, s, c, o = {}) {
  const F = frame(W, a, s), look = (x = {}) => Object.assign({ fill: c.c, shadow: c.d, light: c.l, shade: 0.35, maxShade: s * 0.12, inkW: 1.3, inkHeavy: 2.4, cast: false, hatch: false, tex: 'mottle' + f.o.seed, texOp: 0.2 }, x), g = o.flip ? -1 : 1, Y = p => F(p.map(q => [q[0], q[1] * g])); // +y: behind; the thumb is on the -y side
  f.part(Y([[0.18, -0.34], [0.42, -0.6], [0.78, -0.66], [1.08, -0.56], [1.16, -0.4], [1.0, -0.34], [0.7, -0.36], [0.4, -0.2]]), look()); f.line(Y([[0.72, -0.64], [0.76, -0.5], [0.72, -0.38]]), 1.2, INK, { op: 0.6 }); f.flat(Y([[0.98, -0.56], [1.11, -0.5], [1.1, -0.42], [0.98, -0.46]]), o.nail || '#a9a69a', { op: 0.9 });
  const ys = [-0.36, -0.1, 0.16, 0.39], wd = [0.27, 0.28, 0.26, 0.22], ln = [1.34, 1.42, 1.37, 1.24];
  ys.forEach((y, i) => { const h = wd[i] / 2, d = f.part(Y([[0.8, y - h], [1.02, y - h * 1.14], [ln[i] - 0.06, y - h * 0.96], [ln[i], y], [ln[i] - 0.06, y + h * 0.96], [1.02, y + h * 1.12], [0.8, y + h]]), look()); clip(f, d, () => { f.flat(Y([[1.16, y - 0.2], [1.6, y - 0.2], [1.6, y + 0.2], [1.2, y + 0.2]]), c.dd, { op: 0.5 }); f.flat(Y(ell([1.0, y - 0.02], 0.1, h * 0.7, 0, 9)), c.l, { op: 0.5 }); }); f.line(Y([[1.18, y - h * 0.7], [1.22, y], [1.18, y + h * 0.7]]), 1.3, INK, { op: 0.6 }); });
  const bk = Y([[-0.12, -0.36], [0.16, -0.4], [0.5, -0.5], [0.84, -0.52], [0.94, -0.36], [0.9, -0.23], [0.98, -0.1], [0.93, 0.03], [0.96, 0.16], [0.9, 0.28], [0.9, 0.4], [0.78, 0.53], [0.4, 0.5], [0.1, 0.4], [-0.12, 0.36]]), d = f.part(bk, look({ shade: 0.24, maxShade: s * 0.16, inkW: 0, inkHeavy: 0 })); f.line(bk, 2.4, INK);
  clip(f, d, () => { f.flat(Y([[-0.2, 0.12], [0.3, 0.18], [0.8, 0.34], [0.9, 0.6], [-0.2, 0.6]]), c.d, { op: 0.6 }); for (let i = 0; i < 4; i++) { f.stroke(Y([[0.05, ys[i] * 0.5], [0.4, ys[i] * 0.8], [0.76, ys[i]]]), s * 0.05, c.l, { op: 0.55 }); if (i < 3) f.stroke(Y([[0.3, (ys[i] + ys[i + 1]) * 0.38], [0.6, (ys[i] + ys[i + 1]) * 0.46], [0.86, (ys[i] + ys[i + 1]) * 0.5]]), s * 0.075, c.d, { op: 0.75 }); f.flat(Y(ell([0.86, ys[i]], 0.075, 0.1, 0, 8)), c.l, { op: 0.65 }); f.line(Y([[0.8, ys[i] - 0.06], [0.79, ys[i]], [0.8, ys[i] + 0.06]]), 1, INK, { op: 0.5 }); } });
  return Y;
}
// laid rope: strands slanting across it, a lit crown and a shaded foot. The line runs over a form: give it points that bow
function rope(f, pts, w, col = '#85754f', o = {}) {
  const C = spline(pts, Math.max(4, w * 0.4)), lt = mix(col, '#fff2c8', 0.45), dk = mix(col, '#0e0a08', 0.66), s = f.L[1] < 0 ? -1 : 1;
  if (o.cast !== false) f.line(C.map(q => add(q, [-w * 0.2, w * 0.45])), w, '#0c0a10', { op: 0.4 });
  f.line(C, w + 3.6, INK); f.line(C, w, col); f.line(C.map(q => add(q, [0, -s * w * -0.3])), w * 0.3, lt, { op: 0.7 }); f.line(C.map(q => add(q, [0, s * w * -0.32])), w * 0.32, dk, { op: 0.75 });
  for (let i = 0; i < C.length - 1; i++) { const n = norm(sub(C[i + 1], C[i])), m = [-n[1], n[0]]; f.line([add(add(C[i], mul(m, -w * 0.47)), mul(n, -w * 0.16)), add(C[i], mul(n, w * 0.02)), add(add(C[i], mul(m, w * 0.47)), mul(n, w * 0.24))], Math.max(1.2, w * 0.11), dk, { op: 0.85 }); }
  if (o.fray) { const e = C[C.length - 1], n = norm(sub(e, C[C.length - 3])); for (let k = -2; k <= 2; k++) { const q = add(e, add(mul(n, w * (0.9 + f.r() * 0.8)), mul([-n[1], n[0]], k * w * 0.26))); f.line([e, q], w * 0.24 + 1.6, INK); f.line([e, q], w * 0.22, k % 2 ? col : lt); } }
  return C;
}
// the ink along a form's free edges only: runs of its outline, thick on the shaded side
function edge(f, pts, w = 3.4) { f.stroke(pts, w + 1, INK); f.line(pts, w * 0.62, INK); }
// an OPEN HAND, seen on the back or the palm: F = [wrist point, direction, length wrist-to-knuckle], fingers one tube each with
// its joints. o.spread, o.curl (0 straight .. 1 clawed, bending toward o.toward +1/-1), o.thumb: side (+1/-1), o.palm
function openHand(f, W, a, s, c, o = {}) {
  const F = frame(W, a, s), th = o.thumb ?? -1, Y = p => F(p.map(q => [q[0], q[1] * th * -1])), sp = o.spread ?? 0.16, cu = o.curl ?? 0.25, k = o.toward ?? 1; // the thumb lies on -y in the drawing space
  const look = (x = {}) => Object.assign({ fill: c.c, shadow: c.d, light: c.l, shade: 0.34, maxShade: s * 0.09, inkW: Math.max(1, s * 0.022), inkHeavy: Math.max(1.6, s * 0.045), cast: false, hatch: false }, o.look || {}, x);
  const one = (p0, ang, L, w, fw = 1) => { const P = [p0]; let t = ang, p = p0; L.forEach((l, i) => { t += cu * k * [0.25, 0.75, 0.6][i]; p = add(p, rot([l * (1 - cu * 0.12 * i), 0], t)); P.push(p); }); const T = tube(Y(P), [w, w * 0.98, w * 0.86, w * 0.62].slice(0, P.length).map(v => v * s), { bp: [[1, 0, 0.1, 0.14], [2, 0, 0.08, 0.14]], bq: [[1, 0, 0.1, 0.14], [2, 0, 0.08, 0.14]], steps: 6 }); const e = T.S[T.S.length - 1], n = T.S.length, d = norm(sub(e.c, T.S[n - 2].c)), pl = [...T.poly.slice(0, n), add(e.c, mul(d, w * s * 0.42)), ...T.poly.slice(n)]; const pd = f.part(pl, look());
    if (!o.palm) for (let i = 1; i < P.length - 1; i++) { f.line([T.at(i - 0.04, -0.8), T.at(i + 0.02, 0), T.at(i - 0.04, 0.8)], Math.max(0.8, s * 0.02), INK, { op: 0.55 }); f.flat(ell(T.at(i, 0), w * s * 0.24, w * s * 0.2, 0, 7), c.l, { op: 0.45 }); } else for (let i = 1; i < P.length - 1; i++) f.line([T.at(i, -0.9), T.at(i, 0.9)], Math.max(0.8, s * 0.02), INK, { op: 0.6 });
    if (!o.palm && o.nails !== false && s > 22) f.flat([T.at(P.length - 1.5, -0.55), T.at(P.length - 1.5, 0.5), T.at(P.length - 1, 0.6), add(e.c, mul(d, w * s * 0.25)), T.at(P.length - 1, -0.6)], o.nail || mix(c.c, '#d8d2c0', 0.4), { stroke: INK, sw: Math.max(0.6, s * 0.012) }); };
  if (o.web) { const J = [[0.88, -0.32, -1.5, [0.4, 0.27]], [0.94, -0.1, -0.5, [0.45, 0.3]], [0.9, 0.13, 0.5, [0.42, 0.28]], [0.82, 0.34, 1.5, [0.33, 0.22]]].map(([x, y, i, L]) => { const P = [[x, y]]; let t = i * sp, p = [x, y]; L.forEach((l, n) => { t += cu * k * [0.25, 0.75][n]; p = add(p, rot([l * (1 - cu * 0.12 * n), 0], t)); P.push(p); }); return P; }); J.unshift([[0.3, -0.36], add([0.3, -0.36], rot([0.36, 0], -0.85)), add([0.3, -0.36], rot([0.66, 0], -0.85))]);
    for (let i = 0; i < 4; i++) { const a = J[i], b = J[i + 1], e0 = lerp(a[1], a[2], 0.7), e1 = lerp(b[1], b[2], 0.6), m = lerp(lerp(e0, e1, 0.5), lerp(a[0], b[0], 0.5), 0.34), w = Y([a[0], a[1], e0, m, e1, b[1], b[0]]); f.flat(w, o.web, { stroke: INK, sw: Math.max(1, s * 0.022) }); f.line(Y([lerp(a[0], b[0], 0.5), lerp(lerp(a[0], b[0], 0.5), m, 0.8)]), Math.max(0.8, s * 0.015), c.l, { op: 0.4 }); f.line(Y([lerp(a[0], b[0], 0.3), lerp(a[1], m, 0.6)]), Math.max(0.8, s * 0.015), '#7a4450', { op: 0.5 }); } }
  one([0.3, -0.36], -0.85, [0.36, 0.36], 0.27);
  [[0.96, -0.32, -1.5, [0.4, 0.27, 0.2], 0.235], [1.02, -0.1, -0.5, [0.45, 0.3, 0.22], 0.245], [0.98, 0.13, 0.5, [0.42, 0.28, 0.21], 0.235], [0.9, 0.34, 1.5, [0.33, 0.22, 0.18], 0.205]].forEach(([x, y, i, L, w]) => one([x - 0.08, y], i * sp, L, w));
  const pm = Y([[-0.06, -0.26], [0.14, -0.3], [0.32, -0.46], [0.56, -0.48], [0.9, -0.46], [1.0, -0.34], [0.98, -0.22], [1.06, -0.1], [1.0, 0.02], [1.03, 0.14], [0.94, 0.25], [0.96, 0.36], [0.86, 0.46], [0.5, 0.42], [0.16, 0.3], [-0.06, 0.26]]), pd = f.part(pm, look({ inkW: 0, inkHeavy: 0, shade: 0.2, maxShade: s * 0.12 })); f.line(pm, Math.max(1.5, s * 0.036), INK);
  clip(f, pd, () => { if (o.palm) { f.flat(Y([[0.1, -0.4], [0.4, -0.5], [0.7, -0.4], [0.56, -0.14], [0.2, -0.1]]), c.l, { op: 0.4 }); f.stroke(Y([[0.86, -0.3], [0.62, -0.1], [0.56, 0.2], [0.62, 0.44]]), s * 0.05, INK, { op: 0.55 }); f.stroke(Y([[0.8, -0.44], [0.5, -0.2], [0.22, -0.06], [0.05, 0.02]]), s * 0.05, INK, { op: 0.55 }); } else for (const y of [-0.3, -0.09, 0.12, 0.32]) { f.stroke(Y([[0.06, y * 0.5], [0.5, y * 0.85], [0.92, y]]), s * 0.05, c.l, { op: 0.5 }); f.stroke(Y([[0.3, y * 0.7 + 0.1], [0.6, y * 0.9 + 0.11], [0.92, y + 0.11]]), s * 0.06, c.d, { op: 0.6 }); } });
  return Y;
}
// ---------------------------------------------------------------- bones
const BONE = { c: '#c2b592', d: '#5e513a', l: '#ebe0c0', dd: '#2c2418' };
// a long bone, knobbed at both ends; o.broken: the far end snapped
function longBone(f, a, b, w, o = {}) {
  const c = o.c || BONE, n = norm(sub(b, a)), k = [-n[1], n[0]], T = tube([a, lerp(a, b, 0.5), b], [w * 1.16, w * 0.7, w * 1.12]);
  for (const [e, g, br] of [[a, -1, false], [b, 1, o.broken]]) if (!br) for (const s of [-1, 1]) f.part(ell(add(e, add(mul(k, s * w * 0.44), mul(n, g * w * 0.14))), w * (0.56 + 0.08 * s), w * 0.5, 0.3 * s, 10), { fill: c.c, shadow: c.d, light: c.l, shade: 0.4, maxShade: 3, inkW: 1.4, inkHeavy: 2.4, cast: true, castOp: 0.4, hatch: false });
  const tip = o.broken ? [add(b, add(mul(k, w * 0.5), mul(n, w * 0.6))), add(b, mul(k, w * 0.1)), add(b, add(mul(k, -w * 0.2), mul(n, w * 0.9))), add(b, add(mul(k, -w * 0.52), mul(n, w * 0.1)))].map(q => [...q, 1]) : [];
  const m = T.S.length, d = f.part([...T.poly.slice(0, m), ...tip, ...T.poly.slice(m)], { fill: c.c, shadow: c.d, light: c.l, shade: 0.36, maxShade: 4, inkW: 1.5, inkHeavy: 2.8, cast: true, castOp: 0.4, hatch: false });
  clip(f, d, () => { const up = T.N[0][0] * f.L[0] + T.N[0][1] * f.L[1] > 0 ? 1 : -1; f.flat(T.band(0, 2, -up * 0.1, -up * 1.3), c.d, { op: 0.5 }); f.flat(T.band(0.2, 1.8, up * 0.3, up * 0.75), c.l, { op: 0.5 }); for (let i = 0; i < 6; i++) { const q = T.at(0.15 + f.r() * 1.7, f.r() * 1.4 - 0.7); f.line([q, add(q, mul(n, 5 + f.r() * 9))], 1, c.dd, { op: 0.5 }); } });
}
// a skull. view 'side' (faces +x, m = -1 the other way) or 'front' (turned a quarter)
function skull(f, at, a, s, o = {}) {
  const c = o.c || BONE, m = o.m || 1, F = p => p.map(q => { const v = add(at, rot([q[0] * m * s, q[1] * s], a)); return q[2] ? [...v, 1] : v; }), P = (p, x = {}) => f.part(F(p), Object.assign({ fill: c.c, shadow: c.d, light: c.l, shade: 0.24, maxShade: s * 0.13, inkW: 1.6, inkHeavy: 3.2, cast: true, castOp: 0.5, hatch: false }, x)), H = (p, col, op) => f.flat(F(p), col || c.dd, { op });
  if (o.view === 'front') {
    const d = P([[-0.36, -0.44], [-0.08, -0.54], [0.22, -0.5], [0.42, -0.3], [0.46, -0.06], [0.4, 0.08], [0.42, 0.2], [0.32, 0.28], [0.26, 0.44], [0.06, 0.48], [-0.12, 0.44], [-0.2, 0.28], [-0.36, 0.2], [-0.44, 0.02], [-0.5, -0.2]]);
    clip(f, d, () => { const S = m * f.L[0] > 0 ? -1 : 1; H([[S * 0.7, -0.6], [S * 0.24, -0.5], [S * 0.3, -0.1], [S * 0.2, 0.2], [S * 0.16, 0.6], [S * 0.7, 0.6]], c.d, 0.6); H([[-S * 0.06, -0.44], [-S * 0.26, -0.38], [-S * 0.34, -0.2], [-S * 0.14, -0.22]], c.l, 0.6); });
    H([[-0.24, -0.12], [-0.12, -0.18], [0.0, -0.1], [0.0, 0.03], [-0.12, 0.08], [-0.24, 0.02]]); H([[0.14, -0.1], [0.27, -0.17], [0.38, -0.09], [0.37, 0.03], [0.26, 0.07], [0.15, 0.02]]); H([[0.06, 0.06], [0.11, 0.17], [0.07, 0.2], [0.02, 0.18]]); for (let i = 0; i < 6; i++) f.line(F([[-0.1 + i * 0.066, 0.3], [-0.1 + i * 0.066, 0.44]]), 1.5, INK, { op: 0.8 }); f.line(F([[-0.16, 0.31], [0.08, 0.28], [0.3, 0.31]]), 1.4, INK, { op: 0.7 });
  } else {
    if (o.jaw !== false) { P([[-0.04, 0.2], [0.02, 0.42], [0.16, 0.52], [0.4, 0.52], [0.46, 0.44], [0.4, 0.38], [0.22, 0.38], [0.12, 0.3], [0.08, 0.16]], { maxShade: s * 0.06 }); for (let i = 0; i < 5; i++) f.line(F([[0.22 + i * 0.046, 0.33], [0.22 + i * 0.046, 0.4]]), 1.4, INK, { op: 0.8 }); }
    const d = P([[0.1, -0.5], [0.32, -0.4], [0.42, -0.17], [0.39, -0.06], [0.46, 0.1], [0.4, 0.16], [0.43, 0.3], [0.28, 0.34], [0.12, 0.28], [0.08, 0.18], [-0.1, 0.24], [-0.34, 0.2], [-0.5, -0.04], [-0.42, -0.34], [-0.18, -0.5]]);
    clip(f, d, () => { const S = m * f.L[0] > 0 ? 1 : -1; H(S > 0 ? [[-0.6, -0.5], [-0.3, -0.44], [-0.28, -0.1], [0.0, 0.08], [0.1, 0.4], [-0.6, 0.4]] : [[0.5, -0.5], [0.2, -0.44], [0.16, -0.1], [0.1, 0.2], [0.2, 0.4], [0.6, 0.4]], c.d, 0.55); H([[-0.02, -0.42], [0.18, -0.4], [0.28, -0.26], [0.08, -0.24]], c.l, 0.6); H([[0.0, 0.0], [0.16, 0.08], [0.3, 0.1], [0.14, 0.17], [-0.02, 0.1]], c.l, 0.45); H([[-0.02, 0.1], [0.1, 0.17], [0.04, 0.24], [-0.06, 0.18]], c.dd, 0.7); f.line(F([[-0.1, -0.5], [-0.16, -0.3], [-0.08, -0.18], [-0.14, -0.04]]), 1.5, INK, { op: 0.55 }); });
    H([[0.13, -0.13], [0.24, -0.18], [0.36, -0.1], [0.35, 0.02], [0.24, 0.06], [0.13, 0.0]]); H([[0.4, 0.03], [0.44, 0.11], [0.37, 0.14]]); for (let i = 0; i < 4; i++) f.line(F([[0.22 + i * 0.05, 0.2], [0.225 + i * 0.05, 0.32]]), 1.5, INK, { op: 0.8 });
  }
  if (o.crack) f.line(F([[0.02, -0.48], [0.08, -0.36], [0.02, -0.28], [0.09, -0.16]]), 2, INK, { op: 0.85 });
}
// one skin over a joint: laid across a wrist or an ankle after both sides are drawn. bk, fr: the two outlines from limb to hand,
// point for point; the patch is shaded in the limb's own bands, fades out at both ends, and the edge is inked straight through.
// o.lit 1: fr side lit, -1: bk side; o.bump: [x, y, r] a bone under the skin
function join(f, bk, fr, c, lk, o = {}) {
  const n = bk.length - 1, m = (k, j) => lerp(bk[j], fr[j], k), q = (k, j) => m((o.lit ?? 1) > 0 ? k : 1 - k, j), run = k => bk.map((_, j) => q(k, j)), i0 = f.out.length;
  const d = f.part([...bk, ...fr.slice().reverse()], Object.assign({}, lk, { inkW: 0, inkHeavy: 0, cast: false, shade: 0, maxShade: 0.1 }));
  clip(f, d, () => { f.flat([...run(-0.2), ...run(0.38).reverse()], c.d, { op: 0.72 }); f.flat([...run(-0.2), ...run(0.16).reverse()], c.dd, { op: 0.45 }); f.flat([...run(0.62), ...run(0.86).reverse()], c.l, { op: o.lOp ?? 0.4 }); if (o.tint) f.flat([...run(-0.2), ...run(1.2).reverse()], o.tint, { op: 0.28 });
    for (const k of o.cords || [0.3, 0.52]) { f.stroke(run(k), 4.4, c.d, { op: 0.6 }); f.stroke(run(k + 0.05), 2.4, c.l, { op: 0.45 }); }
    if (o.bump) { const [x, y, r] = o.bump; f.flat(ell([x, y], r, r * 0.86, 0.2, 9), c.l, { op: 0.4 }); f.stroke([[x - r * 1.2, y + r * 0.5], [x - r * 0.3, y + r * 1.3], [x + r * 0.7, y + r * 1.2], [x + r * 1.4, y + r * 0.2]], 4.2, c.dd, { op: 0.65 }); } });
  const g = f.out.splice(i0).join('\n'), id = f.id('jn'), a = m(0.5, 0), b = m(0.5, n), al = [...bk, ...fr], X = al.map(p => p[0]), Y = al.map(p => p[1]), bb = `x="${Math.min(...X) - 30}" y="${Math.min(...Y) - 30}" width="${Math.max(...X) - Math.min(...X) + 60}" height="${Math.max(...Y) - Math.min(...Y) + 60}"`; f.defs.push(`<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><stop offset="0.04" stop-color="#000"/><stop offset="${o.in ?? 0.32}" stop-color="#fff"/><stop offset="${o.out ?? 0.72}" stop-color="#fff"/><stop offset="0.97" stop-color="#000"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" ${bb}><rect ${bb} fill="url(#${id}g)"/></mask>`);
  f.raw(`<g mask="url(#${id})">${g}</g>`); for (const l of [bk, fr]) { f.line(l, 1.8, INK); f.stroke(l, o.ink ?? 4.4, INK); }
}
module.exports = { join, BONE, longBone, skull, openHand, rope, edge, head, chain, hangFist, clip, tube, shadeForm, tone, barn, reef, scatter, scab, worm, musselClump, weed, stain, grip, fold: V2.fold, crease: V2.crease, dye: V2.dye, unmade, split, side, spline, BARN };
