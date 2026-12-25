// World VI: plumage, wings and talons for the two harpies (2026-12-23). Every feather is its own drawing, placed from the bones of the wing
// or from the light on the form it grows from; static stands them on end, so no row lies quite flat.
'use strict';
const A = require('./kit_coastA');
const { K, E, INK, C, cap, egg, folds, solid, clipDraw, half, share } = A;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), R = (f, a, b) => a + (b - a) * f.r();

// one feather. p root, a direction, l length, w breadth, t its tones, i which of them; o.c bend, o.pt how pointed 0..1, o.split, o.sw ink
function feather(f, p, a, l, w, t, i, o = {}) {
  const c = (o.c || 0) * l, y = x => c * x * x, pt = o.pt ?? 0.4, q = frame(p, a, 1), P = v => q(v.map(z => z[2] ? [z[0] * l, z[1] * w + y(z[0]), 1] : [z[0] * l, z[1] * w + y(z[0])])), m = 0.86 - pt * 0.16;
  const up = [[0, -0.2], [0.18, -0.42], [m * 0.6, -0.5], [m, -0.42 + pt * 0.12]], dn = [[m, 0.42 - pt * 0.1], [m * 0.6, 0.5], [0.18, 0.44], [0, 0.2]];
  const sp = o.split ? [[0.62, -0.46, 1], [0.56, -0.08, 1], [0.7, -0.42, 1]] : null, poly = P([...up.slice(0, 2), ...(sp ? sp : [up[2]]), up[3], [1, 0.02, 1], ...(o.nick ? [[0.88, 0.2, 1], [0.8, 0.12, 1], [0.8, 0.42]] : [dn[0]]), ...dn.slice(1)]);
  const col = t[Math.max(0, Math.min(4, i))]; f.flat(poly, col, { stroke: INK, sw: o.sw || 1.6 });
  f.flat(P([[0.04, 0.02], [0.5, 0.02], [0.97, 0.03], [m, 0.36], [m * 0.6, 0.44], [0.18, 0.38]]), t[Math.min(4, i + 1)], { op: 0.75 });
  if (o.barbs !== false && l > 26) for (let k = 0; k < Math.min(7, l / 15); k++) { const x = 0.16 + 0.54 * (k + f.r() * 0.6) / Math.min(7, l / 15), s = k % 2 ? 1 : -1; f.line(P([[x - 0.05, 0], [x + 0.06, s * 0.36]]), Math.max(0.7, (o.sw || 1.6) * 0.5), INK, { op: 0.45 }); }
  f.line(P([[0.02, 0], [0.5, 0], [0.95, 0.01]]), Math.max(0.9, w * 0.07), t[Math.max(0, i - (o.sh ?? 2))], { op: 0.8 });
  if (o.barbs === false) f.line(P([[0.5, 0.38], [m - 0.04, 0.28], [0.93, 0.02], [m - 0.04, -0.3], [0.5, -0.4]]), Math.max(1, w * 0.09), t[Math.max(0, i - 1)], { op: 0.65 });   // each small feather edged paler, as a gull's are
  if (o.tip) f.flat(P([[0.8, -0.38 + pt * 0.1], [1, 0.02, 1], [0.82, 0.36], [0.74, 0.1]]), '#0c0d12', { op: 0.75 });
}
// plumage over a form drawn with solid(): feathers laid tail end first along flow(p), each toned by the light on the form where it lies.
// o.g spacing, o.l, o.w, o.keep(p), o.stray, o.edge: share that breaks the outline, o.free(p)
function plumage(f, info, t, flow, o = {}) {
  const { S, bb, lam } = info, g = o.g || 13, l = o.l || 26, w = o.w || 13, reg = A.reg(S), th = o.th || [0.93, 0.76, 0.47, 0.18], idx = v => (v > th[0] ? 0 : v > th[1] ? 1 : v > th[2] ? 2 : v > th[3] ? 3 : 4), L = [];
  for (let y = bb[1]; y < bb[3]; y += g * 0.8) for (let x = bb[0]; x < bb[2]; x += g) { const p = [x + (f.r() - 0.5) * g * 0.9, y + (f.r() - 0.5) * g * 0.7]; if (reg(...p) < 0 || (o.keep && f.r() > o.keep(p))) continue; L.push(p); }
  const m = o.sort || flow([(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2]); L.sort((a, b) => (b[0] * m[0] + b[1] * m[1]) - (a[0] * m[0] + a[1] * m[1]));
  for (const p of L) { const d = norm(flow(p)), a = Math.atan2(d[1], d[0]) + (f.r() - 0.5) * (o.stray ?? 0.5), v = lam(p[0], p[1]), s = 0.75 + f.r() * 0.55; feather(f, p, a, l * s, w * s, t, Math.min(4, idx(v) + (f.r() < 0.2 ? 1 : 0)), { c: (f.r() - 0.5) * 0.25, pt: 0.1 + f.r() * 0.7, sw: o.sw || 1.3, split: f.r() < 0.2, nick: f.r() < 0.2, barbs: false, sh: 1 }); }
}
// a WING. S shoulder, E elbow, W wrist, T tip of the longest feather; sd: which side the feathers fall on (+1: right of the way from S to T);
// ch: length of the arm's feathers; bones [1, 2, 3]; t tones; o.k size, o.lack: primaries lost, o.under: seen from below (pale lining)
function wing(f, W0, ch, sd, bones, t, o = {}) {
  const { S, E: El, W, T: Tp } = W0, k = o.k || 1, a1 = ang(S, El), a2 = ang(El, W), a3 = ang(W, Tp), L3 = E.len(sub(Tp, W)), turn = (a, b, u) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * u; };
  const back = o.back ?? turn(a1, a2, 0.6) + sd * 1.75, sw = 1.7 * Math.sqrt(k), und = o.under ? t.map((c, i) => mix(c, C.plumeP[Math.min(4, i + 1)], 0.55)) : t;
  // primaries: ten, from the longest in; fingers of the wing standing apart at their ends
  f.bone(bones[2]); const n = o.n || 10; for (let i = 0; i < n; i++) { const u = i / (n - 1); if ((o.lack || []).includes(i)) continue; const a = turn(a3, back, Math.pow(u, 1.25) * 0.86) + R(f, -0.03, 0.03), l = (L3 * (1 - u) + ch * 1.1 * u) * (1 - 0.1 * Math.sin(Math.PI * u)) * R(f, 0.95, 1.04) * (i === 0 ? 0.93 : 1), root = lerp(W, lerp(El, W, 0.72), u * 0.9); feather(f, add(root, rot([-6 * k, 0], a)), a, l, (17 + 7 * u) * k, t, i % 3 === 2 ? 3 : 2, { c: sd * -0.05, pt: 0.85 - 0.5 * u, sw, tip: i < 6 && !o.under, split: (i * 7) % 5 === 1, nick: i % 4 === 2 }); }
  // secondaries on the forearm, tertials on the upper arm
  const row = (P0, P1, m, u0, u1, len, wd, tt, i0, oo = {}) => { for (let i = 0; i < m; i++) { const u = i / (m - 1), a = turn(a3, back, u0 + (u1 - u0) * u) + R(f, -1, 1) * (oo.st ?? 0.05); feather(f, lerp(P0, P1, u), a, len * R(f, 0.86, 1.1) * (oo.grow ? 1 + oo.grow * u : 1), wd * R(f, 0.9, 1.15), tt, i0 + (f.r() < 0.3 ? 1 : 0), { c: sd * -0.04 + R(f, -0.05, 0.05), pt: oo.pt ?? 0.3, sw: sw * (oo.sw || 1), split: f.r() < 0.18, nick: f.r() < 0.14, barbs: oo.barbs, sh: oo.barbs === false ? 1 : 2 }); } };
  f.bone(bones[1]); row(W, El, 9, 0.8, 1, ch * 0.98, 21 * k, t, 2, { pt: 0.35 });
  f.bone(bones[0]); row(lerp(El, S, 0.02), S, 7, 0.98, 1.12, ch * 0.86, 21 * k, t, 2, { pt: 0.35, grow: -0.25 });
  // coverts: greater, middle, lesser: shorter and paler toward the arm, more of them on end
  const off = (P, q) => add(P, rot([q, 0], back));
  for (const [len, wd, tt, st, m] of [[0.56, 20, und.map((c, i) => mix(c, C.plumeP[i], o.pale ?? 0.32)), 0.12, 8], [0.38, 19, und, 0.2, 9], [0.24, 16, und, 0.34, 10]]) {
    f.bone(bones[2]); row(lerp(W, Tp, 0.1 * (1 - len)), lerp(W, El, 0.12), 5, 0.36, 0.8, ch * len * 1.05, wd * k, tt, len < 0.5 ? 1 : 2, { st, barbs: false, sw: 0.85 });
    f.bone(bones[1]); row(W, El, m, 0.78, 1, ch * len, wd * k, tt, len < 0.5 ? 1 : 2, { st, barbs: false, sw: 0.85 }); f.bone(bones[0]); row(El, S, m - 1, 0.98, 1.1, ch * len, wd * k, tt, len < 0.5 ? 1 : 2, { st, barbs: false, sw: 0.85 }); }
  // the arm under them: a woman's arm gone to a bird's, short feathers lying along it, on end along the leading edge
  const arm = [cap([S, lerp(S, El, 0.45), El], [23 * k, 20 * k, 15 * k], 1), cap([El, lerp(El, W, 0.35), W], [15 * k, 16 * k, 11 * k], 1), cap([W, lerp(W, Tp, 0.16)], [11 * k, 5 * k], 1)], u1 = norm(sub(El, S)), v1 = norm(sub(W, El)), cu = norm(add(u1, v1)), cw = norm(add(v1, norm(sub(Tp, W))));
  const cut = [[bones[0], half(El, mul(cu, -1), 14 * k)], [bones[1], [half(El, cu, 14 * k), half(W, mul(cw, -1), 10 * k)]], [bones[2], half(W, cw, 10 * k)]];
  share(f, () => { const I = solid(f, arm, t, { step: 2.8 * Math.sqrt(k), pen: 1.1 * Math.sqrt(k), soft: 10 * k, hatch: 0, open: p => E.len(sub(p, S)) < 20 * k });
    plumage(f, I, und, p => { const d = E.len(sub(p, S)) < E.len(sub(p, W)) ? u1 : v1; return add(d, rot([0.55, 0], back)); }, { g: 11 * k, l: 21 * k, w: 11 * k, stray: 0.6, sw: 1.2 * Math.sqrt(k) });
    const led = [lerp(S, El, 0.15), lerp(S, El, 0.4), lerp(S, El, 0.7), El, lerp(El, W, 0.25), lerp(El, W, 0.5), lerp(El, W, 0.75), W]; led.forEach((p, i) => { for (let j = 0; j < 2; j++) { const a = back + Math.PI + R(f, -0.7, 0.7), r = add(p, add(rot([10 * k, 0], back + Math.PI), mul(u1, R(f, -8, 8) * k))); feather(f, r, a, R(f, 13, 24) * k, 7 * k, und, 2, { pt: 0.9, sw: 1.2 * Math.sqrt(k), barbs: false }); } }); }, cut);
  // the hand that is left: a thumb and one finger, clawed, at the wrist
  if (o.claw !== false) { f.bone(bones[2]); const sk = o.skin || C.harpy; for (const [da, l, w] of [[-0.55, 34, 6], [-0.1, 44, 6.4]]) { const a = turn(a3, back + Math.PI, 0.35) + sd * da * -1, p0 = add(W, rot([4 * k, 0], a)), p1 = add(p0, rot([l * 0.55 * k, 0], a)), p2 = add(p1, rot([l * 0.45 * k, 0], a + sd * 0.7)); solid(f, [cap([p0, p1, p2], [w * k, w * 0.86 * k, w * 0.6 * k], 1), egg(p1, w * 0.95 * k, w * 0.9 * k, 0, w * k)], sk, { step: 2 * Math.sqrt(k), pen: 1.05 * Math.sqrt(k), soft: 3 * k, hatch: 6 * k, open: p => E.len(sub(p, p0)) < 7 * k }); claw(f, p2, a + sd * 1.0, 21 * k, 7 * k, sd); } }
}
// a hooked claw: black horn, one light down its back
function claw(f, p, a, l, w, s = 1) { const q = frame(p, a, 1), P = [[-l * 0.12, -w * 0.5], [l * 0.4, -w * 0.52], [l * 0.82, s * l * 0.12 - w * 0.18], [l, s * l * 0.36, 1], [l * 0.7, s * l * 0.16 + w * 0.25], [l * 0.3, w * 0.42], [-l * 0.12, w * 0.5]].map(v => v[2] ? v : v.slice(0, 2)); if (s < 0) P.forEach(v => { v[1] = v[1]; }); f.flat(q(P), '#23232b', { stroke: INK, sw: Math.max(1.4, w * 0.22) }); f.line(q([[0, -w * 0.18], [l * 0.42, -w * 0.2], [l * 0.78, s * l * 0.1]]), w * 0.18, '#9aa0a8', { op: 0.9 }); }
// a TALON FOOT. K0 where the shank leaves the plumage, An ankle; toes: [[angle, length, curl]..], the last one the hind toe; k size.
// scaled skin on top, pads below, a knuckle at each joint
function talon(f, K0, An, toes, k, t, bones, o = {}) {
  const S = { step: 2.2 * Math.sqrt(k), pen: 1.1 * Math.sqrt(k), soft: 5 * k, hatch: 7 * Math.sqrt(k) }, scute = (a, b, w, n) => { const d = norm(sub(b, a)), m = [-d[1], d[0]], L = E.len(sub(b, a)); for (let i = 0; i < n; i++) { const p = lerp(a, b, (i + 0.5) / n); f.stroke([add(p, mul(m, -w)), add(p, mul(d, L / n * 0.55)), add(p, mul(m, w))], 1.5 * Math.sqrt(k), INK, { op: 0.6 }); } };
  f.bone(bones[0]); solid(f, [cap([K0, lerp(K0, An, 0.5), An], [11 * k, 8.6 * k, 10 * k], 1)], t, Object.assign({}, S, { open: p => E.len(sub(p, An)) < 11 * k || E.len(sub(p, K0)) < 10 * k, after: () => scute(K0, An, 7 * k, Math.round(E.len(sub(An, K0)) / (7 * k))) }));
  f.bone(bones[1]); const order = o.order || toes.map((_, i) => i).reverse();
  for (const i of order) { const [a, l, c] = toes[i], w = (i === toes.length - 1 ? 7.4 : 7.8) * k, L = l * k, p1 = add(An, rot([L * 0.42, 0], a)), p2 = add(p1, rot([L * 0.33, 0], a + c * 0.5)), p3 = add(p2, rot([L * 0.25, 0], a + c)), tt = (o.dim || []).includes(i) ? A.dim(t, 0.25) : t; claw(f, add(p3, rot([-2 * k, 0], a + c)), a + c * 1.25, 27 * k, 9 * k, Math.sign(c) || 1);
    solid(f, [cap([An, p1, p2, p3], [w * 1.12, w * 0.9, w * 0.85, w * 0.62], 1), ...[p1, p2].map(p => egg(p, w * 1.1, w * 1.05, 0, w * 1.08))], tt, Object.assign({}, S, { open: p => E.len(sub(p, An)) < 9 * k, after: () => { scute(An, p1, w * 0.8, 4); scute(p1, p2, w * 0.7, 3); scute(p2, p3, w * 0.6, 2); } })); }
  solid(f, [egg(An, 9.5 * k, 9 * k, 0, 9 * k)], t, Object.assign({}, S, { open: () => true, after: () => scute(add(An, [-6 * k, -6 * k]), add(An, [6 * k, 8 * k]), 8 * k, 3) }));
}
// hair blown out behind a head: locks from roots, each a tapering ribbon with strands inside, drawn back to front. L: [[points], width, tone]
function mane(f, L, t, o = {}) { for (const [p, w, i] of L) { const c = A.spline(p, 6), n = c.length, wd = j => w * (0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, 0.22 + 0.78 * j / (n - 1)))) * (1 - 0.92 * Math.pow(j / (n - 1), 3)), N = j => { const d = norm(sub(c[Math.min(n - 1, j + 1)], c[Math.max(0, j - 1)])); return [-d[1], d[0]]; }, rb = v => c.map((q, j) => add(q, mul(N(j), v * wd(j) / 2)));
    const u = rb(1), d = rb(-1); f.flat([...u, ...d.slice().reverse()].map(q => q), t[i], { stroke: INK, sw: o.sw || 1.8 }); const lit = N(n >> 1), s = lit[0] * f.L[0] + lit[1] * f.L[1] > 0 ? 1 : -1;
    f.stroke(rb(-s * 0.55).slice(1, -1), w * 0.36, t[Math.min(4, i + 1)], { op: 0.85 }); f.stroke(rb(s * 0.45).slice(2, -2), w * 0.24, t[Math.max(0, i - 1)], { op: 0.9 }); for (const v of [-0.2, 0.15, 0.6]) f.line(rb(v).slice(1, -1), 1.1, v === 0.15 ? t[Math.max(0, i - 2)] : INK, { op: 0.6 }); } }
module.exports = Object.assign({}, A, { feather, plumage, wing, claw, talon, mane, ang });
