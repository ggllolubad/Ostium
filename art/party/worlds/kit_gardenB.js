// The Blighted Garden, second half (2026-12-23): deer, coral, shelf fungus, mycelium, galls, drawn once for all of its beasts.
// Everything draws into the current bone, facing right, light from the upper right. Built on kit_barrow2.js.
//   hart()    a deer from its real skeleton, in units of a hundredth of its height at the withers (x forward from the point of the rump, y up)
//   growth()  many branches with ONE outline: ink under all of them, then the bodies, then the light. coral(): the branches of a coral fungus
//   fan()     a shelf fungus seen from in front and above, banded, its lip with thickness; reef(): a stack of them, small over large
//   cords()   mycelium: white threads that run under the hide and out over it; gall(): a truffle-shaped swelling; tear(): a split in hide
'use strict';
const B = require('./kit_barrow2');
const { G, W3, E, INK, F2, F3, V2, pal, clip, split, side, form } = B;
const { add, sub, mul, lerp, rot, mix, ell, frame, norm } = E;
const rnd = (f, a, b) => a + (b - a) * f.r();
const fig = (seed, o = {}, k = 1) => B.fig(seed, Object.assign({ shadowTint: '#1d1722', mud: '#1b1517', grimeY: 99999 }, o), k);
const FC = { pink: ['#a8788a', '#dcb8bd'], lilac: ['#86799c', '#c7bcd4'], yel: ['#aa9d64', '#e2d8a4'], bone: ['#a79c86', '#e0d6bd'], brown: ['#74604c', '#c0aa88'] };
const fo = (f, l, w, c, o) => V2.fold(f, l, w, c, o);
const wob = (f, q, r) => q.map(p => [p[0] + (f.r() - 0.5) * r, p[1] + (f.r() - 0.5) * r, p[2] || 0]);

