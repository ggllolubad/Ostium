// Drowned flesh, wet cloth and what the sea leaves on both: shared drawing for the Drowned Kingdom's people redrawn on
// 2026-12-22 (thrall.js, weeping_nun.js, abbess.js, drowned_king.js; the standard is art/process/GRADING.md).
//   Foes are built facing right with the key light at the upper right, then mirrored. Everything here reads the light
//   from the figure (f.L), so it also works for a figure lit from the left.
//   barrel()   a round body or limb between its two drawn edges: at(u, v) with u -1..1 as an ANGLE round it, so stripes,
//              folds and seams crowd toward the edges and bow with the form.
//   cel()      a plane of shade or light with an edge, the figure's hatching laid in it. blush(): the same, soft.
//   fold()     a trough, its dark core, a broad lit plane.  weep(): water running down a surface.
//   gripBack / gripOver   a hand closed on a pole seen from its back, and one whose fingers come over the pole toward us.
//   bareFoot() lower leg and foot, swollen, seen from the outer (little toe) or the inner (big toe) side.
//   barnacles(), mussel(), weed(), drop()   growths: every one sits on a surface and throws a shade on it.
'use strict';
const K = require('../kit');
const { E, INK, chain } = K;
const { add, sub, mul, lerp, rot, mix, ell, frame, norm, lp } = E;
const { split, side } = require('../dirAC');
const { unmade } = require('./unmade');

const P0 = (pts, k = 1) => (typeof pts === 'string' ? pts : E.smooth(pts, true, k));
function clip(f, region, draw) {
  const i0 = f.out.length, r = draw(), body = f.out.splice(i0).join('\n'), id = f.id('dk');
  f.defs.push(`<clipPath id="${id}"><path d="${P0(region)}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`); return r;
}
// a smooth curve through pts, k samples a span
function curve(pts, k = 6) {
  const P = i => pts[Math.max(0, Math.min(pts.length - 1, i))], r = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < k; j++) { const t = j / k, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    r.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t))); }
  r.push(pts[pts.length - 1].slice(0, 2)); return r;
}
const along = pts => { const c = curve(pts, 8), s = [0]; for (let i = 1; i < c.length; i++) s.push(s[i - 1] + E.len(sub(c[i], c[i - 1])));
  return v => { const x = Math.max(0, Math.min(1, v)) * s[s.length - 1]; let i = 1; while (i < s.length - 1 && s[i] < x) i++; const t = (x - s[i - 1]) / Math.max(1e-6, s[i] - s[i - 1]); const p = lerp(c[i - 1], c[i], t); return v > 1 ? add(p, mul(norm(sub(c[c.length - 1], c[c.length - 3])), (v - 1) * s[s.length - 1])) : v < 0 ? add(p, mul(norm(sub(c[2], c[0])), v * s[s.length - 1])) : p; }; };
