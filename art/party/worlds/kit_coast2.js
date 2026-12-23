// World VI, the Stormwrack Coast, second half, at the newest standard (2026-12-23): what its redrawn foes share. New functions only,
// on top of kit_fleet_men / kit_fleet2 (solid: a form built in the round; sailor: a whole man from his joints) and kit_foe2 / kit_foe3.
//   T       cloth, skin, iron, wood of this coast, five tones each, light to dark: slate and wet, never blue ice
//   burn()  a Lichtenberg tree: one channel from the place it was struck, forking and forking again, dark with a raised pale lip
//   weld()  iron run and set again: a black slag lump with beads, one small lamp-yellow glint
//   stiff() hair the lightning has set on end: tapering locks, each inked, no two alike
//   garment() cloth cut by its own outline with folds laid in the surface; knit() rows of stitches along a form
//   wet, drips, puddle, crust, kelp: the sea on them
'use strict';
const M = require('./kit_fleet_men');
const F3 = require('./kit_foe3');
const { K, E, INK, F2, cap, egg, ridge, cut, bump, folds, solid, share, half, clipDraw, sk5, dim, tint } = M;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
const W = { shadowTint: '#262a34', mud: '#2b3234', keyTint: '#f7f4e8' };
const base = (seed, h, o = {}) => K.foeBase(seed, Object.assign({}, W, { groundY: h - 30, grimeY: h + 400, inkW: 1.8, inkHeavy: 4.2 }, o));
const T = Object.assign({}, M.T, {
  drown: ['#e2e3d2', '#bdc1b2', '#8f968d', '#595f6a', '#2e3044'],
  weather: ['#dcc9ae', '#b69f86', '#8a7466', '#57484a', '#2d2630'],
  slate: ['#a3adb5', '#74808a', '#4c5660', '#2f363f', '#181b22'],
  slateD: ['#747e87', '#505a64', '#363e47', '#22272f', '#121419'],
  grey: ['#b5b0a4', '#878379', '#5f5c56', '#3e3c3d', '#211f24'],
  sand: ['#c9bda0', '#9c9078', '#716756', '#4a4339', '#282421'],
  brown: ['#9d8468', '#725b46', '#4d3c30', '#322722', '#191312'],
  oil: ['#8d9a92', '#566159', '#353d38', '#212724', '#0f1311'],
  black: ['#6a6d72', '#404349', '#282b31', '#191b20', '#0c0d10'],
  oak: ['#b09a7c', '#836d54', '#5a4838', '#3a2e26', '#1c1614'],
  wreck: ['#a19b8d', '#77716a', '#524e4b', '#363436', '#1b1a1e'],
  iron: ['#aeb2b2', '#6d7173', '#44484b', '#292c30', '#131518'],
  copper: ['#c99470', '#94603f', '#633c2a', '#3c251f', '#1c1214'],
  brass: ['#d3bd84', '#98834f', '#665532', '#3f3422', '#1e1915'],
  rope: ['#cdbb90', '#9d8b64', '#6f6147', '#463d2f', '#241f1b'],
  bone: ['#ece2c6', '#c8bb9a', '#968a70', '#5f574b', '#322e2e'],
  velvet: ['#9896a4', '#646371', '#41404d', '#292933', '#14141c'],
  fur: ['#a89a88', '#7a6c5e', '#54493f', '#362f2b', '#1b1816'],
  hairG: ['#d5d4c8', '#a4a49d', '#74757a', '#494b55', '#26272f'],
});
const LAMP = '#e8be44', LAMPL = '#f8e6a6', BURN = '#33201f', LIP = '#cfc3b0';
const rnd = (f, a, b) => a + (b - a) * f.r();