// ---- branches with one outline. L: [{ pts, w: half widths, c: palette }]; each keeps its light on the upper right. o.ink, o.grain, o.tip (paler ends)
function growth(f, L, P, o = {}) {
  const k = o.ink ?? 2, Rs = L.map(b => ({ R: W3.rib(b.pts, b.w, b.st || 7), P: b.c || P, b }));
  const band = (R, e = 0) => { const n = Math.max(6, Math.round(R.L / 9)), a = R.edge(0, 1, 1, n), z = R.edge(0, 1, -1, n), t = R.at(1); void e; return [...a, add(t.p, mul(t.d, Math.max(0.6, t.w * 0.9))), ...z.reverse()]; };
  if (o.cast) for (const { R } of Rs) f.flat(band(R).map(p => add(p, [-3, 5])), '#0b0809', { op: 0.32 });
  for (const { R } of Rs) f.flat(band(R), INK, { stroke: INK, sw: k * 2 });
  for (const { R, P: c } of Rs) f.flat(band(R), c.c);
  for (const { R, P: c, b } of Rs) { const l = f.L, m = Math.max(4, Math.round(R.L / 14)), D = u => { const q = R.at(u); return (q.n[0] * l[0] + q.n[1] * l[1]) > 0 ? -1 : 1; }; const s = D(0.5);
    f.flat(R.band(0, 1, s * 0.96, s * 0.1, m), c.d, { op: 0.85 }); f.flat(R.band(0, 1, s * 0.96, s * 0.55, m), c.dd, { op: 0.6 });
    f.stroke(R.edge(0.06, 0.94, -s * 0.5, m), Math.max(1, R.at(0.4).w * 0.42), c.l, { op: 0.75 });
    const g = Math.round(R.L * R.at(0.4).w / (o.grain || 90)); for (let i = 0; i < g; i++) { const u = rnd(f, 0.02, 0.92), v = rnd(f, -0.85, 0.85), z = rnd(f, 5, 15) / R.L * (o.gl || 1); f.line([R.on(u, v), R.on(u + z * 0.5, v + rnd(f, -0.12, 0.12)), R.on(u + z, v)], o.gw || 1.2, i % 3 ? c.dd : c.l, { op: 0.6 }); }
    if (o.tip && b.end !== false) { f.flat([...R.edge(0.72, 1, 0.9, 6), ...R.edge(0.78, 1, -0.9, 6).reverse()], o.tip, { op: 0.8 }); f.line(R.edge(0.8, 0.98, -s * 0.4, 4), 1.4, '#fff6ea', { op: 0.7 }); } }
  return Rs.map(q => q.R);
}
// the branches of a coral fungus from p toward a: l how long the first piece, w its half width, d how often it forks. It climbs: every fork turns up again
function coral(f, p, a, l, w, d, o = {}, out = []) {
  const up = o.up ?? -Math.PI / 2, e0 = a + rnd(f, -0.12, 0.12), m = add(p, rot([l * 0.5, l * rnd(f, -0.08, 0.08)], e0)), e = add(p, rot([l, 0], e0 + (up - e0) * 0.14)), last = d <= 0, w1 = last ? Math.max(1.1, w * 0.28) : w * 0.74;
  out.push({ pts: [sub(p, rot([w * 0.7, 0], e0)), m, e], w: [w, w * 0.84, w1], end: last }); if (last) return out;
  const n = f.r() < (o.three ?? 0.34) ? 3 : 2, sp = o.sp ?? 0.5; for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * (n === 3 ? 0.8 : 1), a1 = e0 + (up - e0) * 0.24 + t * sp * rnd(f, 0.8, 1.35) * 1.3; coral(f, e, a1, l * rnd(f, 0.62, 0.92) * (n === 3 && i === 1 ? 1.12 : 1), w1 * rnd(f, 0.72, 0.95), d - 1 - (f.r() < (o.stop ?? 0.16) && d > 1 ? 1 : 0), o, out); }
  return out;
}
// ---- a shelf fungus from in front and above: c its root, a the way it reaches, s how far. (from the Midden Sow's ridge, in the garden's colours)
function fan(f, c, a, s, k = 1, o = {}) {
  const [c0, lip] = o.c || FC[['pink', 'lilac', 'yel', 'bone'][Math.floor(f.r() * 4)]], n = 14, w = 1.25 * k, ph = f.r() * 6, lb = o.lobes ?? 3 + Math.floor(f.r() * 3), sq = o.sq ?? rnd(f, 0.62, 0.8), F = frame(c, a, s), rr = Array.from({ length: n + 1 }, () => rnd(f, 0.96, 1.05)), dk = '#1b1420';
  const arc = r => Array.from({ length: n + 1 }, (_, i) => { const t = -w + 2 * w * i / n, z = r * (1 + 0.075 * Math.sin(t * lb * 2 + ph)) * rr[i]; return [Math.cos(t) * z * sq + 0.02, Math.sin(t) * z]; });
  const d = rot([0, o.th ?? 0.17], -a), root = [[-0.12, -0.3], [-0.12, 0.3]], out = [root[0], ...arc(1), root[1]], low = [root[0], ...arc(1).map(q => add(q, d)), root[1]];
  if (o.cast !== false) f.flat(F(low).map(q => add(q, [-s * 0.05, s * 0.17])), '#0d0a0c', { op: 0.42 }); f.flat(F(low), lip, { stroke: INK, sw: Math.max(2, s * 0.034) });
  clip(f, F(low), () => { for (let i = 0; i <= n * 2; i++) { const q = arc(1)[Math.floor(i / 2)], z = lerp(q, arc(1)[Math.min(n, Math.floor(i / 2) + 1)], (i % 2) / 2); f.line(F([z, add(z, mul(d, 1.2))]), 1.2, '#4b3a42', { op: 0.55 }); } f.flat(F([root[0], ...arc(1).slice(0, 8).map(q => add(q, mul(d, 0.5))), [0, 0]]), '#4b3a42', { op: 0.25 }); });
  form(f, F(out), { fill: c0, shadow: mix(c0, dk, 0.6), light: mix(c0, '#fff0e0', 0.4), shade: 0.12, maxShade: 8, inkW: 1.6, inkHeavy: 2.8, hatch: false, cast: false }, () => {
    for (const [r, col, wd, op] of [[0.93, lip, 0.07, 0.8], [0.8, mix(c0, dk, 0.5), 0.085, 0.65], [0.66, mix(c0, '#fff0e0', 0.35), 0.07, 0.6], [0.53, mix(c0, dk, 0.55), 0.09, 0.65], [0.38, mix(c0, '#5a4a5a', 0.5), 0.1, 0.6]]) f.line(F(arc(r)), s * wd, col, { op }); f.flat(F([[-0.3, -0.5], [0.1, -0.42], [0.24, 0], [0.1, 0.42], [-0.3, 0.5]]), '#17110f', { op: 0.6 }); for (let i = 0; i < 10; i++) { const t = rnd(f, -w, w) * 0.9; f.line(F([[Math.cos(t) * 0.3 * sq, Math.sin(t) * 0.3], [Math.cos(t) * 0.9 * sq, Math.sin(t) * 0.9]]), 1.2, i % 2 ? '#1c1418' : lip, { op: 0.4 }); } });
}
// ---- mycelium: a cord along pts, white, a little raised, that feeds thin roots into the hide on both sides. w its width at the start
function cords(f, L, o = {}) {
  const col = o.col || '#d9d0c4', dk = o.dk || '#3a2c30'; for (const [pts, w] of L) { const C0 = F2.spline(pts, 5), a0 = f.r() * 6, C = C0.map((p, i) => { const d = norm(sub(C0[Math.min(C0.length - 1, i + 1)], C0[Math.max(0, i - 1)])), z = w * 0.5 * Math.sin(i * 0.9 + a0); return add(p, [-d[1] * z, d[0] * z]); }), n = C.length; const pt = i => C[Math.max(0, Math.min(n - 1, i))];
    for (let i = 2; i < n - 1; i += o.every || 3) { const d = norm(sub(pt(i + 1), pt(i - 1))), s = f.r() < 0.5 ? 1 : -1, q = [-d[1] * s, d[0] * s], t = 1 - i / n * 0.6, l = w * rnd(f, 1.2, o.reach ?? 3.4) * t, e = add(pt(i), add(mul(q, l), mul(d, l * rnd(f, 0.6, 1.8)))), m = add(lerp(pt(i), e, 0.5), mul(d, -l * 0.14)); f.stroke([pt(i), m, e].map(z => add(z, [-1, 2])), w * 0.6 * t, dk, { op: 0.5 }); f.stroke([pt(i), m, e], w * 0.5 * t, col, { op: 0.85 }); if (f.r() < 0.5) { const e2 = add(m, add(mul(q, l * 0.3), mul(d, -l * 0.7))); f.stroke([m, e2], w * 0.32 * t, col, { op: 0.8 }); } }
    const wd = i => w * (1 - 0.75 * i / n) * Math.min(1, 0.2 + i / 5) / 2, S = s => C.map((p, i) => { const d = norm(sub(pt(i + 1), pt(i - 1))); return add(p, mul([-d[1], d[0]], s * wd(i) * (1 + 0.24 * Math.sin(i * 1.9)))); }), b = [...S(1), ...S(-1).reverse()]; f.flat(b.map(z => add(z, [-1.5, 3.4])), dk, { op: 0.6 }); f.flat(b, col, { stroke: INK, sw: Math.max(1, w * 0.13) }); f.line(C.slice(1, -2).map((p, i) => add(p, [-wd(i) * 0.3, wd(i) * 0.5])), Math.max(0.8, w * 0.2), '#8c7f7c', { op: 0.8 }); }
}
// ---- a gall the shape of a truffle: lumpy, cracked into plates, wet on one side
function gall(f, c, r, P, o = {}) {
  const n = 11, a0 = f.r() * 6, q = Array.from({ length: n }, (_, i) => { const t = i / n * 6.283, z = r * (0.9 + 0.13 * Math.sin(t * 3 + a0) + rnd(f, -0.07, 0.07)); return add(c, [Math.cos(t) * z * (o.sx || 1.08), Math.sin(t) * z * 0.92]); });
  f.flat(q.map(p => add(lerp(c, p, 1.18), [-r * 0.08, r * 0.1])), P.dd, { op: 0.5 });
  form(f, q, B.SK(f, P, { inkW: Math.max(1.4, r * 0.05), inkHeavy: Math.max(2.4, r * 0.1), shade: 0.1, cast: true, castOp: 0.4 }), () => {
    f.flat([[-1.3, -0.1], [-0.5, 0.1], [0.1, 0.45], [0.8, 0.5], [1.3, 0.3], [1.2, 1.3], [-1.3, 1.3]].map(z => add(c, mul(z, r))), P.d, { op: 0.85 }); f.flat([[-1.3, 0.3], [-0.5, 0.5], [0.2, 0.78], [1, 0.8], [1, 1.3], [-1.3, 1.3]].map(z => add(c, mul(z, r))), P.dd, { op: 0.6 });
    for (let i = 0; i < r * 0.5; i++) { const t = f.r() * 6.283, z = Math.sqrt(f.r()) * 0.85 * r, p = add(c, [Math.cos(t) * z, Math.sin(t) * z * 0.9]), l = r * rnd(f, 0.12, 0.3), b = rnd(f, 0, 3.1); f.line([p, add(p, rot([l * 0.5, l * 0.2], b)), add(p, rot([l, 0], b))], Math.max(1, r * 0.035), i % 3 ? P.dd : P.l, { op: 0.7 }); }
    f.flat([[0.1, -0.7], [0.5, -0.62], [0.68, -0.24], [0.4, -0.3], [0.16, -0.46]].map(z => add(c, mul(z, r))), P.l, { op: 0.9 }); });
}
// ---- a split in the hide along a centre line: the hide's two lips rolled back, dark inside, what is in it drawn by inside(R). Returns the rib
function tear(f, pts, w, H, inside, o = {}) {
  const R = W3.rib(pts, w, 8), n = Math.max(8, Math.round(R.L / 16)), E1 = s => Array.from({ length: n + 1 }, (_, i) => [...R.on(i / n, s * (i % 2 ? rnd(f, 0.72, 0.95) : rnd(f, 1.0, 1.25))), i % 2 ? 0 : 1]), a = E1(1), z = E1(-1), q = [...a, ...z.slice().reverse()];
  f.flat(q.map(p => [p[0] - 2, p[1] + 3, p[2]]), INK, { stroke: INK, sw: 5 }); f.flat(q, o.fill || '#33181f'); clip(f, q, () => { f.flat(R.band(0, 1, 1.3, 0.35), '#0e080b', { op: 0.75 }); for (let i = 0; i < R.L / 12; i++) { const u = f.r(); f.stroke([R.on(u, 1), R.on(u + 0.01, 0.2), R.on(u, -1)], 2.4, i % 2 ? '#0e080b' : '#7c4550', { op: 0.55 }); } if (inside) inside(R); });
  for (const [e, s] of [[a, 1], [z, -1]]) { const m = e.map((p, i) => add(p, mul(R.at(i / n).n, s * (o.lip || 6) * rnd(f, 0.7, 1.3)))); const l = [...e, ...m.reverse()]; f.flat(l, H.l, { stroke: INK, sw: 1.5 }); f.flat([...e, ...e.slice().reverse().map((p, i) => add(p, mul(R.at(1 - i / n).n, s * 2.4)))], '#8a4a50', { op: 0.8 }); }
  return R;
}
// ---- loam under a beast: contact shadow, clods, fallen petals, blades of dead grass. c its middle, rx its reach
function loam(f, c, rx, ry = 13, o = {}) {
  const k = o.k || 1, R = (a, b) => rnd(f, a, b);
  f.flat(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.283; return [c[0] + Math.cos(a) * rx * R(0.88, 1.1), c[1] + Math.sin(a) * ry * R(0.7, 1.1)]; }), '#0d090b', { op: 0.45 }); f.flat(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283; return [c[0] + Math.cos(a) * rx * 0.84 * R(0.9, 1.08), c[1] - 1 + Math.sin(a) * ry * 0.66 * R(0.8, 1.15)]; }), '#1b1416', { op: 0.85 });
  for (let i = 0; i < (o.n ?? 22); i++) { const x = c[0] + R(-0.96, 0.96) * rx, y = c[1] + R(-0.5, 0.6) * ry, w = R(5, 15) * k; f.flat([[x - w * 0.7, y + 2 * k, 1], [x - w * 0.5, y - w * 0.36], [x + w * 0.1, y - w * 0.5], [x + w * 0.6, y - w * 0.14], [x + w * 0.8, y + 2 * k, 1]], ['#34282a', '#453539', '#291f22'][i % 3], { stroke: INK, sw: 1.3 * k }); f.stroke([[x - w * 0.3, y - w * 0.28], [x + w * 0.1, y - w * 0.4], [x + w * 0.5, y - w * 0.1]], 1.5 * k, '#7d676a', { op: 0.7 }); }
  for (let i = 0; i < (o.petals ?? 16); i++) { const x = c[0] + R(-1, 1) * rx, y = c[1] + R(-0.6, 0.6) * ry, w = R(3, 7) * k; f.flat(frame([x, y], R(-0.5, 0.5), w)([[-1, 0, 1], [-0.2, -0.45], [0.8, -0.3], [1, 0.1], [0.2, 0.4]]), ['#b98a98', '#9a8cb0', '#c2b67c', '#7d5a68'][i % 4], { stroke: INK, sw: 1 * k }); }
  for (let i = 0; i < (o.grass ?? 24); i++) { const x = c[0] + R(-1, 1) * rx, y = c[1] + R(-0.3, 0.7) * ry, l = R(10, 26) * k, b = R(-10, 10) * k; f.stroke([[x, y], [x + b * 0.3, y - l * 0.6], [x + b, y - l]], 2.8 * k, i % 3 ? '#454031' : '#86805a'); }
}
// HAIR that belongs to the hide it grows from: each lock is the hide's own colour and has no line at its root, only round its tip; dark between
function hair(f, list, dir, len, col, o = {}) {
  for (const p of list) { const c = col(p), a = dir(p) + (f.r() - 0.5) * (o.mess ?? 0.4), l = len(p) * rnd(f, 0.6, 1.3), h = l * (o.w ?? 0.3) * rnd(f, 0.7, 1.2), b = ((f.r() - 0.5) * 0.3 + (o.bow || 0)) * l, F = q => add(p, rot(q, a)), A = [F([-l * 0.25, -h * 0.5]), F([l * 0.25, -h * 0.62 + b * 0.2]), F([l * 0.66, -h * 0.34 + b * 0.6]), [...F([l, b]), 1]], Z = [F([l * 0.6, h * 0.36 + b * 0.55]), F([l * 0.22, h * 0.6 + b * 0.2]), F([-l * 0.25, h * 0.5])];
    f.flat([...A, ...Z], f.r() < 0.4 ? mix(c.c, c.d, 0.6) : c.c); f.stroke([F([-l * 0.1, h * 0.1]), F([l * 0.4, h * 0.16 + b * 0.35]), F([l * 0.86, b * 0.85])], h * 0.42, c.dd, { op: 0.5 }); f.stroke([F([0, -h * 0.26]), F([l * 0.4, -h * 0.3 + b * 0.3]), F([l * 0.8, -h * 0.06 + b * 0.8])], h * 0.24, c.l, { op: 0.6 });
    f.line([F([l * rnd(f, 0.2, 0.5), -h * 0.52 + b * 0.35]), F([l * 0.7, -h * 0.3 + b * 0.62]), F([l, b])], o.sw ?? 1.5, o.ink || INK); f.line([F([l, b]), F([l * 0.6, h * 0.36 + b * 0.55]), F([l * rnd(f, 0.1, 0.4), h * 0.56 + b * 0.3])], (o.sw ?? 1.5) * 1.2, o.ink || INK); }
}
// a WOMAN'S eye grown where it should not be. r half its width; o.k how far open (0..1), o.look [-1..1, -1..1], o.lash, lids in o.lid / lidD / lidL
function eyeH(f, c, r, a, o = {}) {
  const F = frame(c, a, r), k = o.k ?? 0.8, L = o.lid || '#c9b3b0', D = o.lidD || '#5d4650', H = o.lidL || '#f0dcd2', lk = o.look || [0.1, 0], up = -0.62 * k, w = Math.max(1.2, r * 0.07);
  f.flat(F([[-1.5, 0.1], [-0.9, -0.62], [0, -0.95], [0.9, -0.66], [1.46, -0.02], [0.8, 0.56], [-0.1, 0.72], [-0.9, 0.5]]), D, { op: 0.55 });
  const op = [[-1.12, 0.12, 1], [-0.7, up * 0.7], [0, up], [0.66, up * 0.8], [1.16, -0.04, 1], [0.6, 0.34], [0, 0.42], [-0.6, 0.34]];
  f.flat(F(op), o.white || '#cfc6b6', { stroke: INK, sw: w }); clip(f, F(op), () => { f.flat(F([[-1.3, -0.8], [1.3, -0.8], [1.2, up * 0.35], [0, up * 0.42], [-1.2, up * 0.2]]), '#5f5560', { op: 0.6 }); const q = [lk[0] * 0.4, -0.08 + lk[1] * 0.2]; f.flat(F(ell(q, 0.44, 0.44, 0, 14)), o.c || '#7a7240', { stroke: INK, sw: w }); f.flat(F(ell([q[0], q[1] + 0.12], 0.3, 0.22, 0, 10)), mix(o.c || '#7a7240', '#f0e8c0', 0.45), { op: 0.7 }); f.flat(F(ell(q, 0.19, 0.2, 0, 10)), '#0a080b'); f.flat(F([[-1.12, 0.12], [-0.98, -0.04], [-0.84, 0.1], [-0.96, 0.22]]), '#b0767a'); });
  f.flat(F(ell([lk[0] * 0.4 + 0.15, -0.2], 0.09, 0.08, 0, 6)), '#fff'); 
  f.flat(F([[-1.3, 0.14], [-0.86, -0.56], [0, -0.86], [0.84, -0.6], [1.34, -0.04], [0.66, up * 0.8 - 0.02], [0, up - 0.03], [-0.7, up * 0.7 - 0.02]]), L, { stroke: D, sw: w * 0.8 }); f.stroke(F([[-0.7, up * 0.7 - 0.2], [0, up - 0.17], [0.7, up * 0.8 - 0.14]]), r * 0.09, H, { op: 0.8 });
  f.flat(F([[-1.12, 0.12], [-0.6, 0.35], [0, 0.43], [0.6, 0.35], [1.16, -0.02], [0.7, 0.52], [0, 0.6], [-0.7, 0.5]]), L, { stroke: D, sw: w * 0.8 }); f.stroke(F([[-1.16, 0.12], [-0.7, up * 0.7], [0, up], [0.66, up * 0.8], [1.3, -0.1]]), r * 0.15, INK);
  if (o.lash !== false) for (let i = 0; i < 6; i++) { const t = -0.5 + i * 0.32, y = up * (1 - Math.abs(t) * 0.24); f.line(F([[t, y], [t + 0.04 + t * 0.1, y - 0.14], [t + 0.16 + t * 0.24, y - 0.24 - 0.1 * (i % 2)]]), Math.max(1.1, r * 0.055), INK); }
}
// the ring at an antler's foot: its near half only, beads in two rows; the beam stands in it. Draw it after the beam. P0 middle, s scale (72 wide at 1)
function burr(f, P0, pl, s = 1) {
  const A = (r, d) => Array.from({ length: 11 }, (_, i) => { const t = i / 10 * 2 - 1; return add(P0, mul([t * r, Math.sqrt(1 - t * t * 0.96) * 11 + d], s)); }), b = [...A(34, -6), ...A(38, 15).reverse()]; form(f, b, { fill: pl.c, shadow: pl.d, light: pl.l, shade: 0.3, maxShade: 7 * s, inkW: 2 * Math.max(0.7, s), inkHeavy: 3.8 * Math.max(0.7, s), hatch: false });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9 + r; i++) { const t = ((i + 0.5) / (9 + r) * 2 - 1) * 0.97, q = add(P0, mul([t * (35 + r * 2), Math.sqrt(1 - t * t * 0.96) * 11 - 1 + r * 10 + rnd(f, -1, 1)], s)); f.flat(wob(f, ell(q, rnd(f, 3.6, 5.6) * s, rnd(f, 3.4, 5.6) * s, 0, 7), 1.6 * s), i % 3 ? pl.c : mix(pl.c, pl.d, 0.5), { stroke: INK, sw: 1.4 * Math.max(0.7, s) }); f.flat(ell(add(q, [1.4 * s, -1.6 * s]), 1.8 * s, 1.5 * s, 0, 5), pl.l, { op: 0.9 }); }
}
// a colony of furred cushions in the garden's pastels, darker toward its foot. o.cols
function bloom(f, c, rx, ry, o = {}) {
  const cols = o.cols || ['#8d80a3', '#aa9fbb', '#c4bccb', '#6f6484', '#b99aa6'], n = o.n ?? Math.round(5 + rx * ry / 60), k = o.k ?? 1, L = Array.from({ length: n }, () => { const a = f.r() * 6.283, r = Math.pow(f.r(), 0.6); return [c[0] + Math.cos(a) * rx * r, c[1] + Math.sin(a) * ry * r, (1.15 - r * 0.7) * rnd(f, 3.4, 6.4) * k]; }).sort((a, b) => a[1] - b[1]);
  f.flat(Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283; return [c[0] + Math.cos(a) * rx * rnd(f, 0.85, 1.25), c[1] + Math.sin(a) * ry * rnd(f, 0.85, 1.25) + 1.5 * k]; }), '#2b2230', { op: 0.5 });
  L.forEach(([x, y, r], i) => { const col = cols[Math.floor(f.r() * cols.length)], q = Array.from({ length: 9 }, (_, j) => { const a = j / 9 * 6.283; return [x + Math.cos(a) * r * rnd(f, 0.9, 1.3), y + Math.sin(a) * r * rnd(f, 0.6, 0.9)]; });
    f.flat(q, col, { stroke: '#241c28', sw: 0.9 * k }); f.flat([[x - r * 0.9, y + r * 0.1], [x, y + r * 0.2], [x + r * 0.9, y + r * 0.1], [x + r * 0.4, y + r * 0.7], [x - r * 0.5, y + r * 0.7]], mix(col, '#1a1420', 0.55), { op: 0.65 });
    for (let j = 0; j < 6; j++) { const a = -2.8 + j * 0.5 + rnd(f, -0.15, 0.15), l = r * rnd(f, 1.15, 1.75); f.line([[x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.4], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.9]], 0.9 * k, j % 2 ? mix(col, '#fff4ea', 0.5) : mix(col, '#1a1420', 0.4)); }
    if (i % 5 === 1) { const e = [x + rnd(f, -3, 3) * k, y - r * 2.1]; f.line([[x, y - r * 0.5], e], 1 * k, '#d6cdd0'); f.flat(ell(e, 1.6 * k, 1.4 * k, 0, 6), '#e3d9b0', { stroke: '#241c28', sw: 0.6 * k }); } });
}
// moss in the garden's near-black greens, a few lilac cushions in it
const MOSS = ['#39402c', '#50573a', '#6c7048', '#8d8a78'];

