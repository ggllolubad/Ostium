// The people of the Black Pyre (2026-12-23): what ash_pardoner, scold, recanter, questioner, bellows_sister, pyre_bearer and the confessor share.
// On top of kit_pyre2.js (black fire, char, seams, rubric), kit_mireB.js (cloth, straps, hands on poles) and kit_brethren.js (faces, hair).
// Everything draws into the current bone, facing right, light from the upper right.
//   face()     a pyre face: ash-grey skin over the brethren's skull. FACE: its colours
//   rod()      a wooden pole with bark, wear and grain    amp(), roll(), bull(): lead flask, rolled pardon, folded bull with its lead seal
//   shoe()     a low worn shoe on its last nail; lift: heel off the floor, turned about the toe. wrapLeg(): hose, then strips of sacking
//   ashOn()    ash that has settled on what faces up    burntCloth(): the burnt edge of a garment, bitten, black and violet
//   hole()     what the void took    grin(): an open mouth with its own teeth, one broken    tipBurn(): burning fingertips
'use strict';
const B = require('./kit_mireB');
const Y = require('./kit_pyre2');
const Q = require('./kit_brethren');
const { unmade } = require('./unmade');
const { G, W3, E, INK, F2, F3, V2, pal, clip, split, side, rnd, form, fo } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const VH = Y.VH;
const T = {
  skin: pal('#a09490', { d: '#5b4f58', dd: '#2b2431', l: '#d3c7bd' }), skinF: pal('#776c70', { d: '#453c47', dd: '#231d2a', l: '#9e9291' }), char: pal('#3e363b', { d: '#241f25', dd: '#100d12', l: '#756a6c' }),
  wool: pal('#716d6d', { d: '#413e44', dd: '#1f1c22', l: '#a7a19c' }), woolF: pal('#4d494c', { d: '#2d2a30', dd: '#161419', l: '#736d6c' }), sack: pal('#8d826c', { d: '#514a43', dd: '#272226', l: '#c2b696' }), sackF: pal('#5f574b', { d: '#38322f', dd: '#1b181b', l: '#877c68' }),
  hide: pal('#614637', { d: '#352720', dd: '#181011', l: '#997259' }), hideF: pal('#43322a', { d: '#271d1a', dd: '#130e0e', l: '#6b5143' }), oak: pal('#4b3c36', { d: '#2a2223', dd: '#131013', l: '#806a5a' }), ash: pal('#7c6b58', { d: '#443a34', dd: '#1f1a1b', l: '#b7a27f' }),
  linen: pal('#a69d8e', { d: '#625b5c', dd: '#302b32', l: '#dad1bd' }), parch: pal('#a8946c', { d: '#62523e', dd: '#2d241f', l: '#dcca9c' }), lead: { c: '#6d6e77', d: '#3d3e48', dd: '#1c1d25', l: '#a5a6ae', h: '#e2e3e8' }, iron: Y.C.iron,
};
const FACE = { skin: '#a3968f', shade: '#574a53', warm: '#8c5f5a', cool: '#443d55', light: '#dbcec2', lip: '#7b5350' };
const fig = (seed, gy, k = 1, o = {}) => G.big(new E.Fig(Y.foe(seed, Object.assign({ groundY: gy, inkW: 1.9, inkHeavy: 4 }, o))), k);
const FLof = f => (p, c, op) => f.flat(p, c, { op });
// a head on its neck. nb: the neck's foot, nw its width there. returns the head frame
function face(f, nb, nw, HC, H, a, o = {}) { const v = Object.assign({}, FACE, o); if (nb) Q.neck(f, nb, HC, H, a, v, nw); const hf = Q.face(f, HC, H, a, v); return { hf, h: q => hf([q])[0], v, k: H / 98 }; }
const hole = (f, c, rx, ry, a) => unmade(f, c, rx, ry, a);