// ---- what the lightning did
function burn(f, p, a, L, w = 3, o = {}, d = 0) {
  const n = Math.max(3, Math.round(L / 13)), col = o.col || BURN, lip = o.lip || LIP, run = [p]; let q = p, t = a; const kids = [];
  for (let i = 0; i < n; i++) { t += (f.r() - 0.5) * 0.62 + (a - t) * 0.25; q = add(q, rot([L / n * rnd(f, 0.8, 1.2), 0], t)); run.push(q); if (i < n - 1 && d < (o.depth ?? 3) && f.r() < (o.fork ?? 0.78)) kids.push([q, t + (i % 2 ? 1 : -1) * rnd(f, 0.45, 0.95), (L - L * i / n) * rnd(f, 0.34, 0.6), w * 0.62]); }
  if (lip !== 'none') f.stroke(run.map(v => add(v, [w * 0.35, -w * 0.5])), w * 1.15, lip, { op: (o.lipOp ?? 0.6) * (d ? 0.8 : 1), taper: 'start' });
  f.stroke(run, w, col, { op: o.op ?? 0.92, taper: 'start' });
  for (const k of kids) if (k[2] > 7) burn(f, k[0], k[1], k[2], Math.max(0.9, k[3]), o, d + 1);
}
function weld(f, p, r, o = {}) {
  const n = 9, lump = (c, s) => Array.from({ length: n }, (_, i) => add(c, rot([s * rnd(f, 0.72, 1.2), 0], i / n * Math.PI * 2)));
  f.part(lump(p, r), { fill: '#3a3637', shadow: '#121013', light: '#8c8781', shade: 0.4, maxShade: r * 0.5, inkW: 1.4, inkHeavy: 2.8, hatch: false, cast: false });
  for (let i = 0; i < (o.beads ?? 3); i++) { const c = add(p, rot([r * rnd(f, 0.9, 1.3), 0], f.r() * 6.3)); f.part(lump(c, r * rnd(f, 0.24, 0.42)), { fill: '#454041', shadow: '#151216', light: '#9c958c', shade: 0.4, inkW: 1.1, inkHeavy: 1.8, hatch: false, cast: false }); }
  if (o.hot !== false) { const t = o.ga ?? rnd(f, 0.6, 2.2), l = [-0.5, -0.2, 0.12, 0.42].map((v, i) => add(p, rot([r * (i % 2 ? 1.02 : 0.9), 0], t + v))); f.stroke(l, Math.max(2.2, r * 0.26), '#9a5a1a'); f.stroke(l.slice(0, 3), Math.max(1.2, r * 0.13), LAMPL); }
}
// roots: [[x, y (frame), angle on the picture, length, width], ..]
function stiff(f, hF, roots, H = T.hair, o = {}) {
  for (const [x, y, a, l, w] of roots) { const p = hF([[x, y]])[0], d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], b = (f.r() - 0.5) * l * (o.bend ?? 0.28), q = (t, u) => add(add(p, mul(d, l * t)), mul(n, u * w + b * t * t)), kink = (f.r() - 0.5) * w * 0.9;
    const S = [q(-0.06, -0.5), add(q(0.3, -0.42), mul(n, kink * 0.4)), add(q(0.66, -0.2), mul(n, kink)), [...q(1, 0), 1], add(q(0.62, 0.26), mul(n, kink)), add(q(0.28, 0.44), mul(n, kink * 0.4)), q(-0.06, 0.5)];
    const t = o.tone ?? (f.r() < 0.35 ? 1 : f.r() < 0.6 ? 2 : 3); f.flat(S, H[Math.min(3, t)], { stroke: INK, sw: o.sw || 1.7 }); f.stroke([q(0, 0.2), add(q(0.4, 0.2), mul(n, kink * 0.6)), q(0.85, 0.05)], w * 0.3, H[4], { op: 0.75 }); f.stroke([q(0.04, -0.2), add(q(0.4, -0.18), mul(n, kink * 0.6)), q(0.8, -0.02)], w * 0.2, H[0], { op: 0.8 });
    if (o.split !== false && f.r() < 0.5) f.stroke([q(0.5, 0.1), q(0.72, 0.5), q(0.92, 1.0)], w * 0.22, INK, { op: 0.9 }); }
}
// ---- cloth
// o.sp: masses under the cloth; fl: folds [[points], half width, depth, {open}]
function garment(f, outline, sp, fl, tones, o = {}) { return solid(f, [...sp, ...folds(fl, f.L)], tones, Object.assign({ step: 3, pen: 1.2, soft: 16, tex: ['weave', 0.4], within: [outline], cast: true }, o)); }
// rows of knitting over a region: small v marks along lines that follow the form. at(u, v) -> point, nu x nv
function knit(f, at, nu, nv, w, col, op = 0.5) { for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (f.r() < 0.12) continue; const u = (i + (j % 2) * 0.5) / nu, v = (j + 0.5) / nv, a = at(u - 0.32 / nu, v - 0.3 / nv), b = at(u, v + 0.32 / nv), c = at(u + 0.32 / nu, v - 0.3 / nv); f.line([a, b, c], w, col, { op }); } }
// a strip of ribbing at a hem or cuff: from a to b, h deep along dir
function ribbing(f, a, b, dir, n, w, col, op = 0.6) { for (let i = 0; i <= n; i++) { const p = lerp(a, b, i / n); f.stroke([p, add(p, mul(dir, 0.5)), add(p, dir)], w, col, { op }); } }
function patch(f, F, w, h, tones, o = {}) { const s = F([[-w, -h * 0.9], [-w * 0.2, -h * 1.05], [w * 0.95, -h * 0.94], [w * 1.04, h * 0.2], [w * 0.92, h * 1.0], [-w * 0.1, h * 0.93], [-w * 1.02, h * 1.03]]); f.part(s, { fill: tones[2], shadow: tones[3], light: tones[1], shade: 0.25, maxShade: 5, inkW: 1.4, inkHeavy: 2.6, tex: 'weave' + f.o.seed, texOp: 0.5, hatch: false, cast: false }); f.stitches([...F([[-w * 0.86, -h * 0.8], [w * 0.84, -h * 0.8], [w * 0.88, h * 0.84], [-w * 0.88, h * 0.86], [-w * 0.86, -h * 0.8]])], o.thread || '#c9c1a8', 1.6); }
// ---- the sea on them
const wet = (f, p, w = 3, op = 0.6) => f.stroke(p, w, '#e6eeec', { op });
const drip = (f, p, s = 1.2) => F3.drip(f, p, s, '#a9c0c8');
const drips = (f, list, s = 1.2) => { for (const p of list) drip(f, p, s * rnd(f, 0.8, 1.2)); };
// the wet he stands in: a film with broken ends and a few long glints, no disc
function puddle(f, c, rx, o = {}) { const ry = o.ry || 9; f.flat(F3.sheet ? F3.sheet(f, c[0], rx, c[1] - ry, c[1] + ry, 5, rx * 0.16) : ell(c, rx, ry, 0, 20), '#141a20', { op: 0.5 }); for (let i = 0; i < (o.n ?? 9); i++) { const x = c[0] + rnd(f, -0.95, 0.95) * rx, y = c[1] + rnd(f, -0.6, 0.8) * ry, l = rnd(f, 0.05, 0.2) * rx; f.stroke([[x - l, y], [x, y - 1], [x + l, y + 0.6]], 1.8, i % 3 ? '#5d6e79' : '#b9c6c8', { op: 0.65 }); } for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, x = c[0] + s * rx * rnd(f, 0.95, 1.2); f.flat(F3.lens([x, c[1] + rnd(f, -0.5, 0.8) * ry], rnd(f, 8, 24), rnd(f, 1.4, 3)), '#141a20', { op: 0.4 }); } }
const crust = (f, poly, n, r, dir = -Math.PI / 2, o = {}) => F2.reef(f, F2.scatter(f, poly, n, r * (o.d || 1.15), o.keep), r, dir, o);
const kelp = (f, p, l, w, s = 0, c) => F2.weed(f, p, l, w, s, c);
const salt = (f, poly, n) => { for (const p of F2.scatter(f, poly, n, 5)) f.flat(ell(p, rnd(f, 1, 2.6), rnd(f, 0.8, 1.6), f.r() * 3, 6), '#e2e4da', { op: rnd(f, 0.45, 0.8) }); };
// ---- small gear
const part = (f, pts, t, x = {}) => f.part(pts, Object.assign({ fill: t[2], shadow: t[4], light: t[0], shade: 0.36, maxShade: 7, inkW: 1.8, inkHeavy: 3.6, hatch: false, cast: false }, x));
const rivet = (f, p, r = 4, t = T.iron) => { f.part(ell(p, r, r * 0.95, 0, 9), { fill: t[1], shadow: t[3], light: t[0], shade: 0.4, inkW: 1.3, inkHeavy: 2.2, hatch: false, cast: false }); };
// a piece of iron strap along a line: thickness on its lower edge, a worn upper one, pits
// what draw() lines get square ends, and the two ends inked across
function square(f, c, w, draw) { const i0 = f.out.length; draw(); for (let i = i0; i < f.out.length; i++) f.out[i] = f.out[i].replace('stroke-linecap="round"', 'stroke-linecap="butt"'); const n = c.length; for (const [p, q] of [[c[0], c[1]], [c[n - 1], c[n - 2]]]) { const d = norm(sub(q, p)), m = [-d[1], d[0]]; f.line([add(p, mul(m, w * 0.5 + 1)), add(p, mul(m, -w * 0.5 - 1))], 2, INK); } }
function belt(f, l, w, t = T.leather) { const c = M.spline(l, 5); square(f, c, w, () => { f.line(c.map(p => add(p, [1, w * 0.3])), w, '#0a0b10', { op: 0.4 }); f.line(c, w + 3.6, INK); f.line(c, w, t[2]); f.line(c.map(p => add(p, [0.6, -w * 0.32])), w * 0.18, t[0], { op: 0.8 }); f.line(c.map(p => add(p, [0, w * 0.3])), w * 0.22, t[4], { op: 0.6 }); }); for (let i = 2; i < c.length - 2; i += 3) f.line([add(c[i], [0, -w * 0.34]), add(c[i], [rnd(f, -2, 2), w * 0.1])], 1.1, INK, { op: 0.4 }); return c; }
function strap(f, pts, w, t = T.iron, o = {}) { const c = M.spline(pts, 5); square(f, c, w, () => { if (o.cast !== false) f.line(c.map(p => add(p, [w * 0.12, w * 0.4])), w, '#090a0d', { op: 0.45 }); f.line(c, w + 3.4, INK); f.line(c, w, t[2]); f.line(c.map(p => add(p, mul(f.L, w * 0.3))), w * 0.24, t[0], { op: 0.75 }); f.line(c.map(p => add(p, mul(f.L, -w * 0.32))), w * 0.3, t[4], { op: 0.7 }); }); for (let i = 0; i < c.length * 0.7; i++) { const p = add(c[Math.floor(f.r() * c.length)], [rnd(f, -0.3, 0.3) * w, rnd(f, -0.3, 0.3) * w]); f.flat(ell(p, rnd(f, 0.08, 0.2) * w, rnd(f, 0.06, 0.12) * w, f.r() * 3, 6), i % 3 ? t[3] : '#7a4a30', { op: 0.75 }); } return c; }
// wood along a line from a to b with half widths; grain follows it
function plank(f, pts, ws, t = T.oak, o = {}) { const S = M.tube(pts, ws, { curve: o.curve, steps: 8 }), d = f.part(S.poly, Object.assign({ fill: t[2], shadow: t[4], light: t[0], shade: 0.34, maxShade: Math.max(...ws) * 0.3, inkW: 1.8, inkHeavy: 4, hatch: false, cast: o.cast ?? true, k: 0.8 }, o.look || {})); clipDraw(f, d, () => { const n = o.grain ?? 14; for (let i = 0; i < n; i++) { const a = f.r() * S.len * 0.9, v = rnd(f, -0.85, 0.85), l = rnd(f, 0.12, 0.4) * S.len; f.stroke([S.at(a, v), S.at(a + l / 2, v + rnd(f, -0.08, 0.08)), S.at(Math.min(S.len, a + l), v)], rnd(f, 1.2, 2.6), i % 3 ? t[4] : t[0], { op: i % 3 ? 0.6 : 0.5 }); } if (o.after) o.after(S); }); return S; }
// a lit storm lantern, glass smoked, wire guard, ring at top. p: the ring; h: its height
function lantern(f, p, h, o = {}) { const X = (x, y) => add(p, rot([x * h, y * h], o.a || 0)), I = T.iron; if (o.lit !== false) F3.glow(f, X(0, 0.58), h * 1.0, h * 0.95, '#f0cf74', o.glow ?? 0.36);
  f.line([X(-0.1, 0.1), X(-0.07, 0.01), X(0.07, 0.01), X(0.1, 0.1)], h * 0.05 + 2, INK); f.line([X(-0.1, 0.1), X(-0.07, 0.01), X(0.07, 0.01), X(0.1, 0.1)], h * 0.05, I[1]);
  part(f, [X(-0.2, 0.3), X(-0.1, 0.13), X(0.1, 0.13), X(0.2, 0.3)], I); const g = [X(-0.17, 0.3), X(-0.24, 0.5), X(-0.2, 0.78), X(0.2, 0.78), X(0.24, 0.5), X(0.17, 0.3)], lit = o.lit !== false; f.part(g, { fill: lit ? '#d9a93c' : '#2a3134', shadow: lit ? '#7c5418' : '#101416', light: lit ? '#f6dc84' : '#5a6668', shade: 0.35, maxShade: h * 0.08, inkW: 1.6, inkHeavy: 2.8, hatch: false, cast: false });
  if (lit) { f.flat([X(-0.08, 0.72), X(-0.09, 0.58), X(0, 0.4), X(0.08, 0.56), X(0.07, 0.72)], '#fbe9a8'); f.flat([X(-0.03, 0.7), X(-0.035, 0.6), X(0.0, 0.5), X(0.035, 0.6), X(0.03, 0.7)], '#fffbe6'); } f.flat([X(-0.2, 0.3), X(-0.06, 0.3), X(-0.12, 0.46), X(-0.23, 0.5)], '#1a120a', { op: 0.55 });
  for (const u of [-0.13, 0.0, 0.13]) f.line([X(u * 0.9, 0.3), X(u * 1.75, 0.54), X(u * 1.2, 0.79)], h * 0.022 + 1, INK); f.line([X(-0.25, 0.54), X(0, 0.57), X(0.25, 0.54)], h * 0.02 + 1, INK);
  part(f, [X(-0.24, 0.78), X(0.24, 0.78), X(0.27, 0.98), X(0, 1.02), X(-0.27, 0.98)], I); f.stroke([X(-0.2, 0.82), X(0, 0.84), X(0.2, 0.82)], h * 0.03, I[0], { op: 0.8 }); return X; }
