// World VIII, The Sundered Rime, at the newest standard (2026-12-22): what its redrawn foes share.
// SFig    a figure drawn large and set down small: every coordinate below is the drawing's own; the rig gets it scaled
//         about a point on the ground, so ground, pivots and grime stay right.
// dense   a smooth outline as many points; inside / form read it (form: 0 where the light strikes, 1 in the shade).
// shag    an outline with locks standing off it along the lie of the coat.
// coat    fur drawn as an engraver draws it: locks along the lie of the coat, dense in the shade and at its edge, few in
//         the light, tail-most first so each lies over the one behind. Never a texture.
// burn    singed skin: planes of char with split seams that follow the form, scale and ash at the edges.
// tufts   single inked locks at chosen places.
'use strict';
const K = require('../kit');
const V = require('./kit_VIII_b');
const { E, INK } = K;
const { add, sub, mul, lerp, rot, mix, ell, norm, Fig } = E;
const { split, side } = require('../dirAC');
const P = V.P;

class SFig extends Fig {
  constructor(o, c, k) { super(o); this.zc = c; this.zk = k; }
  zp(p) { return add(this.zc, mul(sub(p, this.zc), this.zk)); }
  joint(n, p, par = null) { return super.joint(n, this.zp(p), par); }
  zw(b) { const [x, y] = this.zc, k = this.zk; return `<g transform="translate(${(x * (1 - k)).toFixed(2)},${(y * (1 - k)).toFixed(2)}) scale(${k})">${b}</g>`; }
  // the shadow on the ground is drawn last in the scripts, but lies under everything (o.rootOver: it is ice in front)
  runs() { const r = []; for (const x of super.runs()) { const b = this.zw(x.body), l = r[r.length - 1]; if (l && l.bone === x.bone) l.body += b; else r.push({ bone: x.bone, body: b }); } return this.o.rootOver ? r : [...r.filter(x => x.bone === 'root'), ...r.filter(x => x.bone !== 'root')]; }
  svg() { const s = super.svg(); return { defs: s.defs, body: this.zw(s.body) }; }
}

function dense(pts, n = 6, k = 1) {
  const m = pts.length, out = [];
  for (let i = 0; i < m; i++) {
    const p0 = pts[(i - 1 + m) % m], p1 = pts[i], p2 = pts[(i + 1) % m], p3 = pts[(i + 2) % m], s1 = p1[2] ? 0 : k / 6, s2 = p2[2] ? 0 : k / 6;
    const c1 = [p1[0] + (p2[0] - p0[0]) * s1, p1[1] + (p2[1] - p0[1]) * s1], c2 = [p2[0] - (p3[0] - p1[0]) * s2, p2[1] - (p3[1] - p1[1]) * s2];
    for (let j = 0; j < n; j++) { const t = j / n, u = 1 - t; const q = [0, 1].map(a => u * u * u * p1[a] + 3 * u * u * t * c1[a] + 3 * u * t * t * c2[a] + t * t * t * p2[a]); out.push(j === 0 && p1[2] ? [...q, 1] : q); }
  }
  return out;
}
const inside = (poly, p) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const ray = (poly, p, d) => { let best = 1e4; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[j], e = sub(poly[i], a), den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-9) continue; const w = sub(a, p), t = (w[0] * e[1] - w[1] * e[0]) / den, u = (w[0] * d[1] - w[1] * d[0]) / den; if (t > 0 && u >= 0 && u <= 1 && t < best) best = t; } return best; };
// where p lies between the lit edge and the shaded one, cap: the depth after which it counts as fully turned
const form = (poly, L, p, cap = 1e4) => { const a = ray(poly, p, L), b = ray(poly, p, mul(L, -1)); return Math.min(1, a / Math.min(a + b, cap)); };
const seg = (poly, p) => { let b = 1e9; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[j], e = sub(poly[i], a), l = e[0] * e[0] + e[1] * e[1] || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * e[0] + (p[1] - a[1]) * e[1]) / l)); b = Math.min(b, Math.hypot(p[0] - a[0] - e[0] * t, p[1] - a[1] - e[1] * t)); } return b; };