function rod(f, pts, ws, P = T.ash, o = {}) {
  const R = W3.rib(pts, ws, 10), n = o.n || 26, b = R.band(0, 1, 1, -1, n), up = R.at(0.5).n, s = up[0] * f.L[0] + up[1] * f.L[1] > 0 ? 1 : -1;
  form(f, b.map((q, i) => i === 0 || i === n || i === n + 1 || i === 2 * n + 1 ? [...q, 1] : q), { fill: P.c, shadow: P.d, light: P.l, shade: 0.3, maxShade: 4, inkW: o.inkW ?? 1.8, inkHeavy: o.inkHeavy ?? 3.4, hatch: false, cast: o.cast ?? true }, () => {
    f.flat(R.band(0, 1, -s * 0.15, -s * 1.3), P.d, { op: 0.75 }); f.flat(R.band(0, 1, -s * 0.6, -s * 1.3), P.dd, { op: 0.55 }); for (let i = 0; i < R.L / 80; i++) { const u = (i + f.r() * 0.6) / (R.L / 80); f.flat(R.band(u, u + 0.09, s * 0.3, s * 0.8, 6), P.l, { op: 0.5 }); }
    const m = Math.round(R.L / 11); for (let i = 0; i < m; i++) { const u = f.r(), v = rnd(f, -0.9, 0.9), l = rnd(f, 8, 34) / R.L; f.stroke([R.on(u, v), R.on(u + l * 0.5, v + rnd(f, -0.12, 0.12)), R.on(u + l, v)], rnd(f, 1, 2), i % 3 ? P.dd : P.l, { op: i % 3 ? 0.65 : 0.5 }); }
    for (let i = 0; i < R.L / 190; i++) { const u = rnd(f, 0.06, 0.94), v = rnd(f, -0.3, 0.3), d = 7 / R.L; f.stroke([R.on(u - d * 1.6, v), R.on(u, v + 0.42), R.on(u + d * 1.6, v)], 1.6, P.dd, { op: 0.85 }); f.stroke([R.on(u - d, v - 0.05), R.on(u + d, v)], 3.4, P.dd, { op: 0.8 }); }
    if (o.after) o.after(R, s); });
  return R;
}
const cord = (f, l, w = 2.2, c = '#6e5f4b') => B.cord(f, l, w, c);
// a pilgrim's flask of lead, two ears on its neck, the mouth crimped shut. p: where its cord ends
function amp(f, p, s, o = {}) {
  const P = T.lead, F = frame(p, o.a || 0, s), mk = o.mark ?? 0, w = o.w || 1, W = q => F(q.map(z => [z[0] * w, z[1], z[2] || 0]));
  for (const x of [-1, 1]) { const l = W([[x * 0.2, 0.36], [x * 0.52, 0.2], [x * 0.46, 0.62], [x * 0.3, 0.72]]); f.line(l, s * 0.17 + 2, INK); f.line(l, s * 0.17, P.c); }
  form(f, W([[-0.3, -0.06, 1], [0.0, -0.12], [0.31, -0.03, 1], [0.2, 0.2], [0.2, 0.52], [0.56, 0.74], [0.76, 1.16], [0.62, 1.64], [0.2, 1.88], [-0.22, 1.88], [-0.64, 1.62], [-0.76, 1.14], [-0.54, 0.72], [-0.2, 0.52], [-0.2, 0.2]]), { fill: P.c, shadow: P.d, light: P.l, shade: 0.3, maxShade: s * 0.3, inkW: 1.4, inkHeavy: 2.8, hatch: false, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.3 }, () => {
    f.flat(W([[-1, 0.6], [-0.2, 0.6], [-0.34, 1.2], [0.1, 1.7], [0.7, 1.6], [0.6, 2.2], [-1, 2.2]]), P.d, { op: 0.8 }); f.flat(W([[-1, 1.0], [-0.56, 1.1], [-0.3, 1.66], [0.3, 1.86], [0.2, 2.2], [-1, 2.2]]), P.dd, { op: 0.6 }); f.flat(W([[0.24, 0.72], [0.54, 0.98], [0.56, 1.3], [0.36, 1.1]]), P.h, { op: 0.75 }); f.flat(W([[0.02, 0.0], [0.24, 0.02], [0.14, 0.46], [0.06, 0.4]]), P.l, { op: 0.8 });
    const st = [[[[0, 0.86], [0, 1.52]], [[-0.26, 1.08], [0.28, 1.06]]], [[[-0.28, 1.5], [-0.26, 0.96], [0.0, 1.3], [0.26, 0.94], [0.3, 1.46]]], [[[0.02, 1.56], [-0.22, 1.32], [-0.04, 1.02], [0.0, 0.8], [0.2, 1.1], [0.2, 1.36], [0.02, 1.56]]]][mk % 3]; for (const l of st) { f.line(W(l).map(q => add(q, [-0.8, 1])), Math.max(1.4, s * 0.1), P.h, { op: 0.5 }); f.line(W(l), Math.max(1.3, s * 0.1), P.dd, { op: 0.9 }); } });
}
// a pardon rolled up, its corner loose, a cord round it and a grey seal hanging off that. p: the cord's end, l its length
function roll(f, p, l, w, a = 0, o = {}) {
  const P = o.p || T.parch, F = q => frame(p, a, 1)(q);
  form(f, F([[-w * 0.5, 2, 1], [-w * 0.3, -2], [w * 0.4, -1], [w * 0.52, 3, 1], [w * 0.46, l * 0.5], [w * 0.52, l, 1], [w * 0.1, l + 3], [-w * 0.46, l - 1, 1], [-w * 0.54, l * 0.5]]), { fill: P.c, shadow: P.d, light: P.l, shade: 0.3, maxShade: w * 0.3, inkW: 1.4, inkHeavy: 2.8, hatch: false, cast: false }, () => { f.flat(F([[-w, -4], [-w * 0.16, -4], [-w * 0.2, l * 0.5], [-w * 0.1, l + 6], [-w, l + 6]]), P.d, { op: 0.75 }); f.flat(F([[w * 0.14, 2], [w * 0.36, 2], [w * 0.32, l * 0.6], [w * 0.36, l], [w * 0.16, l]]), P.l, { op: 0.75 }); f.line(F([[w * 0.06, 0], [w * 0.0, l * 0.5], [w * 0.08, l + 2]]), 1.4, P.dd, { op: 0.8 }); f.flat(F([[-w, l - 7], [0, l - 5], [w, l - 9], [w, l + 8], [-w, l + 8]]), '#17131a', { op: 0.8 }); });
  f.flat(F(ell([0, 1], w * 0.42, 2.6, 0, 9)), P.dd, { stroke: INK, sw: 1 }); f.line(F([[-w * 0.16, 1.2], [w * 0.1, 0.4], [w * 0.2, 1.8]]), 1, P.l, { op: 0.8 });
  const m = l * 0.46; f.line(F([[-w * 0.56, m], [0, m + 2.4], [w * 0.52, m]]), 3.4, INK); f.line(F([[-w * 0.56, m], [0, m + 2.4], [w * 0.52, m]]), 1.6, o.tie || '#7e2a22'); const s = F([[w * 0.16, m + 12]])[0]; f.line([F([[w * 0.1, m + 2]])[0], s], 1.6, o.tie || '#7e2a22');
  f.flat(ell(s, w * 0.3, w * 0.26, 0.3, 9).map(q => add(q, [rnd(f, -0.7, 0.7), rnd(f, -0.7, 0.7)])), '#6b6668', { stroke: INK, sw: 1.3 }); f.line([add(s, [-w * 0.05, -w * 0.12]), add(s, [w * 0.14, -w * 0.08])], 1.3, '#cbc4c2');
}
// low worn shoe pointing +x. A the ankle; s scale. lift (radians): the heel is off the floor, the foot turned about its toe joint
function lifted(f, P, a, draw) { if (!a) return draw(); const i0 = f.out.length; draw(); const b = f.out.splice(i0).join('\n'); f.raw(`<g transform="rotate(${(a * 57.3).toFixed(1)} ${P[0].toFixed(1)} ${P[1].toFixed(1)})">${b}</g>`); }
function shoe(f, x, gy, s, c, o = {}) {
  const F = q => q.map(z => [x + z[0] * s, gy + z[1] * s, z[2]]); lifted(f, F([[44, 0]])[0], o.lift || 0, () => {
    form(f, F([[-25, -46], [-6, -50], [16, -47], [25, -36], [44, -30], [62, -22], [72, -12], [72, -3, 1], [20, -1], [-28, 0, 1], [-31, -14], [-27, -30]]), B.LE(f, c, { inkW: 1.8, inkHeavy: 3.6 }), () => {
      f.flat(F([[-40, -50], [-10, -52], [-4, -30], [16, -18], [50, -12], [80, -9], [80, 6], [-40, 6]]), c.d, { op: 0.75 }); f.flat(F([[-40, -50], [-19, -50], [-16, -24], [-8, 6], [-40, 6]]), c.dd, { op: 0.5 }); f.flat(F([[22, -36], [42, -29], [60, -21], [66, -15], [44, -20], [26, -26]]), c.l, { op: 0.55 });
      for (const v of [[[22, -36], [16, -26], [20, -14]], [[36, -31], [30, -22], [34, -12]], [[50, -26], [45, -19], [48, -10]]]) f.stroke(F(v), 2.4 * s, c.dd, { op: 0.75 }); f.stroke(F([[25, -34], [20, -25], [24, -14]]), 1.5 * s, c.l, { op: 0.6 }); });
    f.line(F([[-29, -2], [20, -2.4], [72, -4]]), 5.6 * s, INK); f.line(F([[-26, -3.4], [20, -3.8], [68, -5]]), 1.4 * s, c.l, { op: 0.5 }); f.line(F([[-28, -34], [-4, -26], [20, -40]]), 5.6 * s, INK); f.line(F([[-28, -34], [-4, -26], [20, -40]]), 3 * s, mix(c.c, c.l, 0.35));
    if (o.over) o.over(F); });
}
// hose over the knee, then torn strips wound from under the knee to the ankle; the winding is on the shin's bone
function wrapLeg(f, H, K, A, ws, c, strip, sfx, o = {}) { const L = G.leg(f, H, K, lerp(K, A, 0.97), ws, c, ['thigh' + sfx, 'shin' + sfx], { slump: false }); f.bone('shin' + sfx); G.windings(f, lerp(K, A, o.t0 ?? 0.24), lerp(K, A, o.t1 ?? 0.98), ws[1] * (o.w0 ?? 0.92), ws[2] * 1.12, o.n || 5, strip, {}); if (o.tie !== false) { const a = norm(sub(A, K)), n = [a[1], -a[0]], p = lerp(K, A, (o.t0 ?? 0.24) + 0.05), w = ws[1] * 0.5, l = [add(p, mul(n, w)), add(p, mul(a, 5)), add(p, mul(n, -w))]; cord(f, l, 2.6, '#8a7860'); B.knot(f, add(lerp(l[1], l[0], 0.4), [0, 1]), 4, '#8a7860'); } return L; }
// ash on what faces up: a broken pale film along an edge, thicker in the hollows, grains below it
function ashOn(f, pts, h, o = {}) { const P = B.walk(F2.spline(pts, 5), 7), n = P.length - 1; let run = []; const out = () => { if (run.length > 2) { const m = run.length - 1, up = run.map((p, i) => add(p, [0, -h * 0.2 * Math.sin(Math.PI * i / m)])), dn = run.map((p, i) => add(p, [0, h * Math.sin(Math.PI * i / m) * rnd(f, 0.4, 1)])); f.flat([...up, ...dn.reverse()], '#a39b99', { op: o.op ?? 0.75 }); f.stroke(up, 1.4, '#d9d1cc', { op: 0.8 }); } run = []; }; P.forEach((p, i) => { if (f.r() < 0.09 && run.length > 4) out(); else run.push(p); }); out(); for (let i = 0; i < n * 1.1; i++) { const p = P[Math.floor(f.r() * n)], q = add(p, [rnd(f, -5, 5), h * (0.7 + Math.pow(f.r(), 1.6) * 3.2)]); f.flat(ell(q, rnd(f, 0.7, 2), rnd(f, 0.6, 1.3), 0, 6), i % 3 ? '#a8a09d' : '#5d565c', { op: 0.75 }); } }
// a garment's burnt foot. edge as drawn (left to right); d how high the scorch climbs
function burntCloth(f, edge, d, o = {}) { Y.hem(f, edge, d, Object.assign({ hot: 0.5 }, o)); }
// a mouth open on its teeth, in the head's frame: w wide grin of the wheedler or gape. hf head frame, k scale
function grin(f, hf, k, v, o = {}) {
  const FL = (p, c, op) => f.flat(hf(p), c, { op }), m = o.m || [[0.15, 0.225], [0.2, 0.258], [0.26, 0.262], [0.32, 0.25], [0.33, 0.27], [0.31, 0.318], [0.26, 0.338], [0.205, 0.322], [0.165, 0.272]];
  f.flat(hf(m), '#160c10', { stroke: INK, sw: 2 * k }); clip(f, hf(m), () => { const t = o.teeth || [[0.186, 0.05], [0.21, 0.056], [0.236, 0.02, 1], [0.262, 0.058], [0.29, 0.054], [0.313, 0.05]]; for (const [x, l, br] of t) f.flat(hf([[x - 0.0125, 0.23], [x + 0.0125, 0.23], [x + 0.011, 0.256 + l * 0.6 + (br ? 0.008 : 0)], [x + (br ? -0.006 : 0), 0.256 + l * 0.7], [x - 0.011, 0.256 + l * (br ? 0.2 : 0.64)]]).map(q => [...q, 1]), x < 0.2 ? '#7d6e58' : '#b3a27e', { stroke: INK, sw: 0.9 * k }); FL([[0.18, 0.33], [0.24, 0.308], [0.31, 0.312], [0.31, 0.36], [0.18, 0.36]], '#6d3a3a', 0.9); });
  f.stroke(hf([m[0], m[1], m[2], m[3]]), 3 * k, mix(v.lip, v.shade, 0.2)); f.stroke(hf([m[4], m[5], m[6], m[7]].map(q => add(q, [0.004, 0.012]))), 3.8 * k, mix(v.lip, v.light, 0.16)); f.stroke(hf([[0.225, 0.15], [0.17, 0.18], [0.135, 0.23], [0.14, 0.29]]), 2.2 * k, INK, { op: 0.75 }); f.stroke(hf([[0.16, 0.14], [0.1, 0.19], [0.085, 0.27]]), 1.7 * k, INK, { op: 0.5 }); f.stroke(hf([[0.21, 0.37], [0.26, 0.38], [0.3, 0.37]]), 1.6 * k, INK, { op: 0.6 });
}
// a fingertip burnt to coal and still burning at its end: p tip, a the way it points, r half its width
function tipBurn(f, p, a, r, o = {}) { const F = frame(p, a, r); f.flat(F([[-2.6, -0.9], [-1.4, -1.0], [0.2, -0.8], [1.1, 0], [0.2, 0.85], [-1.6, 1.0], [-3, 0.7], [-2.1, 0.1]]), '#17131a', { op: 0.95 }); f.line(F([[-2.6, -0.8], [-2.0, 0.1], [-2.8, 0.7]]), Math.max(1, r * 0.3), VH.mid, { op: 0.9 }); f.line(F([[-1.2, -0.5], [-0.4, 0.1], [0.4, -0.1]]), Math.max(0.9, r * 0.22), VH.hot, { op: 0.9 }); if (o.lick !== false) Y.fire(f, [F([[0, -0.3]])[0], F([[0.6, 0.1]])[0]], r * (o.h || 6), { n: 2, w: r * 0.8, licks: 0, ash: 0, glow: 0, s: 0.7, inner: false }); }
// a turned-back or frayed cuff on a sleeve's centre line R (W3.rib): both ends bow round the arm, its mouth dark. o.rag: a torn edge at the far end
function cuff(f, R, P, o = {}) { const bow = (u, s, k) => [1, 0.55, 0, -0.55, -1].map(v => { const q = R.at(u); return add(R.on(u, v), mul(q.d, (1 - v * v) * k * s)); }), w = R.at(0.5).w, a = bow(0, 1, w * 0.16), b = bow(1, 1, w * 0.2), e = o.rag ? B.walk(b, 5).map((p, i) => add(p, mul(R.at(1).d, i % 2 ? rnd(f, 1, 7) : rnd(f, -2, 1)))) : b, up = R.at(0.5).n[0] * f.L[0] + R.at(0.5).n[1] * f.L[1] > 0 ? 1 : -1;
  form(f, [...a, ...e.slice().reverse()], B.CL(f, P, { inkW: 1.7, inkHeavy: 3.2, maxShade: 6 }), () => { f.flat(R.band(-0.1, 1.2, -up * 0.1, -up * 1.3), P.d, { op: 0.65 }); f.flat(R.band(0.1, 0.9, up * 0.35, up * 0.8), P.l, { op: 0.35 }); fo(f, [R.on(0.15, 0.9), R.on(0.45, 0.1), R.on(0.3, -0.9)], w * 0.22, P); fo(f, [R.on(0.75, 0.9), R.on(0.8, 0.2), R.on(0.95, -0.4)], w * 0.18, P); }); if (o.burn) Y.hem(f, e, o.burn, { dir: mul(R.at(1).d, -1), hot: 0.35 }); return e; }
