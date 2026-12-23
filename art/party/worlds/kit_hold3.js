// Shared by the last foes of the Sundered Rime redrawn on 2026-12-23 (obsidian_shieldmaiden, twinflame_seeress, berserker,
// fire_setter, skald): men and women modelled with relief() from kit_rime2.js, half rimed, half charred.
//   tools(f, k)  the pen for one figure (k: how big it is drawn; 1 a man of 640, 1.8 an elite)
//     form()     one outline modelled in the round in one stuff; two(): the same outline, ice on one side of a crack, char on the other
//     bend()     a limb over two bones as one outline, with the points to hang cloth, wounds and straps on
//     hoar(), strap(), buckle(), stitch(), wraps(), shoe(), mail(), fur ...
//   flake()      a knapped shard of volcanic glass: facets round a ridge, ripples from the blow, a cutting edge that shines
//   shards()     a broken field of them (cells of a region), never two alike
'use strict';
const Q = require('./kit_rime2');
const { E, INK, P, SFig, relief, hand, fist, head, split2, dense, clipDraw, edges, split, side } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
const T = {
  HOT: ['#aba49c', '#746c67', '#47413e', '#292524', '#110f0f'], LC: ['#8c8177', '#5d544d', '#3b3531', '#24201e', '#100d0c'], LI: ['#f3f8f8', '#c9d5da', '#95a4ae', '#5e6e7c', '#303c4b'], WI: ['#eef3f3', '#bfcacd', '#8c989f', '#596671', '#2f3a47'],
  ICE: ['#f4fafb', '#cfe0ea', '#9bb6ca', '#5f7f9b', '#2e465f'], CHAR: ['#a08a7a', '#66554b', '#40352f', '#261e1b', '#100b0a'], IRON: ['#e4e2dc', '#a09f9b', '#66676a', '#383a3f', '#17181b'], LEA: ['#c2a486', '#8a7058', '#5d4b3b', '#382c24', '#1a1410'],
  SKIN: ['#efdfd4', '#d3bbad', '#a98f84', '#6e5852', '#392b2b'], WOOL: ['#a9a294', '#7d776c', '#57534c', '#353330', '#191818'], LINEN: ['#e6decb', '#bdb39d', '#8d8473', '#585146', '#2c2822'], WOOD: ['#d3bb98', '#9a8062', '#6b5641', '#40322a', '#1f1713'], BONE: ['#f2ead2', '#d0c4a4', '#a09372', '#665b45', '#332c21'],
};
const Z = q => q.map(p => [p[0], p[1], 1]), dot = (a, b) => a[0] * b[0] + a[1] * b[1], rnd = (f, a, b) => a + (b - a) * f.r();
const cap = (p, r, h = 1, x) => Object.assign({ p, r: Array.isArray(r) ? r : p.map(() => r), h }, x), el = (c, rx, ry, h, x) => Object.assign({ c, rx, ry, h }, x), fo = (p, r, h = 0.8) => cap(p, r, Math.abs(h), { add: true, k: h < 0 ? -1 : 1 });
// a limb over two bones. pr: { uo, ui, fo, fi: [[t, half width] ..] } outer / inner side of the upper and lower part; o.out: which way the joint points
function bend(S, M, W, pr, o = {}) {
  const u = norm(sub(S, M)), v = norm(sub(W, M)), s = add(u, v), L = E.len(s); let out = L > 0.14 ? mul(s, -1 / L) : null; const h = o.out || [1, 0];
  if (!out || (L < 0.4 && dot(out, h) < 0)) { const d = norm(sub(W, S)); out = [-d[1], d[0]]; if (dot(out, h) < 0) out = mul(out, -1); }
  const nu0 = [-u[1], u[0]], nv0 = [-v[1], v[0]], nu = mul(nu0, dot(nu0, out) > 0 ? 1 : -1), nv = mul(nv0, dot(nv0, out) > 0 ? 1 : -1), pu = (t, k) => add(lerp(S, M, t), mul(nu, k)), pv = (t, k) => add(lerp(M, W, t), mul(nv, k)), j = pr.j || 20, sharp = pr.sharp !== false && dot(u, v) > -0.55;
  const poly = [...pr.uo.map(([t, k]) => pu(t, k)), add(M, add(mul(out, j * 1.02), mul(u, j * 0.45))), add(M, add(mul(out, j), mul(v, j * 0.5))), ...pr.fo.map(([t, k]) => pv(t, k)), ...pr.fi.slice().reverse().map(([t, k]) => pv(t, -k)), sharp ? [...add(M, mul(out, -j * (pr.jk || 1))), 1] : add(M, mul(out, -j * (pr.jk || 1))), ...pr.ui.slice().reverse().map(([t, k]) => pu(t, -k))];
  return { poly, pu, pv, out, u, v, cut: (b1, b2, r) => [[b1, side(M, u, r)], [b2, side(M, v, r)]] };
}
function tools(f, k = 1, d0 = {}) {
  const G = {}, sk = Math.sqrt(k), st0 = d0.step || 2.2 * (k > 1.3 ? 1.35 : 1);
  if (!f.__mail) { f.__mail = true; const w = 9 * sk, h = 7.6 * sk; f.defs.push(`<pattern id="mailH${f.o.seed}" patternUnits="userSpaceOnUse" width="${w}" height="${h}"><path d="M${w * 0.05},${h / 2} a${w * 0.45},${h * 0.46} 0 0 1 ${w * 0.9},0 M${-w * 0.45},${h} a${w * 0.45},${h * 0.46} 0 0 1 ${w * 0.9},0 M${w * 0.55},${h} a${w * 0.45},${h * 0.46} 0 0 1 ${w * 0.9},0" fill="none" stroke="${INK}" stroke-width="${1.5 * sk}"/><path d="M${w * 0.28},${h * 0.2} a${w * 0.3},${h * 0.3} 0 0 1 ${w * 0.36},${-h * 0.04}" fill="none" stroke="#fff" stroke-width="${0.9 * sk}" opacity="0.55"/></pattern>`); }
  const RO = G.RO = (x = {}) => Object.assign({ step: st0, ph: 3, soft: 12 * k, th: [0.92, 0.7, 0.4, 0.13], hatch: 9 * sk, hw: 1.4 * sk, hop: 0.5, hl: 15 * sk, noise: 0.045 }, x), iw = 1.6 * (d0.ink || 1), ih = 3.4 * (d0.ink || 1);
  const dk = (t, a) => (a ? t.map(c => mix(c, '#0d0d12', a)) : t);
  G.mail = (b, op = 0.8) => f.raw(`<rect x="${b[0]}" y="${b[1]}" width="${b[2] - b[0]}" height="${b[3] - b[1]}" fill="url(#mailH${f.o.seed})" opacity="${op}"/>`);
  // x: open(p), after(b), o (relief), dark, cast, iw, ih, sharp k
  G.form = (o, m, tn, x = {}) => { const tt = dk(tn, x.dark), d = f.part(o, { fill: tt[2], light: tt[2], shade: 0.1, inkW: 0, hatch: false, cast: x.cast ?? false, gritOp: x.grit ?? 0.3, k: x.k ?? 1 }), b = E.bbox(o); relief(f, d, b, m, tt, RO(x.o)); if (x.after) clipDraw(f, d, () => x.after(b)); if (!x.noInk) edges(f, x.poly ? o : dense(o, 5, x.k ?? 1), x.open || (() => false), x.iw || iw, x.ih || ih); return d; };
  // the crack between ice and char along J (dense points): dark, open in places, fire in the depth
  G.crack = (J, w = 1) => { const s = w * sk; Q.glowLine(f, J, 9 * s, P.lamp, 0.26); f.line(Z(J), 3.4 * s, '#0d0706'); for (let i = 0; i < J.length - 1;) { const n = 2 + Math.floor(f.r() * 4), sg = J.slice(i, i + n + 1), wd = (1.6 + f.r() * 4.4) * s; i += n; if (sg.length < 2 || f.r() < 0.24) continue; const L = [], R1 = []; sg.forEach((p, a) => { const e = a === 0 || a === sg.length - 1 ? 0.15 : 1, h = wd * e * (0.6 + f.r() * 0.7), dd = norm(sub(sg[Math.min(sg.length - 1, a + 1)], sg[Math.max(0, a - 1)])), n1 = [-dd[1], dd[0]]; L.push([...add(p, mul(n1, h * 0.65)), 1]); R1.push([...add(p, mul(n1, -h * 0.65)), 1]); }); f.flat([...L, ...R1.reverse()], '#b84b1a'); f.line(Z(sg), wd * 0.32, f.r() < 0.35 ? '#ffd890' : P.lamp); if (f.r() < 0.35) { const q = sg[Math.floor(sg.length / 2)], a = f.r() * 6.3; split2(f, [q, add(q, rot([10 * s, 0], a)), add(q, rot([22 * s, 6 * s], a))], wd * 0.45, { glow: false, step: 6 * s }); } } };
  // ice on one side of `line`, char on the side `x.to` points at (default +x)
  G.two = (o, m, TI, TC, line, x = {}) => { const ti = dk(TI, x.dark), tc = dk(TC, x.dark), d = f.part(o, { fill: ti[2], light: ti[2], shade: 0.1, inkW: 0, hatch: false, cast: x.cast ?? false, gritOp: 0.3, k: x.k ?? 1 }), b = E.bbox(o), to = x.to || [900, 0]; relief(f, d, b, m, ti, RO(x.o)); const J = Q.jag(f, line, (x.amp || 5) * sk, 10 * sk), R = [...J, add(J[J.length - 1], to), add(J[0], to)];
    clipDraw(f, d, () => { clipDraw(f, Q.regionD(R), () => { relief(f, Q.regionD(R), b, m, tc, RO(x.o)); if (x.char !== false) G.craze(b, x.crz); if (x.hot) x.hot(b); }); if (x.under) x.under(b); G.crack(J, x.cw || 1); if (x.hoar !== false) for (const p of J) { if (f.r() < 0.45) continue; const l = (4 + f.r() * 9) * sk, e = mul(norm(to), -1); f.stroke([add(p, add(mul(e, l), [0, -1 - f.r() * 3])), add(p, mul(e, l * 0.4)), add(p, [1, 2 + f.r() * 2])], (1.8 + f.r() * 2) * sk, f.r() < 0.7 ? '#f4f9f9' : '#c5d2da', { op: 0.92 }); } if (x.after) x.after(b, J); });
    if (!x.noInk) edges(f, dense(o, 5, x.k ?? 1), x.open || (() => false), x.iw || iw, x.ih || ih); return { d, J }; };
  G.craze = (b, n = 1) => { for (let i = 0; i < (b[2] - b[0]) * (b[3] - b[1]) / 300 / k * n; i++) { const p = [rnd(f, b[0], b[2]), rnd(f, b[1], b[3])], a = f.r() * 6.3, s = (3 + f.r() * 5) * sk; f.line(Z([p, add(p, rot([s, s * 0.3], a)), add(p, rot([s * 1.7, -s * 0.2], a))]), 1.1 * sk, f.r() < 0.35 ? '#b0947f' : '#0c0807', { op: 0.65 }); } };
  G.hoar = (pts, w = 9, dir = [0.25, 1], n = 1) => { const C = Q.spline(pts, 3), S = Q.arcLen(C), L = S[S.length - 1]; for (let i = 0; i < L / 1.9 * n; i++) { const t = f.r(), q = Q.at(C, S, L * t), e = 0.3 + 0.7 * Math.abs(Math.sin(t * 9 + pts[0][0])), p = add(q.p, mul(q.n, (f.r() - 0.5) * w * e)), d = norm(add(dir, [(f.r() - 0.5) * 1.1, 0])), l = w * (0.3 + f.r() * 0.6) * e; f.stroke([p, add(p, mul(d, l * 0.6)), add(p, mul(d, l * 1.1))], (1 + f.r() * 1.5) * sk, f.r() < 0.75 ? '#f6fbfb' : '#c4d3da', { op: 0.95 }); } };
  G.ice = (pts, n, a, b) => Q.icicles(f, pts, n, a, b);
  // a strap lying on a form: its own thickness, a lit upper edge, stitching if o.st
  G.strap = (q, w, tn = T.LEA, o = {}) => { const C = Q.spline(q, 4); f.line(C.map(p => add(p, [-1.2, w * 0.2])), w + 3.8 * sk, '#0b0808', { op: 0.35 }); f.line(C, w + 3.2 * sk, INK); f.line(C, w, tn[2]); f.line(C.map(p => add(p, mul(f.L, w * 0.24))), w * 0.36, tn[1]); f.line(C.map(p => add(p, mul(f.L, w * 0.4))), Math.max(1, w * 0.12), tn[0], { op: 0.8 }); f.line(C.map(p => add(p, mul(f.L, -w * 0.34))), w * 0.24, tn[3], { op: 0.9 }); if (o.st) for (const s of [1, -1]) f.line(C.map(p => add(p, [0, s * w * 0.27])), 1.1 * sk, o.st, { dash: `${3.4 * sk} ${3 * sk}`, op: 0.8 }); for (let i = 0; i < E.len(sub(q[0], q[q.length - 1])) / (22 * sk); i++) { const p = C[Math.floor(f.r() * C.length)]; f.line([add(p, [-w * 0.2, -w * 0.4]), add(p, [w * 0.05, 0]), add(p, [-w * 0.1, w * 0.4])], 1.1 * sk, INK, { op: 0.55 }); } };
  G.buckle = (c, w, h, a = 0, tn = T.IRON) => { const F = frame(c, a, 1); f.part(F(Z([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]])), { fill: tn[2], shadow: tn[4], light: tn[0], shade: 0.4, inkW: 1.4 * sk, inkHeavy: 2.4 * sk, hatch: false, cast: false }); f.flat(F(Z([[-w * 0.28, -h * 0.28], [w * 0.28, -h * 0.28], [w * 0.28, h * 0.28], [-w * 0.28, h * 0.28]])), '#17110f'); f.line(F([[-w * 0.45, 0], [w * 0.45, 0]]), h * 0.14, tn[1]); };
  G.stitch = (q, c = '#d0b594', w = 1.2) => f.line(q, w * sk, c, { dash: `${3.4 * sk} ${3.2 * sk}`, op: 0.8 });
  // a roll of cloth wound about a lower leg or arm: at(t, k) point on it, half widths a..b
  G.windM = (at, t0, t1, n, ha, hb, sl = 0.05) => Array.from({ length: n }, (_, i) => { const t = t0 + (t1 - t0) * (i + 0.5) / n, h = ha + (hb - ha) * i / n; return fo([at(t - sl, -h * 1.1), at(t + sl * 0.7, 0), at(t + sl * 0.4, h * 1.1)], [h * 0.16, h * 0.2, h * 0.16].map(v => v + 1.5 * k), 0.9); });
  G.windL = (at, t0, t1, n, ha, hb, sl = 0.05) => { for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, h = ha + (hb - ha) * i / n, q = [at(t - sl, -h * 1.2), at(t + sl * 0.7, 0), at(t + sl * 0.4, h * 1.2)]; f.stroke(q, 2.5 * sk, INK, { op: 0.8 }); f.stroke(q.map(p => add(p, [0, 2 * sk])), 1.3 * sk, '#ffffff', { op: 0.22 }); } };
  G.blood = (p, l, w = 3, dx = 0) => { const q = [p, add(p, [dx * 0.5 + rnd(f, -1, 1), l * 0.5]), add(p, [dx, l])]; f.stroke(q, w * 1.25 * sk, '#3c0b07', { op: 0.9, taper: 'start' }); f.stroke(q, w * 0.7 * sk, '#8a1d14', { op: 0.95, taper: 'start' }); f.flat(ell(add(p, [dx, l]), w * 0.55 * sk, w * 0.8 * sk, 0, 8), '#6b130d'); };
  G.cut = (p, q, w = 2.4) => { f.stroke([p, lerp(p, q, 0.5), q], w * 2 * sk, '#5a100b', { op: 0.95 }); f.stroke([lerp(p, q, 0.1), lerp(p, q, 0.5), lerp(p, q, 0.9)], w * 0.9 * sk, '#c03a2a', { op: 0.95 }); };
  return G;
}
// ---- volcanic glass. Black, lit only where a facet faces the light; edges cut like razors
const OB = ['#090b10', '#141822', '#222938', '#3b475c', '#72859f', '#dfeaf4'];
function flake(f, pts, o = {}) {
  const n = pts.length, c = o.ridge || add(mul(pts.reduce((a, p) => add(a, p), [0, 0]), 1 / n), [rnd(f, -0.16, 0.16) * (o.s || 20), rnd(f, -0.16, 0.16) * (o.s || 20)]), k = o.k || 1, L = f.L, hot = o.hot || 0;
  f.flat(Z(pts), OB[0], { stroke: INK, sw: (o.ink ?? 2.2) * k });
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], d = norm(sub(b, a)); let nn = [-d[1], d[0]]; if (dot(nn, sub(lerp(a, b, 0.5), c)) < 0) nn = mul(nn, -1); const l = dot(nn, L) + rnd(f, -0.35, 0.35), t = l > 0.72 ? 4 : l > 0.36 ? 3 : l > -0.1 ? 2 : l > -0.6 ? 1 : 0; let col = OB[t]; if (o.ice) col = mix(col, '#a9bfd0', t > 2 ? 0.55 : 0.3); if (hot && t < 3) col = mix(col, '#5a1e0c', hot * 0.42);
    f.flat(Z([a, b, c]), col, { op: 1 });
    if (l > 0.3) f.line(Z([lerp(a, c, 0.08), lerp(b, c, 0.08)]), (l > 0.7 ? 2 : 1.3) * k, OB[5], { op: l > 0.7 ? 0.95 : 0.6 }); }
  // the ripples a blow leaves: arcs about one corner
  const p0 = pts[Math.floor(f.r() * n)], s = Math.max(...pts.map(p => E.len(sub(p, p0)))); clipDraw(f, Q.regionD(pts), () => { const a0 = Math.atan2(c[1] - p0[1], c[0] - p0[0]); for (let i = 1; i < 4; i++) { const r = s * (0.24 + i * 0.17); f.line([-0.5, -0.2, 0.15, 0.5].map(a => add(p0, [Math.cos(a0 + a) * r, Math.sin(a0 + a) * r])), 1 * k, i % 2 ? OB[4] : OB[0], { op: 0.55 }); }
    if (f.r() < (o.glint ?? 0.5)) { const g = lerp(c, pts[pts.reduce((b, p, i) => (dot(p, L) > dot(pts[b], L) ? i : b), 0)], 0.55), w = s * 0.14; f.flat(Z([add(g, [-w, w * 0.5]), add(g, [w * 0.5, -w * 0.8]), add(g, [w * 0.8, -w * 0.2]), add(g, [-w * 0.5, w])]), '#f4f9fd', { op: 0.9 }); } });
  if (o.chip !== false) for (let i = 0; i < 2; i++) { const j = Math.floor(f.r() * n), a = pts[j], b = pts[(j + 1) % n], q = lerp(a, b, rnd(f, 0.2, 0.8)), w = s * 0.07; f.flat(Z([add(q, mul(norm(sub(b, a)), -w)), lerp(q, c, 0.24), add(q, mul(norm(sub(b, a)), w))]), i ? OB[4] : OB[1], { op: 0.95 }); }
}
// cells of a region (points in unit square mapped by M): seeds spread, each cell cut by its neighbours, shrunk for the joint
function shards(f, region, n, o = {}) {
  const b = E.bbox(region), P_ = []; let g = 0; const min = Math.sqrt((b[2] - b[0]) * (b[3] - b[1]) / n) * 0.62; while (P_.length < n && g++ < 6000) { const p = [rnd(f, b[0], b[2]), rnd(f, b[1], b[3])]; if (Q.inside(region, p) && P_.every(q => E.len(sub(p, q)) > min)) P_.push(p); }
  const cutP = (poly, m, nn) => { const r = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], c = poly[(i + 1) % poly.length], da = dot(sub(a, m), nn), dc = dot(sub(c, m), nn); if (da <= 0) r.push(a); if ((da < 0) !== (dc < 0) && da !== dc) r.push(lerp(a, c, da / (da - dc))); } return r; };
  return P_.map(p => { let c = region.map(q => [q[0], q[1]]); for (const q of P_) if (q !== p && E.len(sub(p, q)) < min * 5) { const d = norm(sub(q, p)); c = cutP(c, add(lerp(p, q, 0.5), mul(d, -(o.gap ?? 2))), d); if (c.length < 3) break; } const r = []; for (const q of c) if (!r.length || E.len(sub(q, r[r.length - 1])) > 5) r.push(q); return { p, c: r }; }).filter(x => x.c.length > 2);
}
module.exports = { Q, E, INK, P, SFig, relief, hand, fist, head, split2, dense, clipDraw, edges, split, side, T, OB, Z, dot, rnd, cap, el, fo, bend, tools, flake, shards };