// pts: the body's outline. flow(p) -> [dx, dy] unit, the way the hair lies. o.len(p): how far locks stand off the edge
// (0: none there), o.gap: spacing. Returns points for part().
function shag(f, pts, flow, o = {}) {
  const D = dense(pts, 8), out = [], gap = o.gap || 12, lenAt = typeof o.len === 'function' ? o.len : () => o.len ?? 9;
  let area = 0; for (let i = 0; i < D.length; i++) { const a = D[i], b = D[(i + 1) % D.length]; area += a[0] * b[1] - b[0] * a[1]; }
  const s = area > 0 ? 1 : -1; let run = 0, next = gap * (0.5 + f.r()), hold = 0;
  for (let i = 0; i < D.length; i++) {
    const a = D[i], b = D[(i + 1) % D.length], step = E.len(sub(b, a)), d = norm(sub(b, a)), n = [d[1] * s, -d[0] * s]; run += step;
    if (hold > 0 && !a[2]) hold -= step; else { hold = 0; out.push(a[2] ? a : [a[0], a[1]]); }
    if (run > next && hold <= 0) { const l = lenAt(a) * (0.55 + f.r() * 0.9); run = 0; next = gap * (0.7 + f.r() * 1.1);
      if (l > 1) { const fl = flow(a), dt = fl[0] * d[0] + fl[1] * d[1], w = Math.max(4, l * (0.55 + f.r() * 0.5)) * (o.wide || 1), t = norm(add(fl, mul(n, dt * dt > 0.5 ? 0.42 : 0.15)));   // a lock: a full base, one side a curve, the other a notch
        if (dt >= 0) { const tip = add(add(a, mul(d, w * 0.35)), mul(t, l)); out.push(add(lerp(a, tip, 0.55), mul(n, l * 0.13)), [...tip, 1], [...add(add(a, mul(d, w)), mul(n, -1)), 1]); }
        else { const tip = add(add(a, mul(d, w * 0.65)), mul(t, l)); out.push([...add(a, mul(n, -1)), 1], [...tip, 1], add(lerp(add(a, mul(d, w)), tip, 0.55), mul(n, l * 0.13))); }
        hold = w; } }
  }
  return out;
}
const FURICE = ['#eaf0f1', '#c6d0d5', '#93a0ae', '#5b6678', '#333c4c'];
// one lock: root p, direction d, length l, width w, bend b, colour, ink strength
function lock(f, p, d, l, w, b, col, ink, o = {}) {
  const n = [-d[1], d[0]], q = (t, u) => add(add(p, mul(d, l * t)), mul(n, u * w + b * t * t));
  const tip = q(1, 0), t2 = q(0.8, 0.34);
  f.flat([q(-0.05, 0), q(0.18, -0.5), q(0.55, -0.4), [...tip, 1], q(0.66, 0.08), [...t2, 1], q(0.45, 0.46), q(0.14, 0.42)], col, { op: o.op });
  const up = n[0] * f.L[0] + n[1] * f.L[1] > 0 ? -1 : 1;   // the lock's shaded edge
  if (ink > 0) f.stroke(up > 0 ? [q(0.1, 0.42), q(0.45, 0.46), t2, q(0.86, 0.3)] : [q(0.1, -0.44), q(0.55, -0.4), tip], ink, INK, { op: o.inkOp ?? 0.8, taper: 'start' });
  if (o.lit) f.line([q(0.2, -0.1 * up), q(0.6, -0.12 * up), q(0.88, 0)], 0.9, o.lit, { op: 0.7 });
}
// fill `poly` (an outline as given to part) with fur. o.flow(p), o.pal five tones light to dark, o.len(p), o.w, o.gap,
// o.cap depth of the turn, o.bias(p) push toward shade, o.th tone thresholds, o.skip(p) true: leave bare, o.quiet: how
// much of the light and middle is left empty.
function coat(f, poly, o = {}) {
  const D = poly.length > 60 ? poly : dense(poly, 8), bb = E.bbox(D), g = o.gap || 11, pal0 = o.pal || FURICE, L = f.L, flow = o.flow, lenAt = typeof o.len === 'function' ? o.len : () => o.len ?? 18, th = o.th || [0.26, 0.6, 0.82], A = [];
  for (let y = bb[1] - g; y < bb[3] + g; y += g * 0.8) for (let x = bb[0] - g; x < bb[2] + g; x += g) { const p = [x + (f.r() - 0.5) * g * 1.3, y + (f.r() - 0.5) * g * 1.3]; if (!inside(D, p) || (o.skip && o.skip(p))) continue; A.push(p); }
  const m = o.lie || [-1, 0.3]; A.sort((a, b) => (b[0] * m[0] + b[1] * m[1]) - (a[0] * m[0] + a[1] * m[1]));
  for (const p of A) {
    const pal = o.palAt ? o.palAt(p) : pal0, v = form(D, L, p, o.cap) + (o.bias ? o.bias(p) : 0) + (f.r() - 0.5) * 0.16, t = v < th[0] ? 0 : v < th[1] ? 1 : v < th[2] ? 2 : 3;
    const near = Math.min(...th.map(q => Math.abs(q - v))) < 0.07;
    if (!near && t < 3 && f.r() < (o.quiet ?? 0.5)) continue;
    let d = norm(flow(p)); d = rot(d, (f.r() - 0.5) * (o.stray ?? 0.4)); const l = lenAt(p) * (0.7 + f.r() * 0.6), w = (o.w || 7) * (0.7 + f.r() * 0.6);
    const lift = f.r() < 0.18 && t > 0 ? -1 : f.r() < 0.12 && t < 3 ? 1 : 0;
    lock(f, p, d, l, w, (f.r() - 0.5) * l * 0.3, mix(pal[t + lift], pal[t], 0.35), f.r() < [0.3, 0.5, 0.75, 0.6][t] || near ? (o.ink || 1.7) * (0.7 + f.r() * 0.7) : 0, { inkOp: t === 3 ? 0.9 : 0.72, lit: t && f.r() < 0.35 ? pal[Math.max(0, t - 1)] : null });
  }
}
// ink only the free edges of a closed outline: open(p) true where the form runs on into its neighbour. Heavier in the shade.
function edges(f, S, open, iw = 1.5, ih = 3) {
  const n = S.length, c = mul(S.reduce((a, b) => add(a, b), [0, 0]), 1 / n), k0 = S.findIndex(p => open(p)); if (k0 < 0) { f.line([...S, S[0]], iw, INK, { k: 0.8 }); return; }
  let run = [], ar = 0; for (let i = 0; i < n; i++) ar += S[i][0] * S[(i + 1) % n][1] - S[(i + 1) % n][0] * S[i][1]; const sg = ar > 0 ? 1 : -1;
  const flush = () => { if (run.length > 1) { f.line(run, iw, INK, { k: 0.8 }); let h = []; const put = () => { if (h.length > 2) f.stroke(h, ih, INK); h = []; }; run.forEach((p, i) => { const q = run[Math.min(run.length - 1, i + 1)], o = run[Math.max(0, i - 1)], d = norm(sub(q, o)), nn = [d[1] * sg, -d[0] * sg]; if (nn[0] * f.L[0] + nn[1] * f.L[1] < 0.1) h.push(p); else put(); }); put(); } run = []; };
  for (let j = 0; j <= n; j++) { const p = S[(k0 + j) % n]; if (open(p)) flush(); else run.push(p); } flush();
}
// a furred mass in one call: tufted outline, cel body, coat clipped to it. Returns the outline drawn.
function furMass(f, pts, o = {}) {
  const S = shag(f, pts, o.flow, { len: o.edge ?? 9, gap: o.edgeGap || 11 }), pal = o.pal || FURICE;
  const lk = o.look || {}, iw = lk.inkW ?? 1.5, ih = lk.inkHeavy ?? 3;
  const d = f.part(S, Object.assign({ fill: pal[1], shadow: pal[3], light: pal[0], shade: 0.3, maxShade: 20, hatch: false, k: 0.8, inkW: 1.5, inkHeavy: 3, gritOp: 0.18, hi: 0.02 }, lk, o.open ? { inkW: 0, inkHeavy: 0, cast: false } : {}));
  V.clipDraw(f, d, () => { if (o.under) o.under(); coat(f, dense(pts, 8), o); if (o.after) o.after(dense(pts, 8)); });
  if (o.open) edges(f, S, o.open, iw, ih);
  return S;
}
// char: skin burned to a crust. Cel planes, a lit edge, ink hatching with the form, seams given by the caller.
const CHAR = (f, o = {}) => Object.assign({ fill: '#3b312d', shadow: '#110c0b', light: '#6d5a4e', shade: 0.36, maxShade: 26, tex: null, inkW: 1.5, inkHeavy: 3 }, o);
// a split: dark lips, a glow only in the depth, a bright thread that comes and goes. w: width at its widest.
function split2(f, pts, w = 4, o = {}) {
  const J = V.jag(f, pts, o.amp ?? w * 0.9, o.step ?? Math.max(6, w * 3)), m = J.length, wd = J.map((_, i) => (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, (i + 0.6) / m * (o.root ? 0.6 : 1) + (o.root ? 0.4 : 0)))) * (0.7 + f.r() * 0.6));
  const rib = (k, i0 = 0, i1 = m - 1) => { const L = [], R = []; for (let i = i0; i <= i1; i++) { const d = norm(sub(J[Math.min(m - 1, i + 1)], J[Math.max(0, i - 1)])), n = [-d[1], d[0]], e = i === i0 || i === i1 ? 0.12 : 1; L.push([...add(J[i], mul(n, w * k * wd[i] * e)), 1]); R.push([...add(J[i], mul(n, -w * k * wd[i] * e)), 1]); } return [...L, ...R.reverse()]; };
  if (o.glow !== false) V.glowLine(f, pts, w * 3, P.lamp, o.glowOp ?? 0.3);
  f.flat(rib(1.05), '#0c0706', { op: 0.95 }); f.flat(rib(0.62), '#a83f14'); f.flat(rib(0.36), P.lamp);
  for (let i = 1; i < m - 2; i += 2) if (f.r() < 0.6) f.flat(rib(0.2, i, i + 2), '#ffd88a');
  if (o.lip !== false) f.line(J.slice(1, -1).map((p, i) => [...add(p, mul(f.L, w * wd[i + 1] * 1.25)), 1]), 1, o.lipCol || '#8a7466', { op: 0.65 });
}
// the glaze: skin struck by heat and cold at once, split into plates of char with fire in the gaps between them. region: an
// outline; o.cell plate size, o.heat(p) 0..1 how bright the gaps burn, o.ice share of plates still white, o.gap width.
function glaze(f, region, o = {}) {
  // a crust in plates (cells, five to seven sided), and one connected net of cracks between them. A crack is as wide and as hot
  // as the heat where it runs: open and bright at its source (heat near 1), narrowing, dying to a dark hairline (under 0.35).
  const D = region.length > 40 ? region : dense(region, 5), bb = E.bbox(D), g = (o.cell || 15) * 1.12, G = [], heat = o.heat || (() => 0.6), ph = f.r() * 6;
  const nx = Math.ceil((bb[2] - bb[0]) / g) + 4, ny = Math.ceil((bb[3] - bb[1]) / (g * 0.86)) + 4, gap = o.gap || 1.8;
  for (let j = 0; j < ny; j++) { G.push([]); for (let i = 0; i < nx; i++) G[j].push([bb[0] - g * 1.5 + i * g + (j % 2) * g * 0.5 + (f.r() - 0.5) * g * 0.8, bb[1] - g * 1.5 + j * g * 0.86 + (f.r() - 0.5) * g * 0.74]); }
  const cen = (a, b, c) => mul(add(add(a, b), c), 1 / 3), up = [], dn = [];   // the two triangles of each lattice square; their centres are the corners of the plates
  for (let j = 0; j < ny - 1; j++) { up.push([]); dn.push([]); for (let i = 0; i < nx - 1; i++) { const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i], e = G[j + 1][i + 1]; if (j % 2) { up[j].push(cen(a, b, e)); dn[j].push(cen(a, e, c)); } else { up[j].push(cen(a, b, c)); dn[j].push(cen(b, e, c)); } } }
  const hv = p => heat(p) + 0.17 * Math.sin(p[0] / g * 0.9 + ph) * Math.cos(p[1] / g * 0.8 + ph * 1.7), box = p => p[0] > bb[0] - g && p[0] < bb[2] + g && p[1] > bb[1] - g && p[1] < bb[3] + g;
  V.clipDraw(f, region.length > 40 ? 'M' + D.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z' : E.smooth(region), () => {
    const edges_ = [];
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const m = G[j][i]; if (!box(m)) continue; const od = j % 2;
      const c = od ? [up[j][i - 1], dn[j][i], up[j][i], dn[j - 1][i], up[j - 1][i + 1], dn[j - 1][i + 1]] : [up[j][i - 1], dn[j][i - 1], up[j][i], dn[j - 1][i - 1], up[j - 1][i], dn[j - 1][i]]; if (c.some(p => !p)) continue;
      c.sort((p, q) => Math.atan2(p[1] - m[1], p[0] - m[0]) - Math.atan2(q[1] - m[1], q[0] - m[0]));
      const ice = f.r() < (o.ice || 0), s = c.map(p => [...p, 1]); f.flat(s, o.tone ? o.tone(m) : ice ? '#cfd8dc' : ['#2c2421', '#362c27', '#41352f', '#251c1a'][Math.floor(f.r() * 4)]);
      const e = c.map((p, a) => [p, c[(a + 1) % 6]]), n = e.map(([a, b]) => { const w = norm(sub(lerp(a, b, 0.5), m)); return w[0] * f.L[0] + w[1] * f.L[1]; }), t = n.indexOf(Math.max(...n)), u = n.indexOf(Math.min(...n));
      if (f.r() < 0.75) f.line(e[t].map(p => lerp(p, m, 0.2)), 1.2, ice ? '#ffffff' : '#8a7667', { op: 0.75, straight: true }); if (f.r() < 0.7) f.line(e[u].map(p => lerp(p, m, 0.17)), 1.8, '#0b0706', { op: 0.65, straight: true });
      if (f.r() < 0.4) { const a = c[Math.floor(f.r() * 6)]; f.line([lerp(a, m, 0.1), lerp(a, m, 0.7)], 1, '#0b0706', { op: 0.6, straight: true }); }
      for (const q of e) if (q[0][0] < q[1][0] || (q[0][0] === q[1][0] && q[0][1] < q[1][1])) edges_.push(q); }
    const wd = p => { const h = hv(p); return h < 0.35 ? 0 : Math.pow(Math.min(1.1, (h - 0.35) / 0.65), 1.3) * gap * 2.5; }, L4 = [[], [], [], []];
    for (const [a, b] of edges_) { const wa = wd(a), wb = wd(b), d = norm(sub(b, a)), n = [-d[1], d[0]], k = f.r(), mid = add(lerp(a, b, 0.35 + k * 0.3), mul(n, (k - 0.5) * g * 0.16)), wm = (wa + wb) / 2 * (0.7 + f.r() * 0.5);
      if (wa + wb < 0.5) { f.line([a, mid, b].map(p => [...p, 1]), 1.1 + f.r() * 0.8, '#0b0706', { op: 0.8, straight: true }); continue; }
      const q = v => [add(a, mul(n, wa * v / 2)), add(mid, mul(n, wm * v / 2)), add(b, mul(n, wb * v / 2)), add(b, mul(n, -wb * v / 2)), add(mid, mul(n, -wm * v / 2)), add(a, mul(n, -wa * v / 2))].map(p => [...p, 1]);
      f.line([a, mid, b].map(p => [...p, 1]), Math.max(1.6, wm + 2.4), '#0b0605', { straight: true }); L4[0].push(q(1.05)); if (wm > gap * 0.5) L4[1].push(q(0.68)); if (wm > gap * 1.1) L4[2].push(q(0.36)); }
    for (const q of L4[0]) f.flat(q, '#7a2c10'); for (const q of L4[1]) f.flat(q, '#c9561c'); for (const q of L4[2]) f.flat(q, '#ffb458');
    if (o.after) o.after(D);
  });
  // the singed margin: fur burned short and brown, its stubs standing in over the char all the way round
  if (o.fringe !== false) for (let i = 0; i < D.length; i += 2) { const a = D[i], b = D[(i + 1) % D.length], d = norm(sub(b, a)); let n = [-d[1], d[0]]; if (inside(D, add(a, mul(n, 3)))) n = mul(n, -1); const fl = o.flow ? o.flow(a) : n, k = f.r();
    const t = norm(add(mul(fl, 0.9), mul(n, fl[0] * n[0] + fl[1] * n[1] > 0 ? 0.2 : -0.6))), l = g * (0.45 + k * 0.55); f.stroke([add(a, mul(t, -l * 0.45)), add(a, mul(d, 1)), add(a, mul(t, l * 0.8))], 3.4 + k * 2.6, k < 0.4 ? '#16100e' : k < 0.75 ? '#4a3a32' : (o.fringeCol || '#8b8684')); }
}
// hatching that runs across a form, between two curves
function hatchForm(f, A, B, n, w = 1.2, op = 0.6, col = INK) { V.bandHatch(f, A, B, n, w, { col, ragged: 0.35, op }); }

// singed skin drawn whole: a char body, planes where the light strikes and where it turns away, hatching across the turn,
// burnt stubs of fur along the edge. o.lit / o.dark: lists of outlines; o.open as in furMass; o.flow for the stubs.
function charMass(f, pts, o = {}) {
  const S = o.flow ? shag(f, pts, o.flow, { len: o.edge ?? 5, gap: o.edgeGap || 9 }) : dense(pts, 5), lk = o.look || {};
  const d = f.part(S, CHAR(f, Object.assign({ hatch: false, gritOp: 0.35, k: 0.8 }, lk, o.open ? { inkW: 0, inkHeavy: 0, cast: false } : {})));
  V.clipDraw(f, d, () => {
    const D = dense(pts, 8), bb = E.bbox(D), g = o.gap || 9, cap = o.cap || Math.min(bb[2] - bb[0], bb[3] - bb[1]) * 0.9;
    for (const q of o.dark || []) f.flat(q, '#1a1311', { op: 0.75 }); for (const q of o.lit || []) f.flat(q, '#5a4a40', { op: 0.85 }); for (const q of o.hot || []) f.flat(q, '#7f6a5b', { op: 0.75 });
    // stubs and cracks of burnt hide along the lie of the hair: engraved, dense in the shade
    if (o.flow) for (let y = bb[1]; y < bb[3]; y += g) for (let x = bb[0]; x < bb[2]; x += g) { const p = [x + (f.r() - 0.5) * g * 1.4, y + (f.r() - 0.5) * g * 1.4]; if (!inside(D, p)) continue; const v = form(D, f.L, p, cap) + (f.r() - 0.5) * 0.2, t = norm(rot(o.flow(p), (f.r() - 0.5) * 0.7)), l = (o.len || 9) * (0.6 + f.r() * 0.9);
      if (v > 0.5) f.stroke([p, add(p, mul(t, l * 0.6)), add(p, mul(t, l * 1.3))], 1.8 + f.r() * 1.8, '#0e0908', { op: 0.85 }); else if (f.r() < 0.6) f.stroke([p, add(p, mul(t, l * 0.5)), add(p, mul(t, l))], 1.4 + f.r() * 1.2, v < 0.22 ? '#a08b7a' : '#16100e', { op: 0.75 }); }
    if (o.after) o.after(D);
  });
  if (o.open) edges(f, S, o.open, lk.inkW ?? 1.5, lk.inkHeavy ?? 3);
  return S;
}