// L, R: the two edges, top to bottom. bow(v): how far the middle of a level ring sags below its ends (px)
function barrel(L, R, bow = () => 0) {
  const a = along(L), b = along(R);
  return (u, v) => { const k = (1 + Math.sin(Math.max(-1, Math.min(1, u)) * Math.PI / 2)) / 2, p = lerp(a(v), b(v), k); return [p[0], p[1] + bow(v) * Math.cos(Math.max(-1, Math.min(1, u)) * Math.PI / 2)]; };
}
function band(pts, ws) {
  const L = [], R = [];
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = norm(sub(b, a)), n = [-d[1], d[0]]; L.push(add(p, mul(n, ws[i] / 2))); R.push(add(p, mul(n, -ws[i] / 2))); });
  return [...L, ...R.reverse()];
}
function cel(f, pts, col, op = 0.5, hatch = 0.5) { const d = P0(pts); f.flat(d, col, { op }); if (hatch) f.flat(d, `url(#hatch${f.o.seed})`, { op: hatch }); }
function blush(f, pts, col, op = 0.4, sd = 5) {
  const b = E.bbox(pts), m = sd * 3.2, id = f.id('bl');
  f.defs.push(`<filter id="${id}" filterUnits="userSpaceOnUse" x="${(b[0] - m).toFixed(1)}" y="${(b[1] - m).toFixed(1)}" width="${(b[2] - b[0] + 2 * m).toFixed(1)}" height="${(b[3] - b[1] + 2 * m).toFixed(1)}"><feGaussianBlur stdDeviation="${sd}"/></filter>`);
  f.raw(`<path d="${P0(pts)}" fill="${col}" opacity="${op}" filter="url(#${id})"/>`);
}
// one fold of wet cloth. o.open: it runs out through a hem and does not close; o.lit: 0 leaves the lit plane out
function fold(f, pts, w, col, o = {}) {
  const s = curve(pts, 4), m = s.length - 1, prof = t => Math.max(0.05, Math.sin(Math.PI * (0.04 + 0.92 * Math.pow(t, o.open ? 0.6 : 1))));
  const wd = s.map((_, i) => { const t = i / m; return w * (o.open ? Math.max(prof(t), t > 0.5 ? 0.85 : 0) : prof(t)); });
  const d0 = norm(sub(s[m], s[0])), nn = [-d0[1], d0[0]], L = f.L, g = nn[0] * L[0] + nn[1] * L[1] > 0 ? 1 : -1, k = o.op ?? 1, off = q => s.map((p, i) => add(p, mul(nn, g * wd[i] * q)));
  const lt = o.l || mix(col, '#e8eee6', 0.36), d = o.d || mix(col, '#10121c', 0.58), dd = mix(d, '#06060c', 0.6);
  if (o.lit !== 0) f.flat(band(off(0.95), wd.map(v => v * 1.05)), lt, { op: 0.36 * k * (o.lit ?? 1) });
  f.flat(band(s, wd), d, { op: 0.6 * k }); f.flat(band(off(0.16), wd.map(v => v * 0.5)), dd, { op: 0.45 * k });
  f.stroke(off(0.34), o.core ?? Math.min(3.2, 1.1 + w * 0.12), INK, { op: 0.85 * Math.min(1, k) });
}
const crease = (f, pts, w = 2, op = 0.7) => f.stroke(curve(pts, 4), w, INK, { op });