// a crack in skin, wood or cloth: thin, kinked, longer than it is wide. a the way it runs, l its length
function crack(f, p, a, l, w = 1.7, d = 1) { const q = [p]; let b = a; for (let i = 1; i <= 4; i++) { b = a + rnd(f, -0.5, 0.5); q.push(add(q[i - 1], rot([l / 4, 0], b))); } f.stroke(q, w * 2.6, '#1a121c', { op: 0.8 }); f.stroke(q, w * 1.2, VH.deep); f.stroke(q.slice(0, 4), w * 0.7, VH.hot, { op: 0.95 }); if (d > 0) { crack(f, q[2], a + (f.r() < 0.5 ? 0.8 : -0.8), l * 0.5, w * 0.8, d - 1); } return q; }
// a bare leg: the foot first, the leg laid over its top, so no line runs round the shin
function leg(f, H, J, A, ws, p, b, o = {}) { Y.foot(f, lerp(J, A, 0.72), A, ws[4] * 1.1, [b[1], b[2]], p, o.foot || {}); return F3.limb2(f, H, J, lerp(J, A, 0.94), [ws[0], ws[1], ws[2], ws[3], ws[4] * 1.12], p, [b[0], b[1]], { leg: true, after: o.after, out: o.out || [1, 0.02] }); }
// the burnt foot of a garment kept inside the garment. g: its outline, edge: the hem in it
function scorch(f, g, edge, d, o = {}) { clip(f, g, () => Y.hem(f, edge.map(q => q.slice(0, 2)), d, o)); }
// a clerk's book hand in a unit square's frame F (-0.5..0.5): rows of words made of upright minims, a tall or a hanging letter here and there
function script(f, F, rows, o = {}) { const c = o.col || Y.C.rubric, w = o.w || 1.6, y0 = o.y0 ?? -0.34, y1 = o.y1 ?? 0.36, x0 = o.x0 ?? -0.4, x1 = o.x1 ?? 0.4, h = (y1 - y0) / rows; for (let i = 0; i < rows; i++) { const y = y0 + h * (i + 0.5), xe = i === rows - 1 ? x0 + (x1 - x0) * 0.6 : x1 - rnd(f, 0, 0.06); let x = x0; if (o.initial && i === 0) { f.line(F([[x, y - h * 0.5], [x + 0.02, y + h * 0.6], [x + 0.09, y + h * 0.5]]), w * 1.9, c); x += 0.13; } while (x < xe - 0.03) { const n = 2 + Math.floor(f.r() * 5), st = o.st || 0.026; for (let k = 0; k < n && x < xe; k++) { const t = f.r(), up = t < 0.16 ? 0.62 : 0.26, dn = t > 0.88 ? 0.56 : 0.24; f.line(F([[x, y - h * up], [x + 0.004, y], [x + 0.001, y + h * dn]]), w, c, { op: 0.92 }); if (f.r() < 0.6 && k < n - 1) f.line(F([[x, y + h * (f.r() < 0.5 ? 0.22 : -0.22)], [x + st, y + h * (f.r() < 0.5 ? 0.12 : -0.2)]]), w * 0.75, c, { op: 0.85 }); x += st; } x += st * 1.1; } } }
function placard(f, c, a, w, h, o = {}) { const r = f.r, C0 = Y.C.rubric; const F = Y.placard(f, c, a, w, h, Object.assign({}, o, { rows: 1, w: 0.01 })); void r; void C0; script(f, F, o.rows || 4, Object.assign({ initial: true, x0: -0.42, x1: 0.34 }, o)); return F; }
// charcoal that is hot but not blazing: kit_pyre2's patch with its heat kept under white
function char(f, poly, hot, o = {}) { const r = o.reach || 13; Y.charPatch(f, poly, hot, Object.assign({}, o, { crust: Object.assign({ gapHot: 3.6, heat: p => (o.heat ?? 0.74) * Math.max(0, ...hot.map(l => 1 - G.dline(p, l) / r)) }, o.crust || {}) })); }
const foldArm = (...a) => require('./kit_bathsB').foldArm(...a);
// a figure drawn at a man's size and shown s times as large: pen, weave and grain grow with it (the elites and the ruler)
function scaled(f, s, dx = 0, dy = 0) { f.out = f.out.map(x => `<g transform="translate(${dx} ${dy}) scale(${s})">${x}</g>`); for (const j of Object.values(f.joints)) j.pivot = [Math.round(+j.pivot[0] * s + dx), Math.round(+j.pivot[1] * s + dy)]; f.o.groundY *= s; return f; }
module.exports = Object.assign({}, B, { B, Y, Q, VH, T, FACE, fig, FLof, face, hole, rod, cord, amp, roll, shoe, lifted, wrapLeg, ashOn, burntCloth, grin, tipBurn, cuff, crack, leg, char, foldArm, scaled, scorch, script, placard, E, INK, add, sub, mul, lerp, rot, mix, lp, ell, frame, norm });