// ---- a man's head, turned a little from full profile, facing right. F: frame of the head (1 = its height, origin its
// middle). C: skin tones { b base, l lit, h highest, s shade, d deep }. o.open 0..1 how far the jaw hangs; o.eye 'open',
// 'narrow', 'shut', 'blind'; o.iris; o.brow heaviness; o.age lines; o.nose [dx, dy] of the tip; o.gaunt; o.wide jaw.
// o.over(D): marks on the skin, clipped to it. Returns points for hair, beard and wounds.
const FACE = o => { const j = o.open || 0, w = o.wide || 0, n = o.nose || [0, 0], bw = (o.brow ?? 1) * 0.02;
  const J = p => { const c = [-0.06, 0.12], a = j * 0.34; return add(c, rot(sub(p, c), a)); };   // the jaw turns about its hinge
  return { J, up: [[-0.3, 0.34], [-0.42, 0.1], [-0.455, -0.12], [-0.4, -0.35], [-0.22, -0.5], [0.02, -0.535], [0.2, -0.485], [0.31, -0.37], [0.345, -0.25], [0.35 + bw, -0.175], [0.338, -0.105], [0.375 + n[0] * 0.4, -0.02 + n[1] * 0.3], [0.44 + n[0] * 0.8, 0.075 + n[1] * 0.8], [0.475 + n[0], 0.125 + n[1]], [0.45 + n[0] * 0.8, 0.165 + n[1] * 0.6], [0.385, 0.175], [0.39, 0.225], [0.405, 0.25]],
    low: [[0.385, 0.272], [0.4, 0.3], [0.375, 0.335], [0.355, 0.36], [0.385, 0.41 + w * 0.02], [0.375, 0.47 + w * 0.03], [0.3, 0.515 + w * 0.04], [0.16, 0.5 + w * 0.05], [0.0, 0.43 + w * 0.05], [-0.115, 0.33 + w * 0.05]].map(J) }; };
function head(f, F, C, o = {}) {
  const Z = FACE(o), j = o.open || 0, J = Z.J, one = p => F([p])[0], flat = (q, c, op) => f.flat(F(q), c, { op }), st = (q, w, c, op) => f.stroke(F(q), w, c, { op }), ln = (q, w, c, op) => f.line(F(q), w, c, { op }), k = o.lk || E.len(sub(one([1, 0]), one([0, 0]))) / 96, eyeY = -0.075, G = o.gaunt ?? 0.5;
  if (j > 0.08) { flat([[0.05, 0.2], [0.4, 0.235], J([0.385, 0.285]), J([0.2, 0.32]), J([0.05, 0.28])], o.mouth || '#1a0a0a'); if (o.teeth !== false) { f.part(F([[0.2, 0.225], [0.385, 0.235], [0.378, 0.292], [0.3, 0.298], [0.2, 0.28]]), { fill: '#b3a684', light: '#ddd3b4', shadow: '#4c4030', shade: 0.4, inkW: 1, cast: false, hatch: false }); for (let i = 0; i < 5; i++) ln([[0.23 + i * 0.034, 0.23], [0.232 + i * 0.034, 0.292]], 0.9 * k, INK, 0.7); f.part(F([[0.18, 0.31], [0.24, 0.285], [0.36, 0.272], [0.37, 0.3], [0.2, 0.33]].map(J)), { fill: '#8d8064', light: '#c5b896', shadow: '#3a3024', shade: 0.4, inkW: 1, cast: false, hatch: false }); for (let i = 0; i < 4; i++) ln([[0.24 + i * 0.035, 0.275], [0.244 + i * 0.035, 0.305]].map(J), 0.9 * k, INK, 0.7); } }
  const lip = j > 0.08 ? [[0.36, 0.245], [0.27, 0.232], [0.19, 0.24], [0.14, 0.27], ...[[0.13, 0.285], [0.2, 0.3], [0.3, 0.285], [0.36, 0.268]].map(J)] : [];
  const pts = [...Z.up, ...lip, ...Z.low], d = f.part(F(pts), Object.assign({ fill: C.b, shadow: C.s, light: C.l, shade: 0.24, maxShade: 13 * k, hatch: false, inkW: 1.3, inkHeavy: 2.1, gritOp: 0.3, k: 0.85 }, o.look || {}));
  if (o.relief) { const s = E.len(sub(one([1, 0]), one([0, 0]))), n0 = o.nose || [0, 0], c = (q, r, h, x) => Object.assign({ p: F(q), r: r.map(v => v * s), h }, x), e = (q, r, h, x) => Object.assign({ c: one(q), rx: r[0] * s, ry: r[1] * s, a: Math.atan2(one([1, 0])[1] - one([0, 0])[1], one([1, 0])[0] - one([0, 0])[0]), h: h * s }, x), jw = o.wide || 0;
    const M = [e([-0.05, -0.14], [0.44, 0.44], 0.4), e([0.12, 0.12], [0.3, 0.42], 0.34), c([[-0.12, 0.26], [0.06, 0.4 + jw * 0.04], [0.3, 0.45 + jw * 0.03]].map((v, i) => J(v)), [0.12, 0.11, 0.1], 1.9), e(J([0.33, 0.42 + jw * 0.02]), [0.09, 0.08], 0.36), c([[0.03, -0.13], [0.2, -0.16], [0.34, -0.16]], [0.06, 0.055, 0.05], 0.8 + (o.brow ?? 1) * 0.3, { add: true }), c([[-0.06, 0.05], [0.12, 0.05], [0.27, 0.09]], [0.05, 0.075, 0.05], 0.9, { add: true }),
      c([[0.335, -0.11], [0.375 + n0[0] * 0.4, -0.01 + n0[1] * 0.3], [0.43 + n0[0] * 0.8, 0.1 + n0[1] * 0.8]], [0.04, 0.045, 0.06], 1.7, { add: true }), e([0.385, 0.13], [0.05, 0.04], 0.07, { add: true }), c([[0.4, 0.22], [0.3, 0.225], [0.22, 0.26]], [0.035, 0.04, 0.03], 0.8, { add: true }), c([[0.39, 0.3], [0.31, 0.3], [0.24, 0.3]].map(J), [0.035, 0.04, 0.03], 0.9, { add: true }),
      e([0.22, -0.07], [0.15, 0.075], 0.11, { add: true, k: -1 }), e([0.225, -0.075], [0.075, 0.055], 0.09, { add: true }), c([[0.03, 0.14], [0.1, 0.22], [0.14, 0.32]], [0.06, 0.09, 0.05], 0.4 + G * 0.9, { add: true, k: -1 }), c([[0.32, 0.13], [0.24, 0.2], [0.22, 0.3]], [0.025, 0.028, 0.025], 1.0, { add: true, k: -1 }), c([[0.0, -0.3], [0.03, -0.2], [0.0, -0.08]], [0.07, 0.08, 0.06], 0.4, { add: true, k: -1 }), c([[0.36, 0.36], [0.3, 0.36]].map(J), [0.03, 0.03], 0.8, { add: true, k: -1 }), e([0.18, -0.36], [0.17, 0.12], 0.05, { add: true })];
    const b = E.bbox(F(pts)); relief(f, d, b, M, o.relief.tones || [C.h, C.l, C.b, C.s, C.d], Object.assign({ step: Math.max(2, s / 110), soft: s * 0.09, th: [0.93, 0.76, 0.48, 0.2], hatch: Math.max(5, s / 26), hw: 1.4 * k, hl: s / 9, hop: 0.5, noise: 0.03 }, o.relief)); if (o.over) V.clipDraw(f, d, () => o.over(d)); }
  else V.clipDraw(f, d, () => {
    // the planes: temple, side of the skull, cheekbone over its hollow, jaw muscle, under the jaw
    flat([[-0.5, -0.4], [-0.2, -0.36], [-0.04, -0.2], [-0.02, 0.0], [-0.1, 0.2], [-0.14, 0.4], [-0.5, 0.4]], C.s, 0.55); flat([[-0.5, -0.1], [-0.22, -0.02], [-0.2, 0.2], [-0.16, 0.4], [-0.5, 0.4]], C.s, 0.6);
    flat([[0.0, 0.1], [0.12, 0.085], [0.24, 0.13], [0.26, 0.2], [0.2, 0.3], [0.12, 0.36], [0.02, 0.3], [-0.05, 0.18]], C.s, 0.35 + G * 0.5); flat([[0.02, 0.13], [0.16, 0.13], [0.2, 0.2], [0.13, 0.3], [0.05, 0.26]], C.d, G * 0.5);
    flat(J ? [[-0.14, 0.34], [0.02, 0.42], [0.2, 0.47], [0.32, 0.48], [0.3, 0.56], [-0.2, 0.52]].map(J) : [], C.d, 0.6);
    flat([[0.03, 0.03], [0.14, 0.0], [0.27, 0.03], [0.3, 0.09], [0.22, 0.1], [0.1, 0.07], [0.02, 0.09]], C.l, 0.75); flat([[0.13, 0.015], [0.25, 0.035], [0.27, 0.065], [0.16, 0.05]], C.h, 0.75);
    flat([[0.06, -0.44], [0.2, -0.44], [0.3, -0.33], [0.32, -0.24], [0.2, -0.24], [0.06, -0.3]], C.l, 0.6); flat([[0.2, -0.4], [0.285, -0.32], [0.3, -0.25], [0.22, -0.29]], C.h, 0.6);
    flat([[0.335, -0.09], [0.37 + (o.nose ? o.nose[0] * 0.4 : 0), 0.0], [0.45 + (o.nose ? o.nose[0] * 0.8 : 0), 0.1 + (o.nose ? o.nose[1] * 0.7 : 0)], [0.41 + (o.nose ? o.nose[0] * 0.6 : 0), 0.105], [0.35, 0.02], [0.315, -0.06]], C.h, 0.7);
    flat([[0.3, -0.06], [0.34, 0.03], [0.385, 0.115], [0.345, 0.16], [0.3, 0.12], [0.275, 0.02]], C.s, 0.55);
    flat([[0.3, 0.36], [0.345, 0.385], [0.36, 0.44], [0.29, 0.47], [0.23, 0.43]].map(J), C.l, 0.6);
    // the socket
    flat([[0.1, -0.13], [0.2, -0.175], [0.33, -0.15], [0.325, -0.07], [0.27, -0.01], [0.17, 0.0], [0.09, -0.045]], C.s, 0.85); flat([[0.27, -0.15], [0.335, -0.14], [0.32, -0.06], [0.285, -0.04]], C.d, 0.7); flat([[0.12, -0.14], [0.22, -0.17], [0.31, -0.15], [0.26, -0.11], [0.15, -0.1]], C.d, 0.55);
    if (o.over) o.over(d);
    // hatching: down the hollow of the cheek, behind the jaw, under it
    for (let i = 0; i < 9; i++) st([[-0.02 + i * 0.026, 0.12 + i * 0.006], [0.0 + i * 0.022, 0.2 + i * 0.01], [0.04 + i * 0.014, 0.3 + i * 0.004]], 1.3 * k, INK, 0.3 + G * 0.35);
    for (let i = 0; i < 12; i++) st([[-0.44 + i * 0.026, 0.02 + i * 0.012], [-0.37 + i * 0.022, 0.12 + i * 0.014], [-0.32 + i * 0.02, 0.24 + i * 0.012]], 1.4 * k, INK, 0.55);
    for (let i = 0; i < 9; i++) st([[-0.08 + i * 0.045, 0.37 + i * 0.012], [-0.03 + i * 0.045, 0.42 + i * 0.01], [0.0 + i * 0.045, 0.5]].map(J), 1.5 * k, INK, 0.6);
  });
  // eye
  const lid = o.eye || 'open';
  if (lid === 'shut') { if (o.relief) { st([[0.12, -0.085], [0.19, -0.14], [0.28, -0.13], [0.325, -0.085]], 2 * k, INK, 0.7); st([[0.15, -0.085], [0.21, -0.105], [0.27, -0.1]], 3 * k, C.h, 0.7); } else f.part(F([[0.115, -0.07], [0.18, -0.125], [0.27, -0.12], [0.315, -0.075], [0.25, -0.045], [0.17, -0.042]]), { fill: C.b, shadow: C.s, light: C.l, shade: 0.45, inkW: 1, inkHeavy: 1.4, cast: false, hatch: false, maxShade: 4 * k }); st([[0.11, -0.068], [0.18, -0.04], [0.25, -0.042], [0.318, -0.075]], 2.8 * k, INK); for (let i = 0; i < 4; i++) ln([[0.16 + i * 0.035, -0.038 - Math.abs(i - 1.5) * 0.003], [0.168 + i * 0.038, -0.012]], 0.9 * k, INK, 0.8); }
  else { const nr = lid === 'narrow' ? 0.55 : 1, y0 = eyeY; f.flat(F([[0.13, y0 + 0.005], [0.19, y0 - 0.04 * nr], [0.265, y0 - 0.045 * nr], [0.315, y0 - 0.005], [0.27, y0 + 0.028 * nr], [0.19, y0 + 0.026 * nr]]), lid === 'blind' ? '#dfe6e4' : (o.white || '#c9c0ac'));
    flat([[0.13, y0 + 0.005], [0.19, y0 - 0.04 * nr], [0.265, y0 - 0.045 * nr], [0.315, y0 - 0.005], [0.26, y0 - 0.016 * nr], [0.18, y0 - 0.012 * nr]], '#3a2c2a', 0.6);
    if (lid === 'blind') flat(ell([0.255, y0 - 0.006], 0.022, 0.026 * nr, 0, 10), '#a9b8bd', 0.9); else { flat(ell([0.255, y0 - 0.006], 0.025, 0.031 * nr, 0, 12), o.iris || '#4a5a5e'); flat(ell([0.26, y0 - 0.006], 0.011, 0.017 * nr, 0, 8), '#080606'); } flat(ell([0.264, y0 - 0.022 * nr], 0.0075, 0.007, 0, 6), '#ffffff', 0.95);
    st([[0.105, y0 + 0.012], [0.185, y0 - 0.046 * nr], [0.265, y0 - 0.052 * nr], [0.33, y0 - 0.002]], 3.4 * k, INK); ln([[0.15, y0 + 0.026 * nr], [0.215, y0 + 0.034 * nr], [0.28, y0 + 0.024 * nr]], 1 * k, INK, 0.75); ln([[0.13, y0 - 0.03], [0.2, y0 - 0.075 * nr], [0.29, y0 - 0.07 * nr]], 1.1 * k, INK, 0.6); }
  ln([[0.14, -0.01], [0.2, 0.012], [0.265, -0.002]], 1.2 * k, INK, 0.5); if ((o.age ?? 1) > 0) { ln([[0.1, -0.05], [0.06, -0.035], [0.035, -0.04]], 1 * k, INK, 0.6); ln([[0.1, -0.075], [0.065, -0.085], [0.04, -0.1]], 1 * k, INK, 0.6); for (const y of [-0.33, -0.27]) ln([[0.12, y], [0.21, y - 0.012], [0.29, y + 0.025]], 1 * k, INK, 0.45 * Math.min(1, o.age ?? 1)); ln([[0.31, -0.2], [0.305, -0.15]], 1.4 * k, INK, 0.7); }
  if (o.browCol !== null) { const bh = (o.brow ?? 1) * 0.022; for (let i = 0; i < 11; i++) { const t = i / 10, p = [0.35 - t * 0.25, -0.165 - Math.sin(t * 2.6) * 0.045]; f.stroke([one(p), one(add(p, [-0.025, -0.016 - bh])), one(add(p, [-0.06, -0.012 - bh * 0.6]))], 3 * k * (o.brow ?? 1), i % 3 === 1 ? mix(o.browCol || '#3a2f28', '#ffffff', 0.25) : (o.browCol || '#3a2f28')); } }
  // nose, lips, the fold between, the ear
  const n = o.nose || [0, 0]; st([[0.36, 0.1], [0.345, 0.135], [0.365, 0.168], [0.4, 0.17]], 2.4 * k, INK, 0.9); flat([[0.385, 0.155], [0.42 + n[0] * 0.5, 0.142 + n[1] * 0.5], [0.435 + n[0] * 0.6, 0.16 + n[1] * 0.5], [0.4, 0.172]], '#120a0a', 0.95);
  st([[0.33, 0.14], [0.27, 0.2], [0.245, 0.275]].map((p, i) => (i === 2 ? J(p) : p)), 2.2 * k, INK, 0.45 + 0.3 * (o.age ?? 1));
  if (j <= 0.08) { st([[0.405, 0.262], [0.33, 0.262], [0.27, 0.275], [0.235, 0.295]], 2.8 * k, INK); flat([[0.41, 0.235], [0.33, 0.24], [0.27, 0.265], [0.4, 0.262]], C.lip || mix(C.s, '#7a3a36', 0.45), 0.7); flat([[0.39, 0.29], [0.33, 0.285], [0.28, 0.285], [0.33, 0.318], [0.375, 0.32]], mix(C.b, '#8a4a44', 0.4), 0.6); st([[0.345, 0.34], [0.31, 0.335], [0.28, 0.32]], 1.7 * k, INK, 0.6); } else { st([[0.405, 0.248], [0.3, 0.228], [0.19, 0.238], [0.135, 0.275]], 2.6 * k, INK); st([[0.13, 0.285], [0.2, 0.305], [0.3, 0.288], [0.39, 0.27]].map(J), 2.4 * k, INK); st([[0.35, 0.34], [0.31, 0.335], [0.27, 0.33]].map(J), 1.7 * k, INK, 0.6); }
  if (o.ear !== false) { f.part(F([[-0.075, -0.07], [-0.13, -0.115], [-0.195, -0.08], [-0.2, 0.0], [-0.17, 0.07], [-0.125, 0.115], [-0.09, 0.1], [-0.075, 0.03]]), { fill: C.b, shadow: C.s, light: C.l, shade: 0.4, maxShade: 5 * k, inkW: 1.3, inkHeavy: 2.2, cast: false, hatch: false }); flat([[-0.095, -0.045], [-0.14, -0.08], [-0.17, -0.04], [-0.165, 0.02], [-0.13, 0.065], [-0.11, 0.03], [-0.125, -0.01]], C.d, 0.75); st([[-0.1, -0.05], [-0.145, -0.085], [-0.178, -0.04], [-0.17, 0.03]], 1.5 * k, INK, 0.8); st([[-0.09, 0.0], [-0.115, 0.02], [-0.1, 0.05]], 1.8 * k, INK, 0.8); }
  return { J, one, pts, k };
}