// ---------------------------------------------------------------- growths and water
const WATER = '#9ec0d0';
function drop(f, p, s = 1) { f.flat([add(p, [0, -5.4 * s]), add(p, [1.9 * s, -0.6 * s]), add(p, [1.5 * s, 2.2 * s]), add(p, [0, 3.1 * s]), add(p, [-1.5 * s, 2.2 * s]), add(p, [-1.9 * s, -0.6 * s])], WATER, { op: 0.9, stroke: '#23323c', sw: 0.7 }); f.flat(ell(add(p, [0.5 * s, 0.4 * s]), 0.6 * s, 0.9 * s, 0, 6), '#eef7f8', { op: 0.9 }); }
function weep(f, pts, w = 3, o = {}) { const c = curve(pts, 5); f.stroke(c.map(p => add(p, [w * 0.3, 0.6])), w + 1.2, '#1b2a36', { op: 0.4 }); f.stroke(c, w, '#7fa6ba', { op: o.op ?? 0.75 }); f.stroke(c.map(p => add(p, [w * 0.12, 0])), w * 0.34, '#e4f2f4', { op: 0.85 }); if (o.end) drop(f, add(c[c.length - 1], [0, 6]), o.end); }
// acorn barnacles: ridged cones packed shoulder to shoulder, the smaller ones filling in, a shut slit on top; list: [x, y, r]
function barnacles(f, list, o = {}) {
  const pack = list.slice().sort((a, b) => a[1] - b[1]);
  for (const [x, y, r] of pack) f.flat(ell([x - f.L[0] * r * 0.35, y + r * 0.42], r * 1.25, r * 0.72, 0, 9), '#0b0d14', { op: 0.34 });
  for (const [x, y, r] of pack) {
    const j = k => (f.r() - 0.5) * r * k, lean = (o.lean ?? 0) + j(0.3), t = [x + lean, y - r * (0.5 + f.r() * 0.2)], c = mix('#b3b1a2', '#7b7a72', f.r() * 0.7);
    const foot = [[x - r * 1.0, y + r * 0.2 + j(0.2)], [x - r * 0.72, y + r * 0.62], [x, y + r * 0.76 + j(0.15)], [x + r * 0.7, y + r * 0.6], [x + r * 1.0, y + r * 0.16 + j(0.2)]], top = [[t[0] + r * 0.5, t[1] + r * 0.12], [t[0], t[1] - r * 0.08], [t[0] - r * 0.5, t[1] + r * 0.14]];
    f.part([...foot, ...top].map(q => [q[0], q[1], 0]), { fill: c, shadow: '#3c3d44', light: '#d6d3c2', shade: 0.46, maxShade: r * 0.5, inkW: 1, inkHeavy: 1.5, cast: false, hatch: false, grime: false, k: 0.75 });
    for (const q of [0.28, 0.52, 0.76]) f.line([lerp(foot[0], foot[4], q), lerp(top[2], top[0], q)].map((p, i) => add(p, [0, i ? 1 : 1])), 0.8, '#2e2f36', { op: 0.65 });
    f.flat([add(top[2], [r * 0.12, r * 0.02]), add(top[1], [0, r * 0.03]), add(top[0], [-r * 0.12, r * 0.04]), add(t, [0, r * 0.3])], '#17171d'); }
}
function mussel(f, c, a, s = 1) {
  const F = frame(c, a, s); f.flat(F(ell([1, 2.4], 9, 4, 0, 10)), '#0b0d14', { op: 0.35 });
  f.part(F([[-8, 1], [-6, -2.6], [0, -4.6], [6, -3.8], [9, 0], [6.4, 3], [0, 3.6], [-6, 2.8]]), { fill: '#262e42', shadow: '#0e1220', light: '#6f86a6', shade: 0.42, inkW: 1, inkHeavy: 1.5, cast: false, hatch: false });
  f.line(F([[-5, -0.6], [1, -2.6], [7, -1.4]]), 1, '#8ba3c0', { op: 0.7 }); f.line(F([[-6, 0.6], [1, -0.6], [7.6, 0.6]]), 0.8, '#0c0f1a', { op: 0.7 });
}
// a frond of kelp hanging from p0: a broad thin ribbon with ruffled edges, a dark midrib, light coming through its margins.
// It turns over once on its way down, so it is never a rope. sway: px sideways at its middle
function weed(f, p0, len, w, sway = 0, o = {}) {
  const n = Math.max(8, Math.round(len / Math.max(6, w * 0.42))), C = [], ph = f.r() * 6, L = [], R = [], tw = o.twist ?? (0.45 + f.r() * 0.2);
  const hw = t => w / 2 * Math.pow(Math.sin(Math.PI * (0.05 + 0.93 * Math.pow(t, 0.8))), 0.75) * (0.42 + 0.58 * Math.min(1, Math.abs(t - tw) / 0.2));
  for (let i = 0; i <= n; i++) { const t = i / n; C.push(add(p0, [Math.sin(t * Math.PI * 0.8) * sway + Math.sin(t * 6 + ph) * 1.8 * t, len * t])); }
  C.forEach((c, i) => { const t = i / n, h = i === n ? 0.6 : hw(t); L.push(add(c, [-h * (1 + 0.12 * Math.sin(i * 1.9 + ph)), 0])); R.push(add(c, [h * (1 + 0.12 * Math.sin(i * 1.7 + ph + 2)), 0])); });
  const col = o.col || '#474a29', poly = [...L, ...R.slice().reverse()];
  const d = f.part(poly, { fill: col, shadow: '#1b1f10', light: '#8f8d4e', shade: 0.36, maxShade: w * 0.3, inkW: 0.9, inkHeavy: 1.6, cast: false, hatch: false, k: 0.9, grime: false });
  clip(f, d, () => { f.flat([...C.slice(0, Math.ceil(n * tw) + 1), ...L.slice(0, Math.ceil(n * tw) + 1).reverse()], '#1a1e10', { op: 0.45 }); f.flat([...C.slice(Math.floor(n * tw)), ...R.slice(Math.floor(n * tw)).reverse()], '#1a1e10', { op: 0.4 }); f.stroke(C, 2.4, '#191d0e', { op: 0.8 }); f.line(C.map(q => add(q, [1.3, 0])), 0.9, '#c0bd78', { op: 0.6 }); });
  if (o.float) for (const k of [0.1, 0.22]) { const q = C[Math.round(k * n)]; f.part(ell(add(q, [w * 0.42, 0]), 3, 4.6, 0.3, 9), { fill: '#6b6830', shadow: '#22240f', light: '#b8b268', shade: 0.4, inkW: 0.9, inkHeavy: 1.3, cast: false, hatch: false }); }
  return C[n];
}
// a lock of wet hair: it comes out of the skin narrow, fills, and parts into points at its end; strands run its whole length.
// pts: its course; w: its greatest width
function lock(f, pts, w, col = '#26281f', o = {}) {
  const big = w > 14, c = curve(pts, big ? 8 : 5), n = c.length - 1, end = c[n], d = norm(sub(end, c[n - 2])), m = [-d[1], d[0]], prof = t => (big ? Math.min(1, 0.3 + t / 0.16) : 1) * Math.pow(1 - t, big ? 0.5 : 0.6);
  const nn = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], e = norm(sub(b, a)); return [-e[1], e[0]]; };
  const body = band(c, c.map((_, i) => Math.max(0.8, w * prof(i / n)))); f.flat(body, INK, { stroke: INK, sw: big ? 3.4 : 2.2 }); f.flat(body, col);
  const lt = mix(col, '#d6d8c4', 0.5), dk = '#0c0d0a', N = big ? Math.round(w / 3.6) : 3;
  if (!big) for (const k of [-0.32, 0.06, 0.34]) f.stroke(c.map((p, i) => add(p, mul(nn(i), w * k * (1 - i / n * 0.5)))), 1.7, k === -0.32 ? lt : k > 0.2 ? dk : mix(col, '#d6d8c4', 0.24), { op: 0.75 });
  else { const L = f.L, g = nn(Math.round(n / 2))[0] * L[0] > 0 ? 1 : -1; f.flat(band(c.map((p, i) => add(p, mul(nn(i), -g * w * prof(i / n) * 0.3))), c.map((_, i) => w * prof(i / n) * 0.42)), dk, { op: 0.4 });
    for (let j = 0; j < N; j++) { const k = ((j + 0.5) / N - 0.5) * 0.92, ph = f.r() * 6, s0 = Math.floor(f.r() * n * 0.2), s1 = n - Math.floor(f.r() * n * 0.24), q = []; for (let i = s0; i <= s1; i++) q.push(add(c[i], mul(nn(i), w * prof(i / n) * (k + 0.05 * Math.sin(i * 0.5 + ph))))); f.stroke(q, 2.2 + f.r() * 1.6, j % 2 ? dk : g * k > -0.1 ? lt : mix(col, '#d6d8c4', 0.2), { op: j % 2 ? 0.6 : 0.62 }); } }
  for (const k of o.split === false ? [] : big ? [-1, -0.3, 0.5, 1.1] : [-1, 1]) { const q = [add(c[Math.round(n * 0.72)], mul(m, k * w * 0.2)), add(c[Math.round(n * 0.88)], mul(m, k * w * 0.32)), add(end, add(mul(m, k * w * (big ? 0.5 : 0.4)), mul(d, big ? 8 + Math.abs(k) * -14 : k * 4)))]; if (big) f.stroke(q, w * 0.2 + 3, INK); f.stroke(q, big ? w * 0.2 : 2, col); }
  return end;
}