module.exports = Object.assign({}, M, F3 && { glow: F3.glow, water: F3.water, foamLine: F3.foamLine, jet: F3.jet, splash: F3.splash, lens: F3.lens, F3 }, { base, T, LAMP, LAMPL, BURN, LIP, rnd, burn, weld, stiff, garment, knit, ribbing, patch, wet, drip, drips, puddle, crust, kelp, salt, part, rivet, strap, belt, strapOn: belt, square, plank, lantern });
// ---- shoes, stockings, sleeves of their own
// a low shoe on any foot: A ankle, a the sole's angle, l its length, dir +1 toe to the right. o.buckle, o.open (a dark mouth at the ankle)
function shoe(f, A, a, l, t, bone, o = {}) { const s = o.dir || 1, X = (x, y) => add(A, rot([x * l * s, y * l], a)); f.bone(bone);
  solid(f, [cap([X(-0.08, 0.02), X(-0.09, 0.2)], [l * 0.21, l * 0.2]), cap([X(-0.04, 0.16), X(0.3, 0.2), X(0.58, 0.27)], [l * 0.19, l * 0.155, l * 0.115]), ...folds([[[X(0.26, 0.04), X(0.32, 0.18), X(0.27, 0.32)], l * 0.02, 1], [[X(0.36, 0.08), X(0.42, 0.2), X(0.37, 0.33)], l * 0.018, 0.9]], f.L)], t, { step: 2.6, pen: 1.1, soft: 8, within: [[X(-0.6, -0.12), X(-0.1, -0.03), X(0.14, -0.1), X(0.9, -0.3), X(0.9, 0.36), X(-0.6, 0.36)]] });
  f.flat([X(-0.3, 0.33), X(0.12, 0.34), X(0.68, 0.34), X(0.71, 0.4), [...X(0.14, 0.41), 1], [...X(0.1, 0.38), 1], [...X(0.02, 0.38), 1], [...X(0.0, 0.42), 1], X(-0.29, 0.42)], '#121014', { stroke: INK, sw: 1.6 }); f.line([X(-0.28, 0.34), X(0.2, 0.345), X(0.67, 0.345)], 1.4, t[0], { op: 0.5 });
  if (o.buckle) { const p = X(0.2, 0.06), F = frame(p, a + s * 0.35, l / 128); f.part(F([[-15, -11], [12, -12], [15, 10], [-13, 12]].map(q => [...q, 1])), { fill: '#8d9397', shadow: '#33383f', light: '#e6ebea', shade: 0.35, inkW: 1.5, inkHeavy: 2.6, hatch: false, cast: false }); f.flat(F([[-8, -5], [6, -6], [8, 5], [-7, 6]].map(q => [...q, 1])), t[4]); f.line(F([[-9, 0], [9, 0]]), 2.2, '#c9cfd0'); }
  return X; }