// ---- an open or curling hand with jointed fingers. W wrist, ang wrist to fingertips, L that length. C skin tones as for
// head(). o.palm: seen from inside; o.flip: thumb on the other side; o.curls per finger, o.cdir which way; o.spread;
// o.sq foreshortening across; o.thumb [angle, bend]; o.nails colour or null; o.over(d, F) marks on the back.
function hand(f, W, ang, L, C, o = {}) {
  const sq = (o.sq ?? 0.86) * (o.flip ? -1 : 1), F = pts => pts.map(p => { const q = add(W, rot([p[0] * L, p[1] * L * sq], ang)); return p[2] ? [...q, 1] : q; }), cd = o.cdir ?? 1, sp = o.spread ?? 0.1, cu = o.curls || [0.15, 0.2, 0.25, 0.32], w0 = o.lk || L / 60;
  const look = (x = {}) => Object.assign({ fill: C.b, shadow: C.s, light: C.l, shade: 0.42, hatch: false, cast: false, inkW: 1.2, inkHeavy: 2.2, gritOp: 0.25, k: 0.9 }, x);
  const fv = [-0.155, -0.052, 0.05, 0.145], fu = [0.46, 0.485, 0.47, 0.43], fl = [0.42, 0.47, 0.44, 0.34], fw = [0.12, 0.124, 0.116, 0.1];
  const G = fv.map((v, i) => { const a = (i - 1.5) * sp, c = cu[i] * cd, b0 = [fu[i], v], k1 = add(b0, rot([fl[i] * 0.46, 0], a + c * 0.35)), k2 = add(k1, rot([fl[i] * 0.3, 0], a + c * 1.35)), k3 = add(k2, rot([fl[i] * 0.25, 0], a + c * 2.05)); return { b0, k1, k2, k3, w: fw[i], a, c }; });
  const finger = g => {
    const P3 = [lerp(g.b0, g.k1, -0.2), g.k1, g.k2, g.k3], pts = K.chain(P3, [g.w * 1.02, g.w * 0.95, g.w * 0.78, g.w * 0.5], { steps: 5, bp: [[0, 0.9, 0.1, 0.12], [1, 0.95, 0.1, 0.12]], bq: [[0, 0.9, 0.1, 0.12]] });
    const d = f.part(F(pts), look({ maxShade: 4 * w0 }));
    if (o.relief) { const r = L * Math.abs(sq); relief(f, d, E.bbox(F(pts)), [{ p: F(P3), r: [g.w * 0.54, g.w * 0.5, g.w * 0.42, g.w * 0.28].map(v => v * r), h: 1 }, ...[g.k1, g.k2].map(k => ({ c: F([k])[0], rx: g.w * r * 0.42, ry: g.w * r * 0.42, h: g.w * r * 0.22, add: true }))], [C.h, C.l, C.b, C.s, C.d], Object.assign({ step: Math.max(1.6, L / 100), soft: 4, th: [0.92, 0.74, 0.44, 0.18], hatch: Math.max(5, L / 26), hw: 1.4 * w0, hl: L / 14, noise: 0.03 }, o.relief)); }
    for (const [k, a] of [[g.k1, g.a + g.c * 0.85], [g.k2, g.a + g.c * 1.7]]) { const n = rot([0, 1], a); if (!o.palm) { f.flat(F(ell(k, 0.034, g.w * 0.26, a, 8)), C.h, { op: 0.6 }); for (const q of [-0.018, 0.014]) f.line(F([add(add(k, mul(n, -g.w * 0.3)), [q, 0]), add(k, [q + 0.01, 0]), add(add(k, mul(n, g.w * 0.3)), [q, 0])]), 0.9 * w0, INK, { op: 0.6 }); } else f.line(F([add(k, mul(n, -g.w * 0.42)), add(k, mul(n, g.w * 0.42))]), 1.2 * w0, INK, { op: 0.65 }); }
    if (!o.palm && o.nails !== null) { const a = g.a + g.c * 2.05, nc = lerp(g.k2, g.k3, 0.72); f.part(F([add(nc, rot([-0.05, -g.w * 0.2], a)), add(nc, rot([0.035, -g.w * 0.2], a)), add(nc, rot([0.062 + (o.nailLen || 0), 0], a)), add(nc, rot([0.035, g.w * 0.2], a)), add(nc, rot([-0.05, g.w * 0.2], a))]), look({ fill: o.nails || mix(C.l, '#c8b898', 0.4), inkW: 0.8, inkHeavy: 1.1, maxShade: 2 })); }
    return d;
  };
  const plate = o.palm ? [[-0.05, -0.12], [0.1, -0.17], [0.28, -0.215], [0.44, -0.215], [0.5, -0.13], [0.515, -0.02], [0.505, 0.08], [0.46, 0.195], [0.3, 0.215], [0.12, 0.18], [-0.05, 0.12]] : [[-0.05, -0.115], [0.1, -0.165], [0.28, -0.21], [0.44, -0.21], [0.505, -0.13], [0.52, -0.02], [0.505, 0.08], [0.455, 0.19], [0.3, 0.2], [0.12, 0.165], [-0.05, 0.115]];
  const back = () => { const d = f.part(F(plate), look({ inkW: 1.3, inkHeavy: 2.6, maxShade: 8 * w0 })); const r1 = L * Math.abs(sq); if (o.relief) relief(f, d, E.bbox(F(plate)), [{ c: F([[0.24, 0]])[0], rx: 0.42 * L, ry: 0.24 * r1, a: ang, h: 0.13 * L }, ...(o.palm ? [{ c: F([[0.18, -0.1]])[0], rx: 0.16 * L, ry: 0.1 * r1, a: ang, h: 0.06 * L, add: true }, { c: F([[0.2, 0.12]])[0], rx: 0.18 * L, ry: 0.07 * r1, a: ang, h: 0.05 * L, add: true }] : G.flatMap(g => [{ c: F([[g.b0[0] - 0.01, g.b0[1]]])[0], rx: 0.055 * L, ry: g.w * 0.5 * r1, a: ang, h: 0.05 * L, add: true }, { p: F([[0.03, g.b0[1] * 0.5], [0.2, g.b0[1] * 0.75], [g.b0[0] - 0.05, g.b0[1]]]), r: [0.022 * L, 0.024 * L, 0.024 * L], h: 0.7, add: true }]))], [C.h, C.l, C.b, C.s, C.d], Object.assign({ step: Math.max(1.6, L / 100), soft: 5, th: [0.92, 0.74, 0.44, 0.18], hatch: Math.max(5, L / 26), hw: 1.4 * w0, hl: L / 14, noise: 0.03 }, o.relief));
    V.clipDraw(f, d, () => { if (o.relief && !o.palm) { if (o.over) o.over(d, F, G); return; }
    if (o.palm) { f.flat(F([[0.08, -0.16], [0.24, -0.18], [0.3, -0.06], [0.2, 0.0], [0.08, -0.03]]), C.l, { op: 0.6 }); f.flat(F([[0.3, -0.1], [0.38, -0.04], [0.36, 0.08], [0.26, 0.08], [0.24, 0.0]]), C.s, { op: 0.6 }); for (const l of [[[0.4, 0.19], [0.41, 0.06], [0.42, -0.06], [0.44, -0.18]], [[0.34, 0.19], [0.32, 0.03], [0.32, -0.12]], [[0.34, -0.2], [0.22, -0.07], [0.1, -0.04], [0.0, -0.06]]]) f.stroke(F(l), 2.6 * w0, C.d, { op: 0.8 }); }
    else for (const g of G) { f.flat(F(ell([g.b0[0] - 0.01, g.b0[1]], 0.045, g.w * 0.36, 0, 9)), C.h, { op: 0.55 }); f.stroke(F([[0.03, g.b0[1] * 0.5], [0.2, g.b0[1] * 0.75], [g.b0[0] - 0.05, g.b0[1]]]), 2.2 * w0, C.s, { op: 0.8 }); f.stroke(F([[0.06, g.b0[1] * 0.5 - 0.022], [0.22, g.b0[1] * 0.75 - 0.022], [g.b0[0] - 0.07, g.b0[1] - 0.02]]), 1.6 * w0, C.h, { op: 0.6 }); }
    for (let i = 0; i < 6; i++) f.stroke(F([[0.02 + i * 0.07, 0.2], [0.05 + i * 0.07, 0.12], [0.1 + i * 0.07, 0.07]]), 1.3 * w0, INK, { op: 0.5 }); if (o.over) o.over(d, F, G); }); };
  const thumb = () => { const [ta, tb] = o.thumb || [-0.75, 0.25], t0 = [0.06, -0.08], t1 = add(t0, rot([0.22, 0], ta)), t2 = add(t1, rot([0.16, 0], ta + tb)), t3 = add(t2, rot([0.13, 0], ta + tb * 2)); f.part(F(K.chain([t0, t1, t2, t3], [0.19, 0.15, 0.13, 0.085], { steps: 5, bq: [[0, 0.5, 0.2, 0.25]], bp: [[1, 0.9, 0.12, 0.15]] })), look({ maxShade: 5 * w0 })); f.flat(F(ell(t2, 0.036, 0.034, ta + tb, 8)), C.h, { op: 0.5 }); if (o.nails !== null) f.part(F(ell(lerp(t2, t3, 0.72), 0.055, 0.036, ta + tb * 2, 8)), look({ fill: o.nails || mix(C.l, '#c8b898', 0.4), inkW: 0.8, inkHeavy: 1.1, maxShade: 2 })); };
  if (o.palm) { G.slice().reverse().forEach(finger); back(); thumb(); } else { thumb(); G.slice().reverse().forEach(finger); back(); }
  return { F, tips: G.map(g => F([g.k3])[0]) };
}
// vapour as a sheet of strands: guides are curves lying side by side (the same number of points each); strands run between
// them, wander, start and stop at different places, so every edge is frayed and nothing has a contour. T tones as below.
// o.n strands, o.w their width, o.wave how far they wander, o.op, o.hot(t, u) 0..1 lit from below by the fire, o.fade: [start, end]
// how much of the length the ends fray over, o.lit: which side (u) is bright.
function veil(f, guides, T, o = {}) {
  const m = 26, G = guides.map(g => { const C = V.spline(g, 5), S = V.arcLen(C), t = S[S.length - 1]; return Array.from({ length: m }, (_, i) => V.at(C, S, t * i / (m - 1)).p); }), n = o.n || 60, w = o.w || 12, k = G.length - 1, [fa, fb] = o.fade || [0.15, 0.4], lit = o.lit ?? 1;
  const strand = (u, t0, t1, off, ph) => { const s = [], a = Math.min(k - 1, Math.floor(u * k)), v = u * k - a; for (let i = 0; i < m; i++) { const t = i / (m - 1); if (t < t0 || t > t1) continue; const p = lerp(G[a][i], G[a + 1][i], v), q = lerp(G[a][Math.min(m - 1, i + 1)], G[a + 1][Math.min(m - 1, i + 1)], v), r = i === m - 1 ? lerp(G[a][i - 1], G[a + 1][i - 1], v) : p, d = norm(sub(i === m - 1 ? p : q, r)); s.push(add(p, mul([-d[1], d[0]], off * Math.sin(t * 7 + ph) * (0.35 + t)))); } return s; };
  const pass = (count, ww, tone, op, in_ = 0) => { for (let i = 0; i < count; i++) { const u = in_ + (1 - 2 * in_) * (i + f.r()) / count, t0 = f.r() * fa, t1 = 1 - f.r() * fb, s = strand(u, t0, t1, (o.wave ?? 8) * (0.4 + f.r()), f.r() * 6.3); if (s.length < 4) continue; f.stroke(s, ww * (0.6 + f.r() * 0.8), tone(u, f.r()), { op: op * (0.7 + f.r() * 0.3) }); } };
  const val = (u, r) => { const x = (lit > 0 ? u : 1 - u) + (r - 0.5) * 0.5; return x > 0.72 ? T.l : x > 0.4 ? T.b : x > 0.16 ? T.s : T.d; };
  f.raw(`<g opacity="${o.op ?? 1}">`);
  pass(Math.round(n * 0.4), w * 2.1, (u, r) => (r < 0.5 ? T.s : T.b), o.hair ? 0.95 : 0.62, o.hair ? Math.min(0.4, w * 1.1 / Math.max(20, E.len(sub(guides[0][Math.floor(guides[0].length / 2)], guides[k][Math.floor(guides[0].length / 2)])))) : 0);
  pass(n, w, val, 0.85); pass(Math.round(n * 0.8), w * 0.5, val, 0.95);
  const fn = o.fine ?? 1; pass(Math.round(n * 0.7 * fn), w * 0.2, (u, r) => (r < 0.6 ? T.d : mix(T.d, INK, 0.55)), 0.85); pass(Math.round(n * 0.35 * fn), w * 0.18, () => '#ffffff', 0.9);
  if (o.hot) for (let i = 0; i < n * 0.5; i++) { const u = f.r(), t1 = o.hot * (0.4 + f.r() * 0.6), s = strand(u, 0, t1, (o.wave ?? 8), f.r() * 6); if (s.length > 2) f.stroke(s, w * (0.3 + f.r() * 0.4), f.r() < 0.4 ? '#ffc070' : f.r() < 0.6 ? P.lamp : '#b4531f', { op: 0.75, taper: 'start' }); }
  f.raw('</g>');
}
// a ribbon of vapour as an engraver draws it: opaque where it is thick, its two edges inked only where they turn, lines of
// flow inside. ws: widths along it. T: tones { b, l, s, d }. o.op; o.hook: the end curls over (+1 / -1).
function vapour(f, ctrl, ws, T, o = {}) {
  const C = V.spline(ctrl, 6), m = C.length, W = i => { const t = i / (m - 1) * (ws.length - 1), a = Math.min(ws.length - 2, Math.floor(t)), u = t - a, v = u * u * (3 - 2 * u); return ws[a] + (ws[a + 1] - ws[a]) * v; }, N = C.map((p, i) => { const d = norm(sub(C[Math.min(m - 1, i + 1)], C[Math.max(0, i - 1)])); return [-d[1], d[0]]; });
  const q = (i, u) => add(C[i], mul(N[i], u * W(i) / 2)), rb = (a, b, i0 = 0, i1 = m - 1) => { const A = [], B = []; for (let i = i0; i <= i1; i += 2) { A.push(q(i, a)); B.push(q(i, b)); } return [...A, ...B.reverse()]; };
  const L = f.L, mid = N[Math.floor(m / 2)], sg = mid[0] * L[0] + mid[1] * L[1] > 0 ? 1 : -1;   // sg: the lit side
  f.raw(`<g opacity="${o.op ?? 1}">`);
  f.flat(rb(1, -1), T.b); f.flat(rb(-sg * 1, -sg * 0.35), T.s, { op: 0.9 }); f.flat(rb(-sg * 1, -sg * 0.72), T.d, { op: 0.6 }); f.flat(rb(sg * 1, sg * 0.55), T.l, { op: 0.95 });
  const run = (u, a, b, w, c, op) => { const s = []; for (let i = Math.floor(a * (m - 1)); i <= b * (m - 1); i += 2) s.push(q(i, u)); if (s.length > 2) f.stroke(s, w, c, { op }); };
  run(-sg, 0.02, 0.98, o.ink ?? 3, INK, 0.9); run(sg, 0.0, 0.42 + f.r() * 0.1, (o.ink ?? 3) * 0.6, INK, 0.8); run(sg, 0.55 + f.r() * 0.1, 0.99, (o.ink ?? 3) * 0.6, INK, 0.8);
  for (let k = 0; k < (o.lines ?? 3); k++) { const u = -0.6 + 1.2 * (k + 0.5) / (o.lines ?? 3), a = f.r() * 0.3; run(u, a, a + 0.35 + f.r() * 0.35, 1.7, k % 2 ? T.l : INK, k % 2 ? 0.9 : 0.55); }
  f.raw('</g>');
}