// ---------------------------------------------------------------- flesh
const FLESH = { c: '#b2b6a9', d: '#5d6178', l: '#dfe1d2', dd: '#34354a', lip: '#5b6d8c', nail: '#566480' };
const flesh = (f, o = {}) => Object.assign({ fill: FLESH.c, shadow: FLESH.d, light: FLESH.l, shade: 0.26, maxShade: 12, tex: 'mottle' + f.o.seed, texOp: 0.2, inkW: 1.5, inkHeavy: 3 }, o);
// blood that sank and stayed where it lay: irregular, edged, never round spots
function livid(f, pts, col = '#6f6a90', op = 0.3) { blush(f, pts, col, op, 3); const m = E.bbox(pts), c = [(m[0] + m[2]) / 2, (m[1] + m[3]) / 2]; f.flat(pts.map((p, i) => lerp(c, p, 0.7 + 0.16 * Math.sin(i * 2.4))), col, { op: op * 0.6 }); }
function vein(f, p, a, l, col = '#5a5c86', w = 1.3) { let q = p, d = a; for (let i = 0; i < 3; i++) { const e = add(q, rot([l / 3, 0], d)); f.line([q, add(lerp(q, e, 0.5), rot([0, 1.6], d)), e], w * (1 - i * 0.25), col, { op: 0.6 }); if (i < 2) f.line([e, add(e, rot([l / 4, 0], d + (i ? -0.7 : 0.8)))], w * 0.6, col, { op: 0.45 }); q = e; d += (f.r() - 0.5) * 0.7; } }
// skin come loose with the soaking: a lifted flap, its edge pale, the raw under it
function peel(f, p, a, s = 1) { const F = frame(p, a, s); f.flat(F([[-1, -1], [7, -3], [11, 1], [6, 5], [0, 4]]), '#7c7088', { op: 0.65 }); f.part(F([[-3, -2], [5, -5], [8, -3], [5, 0], [0, 1]]), { fill: '#d9dacb', shadow: '#83869a', shade: 0.4, inkW: 0.8, inkHeavy: 1.2, cast: false, hatch: false }); }
// one finger through its joints: swells at each joint and at the pad
function finger(f, J, w0, w1, look, o = {}) {
  const c = curve(J, 5), n = c.length - 1, ws = c.map((_, i) => { const t = i / n, j = J.slice(1, -1).reduce((s, _q, k) => s + 0.13 * Math.exp(-(((t - (k + 1) / (J.length - 1)) / 0.09) ** 2)), 0); return (w0 + (w1 - w0) * t) * (1 + j); });
  const e = norm(sub(c[n], c[n - 2])), m = [-e[1], e[0]], h = ws[n] / 2, b = band(c, ws), k = c.length, poly = [...b.slice(0, k), add(add(c[n], mul(e, h * 0.7)), mul(m, h * 0.66)), add(c[n], mul(e, h * 1.05)), add(add(c[n], mul(e, h * 0.7)), mul(m, -h * 0.66)), ...b.slice(k)];
  f.part(poly, Object.assign({}, look, { inkW: 1.2, inkHeavy: 2, cast: false, shade: 0.36, maxShade: 5, k: 0.9 }));
  const d0 = norm(sub(c[n], c[0])), nn = [-d0[1], d0[0]], g = nn[0] * f.L[0] + nn[1] * f.L[1] > 0 ? 1 : -1;
  f.stroke(c.slice(1, n).map((p, i) => add(p, mul(nn, g * ws[i + 1] * 0.2))), w0 * 0.24, FLESH.l, { op: 0.5 });
  for (let i = 1; i < J.length - 1; i++) { const a = J[i - 1], z = J[i + 1], d = norm(sub(z, a)), q = [-d[1], d[0]], w = (w0 + (w1 - w0) * i / (J.length - 1)) * 0.34; for (const s of [-1.3, 1.3]) f.line([add(add(J[i], mul(q, w)), mul(d, s)), add(J[i], mul(d, s * 1.5)), add(add(J[i], mul(q, -w)), mul(d, s))], 0.8, '#2b2a3c', { op: 0.6 }); }
  if (o.nail) { const a = Math.atan2(e[1], e[0]), q = add(c[n], mul(e, -h * 0.1)); f.flat(ell(q, h * 0.82, h * 0.6, a, 9), FLESH.nail, { op: 0.95, stroke: INK, sw: 0.8 }); f.line([add(q, rot([-h * 0.4, -h * 0.25], a)), add(q, rot([h * 0.4, -h * 0.25], a))], 0.8, '#a9b4c6', { op: 0.7 }); }
}
// a fist on a pole, its back to us. T: x along the pole (toward its head), y across it (+ is the side the fingers go
// under). The hand comes over the pole from -y; the four fingers go down over the near face and under; the thumb lies along the
// top toward the head. s: half the fist's width; WR: where the forearm ends
function gripBack(f, T, s, WR, look, o = {}) {
  const X = (x, y) => T([[x * s, y * s]])[0], dk = look.shadow, lt = FLESH.l, fl = o.thumb ?? 1;
  finger(f, [X(0.42 * fl, -0.42), X(0.8 * fl, -0.42), X(1.14 * fl, -0.32), X(1.42 * fl, -0.24)], s * 0.46, s * 0.36, look, {});
  const fs = [[-0.62, 0.5, 0.33], [-0.24, 0.62, 0.38], [0.16, 0.66, 0.4], [0.56, 0.6, 0.4]];
  for (const [x, y, w] of fs) { const p = [X(x - w / 2, 0), X(x - w * 0.56, y * 0.6), X(x - w * 0.42, y), X(x, y + 0.12), X(x + w * 0.42, y), X(x + w * 0.56, y * 0.6), X(x + w / 2, 0)];
    f.part(p, Object.assign({}, look, { inkW: 1.2, inkHeavy: 2.2, cast: false, shade: 0.4, maxShade: 6 })); f.line([X(x - w * 0.3, 0.38), X(x, 0.42), X(x + w * 0.3, 0.38)], 0.9, '#2b2a3c', { op: 0.6 }); f.line([X(x - w * 0.26, 0.46), X(x, 0.5), X(x + w * 0.26, 0.46)], 0.8, '#2b2a3c', { op: 0.45 }); }
  const w = sub(WR, X(0, 0)), d = norm(mul(w, -1)), n = [-d[1], d[0]], a = add(WR, mul(n, s * 0.46)), b = add(WR, mul(n, -s * 0.46)), A = E.len(sub(a, X(-0.7, -0.5))) < E.len(sub(b, X(-0.7, -0.5))) ? [a, b] : [b, a];
  const bk = [A[0], lerp(A[0], X(-0.86, -0.3), 0.55), X(-0.88, -0.16), X(-0.82, 0.14), X(-0.62, 0.25), X(-0.43, 0.14), X(-0.24, 0.3), X(-0.04, 0.17), X(0.16, 0.33), X(0.37, 0.18), X(0.57, 0.28), X(0.8, 0.1), X(0.8, -0.24), lerp(A[1], X(0.72, -0.5), 0.6), A[1]];
  const D = f.part(bk, Object.assign({}, look, { maxShade: 9, inkHeavy: 2.4, cast: false }));
  clip(f, D, () => {
    blush(f, [A[0], X(-0.9, 0), X(-0.5, 0.36), X(0.3, 0.4), X(0.2, 0.0), X(-0.5, -0.2)], dk, 0.45, 4);
    for (const [x, y] of [[-0.62, 0.12], [-0.24, 0.16], [0.16, 0.2], [0.57, 0.14]]) { blush(f, ell(X(x, y - 0.05), s * 0.15, s * 0.12, 0, 8), lt, 0.75, 1.6); f.line([X(x + 0.02, y - 0.16), lerp(X(x, y - 0.16), WR, 0.55)], 1.1, '#3a3a52', { op: 0.42 }); }
    for (const x of [-0.42, -0.03, 0.37]) f.stroke([X(x, 0.26), X(x + 0.01, 0.06), lerp(X(x, 0), WR, 0.3)], 2.2, '#2b2a3c', { op: 0.5 });
    vein(f, lerp(WR, X(0.3, -0.2), 0.2), Math.atan2(X(0.2, 0)[1] - WR[1], X(0.2, 0)[0] - WR[0]), s * 0.8);
  });
}
// a hand under a pole, its fingers coming up over the near face toward us: heel and palm behind and below, four fingertips
// with their nails on top. Same frame; the fingers lie across the pole, tips at -y
function gripOver(f, T, s, WR, look, o = {}) {
  const X = (x, y) => T([[x * s, y * s]])[0];
  finger(f, [X(0.8, -0.2), X(0.56, -0.46), X(0.26, -0.58), X(-0.06, -0.56)], s * 0.42, s * 0.34, look, { nail: 1 });   // the thumb comes over the top from behind
  const pm = f.part([X(-0.92, 0.1), X(-0.98, 0.52), X(-0.7, 0.92), X(-0.2, 1.06), X(0.4, 1.0), X(0.84, 0.76), X(0.94, 0.3), X(0.6, 0.1)], Object.assign({}, look, { maxShade: 6, cast: false, inkHeavy: 2.4 })); clip(f, pm, () => { for (const x of [-0.42, 0.02, 0.44]) f.stroke([X(x, 0.5), X(x + 0.02, 0.8), X(x + 0.06, 1.05)], 2, '#2b2a3c', { op: 0.55 }); });
  for (const [x, y, w, k] of [[0.68, -0.2, 0.4, 0.1], [0.27, -0.32, 0.45, 0.05], [-0.18, -0.3, 0.45, 0], [-0.6, -0.16, 0.38, -0.06]]) finger(f, [X(x + k * 1.6, 0.8), X(x + k * 1.2, 0.56), X(x + k * 0.6, 0.16), X(x, y)], s * w, s * w * 0.8, look, { nail: 1 });
}
// lower leg and foot, one outline. top: the leg's middle where it leaves the cloth, A: ankle, wt: width at the top,
// o.outer: we see the little toe; o.s: foot length unit (px, about 1 for a 640 px figure); dir +1 toes right
function bareFoot(f, top, A, wt, bones, look, o = {}) {
  const gy = f.o.groundY, s = o.s ?? 1, d = norm(sub(A, top)), n = d[1] * 1 > 0 ? [d[1], -d[0]] : [-d[1], d[0]], h = wt / 2, at = (t, v) => add(lerp(top, A, t), mul(n, v)), X = (x, y) => [A[0] + x * s, y], ay = A[1], H = gy - ay, dk = look.shadow, lt = FLESH.l, out = !!o.outer;
  const Q = [at(0, h), at(0.3, h * 0.98), at(0.65, h * 0.78), X(13, ay - 4 * s), X(14, ay + H * 0.14), X(20, ay + H * 0.3), X(33, ay + H * 0.46), X(48, ay + H * 0.58), X(60, ay + H * 0.7), X(64, ay + H * 0.86), X(58, gy, 1), X(42, gy),
    ...(out ? [X(24, gy), X(6, gy - 1)] : [X(30, gy - 3 * s), X(16, gy - 7 * s), X(4, gy - 2 * s)]), X(-8, gy), X(-20, gy - 1), X(-26, gy - H * 0.22), X(-24, gy - H * 0.46), X(-16, ay + H * 0.24), X(-13, ay), at(0.7, -h * 0.72), at(0.42, -h * 1.12), at(0.18, -h * 1.14), at(0, -h)];
  Q.forEach(q => { if (q.length > 2 && !q[2]) q.length = 2; }); Q[10][2] = 1;
  const cut = norm(add(d, [0.5, 0]));
  const lw = Math.sqrt(s), toe = (x, up, r, l) => { const y = gy - up * s, p = [X(x - l, y - r * 0.9 * s), X(x - l * 0.3, y - r * 1.15 * s), X(x + r * 0.7, y - r * 1.02 * s), X(x + r * 1.45, y - r * 0.2 * s), X(x + r * 1.2, y + r * 0.76 * s), X(x - l * 0.6, y + r * 0.9 * s)]; f.part(p, Object.assign({}, look, { inkW: 1.1 * lw, inkHeavy: 1.9 * lw, cast: false, shade: 0.34, maxShade: 5 * s })); f.flat([X(x + r * 0.2, y - r * 0.82 * s), X(x + r * 0.9, y - r * 0.68 * s), X(x + r * 1.24, y - r * 0.12 * s), X(x + r * 0.44, y - r * 0.24 * s)], FLESH.nail, { op: 0.95, stroke: INK, sw: 0.7 * lw }); f.line([X(x - l * 0.2, y - r * 0.3 * s), X(x - l * 0.1, y + r * 0.3 * s)], 0.8 * lw, '#2b2a3c', { op: 0.5 }); };
  split(f, () => {
    if (out) toe(64, 8.6, 7.4, 13); else for (const [x, r] of [[66, 5], [65, 5.4]]) toe(x, 9.4, r, 10);
    const D = f.part(Q, Object.assign({}, look, { maxShade: 9 * s }));
    clip(f, D, () => {
      cel(f, [at(-0.05, -h * 0.35), at(0.3, -h * 0.5), at(0.7, -h * 0.3), X(-8, ay + H * 0.3), X(-6, gy - H * 0.2), X(20, gy - H * 0.14), X(60, gy - 4), X(60, gy + 6), X(-34, gy + 6), X(-34, ay), at(0.2, -h * 1.6)], dk, 0.5, 0.4);
      blush(f, [at(0, h * 0.7), at(0.4, h * 0.6), at(0.8, h * 0.4), X(9, ay + 6), X(26, ay + H * 0.5), X(46, ay + H * 0.7), X(30, ay + H * 0.42), X(14, ay + 2), at(0.4, h * 0.95)], lt, 0.6, 2.6 * s);
      const m = X(out ? -1 : 1, ay + (out ? 5 : 1)); f.flat([add(m, [-3 * s, -4 * s]), add(m, [2 * s, -5 * s]), add(m, [6 * s, -1 * s]), add(m, [4 * s, 2 * s]), add(m, [-1 * s, 1 * s])], lt, { op: 0.55 }); f.stroke([add(m, [-6 * s, 3 * s]), add(m, [-2 * s, 7 * s]), add(m, [5 * s, 5 * s])], 2.2 * lw, '#2b2a3c', { op: 0.65 });
      f.stroke([X(-10, ay - 8), X(-10.5, ay + H * 0.24), X(-15, ay + H * 0.44)], 1.8 * lw, '#2b2a3c', { op: 0.5 });
      for (let i = 0; i < 4; i++) f.line([X(17 + i * 2, ay + H * (0.4 + i * 0.05)), X(34 + i * 2, ay + H * (0.58 + i * 0.05)), X(50 + i, ay + H * (0.74 + i * 0.04))], 1 * lw, '#3a3a52', { op: 0.45 });
      if (!out) f.stroke([X(6, gy - 6 * s), X(19, gy - 11 * s), X(34, gy - 6 * s)], 2.2 * lw, '#2b2a3c', { op: 0.55 });
      if (o.extra) o.extra({ at, X, h, H });
    });
    if (out) { toe(59, 7.4, 6.2, 8); toe(52, 6.6, 5.8, 7); toe(45, 6, 5.6, 7); toe(37.5, 5.4, 5.6, 7); } else toe(62, 8.8, 8.2, 14);
  }, [[bones[0], side(A, mul(cut, -1), 16 * s)], [bones[1], side(A, cut, 16 * s)]]);
}
// water standing on the ground under a figure: an uneven sheet with a broken bright edge toward the light, thin at its ends
function wetGround(f, c, rx, ry, op = 0.5) {
  const e = [], N = 26; for (let i = 0; i < N; i++) { const a = i / N * 6.2832, k = 1 + 0.12 * Math.sin(i * 2.3) + 0.08 * Math.sin(i * 4.1); e.push([c[0] + Math.cos(a) * rx * k, c[1] + Math.sin(a) * ry * k]); }
  f.flat(e, '#22323a', { op }); f.flat(e.map(p => [c[0] + (p[0] - c[0]) * 0.8 + 4, c[1] + (p[1] - c[1]) * 0.7]), '#152028', { op: op * 0.7 });
  for (const [a, b, w] of [[14, 18, 1.8], [20, 23, 1.6], [1, 4, 1.2]]) f.stroke(e.slice(a, b + 1).map(p => lerp(p, c, 0.05)), w, '#9db7bf', { op: 0.55 });
}
// three-strand rope along any curve: ink, body, the lay slanting across it, a lit and a shaded edge
function rope(f, pts, w, o = {}) {
  const c = curve(pts, 7), col = o.col || '#85754f', dk = o.dk || '#33291a', lt = o.lt || '#c9b885'; f.line(c, w + (o.ink ?? 3.6), INK); f.line(c, w, col);
  const off = k => c.map((p, i) => { const d = norm(sub(c[Math.min(c.length - 1, i + 1)], c[Math.max(0, i - 1)])), n = [-d[1], d[0]], g = n[0] * f.L[0] + n[1] * f.L[1] > 0 ? 1 : -1; return add(p, mul(n, g * w * k)); });
  f.line(off(-0.32), w * 0.32, dk, { op: 0.5 }); const st = w * (o.lay ?? 0.72); let acc = 0;
  for (let i = 0; i < c.length - 1; i++) { const L = E.len(sub(c[i + 1], c[i])), d = norm(sub(c[i + 1], c[i])), n = [-d[1], d[0]]; let s = acc; for (; s < L; s += st) { const p = add(c[i], mul(d, s)); f.line([add(add(p, mul(n, -w * 0.48)), mul(d, -w * 0.3)), add(p, mul(d, w * 0.02)), add(add(p, mul(n, w * 0.48)), mul(d, w * 0.3))], Math.max(1, w * 0.15), dk, { op: 0.9 }); f.line([add(add(p, mul(n, -w * 0.38)), mul(d, w * 0.08)), add(add(p, mul(n, w * 0.06)), mul(d, w * 0.3))], Math.max(0.9, w * 0.15), lt, { op: 0.65 }); } acc = s - L; }
  return c;
}
function fray(f, p, d, w, n = 5, l = 12, col = '#94845c') { const m = [-d[1], d[0]]; for (let i = 0; i < n; i++) { const u = (i / (n - 1) - 0.5) * w; f.stroke([add(p, mul(m, u * 0.7)), add(add(p, mul(m, u * 1.2)), mul(d, l * 0.5)), add(add(p, mul(m, u * 2)), add(mul(d, l * (0.8 + f.r() * 0.5)), [0, l * 0.2]))], 2, col); } }
module.exports = { rope, fray, K, E, INK, split, side, unmade, P0, clip, curve, along, barrel, band, cel, blush, fold, crease, drop, weep, barnacles, mussel, weed, lock, FLESH, flesh, livid, vein, peel, finger, gripBack, gripOver, bareFoot, wetGround, chain, WATER };