// a stocking slipped down to the ankle: three rolls of wet wool, each over the next
function slipped(f, K_, A, t0, r, t, bone) { f.bone(bone); const d = norm(sub(A, K_)); const n = [-d[1], d[0]], P = (u, v) => add(lerp(K_, A, u), mul(n, v * r)); solid(f, [cap([P(t0, -0.55), P(t0 + 0.05, 0.6)], [r * 0.62, r * 0.55], 1), cap([P(t0 + 0.2, -0.5), P(t0 + 0.14, 0.55)], [r * 0.66, r * 0.62], 1), cap([P(t0 + 0.3, -0.3), P(t0 + 0.33, 0.45)], [r * 0.72, r * 0.6], 1), ...folds([[[P(t0 + 0.08, -1.1), P(t0 + 0.13, 0), P(t0 + 0.06, 1.1)], r * 0.13, 1.2], [[P(t0 + 0.24, -1.1), P(t0 + 0.22, 0.1), P(t0 + 0.27, 1.1)], r * 0.13, 1.2], [[P(t0 - 0.05, -0.5), P(t0 + 0.12, -0.2), P(t0 + 0.3, 0.3)], r * 0.09, 1]], f.L)], t, { step: 2.4, pen: 1, soft: 5, tex: ['weave', 0.4] }); }
Object.assign(module.exports, { shoe, slipped });
// ---- a whole man from his joints: kit_fleet_men's sailor() with his build given (aw, fw, lw, tw: how thick arms, forearms, legs, trunk are),
// no ice on him, and hooks for muscle and extra masses
function man(f, id, J, o = {}) {
  const k = o.k || 1, aw = o.aw || 1, lw = o.lw || 1, tw = o.tw || 1, fw = o.fw || aw, z = n => (id ? id + '_' : '') + n, SK = o.skin || T.skin, SKf = dim(SK, 0.2), S = o.top || T.linen, m = o.m || 1, st = 3.2 * Math.max(0.75, k), pn = 1.15 * Math.max(0.8, k), gj = (n, p, par) => f.joint(z(n), p, par);
  gj('pelvis', J.P, o.parent || null); gj('torso', J.TT, z('pelvis')); gj('head', J.N, z('torso')); for (const s of ['n', 'f']) { const c = s.toUpperCase(); gj('upperarm_' + s, J['S' + c], z('torso')); gj('forearm_' + s, J['E' + c], z('upperarm_' + s)); gj('hand_' + s, J['W' + c], z('forearm_' + s)); gj('thigh_' + s, J['H' + c], z('pelvis')); gj('shin_' + s, J['K' + c], z('thigh_' + s)); gj('foot_' + s, J['A' + c], z('shin_' + s)); }
  const arm = s => { const c = s.toUpperCase(), A = J['S' + c], B = J['E' + c], C = J['W' + c], far = s === 'f', SA = o.armT || S, t = far ? dim(SA, 0.24) : SA, sk = far ? SKf : SK, d = norm(sub(C, B)), ro = o['roll_' + s] ?? o.roll ?? 0.5, e = lerp(B, C, ro), b = z('forearm_' + s);
    if (ro < 0.98) { f.bone(b); solid(f, [cap([B, lerp(B, C, 0.38), C], [23 * k * fw, 24 * k * fw, 15.5 * k * (o.wr || 1)]), bump(lerp(B, C, 0.3), 24 * k, 11 * k * fw, Math.atan2(d[1], d[0]), 6 * k), ...(o.muscle ? o.muscle(B, C, d) : [])], sk, { step: st, pen: pn, open: p => E.len(sub(p, B)) < 20 * k || E.len(sub(p, C)) < 14 * k, soft: 8 * k, after: () => { const n = [-d[1], d[0]]; for (const v of [-5, 4]) f.stroke([0.55, 0.8, 1].map(t2 => add(lerp(B, C, t2), mul(n, v * k))), 2 * k, sk[3], { op: 0.7 }); } }); }
    if (o['hand_' + s] && !(o.late || []).includes(s)) { f.bone(z('hand_' + s)); o['hand_' + s](f, C, sk); }
    M.limb(f, [A, B, e], (o.armR || [38, 34, 29, 28, 27]).map(v => v * k * aw), t, [z('upperarm_' + s), b], { cloth: o.armCloth ?? 1.15, step: st, pen: pn, tex: ['weave', o.weave ?? 0.3], root: 1, lap: 18 * k, sw: o.armSw, f: o.armF && (g => o.armF(s, g)), cast: !far, after: o.pat ? () => { o.pat(f, A, B, 40 * k); o.pat(f, B, e, 34 * k); } : undefined });
    f.bone(b); if (o.cuffFn) o.cuffFn(s, e, d, 29 * k * aw); else if (o.cuff !== false) M.cuff(f, e, d, (ro > 0.8 ? 25 : 29) * k * aw, (o.cuffH || 16) * k, o.cuffT || t, { tex: ['weave', 0.3], pen: pn, step: 2.6 * Math.max(0.8, k) }); if (o.elbowIce) M.icicles(f, [add(B, [-12 * k, 22 * k]), add(B, [12 * k, 24 * k])], 2, 12 * k, 44 * k, 8 * k); };
  const leg = s => { const c = s.toUpperCase(), Hh = J['H' + c], Kk = J['K' + c], A = J['A' + c], far = s === 'f', t = far ? dim(o.tr || T.canvas, 0.24) : (o.tr || T.canvas), sk = (far ? SKf : SK).map((v, i) => mix(v, T.bite[i], o.bite ?? 0.45)), h = o['hem_' + s] ?? o.hem ?? 0.55, a = o['foot_' + s] ?? (m > 0 ? 0 : Math.PI), e = [Math.cos(a), Math.sin(a)]; let dn = [-e[1], e[0]]; if (dn[0] * (A[0] - Kk[0]) + dn[1] * (A[1] - Kk[1]) < 0) dn = mul(dn, -1);
    const P = (x, y) => add(A, add(mul(e, x * k), mul(dn, y * k)));
    if (o.boots) M.boot(f, lerp(Kk, A, 0.2), A, P(0, 34)[1], 34 * k * (o.bw || 1), 88 * k, far ? dim(o.bootT || T.tar, 0.2) : (o.bootT || T.tar), [z('shin_' + s), z('foot_' + s)], { dir: m, step: st, pen: pn });
    else { M.bareShin(f, lerp(Kk, A, 0.2), A, P(-20, 32), P(36, 33), P(58, 31), 46 * k * (o.shw || 1), sk, [z('shin_' + s), z('foot_' + s)], { open: p => E.len(sub(p, Kk)) < E.len(sub(A, Kk)) * Math.min(0.6, h + 0.05), nail: '#3f3a54', outer: !far, lk: 0.8 * k }); }
    M.limb(f, [Hh, Kk, lerp(Kk, A, h)], (o.legR || [48, 43, 35, 35, 34]).map(v => v * k * lw), t, [z('thigh_' + s), z('shin_' + s)], { cloth: 1.2, step: st, pen: pn, tex: ['weave', 0.35], root: 1.25, lap: 20 * k, cast: !far, after: o.trPat ? () => { o.trPat(f, Hh, Kk, 46 * k); o.trPat(f, Kk, A, 38 * k); } : undefined, within: [(x, y) => { const u = norm(sub(A, Kk)), q = lerp(Kk, A, h), d = (x - q[0]) * u[0] + (y - q[1]) * u[1], w = (x - q[0]) * -u[1] + (y - q[1]) * u[0]; return (6 + 5 * Math.sin(w * 0.3 / k) + 3 * Math.sin(w * 0.71 / k + 1)) * k - d; }] });
    const hq = lerp(Kk, A, h); if (o.hemIce) { const u = norm(sub(A, Kk)), n = [-u[1], u[0]]; f.bone(z('shin_' + s)); M.icicles(f, [add(hq, mul(n, 24 * k)), add(hq, mul(n, -24 * k))], 3, 8 * k, 34 * k, 7 * k); } if (o.after_leg) o.after_leg(s, { P, hq, sk }); };
  if (!o.farFront && !o.farMid) arm('f'); if (o.pre) o.pre(); if (!o.noLegs) { if (o.skipLeg !== 'f') leg('f'); if (o.skipLeg !== 'n') leg('n'); if (o.midLeg) o.midLeg(); } if (o.afterLegs) o.afterLegs();
  const up = norm(sub(J.N, J.P)), si = [-up[1] * m, up[0] * m], U = (x, y) => add(lerp(J.P, J.N, y), mul(si, x * k)), hipC = lerp(J.HN, J.HF, 0.5), sh = lerp(J.SN, J.SF, 0.5), sw = E.len(sub(J.SN, J.SF)) / 2;   // U(x: toward his front, y: 0 waist 1 neck)
  f.bone(z('pelvis')); if (!o.noLegs) solid(f, [cap([J.HN, J.HF], [47 * k * lw, 45 * k * lw]), cap([hipC, J.P], [46 * k * tw, 48 * k * tw])], o.tr || T.canvas, { step: st, pen: pn, tex: ['weave', 0.35], ink: true, open: p => (p[1] - J.P[1]) * -up[1] + (p[0] - J.P[0]) * -up[0] > 24 * k });
  const hemY = o.hemY ?? -0.12, I = share(f, () => solid(f, [cap([U(0, hemY - 0.2), U(o.belly ? 10 : 2, 0.3), U(4, 0.78)], [50 * k * tw, (o.belly ? 60 : 53) * k * tw, 47 * k * tw], 1), cap([J.SN, sh, J.SF], [36 * k * (o.shd || tw), 46 * k * tw, 34 * k * (o.shd || tw)], 1), ...(o.torsoM ? o.torsoM(U) : []), ...(o.belly ? [egg(U(20, 0.2), 52 * k, 44 * k, 0, 46 * k)] : []), ...(o.noFolds ? [] : folds([[[U(-26, 0.88), U(-4, 0.6), U(40, 0.5)], 8 * k, 1], [[U(44, 0.86), U(14, 0.56), U(-24, 0.4)], 8 * k, 1], [[U(-46, 0.36), U(-8, 0.16), U(36, 0.2)], 8 * k, 1], [[U(-40, 0.1), U(0, -0.04), U(44, 0.04)], 7 * k, 0.9]], f.L))], S, Object.assign({ step: st, pen: pn * 1.05, soft: 20 * k, tex: ['weave', o.weave ?? 0.3], cast: true, within: [(x, y) => { const p = [x, y], u = -((p[0] - J.P[0]) * up[0] + (p[1] - J.P[1]) * up[1]), w = (p[0] - J.P[0]) * si[0] + (p[1] - J.P[1]) * si[1]; return -u - hemY * E.len(sub(J.N, J.P)) + (4 * Math.sin(w * 0.16 / k) + 2 * Math.sin(w * 0.41 / k)) * k; }], after: I0 => { if (o.pat) o.pat(f, U(0, 1.1), U(0, hemY - 0.1), 62 * k); if (o.after_torso) o.after_torso(U, I0); } }, {})), [[z('torso'), half(J.TT, up, 30 * k)], [z('pelvis'), half(J.TT, mul(up, -1), 30 * k)]]);
  if (o.front) { f.bone(z('torso')); M.rimeOn(f, I, U(90, 0.92), U(90, 0.12), 10 * k, { dir: [1, -0.3] }); }
  if (o.belt) o.belt(U, z); if (o.farMid) arm('f'); f.bone(z('torso'));
  const HC = o.HC || add(J.N, add(mul(up, 50 * k), mul(si, 18 * k))), HH = (o.HH || 96) * k, hF = M.headFrame(HC, o.hA ?? 0.1, HH, m), h = p => hF([p])[0];
  f.bone(z('head')); solid(f, [cap([lerp(J.N, HC, -0.2), lerp(J.N, HC, 0.62)], [25 * k * (o.nw || 1), 24 * k * (o.nw || 1)])], dim(SK, o.nd ?? 0.32), { step: st, pen: pn, open: p => E.len(sub(p, J.N)) < 24 * k, soft: 6 });
  for (const b of o.back || []) b(f, hF); const C = sk5(SK); C.lip = o.lip || '#5d5f74'; M.head(f, hF, C, Object.assign({ relief: { step: 2.1 * Math.max(0.8, k), hatch: 6.4 }, open: 0.2, eye: 'blind', gaunt: 0.4, brow: 1, browCol: '#4a4c53', wide: 0.6, age: 0.9, lk: 1.05 * k, look: { inkW: 1.7 * pn, inkHeavy: 3.7 * pn } }, o.face || {})); for (const b of o.hat || []) b(f, hF);
  if (o.collar) { f.bone(z('torso')); o.collar(U); }
  if (o.farFront) arm('f'); if (o.mid) o.mid(U, hF); arm('n'); for (const s of o.late || []) { f.bone(z('hand_' + s)); o['hand_' + s](f, J['W' + s.toUpperCase()], s === 'f' ? SKf : SK); }
  return { U, hF, h, I, up, si, z, HC };
}