// ---- RELIEF: a body modelled in the round and then drawn in cel tones. The form is a list of masses, each an ellipsoid
// or a tapered capsule standing up from the paper; they run together where they meet. The light strikes the surface that
// comes out, and each tone is filled as one crisp shape. Hatching follows the turn of the form, in the shade only.
// masses: { c, rx, ry, a, h } | { p: [points], r: [radii], h } (a limb, rib, tendon); add: true piles on, k < 0 cuts in.
function surface(masses, soft = 14) {
  const M = masses.map(m => { if (m.c) { const ca = Math.cos(m.a || 0), sa = Math.sin(m.a || 0); return Object.assign({}, m, { f: (x, y) => { const dx = x - m.c[0], dy = y - m.c[1], u = (dx * ca + dy * sa) / m.rx, v = (-dx * sa + dy * ca) / m.ry, q = 1 - u * u - v * v; return m.add ? (q > 0 ? m.h * q * q * (3 - 2 * q) * 0.5 + m.h * q * 0.5 : 0) : q > 0 ? m.h * Math.sqrt(q) : m.h * q * 0.6; } }); }
    const P_ = m.p, Rr = m.r; return Object.assign({}, m, { f: (x, y) => { let b = -1e9; for (let i = 0; i < P_.length - 1; i++) { const a = P_[i], e = sub(P_[i + 1], a), l = e[0] * e[0] + e[1] * e[1] || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * e[0] + (y - a[1]) * e[1]) / l)), r = Rr[i] + (Rr[i + 1] - Rr[i]) * t, d = Math.hypot(x - a[0] - e[0] * t, y - a[1] - e[1] * t) / r, q = 1 - d * d, hh = (m.h || 1) * r; b = Math.max(b, m.add ? (q > 0 ? hh * (0.5 - 0.5 * Math.cos(Math.PI * (1 - Math.min(1, d)))) : 0) : q > 0 ? hh * Math.sqrt(q) : hh * q * 0.6); } return b; } }); });
  const base = M.filter(m => !m.add), over = M.filter(m => m.add);
  return (x, y) => { let h = -1e4; for (const m of base) { const v = m.f(x, y) + (m.z || 0); if (h < -9e3) h = v; else { const d = Math.abs(h - v), s = Math.max(0, soft - d); h = Math.max(h, v) + s * s / (4 * soft); } } for (const m of over) h += m.f(x, y) * (m.k || 1); return h; };
}
// f, d (clip path or outline), masses, tones light to dark (five), o: { step, th, soft, L3, hatch (spacing; 0 none), hw, noise,
// bias(x, y), shine } . Returns lam(x, y), the light at a point, for whatever is drawn on the body afterwards.
function relief(f, region, bb, masses, tones, o = {}) {
  const H = typeof masses === 'function' ? masses : surface(masses, o.soft), g = o.step || 5, L3 = (v => { const l = Math.hypot(...v); return v.map(a => a / l); })(o.L3 || [f.L[0] * 0.78, f.L[1] * 0.78, 0.62]), th = o.th || [0.9, 0.72, 0.46, 0.22], ph = o.ph ?? f.r() * 9, ns = o.noise ?? 0.05;
  const e = g * 0.6, lam = (x, y) => { const hx = (H(x + e, y) - H(x - e, y)) / (2 * e), hy = (H(x, y + e) - H(x, y - e)) / (2 * e), n = Math.hypot(hx, hy, 1); return (-hx * L3[0] - hy * L3[1] + L3[2]) / n + ns * (Math.sin(x * 0.043 + y * 0.021 + ph) * Math.sin(y * 0.057 - x * 0.017 + ph * 2) + 0.6 * Math.sin(x * 0.13 + ph) * Math.sin(y * 0.11 + ph)) + (o.bias ? o.bias(x, y) : 0); };
  const nx = Math.ceil((bb[2] - bb[0]) / g), ny = Math.ceil((bb[3] - bb[1]) / g), V_ = []; for (let j = 0; j <= ny; j++) { const r = new Float32Array(nx + 1); for (let i = 0; i <= nx; i++) r[i] = lam(bb[0] + i * g, bb[1] + j * g); V_.push(r); }
  const layer = t => { // everything darker than t, as one path
    const out = []; for (let j = 0; j < ny; j++) { let run = -1; for (let i = 0; i <= nx; i++) { const a = i < nx ? V_[j][i] < t : false, b = i < nx ? V_[j][i + 1] < t : false, c = i < nx ? V_[j + 1][i + 1] < t : false, d = i < nx ? V_[j + 1][i] < t : false, full = a && b && c && d;
        if (full) { if (run < 0) run = i; continue; } if (run >= 0) { out.push(`M${bb[0] + run * g},${bb[1] + j * g}h${(i - run) * g}v${g}h${-(i - run) * g}Z`); run = -1; }
        if (!(a || b || c || d)) continue; const x = bb[0] + i * g, y = bb[1] + j * g, q = [[x, y, V_[j][i]], [x + g, y, V_[j][i + 1]], [x + g, y + g, V_[j + 1][i + 1]], [x, y + g, V_[j + 1][i]]], p = [];
        for (let k = 0; k < 4; k++) { const A = q[k], B = q[(k + 1) % 4]; if (A[2] < t) p.push([A[0], A[1]]); if ((A[2] < t) !== (B[2] < t)) { const s = (t - A[2]) / (B[2] - A[2]); p.push([A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s]); } }
        if (p.length > 2) out.push('M' + p.map(v => +v[0].toFixed(1) + ',' + +v[1].toFixed(1)).join('L') + 'Z'); } }
    return out.join(''); };
  V.clipDraw(f, region, () => {
    f.raw(`<rect x="${bb[0] - 40}" y="${bb[1] - 40}" width="${bb[2] - bb[0] + 80}" height="${bb[3] - bb[1] + 80}" fill="${tones[0]}"/>`);
    th.forEach((t, k) => { const d = layer(t); if (d) f.raw(`<path d="${d}" fill="${tones[k + 1]}"/>`); });
    const hg = o.hatch ?? 9; if (hg) for (let y = bb[1]; y < bb[3]; y += hg) for (let x = bb[0]; x < bb[2]; x += hg * 1.6) { const px = x + (f.r() - 0.5) * hg, py = y + (f.r() - 0.5) * hg, v = lam(px, py); if (v > th[2] + 0.04) continue; const hx = H(px + e, py) - H(px - e, py), hy = H(px, py + e) - H(px, py - e); let dir = norm([hx, hy]); if (!isFinite(dir[0]) || Math.hypot(hx, hy) < 0.02) dir = [0.4, 0.9]; const dk = v < th[3] ? 1.35 : 1, l = (o.hl || hg * 2) * (0.7 + f.r() * 0.6), n = [-dir[1], dir[0]]; f.stroke([add([px, py], mul(dir, -l / 2)), add([px, py], mul(n, l * 0.09)), add([px, py], mul(dir, l / 2))], (o.hw || 1.6) * dk * (0.7 + f.r() * 0.5), INK, { op: o.hop ?? 0.55 }); }
    if (o.after) o.after(lam, H);
  });
  return lam;
}