// ======================================================================= A LADY'S HEAD
// a long quiet face, nearly in profile, facing right, lit from in front. HC its middle, a its tilt, H its height; P palette with lip and warm.
// o.eye 'shut' | 'half'; o.smile 0..1 how far the corner of the mouth goes up; o.part: lips apart; o.swell: the near cheek swollen (0..1); o.inFace(FL, hf)
function maid(f, HC, a, H, P, o = {}) {
  const hf = frame(HC, a, H), k = H / 200, FL = (p, c, op = 1) => f.flat(hf(p), c, { op }), LN = (p, w, c = INK, op = 1) => f.line(hf(p), w * k, c, { op }), ST = (p, w, c = INK, op = 1) => f.stroke(hf(p), w * k, c, { op }), sw = (o.swell || 0) * 0.03, sm = (o.smile ?? 0.5) * 0.022;
  const face = [[-0.2, -0.42], [0, -0.52], [0.16, -0.5], [0.27, -0.4], [0.314, -0.25], [0.316, -0.17], [0.29, -0.095], [0.3, 0.0], [0.312, 0.08], [0.302, 0.16], [0.299, 0.2], [0.32, 0.243], [0.305, 0.27], [0.317, 0.298], [0.296, 0.33], [0.306, 0.375], [0.292, 0.426], [0.243, 0.46], [0.17, 0.452], [0.06, 0.39 + sw], [-0.07, 0.275 + sw], [-0.16, 0.15 + sw], [-0.22, 0.0], [-0.3, -0.15]];
  form(f, hf(face), { fill: P.c, shadow: P.d, light: P.l, shade: 0, inkW: 0, inkHeavy: 0, hatch: false, tex: (o.tex || 'mottle') + f.o.seed, texOp: o.texOp ?? 0.2, hi: 0, cast: false }, () => {
    // planes: temple, orbit, under the cheekbone, under the jaw; brow, cheekbone and chin catch the light
    FL([[-0.34, -0.3], [-0.1, -0.34], [-0.05, -0.16], [-0.09, 0.02], [-0.05, 0.16], [0.03, 0.27], [0.13, 0.36], [0.2, 0.41], [0.27, 0.45], [0.2, 0.52], [-0.4, 0.4]], P.d, 0.75); FL([[-0.34, -0.2], [-0.17, -0.2], [-0.15, 0.02], [-0.08, 0.2], [0.05, 0.33], [0.17, 0.42], [0.24, 0.47], [0.1, 0.52], [-0.4, 0.4]], P.dd, 0.4);
    FL([[0.03, -0.07], [0.06, -0.14], [0.15, -0.16], [0.25, -0.13], [0.262, -0.04], [0.23, 0.01], [0.12, 0.024], [0.05, -0.008]], P.d, 0.6); FL([[0.05, 0.16], [0.13, 0.13], [0.2, 0.17], [0.2, 0.24], [0.14, 0.3], [0.07, 0.26]], P.d, 0.45);
    FL([[0.02, -0.44], [0.16, -0.45], [0.26, -0.33], [0.28, -0.22], [0.18, -0.2], [0.06, -0.26]], P.l, 0.55); FL([[0.02, 0.05], [0.1, 0.03], [0.2, 0.05], [0.22, 0.09], [0.13, 0.115], [0.04, 0.1]], P.l, 0.7); FL([[0.23, 0.36], [0.28, 0.355], [0.292, 0.4], [0.25, 0.43], [0.21, 0.4]], P.l, 0.55);
    FL([[0.04, 0.07], [0.15, 0.05], [0.2, 0.1], [0.12, 0.15], [0.04, 0.13]], P.warm || '#a86a70', 0.22); if (o.inFace) o.inFace(FL, hf); });
  // nose: a narrow lit bridge, a small tip, one wing
  const nose = [[0.268, -0.1], [0.296, -0.1], [0.32, -0.03], [0.344, 0.03], [0.37, 0.083], [0.38, 0.108], [0.366, 0.132], [0.332, 0.142], [0.29, 0.152], [0.256, 0.146], [0.246, 0.12], [0.262, 0.07], [0.27, 0.0]];
  form(f, hf(nose), { fill: mix(P.c, P.l, 0.35), shadow: P.d, light: P.l, shade: 0, inkW: 0, inkHeavy: 0, hatch: false, hi: 0, cast: false }, () => { FL([[0.24, 0.128], [0.3, 0.128], [0.38, 0.118], [0.38, 0.17], [0.24, 0.17]], P.d, 0.8); FL([[0.255, -0.1], [0.276, -0.1], [0.284, 0.0], [0.274, 0.08], [0.25, 0.1]], P.d, 0.5); });
  LN([[0.294, -0.1], [0.32, -0.03], [0.344, 0.03], [0.37, 0.083], [0.38, 0.108], [0.366, 0.132], [0.332, 0.142], [0.306, 0.148]], 2.6); LN([[0.262, 0.078], [0.244, 0.104], [0.247, 0.138], [0.272, 0.15]], 1.7, INK, 0.9); FL([[0.284, 0.146], [0.3, 0.132], [0.324, 0.134], [0.33, 0.143], [0.306, 0.15]], '#1c1012'); LN([[0.264, -0.06], [0.272, 0.0], [0.266, 0.05]], 1, INK, 0.4);
  // the eye: a full lid; its line sags, the lashes lie on the cheek
  const e = o.eye === 'half' ? 1 : 0; if (e) { const b = [[0.056, -0.03], [0.1, -0.052], [0.15, -0.056], [0.196, -0.044], [0.212, -0.024], [0.16, -0.008], [0.1, -0.008]]; FL(b, '#cfc3b8'); FL(ell([0.156, -0.032], 0.024, 0.024, 0, 12), o.iris || '#6a6f52'); FL(ell([0.157, -0.032], 0.011, 0.013, 0, 9), '#0c0809'); FL([[0.05, -0.06], [0.22, -0.07], [0.21, -0.04], [0.15, -0.046], [0.08, -0.036]], '#33222a', 0.6); FL(ell([0.147, -0.04], 0.006, 0.006, 0, 6), '#fff'); }
  const lid = e ? [[0.042, -0.03], [0.07, -0.082], [0.14, -0.104], [0.206, -0.084], [0.224, -0.028], [0.196, -0.05], [0.15, -0.062], [0.1, -0.058], [0.06, -0.036]] : [[0.042, -0.03], [0.07, -0.082], [0.14, -0.104], [0.206, -0.084], [0.224, -0.03], [0.19, -0.004], [0.14, 0.004], [0.09, -0.004]];
  FL(lid, mix(P.c, P.warm || '#a86a70', 0.16)); FL([[0.09, -0.074], [0.14, -0.09], [0.19, -0.074], [0.19, -0.05], [0.14, -0.056], [0.096, -0.05]], P.l, 0.6); LN([[0.034, -0.04], [0.066, -0.092], [0.14, -0.114], [0.212, -0.092]], 1.3, INK, 0.75);
  const ln = e ? [[0.036, -0.022], [0.066, -0.044], [0.104, -0.06], [0.152, -0.064], [0.2, -0.052], [0.224, -0.026]] : [[0.034, -0.032], [0.066, -0.012], [0.106, 0.002], [0.15, 0.006], [0.196, -0.006], [0.226, -0.034]]; ST(ln, 3.6);
  for (let i = 0; i < 7; i++) { const t = i / 6, p = lerp(ln[Math.min(4, Math.floor(t * 5))], ln[Math.min(4, Math.floor(t * 5)) + 1], t * 5 - Math.min(4, Math.floor(t * 5))); LN(e ? [p, add(p, [-0.012 + t * 0.03, -0.022])] : [p, add(p, [-0.014 + t * 0.026, 0.02]), add(p, [-0.022 + t * 0.05, 0.03])], 1.3); } LN([[0.07, 0.03], [0.12, 0.044], [0.18, 0.034]], 1.1, P.dd, 0.55);
  ST([[-0.02, -0.142], [0.05, -0.19], [0.13, -0.2], [0.2, -0.18], [0.244, -0.142]], 4.6, o.brow || P.dd); ST([[0.268, -0.14], [0.292, -0.168], [0.314, -0.176]], 4, o.brow || P.dd);
  // mouth
  const op = o.part || 0, c0 = [0.182, 0.268 - sm]; if (op) FL([c0, [0.22, 0.262], [0.27, 0.262], [0.306, 0.266], [0.3, 0.28 + op], [0.25, 0.286 + op], [0.21, 0.276]], '#241015');
  FL([c0, [0.224, 0.248], [0.262, 0.236], [0.288, 0.242], [0.306, 0.236], [0.322, 0.25], [0.31, 0.266], [0.26, 0.264], [0.22, 0.266]], mix(P.lip || '#8f565c', P.dd, 0.2)); const y = op; FL([[c0[0] + 0.012, c0[1] + 0.004], [0.23, 0.27 + y], [0.31, 0.268 + y], [0.316, 0.29 + y], [0.29, 0.31 + y], [0.24, 0.304 + y], [0.206, 0.286 + y * 0.6]], P.lip || '#8f565c'); FL([[0.24, 0.28 + y], [0.29, 0.276 + y], [0.3, 0.288 + y], [0.27, 0.297 + y]], P.l, 0.45);
  ST([add(c0, [-0.014, -0.006]), c0, [0.222, 0.266], [0.262, 0.265], [0.314, 0.266]], op ? 2 : 2.6); LN([[0.222, 0.326 + y], [0.262, 0.332 + y], [0.292, 0.326 + y]], 1.3, P.dd, 0.7); LN([add(c0, [-0.03, -0.03]), add(c0, [-0.022, 0.0]), add(c0, [-0.03, 0.026])], 1.2, P.dd, 0.6);
  LN([[0.16, -0.5], [0.27, -0.4], [0.314, -0.25], [0.316, -0.17], [0.292, -0.1]], 2.4); LN([[0.302, 0.156], [0.299, 0.2], [0.32, 0.243], [0.305, 0.27], [0.317, 0.298], [0.296, 0.33], [0.306, 0.375], [0.292, 0.426], [0.243, 0.46], [0.17, 0.452], [0.06, 0.39 + sw]], 2.8); LN([[0.12, 0.424 + sw], [0.06, 0.39 + sw], [-0.07, 0.275 + sw], [-0.15, 0.16 + sw]], 3.4);
  return { hf, FL, LN, ST, k };
}
// a bare HAND made of its fingers: F its frame (px), palm outline, edges: which runs of it are free (inked), fingers [{ p: points root to tip, w: half widths, nail, ring }] far ones first.
// o.creases: lines on the palm. Each finger has its own joints, light and dark
function digits(f, F, palm, edges, fingers, P, o = {}) {
  const sw = o.sw || 1.8, one = (g) => { const R = W3.rib(F(g.p), g.w, 8), t = R.at(1), b = [...R.edge(0, 1, 1, 16), add(t.p, add(mul(t.d, t.w * 0.75), mul(t.n, t.w * 0.55))), add(t.p, mul(t.d, t.w * 1.0)), add(t.p, add(mul(t.d, t.w * 0.75), mul(t.n, -t.w * 0.55))), ...R.edge(0, 1, -1, 16).reverse()], m = R.at(0.5), s = m.n[0] * f.L[0] + m.n[1] * f.L[1] > 0 ? 1 : -1;
    f.flat(b.map(q => add(q, [-3, 4])), '#120b0e', { op: 0.3 }); form(f, b, { fill: P.c, shadow: P.d, light: P.l, shade: 0, inkW: sw, inkHeavy: sw * 1.7, hatch: false, cast: false }, () => { f.flat(R.band(0, 1, -s * 0.1, -s * 1.4), P.d, { op: 0.8 }); f.flat(R.band(0, 1, -s * 0.6, -s * 1.4), P.dd, { op: 0.45 }); f.stroke(R.edge(0.08, 0.92, s * 0.42, 10), t.w * 0.7, P.l, { op: 0.75 });
      for (const u of g.j || [0.4, 0.68]) { f.stroke([R.on(u - 0.02, 0.8), R.on(u, 0), R.on(u - 0.02, -0.8)], sw * 1.1, P.dd, { op: 0.6 }); f.stroke([R.on(u + 0.03, 0.6), R.on(u + 0.045, 0), R.on(u + 0.03, -0.6)], sw * 0.8, P.dd, { op: 0.45 }); if (P.warm) f.flat(R.band(u - 0.06, u + 0.06, 0.9, -0.9, 4), P.warm, { op: 0.22 }); }
      if (P.warm) f.flat(R.band(0.82, 1.1, 1.2, -1.2, 6), P.warm, { op: 0.3 }); });
    if (g.nail) { const n = v => R.on(v[0], v[1] * g.nail); f.flat([n([0.84, 0.15]), n([0.85, 0.85]), n([0.97, 0.9]), add(n([1, 0.7]), mul(t.d, t.w * 0.9)), n([0.97, 0.1])], P.nail || mix(P.l, '#8a7a5c', 0.35), { stroke: P.dd, sw: sw * 0.8 }); }
    if (g.ring) { const u = g.ring; f.flat(R.band(u - 0.035, u + 0.035, 1.12, -1.12, 4), '#a8883e', { stroke: INK, sw: sw }); f.stroke([R.on(u, 0.7), R.on(u + 0.01, 0), R.on(u, -0.5)], sw, '#f0dc94', { op: 0.9 }); for (const d of [-0.05, 0.05]) f.stroke([R.on(u + d, 1.05), R.on(u + d * 1.3, 0), R.on(u + d, -1.05)], sw * 1.4, P.dd, { op: 0.6 }); } };
  for (const g of fingers.filter(z => !z.over)) one(g);
  form(f, F(palm), { fill: P.c, shadow: P.d, light: P.l, shade: 0, inkW: 0, inkHeavy: 0, hatch: false, cast: false }, () => { if (o.inPalm) o.inPalm(F); for (const c of o.creases || []) f.stroke(F(c), sw * 1.4, P.dd, { op: 0.65 }); });
  for (const e of edges) f.line(F(e), sw * 1.4, INK); for (const g of fingers.filter(z => z.over)) one(g);
}
// ---- WATTLE: stakes and withies woven through them, seen from the front, over a region x0..x1, y0..y1. o.gone(x, y) true where it has fallen out
function wattle(f, x0, x1, y0, y1, o = {}) {
  const st = [], k = o.k || 1, C = o.cols || ['#6e6048', '#5d5140', '#7d6d50', '#51463a']; for (let x = x0 + 20; x < x1; x += rnd(f, 62, 78) * k) st.push(x); const gone = o.gone || (() => false);
  for (const x of st) { const l = [[x, y0 - rnd(f, 14, 40) * k], [x + rnd(f, -4, 4), (y0 + y1) / 2], [x, y1]]; f.line(l, 21 * k, INK); f.line(l, 16 * k, '#54483a'); f.line(l.map(q => add(q, [4 * k, 0])), 3.6 * k, '#9a8763', { op: 0.8 }); f.flat(ell(l[0], 8 * k, 5 * k, 0, 8), '#a8946c', { stroke: INK, sw: 1.8 }); }
  let r = 0; for (let y = y0; y < y1; y += 17 * k, r++) for (let i = -1; i < st.length; i++) { const a = i < 0 ? x0 : st[i] - 34 * k, b = i + 1 < st.length ? st[i + 1] - 34 * k : x1, mx = i < 0 ? x0 : st[i]; void b; if (gone(mx, y) || f.r() < 0.05) continue; const over = (i + r + 40) % 2 === 0, e = Math.min(x1 + rnd(f, 0, 20), mx + 72 * k), dy = () => rnd(f, -2.5, 2.5) * k, col = C[Math.floor(f.r() * C.length)], dr = l => { f.line(l, 18 * k, INK); f.line(l, 13 * k, col); f.line(l.map(q => add(q, [0, -3.4 * k])), 3 * k, mix(col, '#efe0b8', 0.5), { op: 0.75 }); f.line(l.map(q => add(q, [0, 4 * k])), 3 * k, '#241d1b', { op: 0.6 }); };
    if (over) dr([[a, y + dy()], [mx, y - 3 * k], [e - 34 * k, y + dy()]]); else { if (a < mx - 12 * k) dr([[a, y + dy()], [mx - 10 * k, y + dy()]]); dr([[mx + 10 * k, y + dy()], [e - 34 * k, y + dy()]]); } }
}
// ---- oak BARK over a region: long broken ridges with dark between, each with its own light. flow(p) the way it runs; lit(p) 0..1
function oakBark(f, poly, flow, lit, P, o = {}) {
  const d = o.d || 24, S = G.seeds(f, poly, d, 0.8).filter(p => o.all || G.inside(p, poly)); clip(f, poly, () => { f.flat(poly, P.dd); for (const p of S) { const a = flow(p) + rnd(f, -0.12, 0.12), l = d * rnd(f, o.l0 ?? 1.3, o.l1 ?? 3.6), w = d * rnd(f, 0.26, 0.52), F = frame(p, a, 1), t = Math.max(0, Math.min(1, lit(p) + rnd(f, -0.14, 0.14))), c = t < 0.5 ? mix(P.d, P.c, t * 2) : mix(P.c, P.l, (t - 0.5) * 1.1);
    const q = [[-l, -w * rnd(f, 0.2, 0.7), 1], [-l * 0.5, -w * rnd(f, 0.7, 1)], [l * 0.1, -w * rnd(f, 0.75, 1.15)], [l * 0.6, -w * rnd(f, 0.6, 1)], [l * rnd(f, 0.86, 1), -w * rnd(f, 0.2, 0.6), 1], [l, w * rnd(f, 0.1, 0.6), 1], [l * 0.5, w * rnd(f, 0.6, 1)], [-l * 0.1, w * rnd(f, 0.8, 1.1)], [-l * 0.6, w * rnd(f, 0.6, 0.9)], [-l * rnd(f, 0.85, 1), w * rnd(f, 0.2, 0.6), 1]]; f.flat(F(q), c, { stroke: INK, sw: o.sw ?? 1.5 });
    const n = rot([0, -1], a), s = n[0] * f.L[0] + n[1] * f.L[1] > 0 ? -1 : 1; f.stroke(F([[-l * 0.7, s * w * 0.55], [0, s * w * 0.7], [l * 0.74, s * w * 0.5]]), w * 0.3, P.l, { op: 0.35 + t * 0.45 }); f.stroke(F([[-l * 0.8, -s * w * 0.5], [0, -s * w * 0.62], [l * 0.8, -s * w * 0.4]]), w * 0.42, P.dd, { op: 0.55 }); if (f.r() < 0.5) f.line(F([[-l * 0.4, -w * 0.1], [0, w * 0.14], [l * 0.3, -w * 0.06]]), 1.3, P.dd, { op: 0.8 }); } });
}
// a dead oak leaf: lobed, curled. from p along a, l long
function oakLeaf(f, p, a, l, c = '#7a6240') { const F = frame(p, a, l), q = [[0, -0.02], [0.14, -0.05], [0.2, -0.17], [0.32, -0.12], [0.42, -0.26], [0.56, -0.15], [0.7, -0.24], [0.8, -0.1], [1, 0.02], [0.82, 0.1], [0.68, 0.22], [0.58, 0.12], [0.44, 0.24], [0.34, 0.1], [0.2, 0.15], [0.14, 0.04], [0, 0.02]]; f.flat(F(q), c, { stroke: INK, sw: Math.max(1.2, l * 0.035) }); f.flat(F([[0.1, 0], [0.5, 0], [1, 0.02], [0.68, 0.22], [0.44, 0.24], [0.2, 0.14]]), mix(c, '#1c1410', 0.55), { op: 0.75 }); f.line(F([[-0.16, 0.03], [0.3, 0.0], [0.94, 0.02]]), Math.max(1.1, l * 0.03), mix(c, '#1c1410', 0.75)); for (const [x, y] of [[0.42, -0.2], [0.68, -0.18]]) f.line(F([[x - 0.16, 0], [x, y]]), 1, mix(c, '#f0dcae', 0.4), { op: 0.8 }); }