Object.assign(module.exports, { man });
// wet fur along an edge: a dark roll with locks lying off it, in clumps, the points hanging. side: +1 / -1, which side of the line it grows to
function furEdge(f, pts, w, t, o = {}) { const c = M.spline(pts, 6), n = c.length, sg = o.side || 1; f.line(c, w * 0.9 + 3.4, INK); f.line(c, w * 0.9, t[3]);
  for (const pass of [0, 1]) for (let i = 0; i < n; i++) { if (f.r() < 0.12) continue; const p = c[i], d = norm(sub(c[Math.min(n - 1, i + 1)], c[Math.max(0, i - 1)])), m = mul([-d[1], d[0]], sg), g = o.dir || [0, 0.55], r = add(p, mul(m, (pass ? -0.42 : 0.05) * w + rnd(f, -0.15, 0.15) * w)), v = norm(add(add(mul(m, 0.8), mul(d, rnd(f, -0.25, 0.7))), g)), l = w * rnd(f, 0.55, 1.25), k = rnd(f, -0.2, 0.2) * l, b = add(add(r, mul(v, l * 0.5)), mul(d, k)), e = add(r, mul(v, l)), wd = w * rnd(f, 0.2, 0.36);
    f.stroke([r, b, e], wd + 3, INK, { taper: 'start' }); f.stroke([r, b, lerp(r, e, 0.95)], wd, t[f.r() < 0.3 ? 1 : f.r() < 0.6 ? 2 : 3], { taper: 'start' }); if (f.r() < 0.4) f.stroke([r, b], wd * 0.35, t[0], { op: 0.7 }); } }
Object.assign(module.exports, { furEdge });