// a plait of thick hair: strands crossing left over right, each lobe shaded and drawn with its own hairs. T five tones.
function plait(f, ctrl, w0, w1, T, o = {}) {
  const C = V.spline(ctrl, 4), S = V.arcLen(C), L = S[S.length - 1]; let u = 0, k = 0; const lobes = [];
  while (u < L) { const w = w0 + (w1 - w0) * u / L; lobes.push([u, w, k++]); u += w * 0.46; }
  for (const [u0, w, i] of lobes) { const a = V.at(C, S, u0), b = V.at(C, S, Math.min(L, u0 + w * 0.95)), d = norm(sub(b.p, a.p)), n = [-d[1], d[0]], s = i % 2 ? 1 : -1, q = (t, v) => add(add(a.p, mul(d, t * w)), mul(n, v * s * w));
    const pts = [q(-0.2, 0.5), q(0.16, 0.58), q(0.6, 0.42), q(0.98, 0.02), q(1.02, -0.2), q(0.8, -0.2), q(0.42, -0.06), q(0.02, 0.2)], lit = (n[0] * f.L[0] + n[1] * f.L[1]) * s > 0;
    f.part(pts, { fill: lit ? T[1] : T[2], shadow: T[lit ? 3 : 4], light: T[0], shade: 0.42, maxShade: w * 0.24, hatch: false, inkW: o.inkW || 1.6, inkHeavy: o.inkH || 3.2, cast: false, gritOp: 0.2 });
    for (let j = 0; j < (o.hairs || 4); j++) { const v = 0.44 - j * 0.11; f.stroke([q(-0.05, v + 0.02), q(0.4, v * 0.82), q(0.86, v * 0.2 - 0.08)], w * 0.045 + 0.8, j % 2 ? T[0] : INK, { op: j % 2 ? 0.6 : 0.6 }); } }
  return { C, S, L };
}
// a timbered adit driven into a body of ice, fire filling the gallery behind it. c middle of the mouth, w h its size, a tilt,
// o.vp where the gallery runs to (in half widths), o.rails, o.seed look. Square sets: post, post, lintel; never an arch.
function gallery(f, c, w, h, a, o = {}) {
  const F = pts => pts.map(p => { const q = add(c, rot([p[0] * w / 2, p[1] * h / 2], a)); return p[2] ? [...q, 1] : q; }), Z = pts => F(pts).map(p => [p[0], p[1], 1]), vp = o.vp || [-0.3, 0.15], IN = (k, p) => add(vp, mul(sub(p, vp), k)), st = (q, ww, col, op) => f.stroke(F(q), ww, col, { op }), u = w / 150;
  Q_glow(f, F([[0, 0]])[0], w * 0.9, h * 0.85, '#d86a22', 0.34, a);
  f.part(Z([[-1.16, -1.02], [-0.7, -1.16], [0.1, -1.1], [0.8, -1.2], [1.2, -0.96], [1.12, -0.3], [1.24, 0.3], [1.14, 1.06], [0.3, 1.12], [-0.4, 1.06], [-1.12, 1.14], [-1.24, 0.4], [-1.1, -0.3]]), { fill: '#1b0d09', shade: 0.1, inkW: 2.4, inkHeavy: 5, cast: false, hatch: false });
  const box = k => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => IN(k, p)), B0 = box(0.98), B1 = box(0.66), B2 = box(0.42), B3 = box(0.22);
  const wall = (A, B, c4) => { for (let i = 0; i < 4; i++) f.flat(Z([A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]]), c4[i]); };
  wall(B0, B1, ['#2a120b', '#4a1f10', '#7a3414', '#38180d']); wall(B1, B2, ['#5a2410', '#8a3a14', '#c05a1c', '#6e2d11']); wall(B2, B3, ['#a8491a', '#d06a22', '#f09a3c', '#b8521c']); f.flat(Z(B3), '#ffd27c'); f.flat(Z(box(0.13)), '#fff0c0');
  for (const [A, B, c1] of [[B0, B1, '#c8581c'], [B1, B2, '#ffb35a']]) for (let i = 0; i < 9; i++) { const e = i % 3 === 0 ? 1 : i % 3 === 1 ? 3 : 2, t = f.r(), p = lerp(lerp(A[e], A[(e + 1) % 4], t), lerp(B[e], B[(e + 1) % 4], t), f.r()); st([p, add(p, [0.05, 0.02]), add(p, [0.1 + f.r() * 0.08, -0.02])], 3 * u, c1, 0.8); }
  if (o.rails) for (const x of [-0.42, 0.42]) { const p = [x, 1], q = IN(0.24, p); f.stroke(F([p, lerp(p, q, 0.5), q]), 9 * u, '#1a0c08'); f.line(F([p, q]), 2.4 * u, '#f0a040', { op: 0.8 }); }
  if (o.rails) for (const k of [0.9, 0.76, 0.6, 0.46]) f.stroke(F([IN(k, [-0.7, 1]), IN(k, [0, 1.02]), IN(k, [0.7, 1])]), 11 * u * k, '#1c0d08');
  // the sets further in, black against the fire
  for (const [k, t] of [[0.66, 0.1], [0.42, 0.075]]) { const q = (x, y) => IN(k, [x, y]); f.flat(Z([q(-1, 1), q(-1, -1), q(1, -1), q(1, 1), add(q(1, 1), [-t, 0]), add(q(1, -1), [-t, t * 1.5]), add(q(-1, -1), [t, t * 1.5]), add(q(-1, 1), [t, 0])]), '#180b07'); f.line(F([add(q(-1, 1), [t, 0]), add(q(-1, -1), [t, t * 1.5]), add(q(1, -1), [-t, t * 1.5]), add(q(1, 1), [-t, 0])]).map(p => [...p, 1]), 2.2 * u, '#ff9a3c', { op: 0.85 }); }
  // the outer set: rough posts and a split lintel, burnt on the inside, frost on the weather side
  const beam = (p, q, b, side_) => { const d = norm(sub(q, p)), n = [-d[1], d[0]], L = E.len(sub(q, p)), at = (t, v) => add(lerp(p, q, t), mul(n, v * b)), pts = [[0, -0.52], [0.24, -0.46], [0.5, -0.54], [0.78, -0.47], [1, -0.54], [1.01, 0.02], [1, 0.5], [0.7, 0.54], [0.44, 0.46], [0.2, 0.55], [0, 0.48], [-0.01, 0]].map(([t, v]) => [...at(t, v), 1]);
    const dd = f.part(pts, { fill: '#6a5847', shadow: '#241a14', light: '#a08a72', shade: 0.4, maxShade: b * 0.36, inkW: 2.2, inkHeavy: 5, hatch: false, cast: false, k: 0.6 });
    V.clipDraw(f, dd, () => { f.flat([at(-0.05, side_ * 0.6), at(1.05, side_ * 0.6), at(1.05, side_ * 0.16), at(0.7, side_ * 0.02), at(0.4, side_ * 0.2), at(-0.05, side_ * 0.1)], '#140b08', { op: 0.9 }); f.line([at(0.02, side_ * 0.47), at(0.5, side_ * 0.44), at(0.98, side_ * 0.47)], 3 * u, '#e8842e', { op: 0.9 });
      for (let i = 0; i < 9; i++) { const v = -side_ * (0.44 - i * 0.075), t = f.r() * 0.3; f.stroke([at(t, v), at(t + 0.25, v + (f.r() - 0.5) * 0.06), at(Math.min(1, t + 0.5 + f.r() * 0.3), v)], 1.4 + f.r() * 2, i % 3 ? '#1d140e' : '#b7a28a', { op: 0.7 }); } });
    return at; };
  const pl = beam(F([[-1.02, 1.1]])[0], F([[-1.04, -0.92]])[0], 24 * u, 1), pr = beam(F([[1.02, 1.1]])[0], F([[1.04, -0.92]])[0], 24 * u, -1), li = beam(F([[-1.34, -1.0]])[0], F([[1.36, -1.06]])[0], 30 * u, 1);
  for (const s of [-1, 1]) { const w1 = F([[s * 0.94, -0.6]])[0], w2 = F([[s * 0.6, -0.92]])[0]; f.line([w1, w2], 15 * u, INK); f.line([w1, w2], 10 * u, '#4a3a2e'); f.line([w1, w2].map(p => add(p, [1, -2 * u])), 2 * u, '#8c7660', { op: 0.8 }); }   // corner braces
  // frost on the lintel's back, icicles where it melts and freezes
  const top = [0, 0.12, 0.3, 0.46, 0.64, 0.82, 1].map((t, i) => li(t, -0.5 - (i % 2) * 0.12)); f.part([...top, ...[1, 0.7, 0.5, 0.26, 0].map((t, i) => li(t, -0.3 + (i % 2) * 0.12))], { fill: '#e6eff2', shadow: '#8fa6b6', light: '#ffffff', shade: 0.45, maxShade: 6 * u, inkW: 1.8, inkHeavy: 3, cast: false, hatch: false }); if (o.ice !== false) V.icicles(f, [li(0.08, 0.5), li(0.5, 0.5), li(0.92, 0.5)], 5, 16 * u, 40 * u);
  for (const t of [0.04, 0.96]) { const p = li(t, 0); f.rivet(p, 5 * u, '#55504c'); }
  return F;
}
const Q_glow = V.glow;
const crackle = (f, p, a, L, w, o = {}) => { // a crack running out from a fire: glowing at its root, white at its tip
  const pts = [p]; let q = p, b = a; for (let i = 0; i < 5; i++) { b += (f.r() - 0.5) * 0.9; q = add(q, rot([L / 5 * (0.7 + f.r() * 0.6), 0], b)); pts.push(q); }
  f.line(pts.slice(1).map(v => [...v, 1]), w * 0.8, '#24384e', { op: 0.85 }); f.line(pts.slice(2).map(v => [...add(v, [w * 0.3, -w * 0.5]), 1]), w * 0.4, '#ffffff', { op: 0.8 }); split2(f, pts.slice(0, 4), w, { root: false, glowOp: 0.25, lipCol: '#f4fafb', step: w * 4 }); if (o.fork !== false) { crackle(f, pts[2], b + 0.9, L * 0.45, w * 0.5, { fork: false }); crackle(f, pts[1], a - 1.0, L * 0.35, w * 0.5, { fork: false }); } };