// ======================================================================= THE DEER
// o: u px a unit, x0, gy, pal, far, hoof, pen; sh: how far each foot stands from under it (units); hx, hw: leg stretch, thickness; neck: crest and
// under edges (units); body: outline changes; nap: how many coat strokes. Knee over the hoof in front, hock behind; cloven feet with dew claws.
function hart(f, o) {
  const u = o.u, P = o.pal, PF = o.far, w = o.pen || 1, tk = o.tk || 1, sh = Object.assign({ hn: 0, hf: 8, fn: 0, ff: -7 }, o.sh), FL = (p, c, op) => f.flat(p, c, { op });
  const U = (x, y, k) => k ? [o.x0 + x * u, o.gy - y * u, 1] : [o.x0 + x * u, o.gy - y * u], Q = l => l.map(z => U(...z));
  const DX = { hn: 0, hf: 6, fn: 0, ff: -4 }, C = { h: 7.2, f: 91.4 };   // the shank's own line, so it can be made thicker or thinner about it
  const J = { h1: [18, 84], h2: [30, 60], h3: [4, 34], f1: [99, 76], f2: [86, 56], f3: [91.4, 31] };
  const LG = k => (x, y, z) => { const s = sh[k] * Math.max(0, 60 - y) / 60, v = Math.max(0, Math.min(1, (y - 33) / 34)), c = C[k[0]] + (k[0] === 'h' ? (y > 33 ? (y - 33) * 0.36 : 0) : 0), xx = c + (x - c) * (y > 67 ? 1 : tk + (1 - tk) * v), dy = y < 16 ? (o.lift && o.lift[k] || 0) : 0, q = U(xx + DX[k] + s, y + dy); return z ? [...q, 1] : q; };
  const jt = (k, n) => LG(k)(...J[k[0] + n]);
  const nap = (poly, dir, n, c, op = 0.45, ln = 1) => { const b = E.bbox(poly); for (let i = 0; i < n; i++) { const p = [b[0] + f.r() * (b[2] - b[0]), b[1] + f.r() * (b[3] - b[1])]; if (!G.inside(p, poly)) continue; const a = dir(p) + rnd(f, -0.2, 0.2), l = rnd(f, 1.4, 3.4) * u * ln; f.stroke([p, add(p, rot([l * 0.5, 1.4], a)), add(p, rot([l, 0], a))], 2 * w, f.r() < 0.4 ? c.l : c.dd, { op }); } };
  const pc = c => ({ fill: c.c, shadow: c.d, light: c.l, shade: 0, inkW: 0, inkHeavy: 0, hatch: false, tex: 'mottle' + f.o.seed, texOp: o.texOp ?? 0.2, hi: 0 });
  // a cloven foot: far cleat, near cleat, both with a pointed toe; two dew claws behind
  const foot = (k, far) => { const L = LG(k), x = k[0] === 'h' ? 8.4 : 91.6, h = o.hoof, H = far ? { c: h.d, d: h.dd, dd: h.dd, l: h.c } : h; f.bone(`leg_${k}_3`);
    const cleat = (dx, m) => { const q = [L(x - 3 + dx, 8.6), L(x + 1.6 + dx, 9.4), L(x + 4.4 + dx, 5.8), L(x + 9 + dx, 0.9), L(x + 9.6 + dx, 0, 1), L(x - 3 + dx, 0, 1), L(x - 4 + dx, 3.6)]; form(f, q, { fill: H.c, shadow: H.d, light: H.l, shade: 0, inkW: 1.6 * w, inkHeavy: 3.4 * w, hatch: false, cast: false }, () => { FL([L(x - 6 + dx, 9), L(x - 0.6 + dx, 8), L(x + 1 + dx, 3), L(x + 2 + dx, -1), L(x - 6 + dx, -1)], H.d, 0.9); FL([L(x + 1.4 + dx, 7.6), L(x + 3.6 + dx, 5.4), L(x + 7.6 + dx, 1), L(x + 5 + dx, 1.4), L(x + 2 + dx, 5)], H.l, m); for (const c of [2.2, 4]) f.line([L(x - 3 + dx, c), L(x + 2 + dx, c + 0.3), L(x + 7 - c + dx, c)], 1.2 * w, H.dd, { op: 0.7 }); }); };
    cleat(2.4, 0.3); cleat(0, 0.6); for (const d of [0, 1.4]) f.flat([L(x - 3 + d, 11.4), L(x - 5.6 + d, 9.6), L(x - 5.2 + d, 7.6, 1), L(x - 2.6 + d, 9.4)], H.c, { stroke: INK, sw: 1.5 * w }); };
  const hind = k => { const far = k === 'hf', L = LG(k), A = l => l.map(z => L(...z)), c = far ? PF : P, front = A([[34, 72], [34.6, 64], [31.6, 56.5], [22.5, 48.4], [13.4, 41], [10.2, 35], [9.6, 27], [9.8, 17.5], [11.6, 13.4], [11, 8.4]]), back = A([[5, 8.2], [4.6, 12.6], [5.6, 18], [5, 27], [3, 32.4], [-1.6, 38.2, 1], [0.8, 42.4], [5, 48], [3.6, 56], [-1, 65], [-2.4, 74], [-0.6, 84]]), top = A([[7, 93], [18, 97], [29, 90]]), poly = [...front, ...back, ...top], K = jt(k, 2), B3 = jt(k, 3), v2 = norm(sub(B3, K));
    foot(k, far);
    const draw = () => { const d = f.part(poly, pc(c)); clip(f, d, () => {
      FL(A([[-4, 92], [4, 84], [6, 72], [9, 60], [16, 51], [12, 44], [7, 38], [7, 30], [7.4, 18], [8, 6], [0, 5], [-6, 40]]), c.d, 0.85); FL(A([[-4, 82], [1, 74], [3, 63], [8, 54], [8, 47], [3.4, 40], [4.6, 32], [6, 22], [6, 6], [0, 5], [-6, 40]]), c.dd, 0.55);
      FL(A([[14, 95], [24, 93], [31, 82], [33, 68], [28, 61], [22, 68], [18, 82]]), c.l, far ? 0.18 : 0.4); FL(A([[24, 88], [29, 80], [30, 71], [26, 70], [23, 79]]), c.l, far ? 0.1 : 0.34); FL(A([[31, 60], [31, 56], [23, 49.4], [16, 44.4], [20, 51]]), c.l, far ? 0.2 : 0.5); FL(A([[11.6, 39.4], [9.6, 34], [9, 26], [9.2, 16], [7.8, 18], [7.8, 28], [8.6, 35]]), c.l, far ? 0.2 : 0.55);
      for (const [l, z, op] of [[[[14, 92], [11, 78], [15, 66], [20, 56]], 1.6, 0.6], [[[21, 74], [27, 64], [28, 55]], 1.5, 0.55], [[[3, 45], [6.4, 42], [8.6, 37]], 1.0, 0.8], [[[7, 31], [7.2, 22], [7, 14]], 0.8, 0.75], [[[1.6, 38.4], [6, 36.4], [9.6, 37]], 0.9, 0.6], [[[24, 85], [22, 75], [25, 66]], 1.1, 0.35]]) f.stroke(A(l), z * u, c.dd, { op });
      nap(poly, p => 1.75 - (p[0] - U(0, 0)[0]) / (u * 90), o.legNap ?? 140, c, far ? 0.25 : 0.45); if (!far && o.onHind) o.onHind(A, FL); });
      f.line(front, 1.9 * w, INK); f.line(back, 3.8 * w, INK); if (far) f.line([back[back.length - 1], ...top, front[0]], 2 * w, INK); };
    split(f, () => far ? draw() : W3.fadeIn(f, U(15, 101), U(20, 78), draw),
    [[`leg_${k}_1`, side(L(18, 52), [-0.4, -0.92], 13 * u)], [`leg_${k}_2`, [side(L(18, 52), [0.4, 0.92], 6 * u), side(B3, mul(v2, -1), 5.4 * u)]], [`leg_${k}_3`, side(B3, v2, 5.4 * u)]]); };
  const fore = k => { const far = k === 'ff', L = LG(k), A = l => l.map(z => L(...z)), c = far ? PF : P, front = A([[107, 76], [104.6, 66], [99, 56], [96.6, 45], [95.2, 36], [95.4, 31], [94.1, 27], [93.6, 18], [95.2, 13.4], [94.4, 8.6]]), back = A([[88.6, 8.4], [88, 12.6], [89.4, 18], [89.2, 26], [88.2, 31], [88, 36], [86.4, 44], [82.8, 52], [79.4, 57.6], [80, 64], [84, 74], [90, 86]]), poly = [...front, ...back, L(100, 88)], K = jt(k, 2), B3 = jt(k, 3), v1 = norm(sub(jt(k, 1), K)), v2 = norm(sub(B3, K));
    foot(k, far);
    const draw = () => { const d = f.part(poly, pc(c)); clip(f, d, () => {
      FL(A([[76, 76], [84, 68], [88, 56], [90, 44], [91, 34], [91, 22], [92, 6], [84, 6], [76, 50]]), c.d, 0.85); FL(A([[76, 62], [82, 56], [87, 44], [89, 33], [90, 20], [90, 6], [84, 6], [76, 44]]), c.dd, 0.55); FL(A([[94, 72], [101, 70], [99, 58], [95.6, 46], [93, 50], [92, 62]]), c.l, far ? 0.18 : 0.44); FL(A([[92, 33.4], [94.8, 33], [94, 28], [91.6, 28.6]]), c.l, far ? 0.2 : 0.65); FL(A([[92, 25], [93.4, 25], [93, 14], [91.8, 14]]), c.l, far ? 0.18 : 0.55);
      for (const [l, z, op] of [[[[85, 66], [90, 56], [92, 44]], 1.4, 0.5], [[[88.6, 34], [92, 35], [95, 34.4]], 0.9, 0.6], [[[88.8, 27.4], [92, 26.6], [94, 27.4]], 0.9, 0.6], [[[90.6, 24], [90.8, 18], [90.4, 13]], 0.7, 0.75]]) f.stroke(A(l), z * u, c.dd, { op }); nap(poly, () => 1.62, (o.legNap ?? 140) * 0.7, c, far ? 0.25 : 0.45); if (!far && o.onFore) o.onFore(A, FL); });
      f.line(front, 1.9 * w, INK); f.line(back, 3.8 * w, INK); if (far) f.line([back[back.length - 1], L(100, 88), front[0]], 2 * w, INK); };
    split(f, () => far ? draw() : W3.fadeIn(f, L(100, 92), L(94, 72), draw),
    [[`leg_${k}_1`, side(K, v1, 9 * u)], [`leg_${k}_2`, [side(K, v2, 9 * u), side(B3, mul(v2, -1), 5 * u)]], [`leg_${k}_3`, side(B3, v2, 5 * u)]]); };
  // the barrel: hollow behind the last rib, narrow at the flank, deep between the elbows
  const bodyU = o.body || [[86, 100.6], [72, 96.4], [56, 93.6], [42, 95], [29, 98.4], [17, 97.4], [6, 92], [-1, 82], [-0.6, 72], [12, 66], [26, 65], [36, 63.4], [48, 60], [62, 56.4], [76, 54], [90, 54.6], [101, 58.6], [107.6, 67], [110, 76], [107, 88], [98, 98]];
  const body = ins => { const poly = Q(bodyU), c = P, m = U(56, 76); split(f, () => { const d = f.part(poly, pc(c)); clip(f, d, () => {
      FL(Q([[-4, 80], [20, 77], [40, 70], [60, 67], [80, 67], [98, 71], [116, 78], [116, 40], [-4, 30]]), c.d, 0.62); FL(Q([[-4, 68], [24, 68], [44, 63], [62, 59], [80, 57.6], [98, 61], [112, 68], [112, 30], [-4, 24]]), c.dd, 0.58); FL(Q([[14, 96], [28, 97], [42, 93.6], [58, 92], [74, 95], [84, 98], [84, 90], [66, 86], [48, 86], [26, 90]]), c.l, 0.36); FL(Q([[95, 92], [103, 88], [107, 78], [103, 70], [96, 74], [92, 84]]), c.l, 0.36);
      // shoulder blade and the hollow behind it; the flank's hollow; the point of the hip
      f.stroke(Q([[89, 98], [82, 86], [83, 72], [90, 62]]), 2.6 * u, c.dd, { op: 0.6 }); f.stroke(Q([[103, 86], [98, 75], [102, 64]]), 1.6 * u, c.dd, { op: 0.5 }); FL(Q([[34, 86], [42, 84], [45, 74], [42, 65], [36, 66], [33, 76]]), c.dd, o.gaunt ?? 0.4); FL(Q([[22, 95], [31, 95], [33, 90], [27, 88]]), c.l, 0.5); f.stroke(Q([[33, 91], [36, 80], [35, 66]]), 1.6 * u, c.dd, { op: 0.6 });
      for (let i = 0; i < 7; i++) { const x = 47 + i * 5, t = o.ribs ?? 0.5; f.stroke(Q([[x + 1, 88 - i * 0.3], [x - 2.6, 76], [x - 0.6, 62 - i]]), 1.4 * u, c.dd, { op: 0.62 * t }); f.stroke(Q([[x + 3.4, 88 - i * 0.3], [x, 76], [x + 1.8, 63 - i]]), 1.1 * u, c.l, { op: 0.6 * t }); }
      nap(poly, p => 2.7 - (U(0, 76)[1] - p[1]) / (u * 90), o.nap ?? 380, c); if (ins) ins(Q, FL); });
      f.line(poly.slice(0, 9), 1.9 * w, INK); f.line(poly.slice(8, 19), 4 * w, INK); f.line(poly.slice(17), 2.2 * w, INK); }, [['spine_1', side(m, [-1, 0.06], 34 * u)], ['spine_2', side(m, [1, -0.06], 34 * u)]]); };
  // neck: crest and under edges in units, withers to poll and breast to throat. Its root fades into the shoulder: no seam
  const neck = ins => { const cr = F2.spline(Q(o.crest), 6), un = F2.spline(Q(o.under), 6), n = [...cr, ...un.slice().reverse()], c = P, at = (l, t) => { const i = Math.min(l.length - 2, Math.max(0, Math.floor(t * (l.length - 1)))), k = t * (l.length - 1) - i; return lerp(l[i], l[i + 1], k); }, X = (t, v) => lerp(at(cr, t), at(un, t), v); f.bone('neck');
    const draw = () => { const d = f.part(n, Object.assign(pc(c), { cast: false })); clip(f, d, () => { FL([X(0, 0.5), X(0.3, 0.52), X(0.7, 0.55), X(1, 0.6), X(1, 1.3), X(0, 1.3)], c.d, 0.7); FL([X(0, 0.78), X(0.4, 0.8), X(1, 0.84), X(1, 1.3), X(0, 1.3)], c.dd, 0.55); FL([X(0.1, 0.1), X(0.5, 0.08), X(0.95, 0.1), X(0.9, 0.36), X(0.5, 0.36), X(0.12, 0.4)], c.l, 0.4); f.stroke([X(0.02, 0.36), X(0.4, 0.5), X(0.8, 0.62), X(1, 0.66)], 2 * u, c.dd, { op: 0.5 }); f.stroke([X(0.04, 0.62), X(0.4, 0.7), X(0.86, 0.8)], 1.3 * u, c.l, { op: 0.35 }); const un0 = at(un, 0), un1 = at(un, 1); nap(n, () => Math.atan2(un0[1] - un1[1], un0[0] - un1[0]) + 0.35, o.neckNap ?? 150, c, 0.5, 1.3); if (ins) ins(X, FL); }); };
    if (o.neckFade) W3.fadeIn(f, U(...o.neckFade[0]), U(...o.neckFade[1]), draw); else draw(); f.line(cr.slice(o.cr0 ?? 1), 2.1 * w, INK); f.line(un.slice(o.un0 ?? 2), 3.8 * w, INK); return X; };
  // the head. HP the poll, a its angle, len poll to nose. h: jaw how far the mouth hangs open (radians), eye(HF, q), inFace(HF, q), muzzle colour
  const head = (HP, a, len, h = {}) => { const HF = frame(HP, a, len), c = h.pal || P, q = (p, k, op) => FL(HF(p), k, op), k = len / 200;
    const skull = [[-0.06, -0.06], [0.02, -0.15], [0.12, -0.2], [0.23, -0.212], [0.34, -0.19], [0.44, -0.145], [0.56, -0.115], [0.72, -0.098], [0.86, -0.09], [0.95, -0.066], [1.0, -0.018], [1.0, 0.04], [0.965, 0.082], [0.88, 0.098], [0.78, 0.1], [0.66, 0.112], [0.58, 0.14], [0.52, 0.19], [0.4, 0.255], [0.26, 0.3], [0.12, 0.27], [0.01, 0.18], [-0.05, 0.06]];
    // the lower jaw, hinged under the eye
    f.bone('jaw'); { const hg = [0.24, 0.16], op = h.jaw || 0, T = l => l.map(z => { const r = add(hg, rot(sub(z, hg), op)); return z[2] ? [...r, 1] : r; }), j = T([[0.16, 0.2], [0.3, 0.08], [0.5, 0.1], [0.66, 0.112], [0.8, 0.105], [0.89, 0.102], [0.925, 0.13], [0.9, 0.166], [0.82, 0.182], [0.7, 0.186], [0.54, 0.22], [0.38, 0.286], [0.24, 0.31]]);
      if (op > 0.03) f.flat([...HF(T([[0.36, 0.12], [0.9, 0.11]])), ...HF([[0.9, 0.07], [0.6, 0.06], [0.36, 0.08]])], '#1c0f13', { stroke: INK, sw: 2 * w }); form(f, HF(j), Object.assign(pc(c), { inkW: 1.8 * w, inkHeavy: 3.6 * w }), () => { q(T([[0.1, 0.24], [0.4, 0.2], [0.7, 0.15], [1, 0.14], [1, 0.4], [0.1, 0.42]]), c.dd, 0.6); q(T([[0.5, 0.12], [0.8, 0.12], [0.8, 0.14], [0.5, 0.16]]), c.l, 0.35); nap(HF(j), () => a + Math.PI, 26, c, 0.45, 0.7); }); if (h.inJaw) h.inJaw(l => HF(T(l)), k); }
    f.bone('head');
    form(f, HF(skull), Object.assign(pc(c), { cast: false }), () => {
      q([[-0.1, 0.02], [0.08, 0.06], [0.2, 0.12], [0.34, 0.1], [0.5, 0.05], [0.7, 0.02], [0.94, 0.03], [1.1, 0.1], [0.5, 0.4], [-0.1, 0.36]], c.d, 0.75); q([[-0.1, 0.1], [0.06, 0.16], [0.2, 0.23], [0.34, 0.2], [0.52, 0.12], [0.74, 0.07], [1.0, 0.066], [1, 0.2], [0.3, 0.42], [-0.1, 0.3]], c.dd, 0.55);
      q([[0.06, -0.16], [0.2, -0.195], [0.34, -0.17], [0.5, -0.115], [0.7, -0.085], [0.88, -0.076], [0.84, -0.045], [0.62, -0.045], [0.44, -0.07], [0.3, -0.12], [0.14, -0.12]], c.l, 0.55); q([[0.14, 0.08], [0.28, 0.1], [0.36, 0.15], [0.28, 0.21], [0.16, 0.19]], c.l, 0.32); q([[0.44, 0.02], [0.58, 0.0], [0.66, 0.02], [0.56, 0.06]], c.l, 0.36);
      // cheekbone, the tear gland's groove, the masseter's edge, the hollow in front of it
      f.stroke(HF([[0.4, 0.06], [0.54, 0.035], [0.74, 0.01]]), 5 * k, c.dd, { op: 0.55 }); f.stroke(HF([[0.4, -0.01], [0.47, 0.02], [0.53, 0.05]]), 5 * k, c.dd, { op: 0.8 }); f.stroke(HF([[0.36, 0.09], [0.42, 0.15], [0.36, 0.22]]), 5 * k, c.dd, { op: 0.5 }); f.stroke(HF([[0.1, -0.08], [0.1, 0.02], [0.16, 0.08]]), 5 * k, c.dd, { op: 0.45 }); f.stroke(HF([[0.62, -0.07], [0.74, -0.05], [0.84, -0.03]]), 3.4 * k, c.dd, { op: 0.4 });
      nap(HF(skull), () => a + Math.PI, 90, c, 0.45, 0.7); q([[0.84, -0.12], [0.88, -0.05], [0.87, 0.02], [0.9, 0.12], [1.1, 0.12], [1.1, -0.12]], h.muzzle || '#2a2023', 0.88); q([[0.92, -0.06], [0.975, -0.03], [0.98, 0.01], [0.95, -0.02]], '#8a7a80', 0.7); if (h.inFace) h.inFace(HF, q); });
    f.line(HF(skull.slice(0, 14)), 1.9 * w, INK); f.line(HF(skull.slice(12, 19)), 2.8 * w, INK); f.line(HF(skull.slice(20)), 3 * w, INK, { op: 0.8 });
    f.flat(HF([[0.925, -0.02], [0.955, -0.036], [0.985, -0.014], [0.975, 0.014], [0.95, 0.006]]), '#0b0608', { stroke: INK, sw: 1.6 * w }); f.stroke(HF([[0.96, 0.07], [0.9, 0.082], [0.8, 0.084], [0.7, 0.1]]), 3 * k, INK);
    if (h.eye) h.eye(HF, q, k); return HF; };
  // locks standing off an edge or lying over a part: pts in units along a line, n of them, a the way they lie, l long (px), c palette
  const locks = (l, n, a, ln, c = P, o2 = {}) => { const S = F2.spline(Q(l), 6); n = Math.round(n * 2.2); const L = Array.from({ length: n }, (_, i) => { const t = (i + f.r() * 0.6) / n * (S.length - 1), j = Math.min(S.length - 2, Math.floor(t)); return add(lerp(S[j], S[j + 1], t - j), [rnd(f, -1, 1) * (o2.jx || 3), rnd(f, -1, 1) * (o2.jy || 3)]); }); if (o2.rev) L.reverse(); hair(f, L, typeof a === 'function' ? a : () => a, () => ln, () => c, { w: o2.w ?? 0.3, sw: 1.5 * w, mess: o2.mess ?? 0.4, bow: o2.bow ?? 0.05, ink: o2.ink }); };
  // a leaf of an ear from its root p, a the way it stands, l long; the cup shows when o2.cup
  const ear = (p, a, l, c, o2 = {}) => { const F = frame(p, a, l), hw = o2.hw ?? 0.24; form(f, F([[-0.06, -hw * 0.5], [0.16, -hw * 0.95], [0.46, -hw * 1.1], [0.76, -hw * 0.66], [1.0, 0.0, 1], [0.8, hw * 0.55], [0.48, hw * 0.86], [0.14, hw * 0.8], [-0.06, hw * 0.4]]), Object.assign(pc(c), { inkW: 1.7 * w, inkHeavy: 3.4 * w, cast: !!o2.cast }), () => { if (o2.cup) { f.flat(F([[0.06, -hw * 0.3], [0.4, -hw * 0.66], [0.74, -hw * 0.34], [0.94, 0], [0.7, hw * 0.34], [0.36, hw * 0.52], [0.08, hw * 0.4]]), mix(c.d, '#6b3f48', 0.45)); f.flat(F([[0.06, 0], [0.4, -hw * 0.1], [0.8, 0], [0.4, hw * 0.5], [0.08, hw * 0.4]]), '#1d1115', { op: 0.7 }); for (let i = 0; i < 7; i++) { const t = 0.12 + i * 0.1; f.stroke(F([[t - 0.05, hw * 0.6], [t + 0.05, hw * 0.24], [t + 0.16, -hw * 0.1]]), 2 * w, c.l, { op: 0.75 }); } } else { f.flat(F([[0, 0], [0.5, hw * 0.1], [1, 0], [0.5, hw], [0, hw]]), c.dd, { op: 0.6 }); f.flat(F([[0.1, -hw * 0.6], [0.5, -hw * 0.8], [0.8, -hw * 0.4], [0.4, -hw * 0.4]]), c.l, { op: 0.5 }); nap(F([[0, -hw], [1, -hw], [1, hw], [0, hw]]), () => a, 12, c); } }); };
  const joints = root => { f.joint('spine_1', U(26, 84), root).joint('spine_2', U(56, 82), 'spine_1').joint('neck', U(...(o.neckAt || [99, 86])), 'spine_2').joint('tail', U(2, 90), 'spine_1'); for (const k of ['fn', 'ff', 'hn', 'hf']) f.joint(`leg_${k}_1`, jt(k, 1), k[0] === 'f' ? 'spine_2' : 'spine_1').joint(`leg_${k}_2`, jt(k, 2), `leg_${k}_1`).joint(`leg_${k}_3`, jt(k, 3), `leg_${k}_2`); };
  return { U, Q, u, LG, jt, hind, fore, body, neck, head, ear, joints, nap, locks, FL };
}
module.exports = Object.assign({}, B, { FC, MOSS, rnd, fig, fo, wob, growth, coral, fan, cords, gall, tear, loam, bloom, hair, eyeH, burr, maid, digits, wattle, oakBark, oakLeaf, hart });
