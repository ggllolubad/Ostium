// World XV, the Scorched Doves, redrawn (2026-12-23). "The doves of heaven carried its messages. The messages are bad now." Eight white doves
// wheeling in one ring: the near side of the ring flies at the heroes, the far side, smaller and in shade, goes round behind. Each is its own
// bird: one climbs, one brakes, one dives, one is seen from above as it turns; one has no head and flies anyway, one has too many eyes, one
// still has its sprig. Breast feathers on end from the strike, wing tips burnt off black, rolls tied to their legs with gold rings.
'use strict';
const Q = require('./kit_skyB');
const { E, INK, H, sky, dense, clipDraw, GOLD, ROBE, VIO, dk } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
function doves() {
  const K = sky(1535, 820, [300, 790], 1, 0.66), { f, solid } = K, GY = 790;
  const WH = ['#fdf9f0', '#e2dcd3', '#b4adb1', '#787083', '#3f394a'];
  f.joint('flock', [310, 340]); const hang = [];
  const B = [ // middle, length, facing, pitch, what it is doing
    { n: 4, c: [404, 158], s: 92, d: -1, a: 0.1, k: 'up', dim: 0.34, scroll: 1 },
    { n: 5, c: [236, 142], s: 88, d: -1, a: 0.22, k: 'glide', dim: 0.34, sprig: 0 },
    { n: 3, c: [500, 266], s: 104, d: 1, a: -1.05, k: 'top', dim: 0.16 },
    { n: 6, c: [104, 246], s: 106, d: -1, a: 0.95, k: 'dive', dim: 0.16, eyes: 1 },
    { n: 8, c: [300, 306], s: 112, d: 1, a: -0.12, k: 'half', dim: 0.06, sprig: 1, scroll: 1 },
    { n: 7, c: [134, 424], s: 128, d: 1, a: 0.42, k: 'brake', dim: 0, banner: 1 },
    { n: 2, c: [468, 420], s: 126, d: 1, a: -0.42, k: 'down', dim: 0, headless: 1, scroll: 1 },
    { n: 1, c: [312, 520], s: 138, d: 1, a: 0.02, k: 'up2', dim: 0, scroll: 2 },
  ];
  // wings in the bird's own measure (length of the body 1, forward +x, down +y): shoulder, elbow, wrist, tip
  const WG = {
    up: [{ S: [0.14, -0.1], E: [0.02, -0.4], W: [0.16, -0.72], T: [-0.34, -1.36] }, { S: [0.2, -0.12], E: [0.18, -0.4], W: [0.4, -0.66], T: [0.24, -1.3] }],
    up2: [{ S: [0.12, -0.1], E: [-0.08, -0.36], W: [0.02, -0.72], T: [-0.7, -1.16] }, { S: [0.2, -0.13], E: [0.12, -0.42], W: [0.34, -0.72], T: [-0.06, -1.42] }],
    glide: [{ S: [0.12, -0.08], E: [-0.02, 0.12], W: [0.14, 0.36], T: [-0.5, 0.86] }, { S: [0.18, -0.12], E: [0.14, -0.34], W: [0.36, -0.54], T: [0.04, -1.16] }],
    half: [{ S: [0.12, -0.08], E: [-0.1, -0.26], W: [0.0, -0.56], T: [-0.86, -0.66] }, { S: [0.2, -0.12], E: [0.2, -0.36], W: [0.44, -0.58], T: [0.36, -1.24] }],
    down: [{ S: [0.12, -0.06], E: [-0.06, 0.16], W: [0.1, 0.48], T: [-0.3, 1.16] }, { S: [0.2, -0.12], E: [0.28, -0.32], W: [0.54, -0.4], T: [0.66, -1.04] }],
    brake: [{ S: [0.1, -0.1], E: [-0.16, -0.32], W: [-0.12, -0.68], T: [-0.84, -1.02] }, { S: [0.2, -0.12], E: [0.3, -0.38], W: [0.58, -0.56], T: [0.66, -1.2] }],
    dive: [{ S: [0.12, -0.08], E: [-0.12, -0.22], W: [0.06, -0.46], T: [-0.92, -0.62] }, { S: [0.18, -0.12], E: [0.1, -0.3], W: [0.3, -0.5], T: [-0.5, -0.86] }],
    top: [{ S: [0.1, 0.13], E: [0.0, 0.36], W: [0.16, 0.66], T: [-0.42, 1.2] }, { S: [0.1, -0.13], E: [-0.02, -0.34], W: [0.14, -0.6], T: [-0.34, -1.12] }] };
  for (const q of B) {
    const b = 'dove_' + q.n, s = q.s, L = v => { const r = rot([v[0] * s, v[1] * s], q.a), o = [q.c[0] + r[0] * q.d, q.c[1] + r[1]]; return v[2] ? [...o, 1] : o; }, M = v => v.map(L), an = t => q.d > 0 ? t + q.a : Math.PI - (t + q.a), t = dk(WH, q.dim, '#1a1530'), tf = dk(t, 0.34, '#1a1530'), top = q.k === 'top';
    f.joint(b, q.c, 'flock'); f.bone(b);
    const wing = (w, tt, i) => { const Wo = {}; for (const k in w) Wo[k] = L(w[k]); const ls = (sd) => { const a1 = Math.atan2(w.E[1] - w.S[1], w.E[0] - w.S[0]), a2 = Math.atan2(w.W[1] - w.E[1], w.W[0] - w.E[0]); let d = a2 - a1; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return a1 + d * 0.5 + sd * 1.75; }, sd = Math.cos(ls(1)) < Math.cos(ls(-1)) ? 1 : -1, bk = w.T[1] < 0 ? Math.PI + (w.T[1] < -0.5 ? 0.12 : 0) : Math.PI - 0.12; K.openWing(Wo, s * 0.52, sd * q.d, [b, b, b], { t: tt, n: 8, m: 6, back: an(bk), char: 0.13, lack: [[3], [], [1, 5], [6], [2], [], [4], [0]][(q.n + i * 3) % 8], fw: 1.28 }); };
    const W = WG[q.k];
    if (top) wing(W[0], tf, 0); wing(W[1], top ? t : tf, 1);
    // tail: a fan of blunt feathers, middle ones on top, some burnt
    for (const i of [0, 6, 1, 5, 2, 4, 3]) { const u = (i - 3) / 3, w = top || q.k === 'brake' ? 0.62 : 0.34; K.feather(L([-0.36, u * 0.05 - 0.02]), an(Math.PI - u * w), s * (0.56 - Math.abs(u) * 0.06), s * 0.15, t, 1 + (i % 2) + (Math.abs(u) > 0.9 ? 1 : 0), { pt: 0.05, char: (i + q.n) % 3 === 0 ? 0.24 : 0.08, split: (i + q.n) % 4 === 1 }); }
    // legs trailing: gold ring, the roll tied on with thread
    const leg = (x, dx, sc) => { const a = L([x, 0.17]), c = L([x - 0.12 + dx, 0.3]), e = L([x - 0.26 + dx, 0.33]), sk = dk(['#c79a92', '#9a6c6e', '#5e4350'], q.dim); f.line([a, c, e], s * 0.05, INK); f.line([a, c, e], s * 0.026, sk[0]); for (const g of [-0.5, 0, 0.45]) { const z = add(e, rot([s * 0.08, 0], an(Math.PI + g * 0.8))); f.line([e, z], s * 0.036, INK); f.line([e, z], s * 0.017, sk[1]); } const m = lerp(a, c, 0.62); f.line([add(m, rot([s * 0.03, 0], an(0.3))), add(m, rot([-s * 0.03, 0], an(0.3)))], s * 0.07, INK); f.line([add(m, rot([s * 0.026, 0], an(0.3))), add(m, rot([-s * 0.026, 0], an(0.3)))], s * 0.04, GOLD[1]); if (sc) { const p = add(c, [0, s * 0.05]), u = rot([s * 0.12, 0], an(0.12)), v = rot([0, s * 0.04], an(0.12)), o = [add(add(p, u), v), add(sub(p, u), v), sub(sub(p, u), v), sub(add(p, u), v)].map(z => [...z, 1]); f.part(o, { fill: '#cdbf9f', shadow: '#6e6258', light: '#f4ead0', shade: 0.4, maxShade: s * 0.03, inkW: 1.1, inkHeavy: 2, hatch: false, cast: false }); f.line([lerp(o[0], o[1], 0.5), lerp(o[3], o[2], 0.5)], s * 0.024, '#8e241b'); f.flat(ell(sub(p, u), s * 0.018, s * 0.04, an(0.12), 9), '#efe3c6', { stroke: INK, sw: 1 }); hang.push(p); } };
    if (!top) { leg(-0.02, -0.02, q.scroll > 1); leg(0.06, 0.04, q.scroll); }
    if (q.banner) { const e = L([-0.14, 0.33]); const o = [add(e, [-3, -3]), add(e, [4, -1]), add(e, [8, 18]), add(e, [2, 36]), [...add(e, [9, 56]), 1], add(e, [-2, 50]), [...add(e, [-7, 64]), 1], add(e, [-10, 44]), [...add(e, [-19, 50]), 1], add(e, [-13, 24])]; K.cloth(o, [{ p: [e, add(e, [-4, 60])], r: [8, 16], h: 0.6 }], [[[add(e, [0, 4]), add(e, [-2, 30]), add(e, [-6, 56])], 4]], ROBE, {}); f.line([add(e, [-12, 26]), add(e, [-3, 30]), add(e, [7, 24])], 2.6, GOLD[2]); }
    // the body in one outline, tail to beak; the breast full
    const hd = !q.headless, bo = top ? M([[-0.42, -0.06], [-0.2, -0.14], [0.06, -0.17], [0.26, -0.12], [0.36, -0.08], [0.46, -0.09], [0.56, -0.02], [0.53, 0.07], [0.42, 0.09], [0.34, 0.08], [0.24, 0.13], [0.04, 0.17], [-0.2, 0.13], [-0.42, 0.05]]) : hd ? M([[-0.46, -0.05], [-0.2, -0.13], [0.08, -0.17], [0.26, -0.2], [0.35, -0.29], [0.46, -0.31], [0.55, -0.25], [0.56, -0.15], [0.49, -0.07], [0.44, 0.04], [0.32, 0.17], [0.12, 0.22], [-0.12, 0.17], [-0.32, 0.07], [-0.46, 0.03]]) : M([[-0.46, -0.05], [-0.2, -0.13], [0.08, -0.17], [0.24, -0.2], [0.34, -0.26, 1], [0.37, -0.2, 1], [0.41, -0.22, 1], [0.41, -0.14, 1], [0.46, -0.12, 1], [0.44, 0.04], [0.32, 0.17], [0.12, 0.22], [-0.12, 0.17], [-0.32, 0.07], [-0.46, 0.03]]);
    // breast feathers standing out from the strike: first those behind the outline
    if (!top) for (let i = 0; i < 11; i++) { const u = i / 10, p = L([0.45 - 0.5 * u, -0.02 + 0.2 * Math.sin(0.5 + u * 2.2)]); K.feather(p, an(0.55 + u * 1.7 + K.R(-0.3, 0.3)), s * K.R(0.13, 0.2), s * 0.075, t, 1 + (i % 2), { barbs: false, pt: 0.5, sh: 1 }); }
    solid(bo, [{ p: M(top ? [[-0.4, 0], [0.0, 0], [0.3, 0]] : [[-0.42, -0.01], [-0.1, 0.02], [0.24, 0.0]]), r: [s * 0.07, s * 0.19, s * 0.2], h: 0.95 }, hd ? { c: L(top ? [0.46, 0] : [0.46, -0.19]), rx: s * 0.12, ry: s * 0.13, h: s * 0.12 } : { c: L([0.36, -0.12]), rx: s * 0.09, ry: s * 0.09, h: s * 0.08 }], t, { iw: 1.8, ih: 3.6, o: { step: 1.3, soft: 5, hatch: 0, noise: 0.04 } });
    clipDraw(f, E.smooth(bo), () => { for (let i = 0; i < 40; i++) { const u = K.R(-0.4, 0.4), p = L([u, K.R(-0.16, 0.2)]); K.feather(p, an(Math.PI + K.R(-0.4, 0.3)), s * K.R(0.08, 0.13), s * 0.06, t, (p[1] > q.c[1] + s * 0.06 ? 2 : 0) + (i % 3 === 0 ? 1 : 0), { barbs: false, pt: 0.2, sh: 1, sw: 0.8 }); } });
    if (!top) for (let i = 0; i < 9; i++) { const p = L([K.R(0.2, 0.44), K.R(-0.06, 0.14)]); K.feather(p, an(K.R(0.5, 1.6)), s * K.R(0.1, 0.16), s * 0.07, t, i % 2, { barbs: false, pt: 0.5, sh: 1 }); }
    // void: the breast or flank gone to a hole with nothing in it
    if (q.n === 1) K.rift(M([[-0.18, 0.1], [-0.06, 0.05], [0.04, 0.1], [0.14, 0.06]]), s * 0.12, { t, in: null }); if (q.n === 7) K.rift(M([[0.02, -0.02], [0.1, 0.06], [0.08, 0.14]]), s * 0.09, { t }); if (q.n === 3) K.rift(M([[-0.14, -0.04], [0.0, 0.02], [0.12, -0.02]]), s * 0.08, { t });
    if (hd) { const hc = L(top ? [0.46, 0] : [0.47, -0.2]), bk = (w, h, y0, op) => { // beak open: two horny halves, a dark gape between
        f.flat(M([[0.55, y0 - 0.02, 1], [0.625, y0 - 0.012 - op * 0.3, 1], [0.618, y0 + 0.02 + op, 1], [0.545, y0 + 0.03, 1]]), '#2c1016'); f.part(M([[0.53, y0 - 0.04], [0.59, y0 - 0.036 - op * 0.3], [0.65, y0 - 0.002 - op * 0.2, 1], [0.59, y0 - 0.006 - op * 0.3], [0.545, y0 + 0.004]]), { fill: '#6e6068', shadow: '#2e2630', light: '#b7a9ac', shade: 0.4, maxShade: 2, inkW: 1, inkHeavy: 1.6, hatch: false, cast: false }); f.part(M([[0.525, y0 + 0.022], [0.58, y0 + 0.016 + op * 0.7], [0.63, y0 + 0.018 + op, 1], [0.575, y0 + 0.036 + op * 0.8], [0.525, y0 + 0.046]]), { fill: '#5a4d56', shadow: '#2a222c', light: '#94868c', shade: 0.4, maxShade: 2, inkW: 1, inkHeavy: 1.6, hatch: false, cast: false }); f.flat(ell(L([0.55, y0 - 0.036]), s * 0.022, s * 0.014, an(0.2), 7), t[1], { stroke: INK, sw: 0.9 }); };
      if (top) f.part(M([[0.54, -0.03], [0.67, 0.0, 1], [0.54, 0.04]]), { fill: '#6e6068', shadow: '#2e2630', light: '#b7a9ac', shade: 0.4, maxShade: 2, inkW: 1.1, inkHeavy: 1.8, hatch: false, cast: false }); else bk(0, 0, -0.195, [0.04, 0.02, 0.03, 0.03, 0.02, 0.035, 0.05, 0.01][q.n - 1]);
      const eye = (x, y, r) => { const p = L([x, y]); f.flat(ell(p, r * 1.35, r * 1.2, 0, 9), t[3]); f.flat(ell(p, r, r, 0, 9), '#120a14'); f.flat(ell(add(p, mul(f.L, r * 0.4)), r * 0.34, r * 0.3, 0, 5), '#fff'); };
      if (top) { eye(0.5, -0.07, s * 0.018); eye(0.5, 0.07, s * 0.018); } else eye(0.475, -0.215, s * 0.024);
      if (q.eyes) for (const [x, y, r, g] of [[0.4, -0.23, 0.05, 0.3], [0.42, -0.12, 0.058, -0.3], [0.33, -0.15, 0.04, 0.6], [0.31, -0.04, 0.062, 0.1], [0.4, -0.02, 0.036, -0.5], [0.21, -0.07, 0.042, 0.5], [0.2, 0.05, 0.05, -0.1]]) { const F = frame(L([x, y]), an(g), r * s * 1.15); f.flat(F([[-1.15, 0, 1], [-0.4, -0.72], [0.45, -0.7], [1.15, 0, 1], [0.4, 0.62], [-0.45, 0.62]]), '#d9cfca', { stroke: INK, sw: 1.2 }); f.flat(F(ell([0.05, -0.04], 0.44, 0.5, 0, 9)), VIO.m); f.flat(F(ell([0.05, -0.04], 0.18, 0.32, 0, 7)), '#07040b'); f.line(F([[-1.15, 0], [-0.4, -0.76], [0.45, -0.74], [1.15, 0]]), 1.5, INK); }
      if (q.sprig) { const p0 = L([0.6, -0.18]), g = [add(p0, [-4, -12]), p0, add(p0, [8, 14]), add(p0, [9, 30])]; f.line(g, 3, INK); f.line(g, 1.4, GOLD[2]); [[0, -2.2], [0, -0.9], [1, 0.2], [2, 2.6], [2, 0.3], [3, 2.2], [3, 1.0]].forEach(([i, a], j) => { const F = frame(lerp(g[i], g[Math.max(0, i - 1)], (j % 2) * 0.4), a, 13); f.part(F([[0, 0], [0.4, -0.26], [1, 0, 1], [0.4, 0.26]]), { fill: GOLD[1], shadow: GOLD[3], light: GOLD[0], shade: 0.4, maxShade: 2, inkW: 1, inkHeavy: 1.7, hatch: false, cast: false }); f.line(F([[0.1, 0], [0.85, 0]]), 0.8, GOLD[4]); }); } }
    else { const p = L([0.4, -0.18]); f.part(M([[0.26, -0.21], [0.34, -0.29], [0.41, -0.33, 1], [0.44, -0.27, 1], [0.49, -0.28, 1], [0.5, -0.2, 1], [0.53, -0.17, 1], [0.47, -0.08], [0.38, -0.02]]), { fill: t[1], shadow: t[3], light: t[0], shade: 0.4, maxShade: 6, inkW: 1.4, inkHeavy: 2.6, hatch: false, cast: false }); f.flat(M([[0.4, -0.32, 1], [0.44, -0.27, 1], [0.49, -0.28, 1], [0.5, -0.2, 1], [0.53, -0.17, 1], [0.48, -0.14, 1], [0.45, -0.2, 1], [0.41, -0.22, 1]]), '#060409', { stroke: INK, sw: 1 }); f.line(M([[0.4, -0.31], [0.41, -0.22], [0.45, -0.2], [0.48, -0.14], [0.52, -0.16]]), 1.6, VIO.m); for (let i = 0; i < 6; i++) K.feather(L([0.32 + i * 0.03, -0.14 + i * 0.022]), an(-0.9 + i * 0.2), s * K.R(0.09, 0.15), s * 0.055, t, 1 + (i % 2), { barbs: false, pt: 0.6, char: 0.4 }); void p; }
    if (!top) wing(W[0], t, 0); else wing(W[0], t, 0);
    if (q.dim < 0.3) { K.burn(L([0.02, -0.06]), an(-2.2), s * 0.7, 3.4, { bone: b, dep: 3 }); K.burn(L([0.24, 0.04]), an(2.6), s * 0.5, 3, { bone: b, dep: 2 }); } else K.burn(L([0.0, -0.04]), an(-2.4), s * 0.5, 2.6, { bone: b, dep: 2 });
  }
  // what the flock sheds
  f.bone('flock'); for (const [x, y, a, l, i] of [[212, 640, 0.7, 34, 1], [392, 612, 2.4, 28, 2], [70, 540, 1.2, 30, 1], [262, 690, -0.3, 26, 2], [540, 600, 1.9, 24, 1], [160, 590, 2.9, 20, 2]]) K.feather([x, y], a, l, 9, WH, i, { c: 0.3, pt: 0.3, split: i > 1, char: i > 1 ? 0.3 : 0 });
  f.bone('root'); f.flat([[160, 791], [240, 786], [390, 786], [470, 791], [390, 797], [240, 797]], '#0f0c18', { op: 0.26 });
  return H.tidy(f);
}
module.exports = { build: doves, heroes: [{ key: 'scorched_doves', name: 'Scorched Doves', tier: 'small', w: 600, h: 820, flip: true, build: doves }] };