// a closed hand round a haft, seen from the back of the hand. W the wrist, c where the haft runs through the fist, a the
// haft's direction from the index finger to the little one, s the breadth of the four knuckles. Draw the haft first.
// o.thumb false hides it; o.flip: the wrist comes from the other side of the haft.
function fist(f, W, c, a, s, C, o = {}) {
  const ca = [Math.cos(a), Math.sin(a)], n0 = [-ca[1], ca[0]], w = norm(sub(c, W)), sg = n0[0] * w[0] + n0[1] * w[1] > 0 ? 1 : -1, n = mul(n0, sg), G = pts => pts.map(p => { const q = add(c, add(mul(ca, p[0] * s), mul(n, p[1] * s))); return p[2] ? [...q, 1] : q; }), k = o.lk || s / 44, T5 = [C.h, C.l, C.b, C.s, C.d], lk = x => Object.assign({ fill: C.b, shadow: C.s, light: C.l, shade: 0.2, maxShade: 4 * k, hatch: false, cast: false, inkW: 1.3 * Math.sqrt(k), inkHeavy: 2.6 * Math.sqrt(k), gritOp: 0.2, k: 0.9 }, x), rl = (d, pts, m) => relief(f, d, E.bbox(G(pts)), m, T5, { step: Math.max(1.6, s / 42), soft: s * 0.06, th: [0.92, 0.73, 0.43, 0.17], hatch: Math.max(5, s / 10), hw: 1.4 * Math.sqrt(k), hl: s / 5, noise: 0.03 });
  const L0 = E.len(sub(c, W)) / s, wr = sub(W, c), wu = (wr[0] * ca[0] + wr[1] * ca[1]) / s, wv = (wr[0] * n[0] + wr[1] * n[1]) / s;
  for (let i = 3; i >= 0; i--) { const u = -0.39 + i * 0.26, l = [0.4, 0.46, 0.44, 0.36][i], p = [[u - 0.13, -0.2], [u - 0.145, 0.1], [u - 0.12, l * 0.8], [u - 0.02, l], [u + 0.09, l * 0.84], [u + 0.135, 0.1], [u + 0.12, -0.2]], d = f.part(G(p), lk()); rl(d, p, [{ p: G([[u, -0.2], [u, 0.12], [u, l - 0.13]]), r: [0.13 * s, 0.14 * s, 0.13 * s], h: 1 }, { c: G([[u, l - 0.12]])[0], rx: 0.1 * s, ry: 0.1 * s, h: 0.05 * s, add: true }]);
    for (const v of [l * 0.62, l * 0.7]) f.line(G([[u - 0.08, v], [u, v + 0.02], [u + 0.08, v]]), 1 * Math.sqrt(k), INK, { op: 0.6 }); }
  const pl = [[wu - 0.24, wv], [-0.46, -0.5], [-0.55, -0.12], [-0.42, 0.05], [-0.26, 0.09], [-0.13, 0.04], [0.0, 0.1], [0.13, 0.05], [0.27, 0.08], [0.4, 0.02], [0.53, -0.1], [0.46, -0.5], [wu + 0.24, wv]], d = f.part(G(pl), lk({ inkW: 0 }));
  rl(d, pl, [{ p: G([[wu, wv], [0, -0.4], [0, -0.1]]), r: [0.24 * s, 0.42 * s, 0.5 * s], h: 0.62 }, ...[0, 1, 2, 3].flatMap(i => { const u = -0.39 + i * 0.26; return [{ c: G([[u, -0.04]])[0], rx: 0.13 * s, ry: 0.12 * s, h: 0.13 * s, add: true }, { p: G([[wu + (u - wu) * 0.3, wv * 0.8], [u * 0.8, -0.35], [u, -0.12]]), r: [0.04 * s, 0.05 * s, 0.05 * s], h: 0.8, add: true }]; })]);
  if (o.over) V.clipDraw(f, d, () => o.over(d, G)); edges(f, dense(G(pl), 5), p => E.len(sub(p, W)) < 0.36 * s, 1.3 * Math.sqrt(k), 2.6 * Math.sqrt(k));
  if (o.thumb !== false) { const t = [[-0.34, -0.62], [-0.6, -0.36], [-0.66, -0.02], [-0.5, 0.26], [-0.36, 0.3], [-0.38, 0.12], [-0.46, -0.06], [-0.36, -0.3], [-0.2, -0.5]], dt = f.part(G(t), lk({ inkW: 0 })); rl(dt, t, [{ p: G([[-0.28, -0.54], [-0.5, -0.22], [-0.54, 0.02], [-0.44, 0.24]]), r: [0.13 * s, 0.13 * s, 0.11 * s, 0.09 * s], h: 1 }]); edges(f, dense(G(t), 5), p => E.len(sub(p, G([[-0.27, -0.56]])[0])) < 0.16 * s, 1.3 * Math.sqrt(k), 2.6 * Math.sqrt(k)); }
  return G;
}

// ---- a bare lower leg and foot in one outline, modelled. K knee, A ankle, He the heel's sole, B the ball's sole, T the
// tip of the big toe (all points on the picture); w the calf's breadth; tones five; bones [shin, foot]. o.outer: the
// little-toe side is toward us. o.open(p): where it runs under a hem. o.after(at, foot) marks. Any foot, flat or on its toes.
function bareShin(f, K0, A, He, B, T, w, tones, bones, o = {}) {
  const d = norm(sub(A, K0)), sx = T[0] > A[0] ? 1 : -1, n = [d[1] * sx, -d[0] * sx], at = (t, v) => add(lerp(K0, A, t), mul(n, v * w)), e = norm(sub(B, He)), m = [e[1] * sx, -e[0] * sx], F0 = E.len(sub(T, He)), ft = (u, v) => add(add(He, mul(e, u * F0)), mul(m, v * F0)), sc = o.lk || F0 / 90;
  const tn = norm(sub(T, B)), tm = [tn[1] * sx, -tn[0] * sx], bl = E.len(sub(B, He)) / F0;
  const pts = [at(-0.14, 0.5), at(0.08, 0.52), at(0.4, 0.42), at(0.75, 0.27), at(0.95, 0.25), ft(0.36, 0.3), ft(0.56, 0.2), ft(bl, 0.13), add(B, add(mul(tn, F0 * 0.08), mul(tm, F0 * 0.11))), add(B, mul(tn, F0 * 0.1)), B, ft(0.5, 0.03), ft(0.3, 0.035), ft(0.08, 0), ft(0.01, 0.05), ft(0.015, 0.15), at(1.0, -0.23), at(0.78, -0.25), at(0.55, -0.48), at(0.3, -0.62), at(0.1, -0.52), at(-0.14, -0.46)];
  const M = [{ p: [K0, at(0.3, -0.06), at(0.6, -0.03), A], r: [w * 0.5, w * 0.54, w * 0.42, w * 0.26], h: 1 }, { p: [at(0.14, -0.26), at(0.34, -0.34), at(0.58, -0.2)], r: [w * 0.16, w * 0.22, w * 0.1], h: 0.8, add: true }, { p: [at(0.1, 0.24), at(0.5, 0.2), at(0.95, 0.08)], r: [w * 0.05, w * 0.05, w * 0.05], h: 1.2, add: true }, { p: [at(0.95, 0), ft(0.4, 0.16), ft(bl, 0.05)], r: [w * 0.28, F0 * 0.13, F0 * 0.08], h: 1 }, { p: [at(0.9, -0.1), ft(0.1, 0.1)], r: [w * 0.18, F0 * 0.1], h: 0.95 }, { c: at(0.99, 0.0), rx: w * 0.14, ry: w * 0.14, h: w * 0.13, add: true }, { p: [at(0.7, -0.2), at(1.0, -0.2)], r: [w * 0.05, w * 0.05], h: 0.9, add: true }, ...[0, 1, 2].map(i => ({ p: [ft(0.34 + i * 0.05, 0.24 - i * 0.05), ft(bl, 0.11 - i * 0.03)], r: [F0 * 0.018, F0 * 0.02], h: 0.9, add: true }))];
  const lk = x => Object.assign({ fill: tones[2], shade: 0.1, inkW: 0, hatch: false, cast: false, gritOp: 0.25, k: 0.9 }, x), ro = { step: Math.max(1.6, F0 / 42), soft: F0 * 0.07, th: [0.92, 0.72, 0.42, 0.16], hatch: Math.max(5, F0 / 15), hw: 1.4 * Math.sqrt(sc), hl: F0 / 6, noise: 0.035 };
  const tk = o.toeK || 1, toe = (u, v, l0, r0, nail) => { const l = l0 * tk, r = r0 * tk, c = add(add(B, mul(tn, F0 * (u < 0 ? u * (1 + (tk - 1) * 1.6) : u))), mul(tm, F0 * (v + r * 0.5))), q = (a, b) => add(add(c, mul(tn, F0 * a)), mul(tm, F0 * b)), t = [q(-0.06, r * 0.6), q(l * 0.4, r * 0.62), q(l * 0.8, r * 0.6), q(l, r * 0.2), q(l * 0.98, -r * 0.3), q(l * 0.6, -r * 0.55), q(-0.06, -r * 0.5)], dd = f.part(t, lk({ inkW: 1.2 * Math.sqrt(sc), inkHeavy: 2.4 * Math.sqrt(sc) })); relief(f, dd, E.bbox(t), [{ p: [q(0, 0), q(l * 0.72, 0)], r: [r * F0 * 0.6, r * F0 * 0.6], h: 1 }], tones, ro); if (nail) f.part(o.claw ? [q(l * 0.52, r * 0.58), q(l * 0.86, r * 0.62), q(l * 1.16, r * 0.3), [...q(l * 1.34, -r * 0.34), 1], q(l * 1.02, -r * 0.02), q(l * 0.72, r * 0.1)] : [q(l * 0.58, r * 0.56), q(l * 0.84, r * 0.5), q(l * 0.98, r * 0.16), q(l * 0.72, r * 0.14)], { fill: o.nail || mix(tones[1], '#b0a488', 0.4), shade: 0.2, inkW: 1 * Math.sqrt(sc), inkHeavy: 1.4, hatch: false, cast: false }); };
  const body = () => { const dd = f.part(pts, lk()); relief(f, dd, E.bbox(pts), M, tones, ro); if (o.after) V.clipDraw(f, dd, () => o.after(at, ft)); edges(f, dense(pts, 5), p => (o.open ? o.open(p) : false) || E.len(sub(p, add(B, mul(tn, F0 * 0.1)))) < F0 * 0.05, 1.4 * Math.sqrt(sc), 3 * Math.sqrt(sc)); };
  const cut = mul(norm(add(d, mul(e, 0.6))), 1); f.bone(bones[1]); if (o.outer) toe(0.0, 0.0, 0.2, 0.1, true); else for (const [u, v] of [[0.03, 0.035], [0.02, 0.022], [0.012, 0.01]]) toe(u, v, 0.17, 0.07, false);
  split(f, body, [[bones[0], side(A, mul(cut, -1), w * 0.3)], [bones[1], side(A, cut, w * 0.3)]]);
  f.bone(bones[1]); if (o.outer) { for (const [u, l, r] of [[-0.01, 0.17, 0.075], [-0.055, 0.16, 0.07], [-0.1, 0.15, 0.065], [-0.15, 0.13, 0.06]]) toe(u, -0.008, l, r, true); } else toe(-0.02, 0.0, 0.2, 0.088, true);
  return { at, ft };
}

// a hank of long guard hair: grows out of the coat with no edge, parts into two or three points; strands inside, ink only
// down its shaded side and round the points. path: control points root to tip; pal five tones, t which one it is.
function clump(f, path, w, pal, t = 1, o = {}) {
  const C = V.spline(path, 8), S = V.arcLen(C), L = S[S.length - 1], n = 12, pr = u => (o.open && u < 0.28 ? 0.8 + u * 0.21 : u < 0.28 ? 0.12 + Math.pow(Math.sin(u / 0.28 * 1.57), 0.6) * 0.74 : u < 0.5 ? 0.86 + 0.0 * u : 0.86 - Math.pow((u - 0.5) / 0.5, 1.5) * 0.6), q = (u, v) => { const a = V.at(C, S, L * Math.min(1, u)), x = add(a.p, mul(a.n, v * w / 2 * pr(Math.min(1, u)))); return u > 1 ? add(x, mul(norm(sub(C[C.length - 1], C[Math.max(0, C.length - 4)])), (u - 1) * L)) : x; };
  const nn = V.at(C, S, L * 0.5).n, sh = nn[0] * f.L[0] + nn[1] * f.L[1] > 0 ? -1 : 1, k = o.tips || (w > 46 ? 3 : 2), A = [], B = []; for (let i = 0; i <= n; i++) { const u = i / n * 0.86; A.push(q(u, 1)); B.push(q(u, -1)); }
  const T = []; for (let i = 0; i < k; i++) { const v = 0.8 - 1.6 * i / (k - 1 || 1); T.push([...q(0.95 + f.r() * 0.16, v * 0.9), 1]); if (i < k - 1) T.push([...q(0.72 + f.r() * 0.12, v - 0.8 / (k - 1 || 1)), 1]); }
  const top = []; if (o.open) for (let i = 0; i < 7; i++) { const v = -0.8 + 1.6 * i / 6, a = q(0, v), d = norm(sub(C[0], C[Math.min(3, C.length - 1)])); top.push([...add(a, mul(d, i % 2 ? 6 + f.r() * 8 : 20 + f.r() * 26)), 1]); }   // open: the root is drawn as a brush of hairs going up into the coat, not as the point of a leaf
  const O_ = [...A, ...T, ...B.reverse(), ...top]; f.flat(O_, pal[t]);
  V.clipDraw(f, E.smooth(O_), () => { const edge = [], in_ = []; for (let i = 0; i <= n; i++) { edge.push(q(i / n, sh * 1.1)); in_.push(q(i / n, sh * 0.35)); } f.flat([...edge, ...in_.reverse()], pal[Math.min(4, t + 1)], { op: 0.9 });
    const m = Math.round(w / 5); for (let i = 0; i < m; i++) { const v = -0.9 + 1.8 * (i + f.r()) / m, a = f.r() * 0.35, b = Math.min(1.05, a + 0.35 + f.r() * 0.4), s = []; for (let j = 0; j <= 6; j++) s.push(q(a + (b - a) * j / 6, v * (1 - 0.1 * j / 6))); f.stroke(s, 2 + f.r() * w * 0.09, v * sh > 0.3 ? (f.r() < 0.5 ? INK : pal[Math.min(4, t + 2)]) : f.r() < 0.55 ? pal[Math.max(0, t - 1)] : pal[Math.min(4, t + 1)], { op: 0.85 }); }
    if (o.end) { const m2 = Math.round(w / 3.4); for (let i = 0; i < m2; i++) { const v = -1 + 2 * (i + f.r()) / m2, a = 0.34 + f.r() * 0.3, s = []; for (let j = 0; j <= 5; j++) s.push(q(a + (1.08 - a) * j / 5, v)); f.stroke(s, 5 + f.r() * 5, o.end[Math.min(4, Math.max(0, t + (v * sh > 0.3 ? 1 : 0) + (f.r() < 0.3 ? -1 : 0) + 1))], { op: 0.95 }); } } });
  const e = []; for (let i = 3; i <= n; i++) e.push(q(i / n * 0.86, sh)); f.stroke(e, (o.ink || 3.4), INK, { op: 0.9 }); const l = []; for (let i = 6; i <= n; i++) l.push(q(i / n * 0.86, -sh)); f.stroke(l, (o.ink || 3.4) * 0.55, INK, { op: 0.8 }); f.line([q(0.86, 1), ...T, q(0.86, -1)], (o.ink || 3.4) * 0.5, INK);
  return T.filter((_, i) => i % 2 === 0);
}

module.exports = Object.assign({}, V, { K, E, P, SFig, dense, inside, ray, form, seg, shag, lock, coat, edges, furMass, CHAR, split2, hand, clump, bareShin, fist, plait, gallery, crackle, surface, relief, veil, vapour, head, FACE, charMass, glaze, hatchForm, FURICE, split, side, INK });
