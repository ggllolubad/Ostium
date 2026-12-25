// World VI, the Shock Eel, redrawn (2026-12-23). "It lives in the shallows where the wrecks are. It is why there are no
// survivors." A conger as thick as a man, reared up out of the wash with its head drawn to strike: heavy skull, small
// filmed eye under a brow of muscle, the mouth full of needles with somebody's sleeve still in them. The electric organs
// lie under the skin of the flank as a run of stacked plates that light toward the head. A ship's lifeline with its
// corks is wound round the trunk, and a broken boathook stands in its back, fused by its own strikes.
// The water it stands in lies on the floor and ends by itself (kit_foe3 water). Bones as before. Built facing right.
'use strict';
const { K, E, INK, split, side, rnd, clipDraw, glow, rib, water, splash, foamLine, jet, drip, rope, roundLight } = require('./kit_foe3');
const V = require('./kit_VI');
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig } = E;
const W = 900, H = 1100, LT = [0.6, -0.8];

function shockEel() {
  const f = new Fig(V.base(605, H, { grimeY: null })), s = 605;
  const skin = '#4c5863', back = '#2b343e', belly = '#9aa3a2', bellyS = '#59636c', lamp = '#e8be44', lampL = '#fbe9a6';
  const SK = (o = {}) => Object.assign({ fill: skin, shadow: '#1a2029', light: '#7f8f9b', shade: 0.1, maxShade: 12, tex: 'mottle' + s, texOp: 0.28, inkHeavy: 4.4, inkW: 2 }, o);
  const wl = 1030;
  const B = rib([[316, 1078], [276, 980], [318, 872], [412, 770], [448, 652], [388, 534], [330, 420], [352, 306], [436, 232], [548, 218], [606, 232]], [70, 76, 84, 88, 86, 82, 78, 74, 72, 74, 72], 10);
  const T = rib([[636, 1072], [650, 980], [700, 906], [768, 886], [822, 920], [834, 984]], [37, 34, 28, 21, 13, 3], 10);
  const nS = 8, uH = 0.93, su = i => 0.09 + i * (uH - 0.12) / nS;
  const HC = B.at(uH).p, hA = 0.2, hF = frame(HC, hA, 100), hinge = hF([[0.12, 0.34]])[0], gape = 0.42;
  const jF = p => hF(p).map(q => add(hinge, rot(sub(q, hinge), gape))), jf = p => jF(p).map((q, i) => p[i][2] ? [...q, 1] : q);
  f.joint('water', [W / 2, 1010]);
  for (let i = 0; i < nS; i++) f.joint(`seg_${i + 1}`, B.at(su(i)).p, i ? `seg_${i}` : 'water');
  f.joint('head', B.at(uH - 0.03).p, `seg_${nS}`).joint('jaw', hinge, 'head').joint('fin', B.on(uH - 0.09, -0.35), `seg_${nS}`);
  f.joint('tail_1', T.at(0.1).p, 'water').joint('tail_2', T.at(0.42).p, 'tail_1').joint('tail_3', T.at(0.7).p, 'tail_2');
  const under = (cx, rx, y, ry) => { const p = []; for (let i = 0; i <= 12; i++) { const t = i / 6 - 1; p.push(`${(cx + t * rx).toFixed(1)},${(y + ry * Math.sqrt(1 - t * t)).toFixed(1)}`); } return `M-900,-900L1800,-900L1800,${y}L${p.reverse().join('L')}L-900,${y}Z`; }; // nothing of it below where it goes into the water
  const segs = Array.from({ length: nS }, (_, i) => `seg_${i + 1}`), cutsB = B.cuts([...segs, 'head'], [...Array.from({ length: nS - 1 }, (_, i) => su(i + 1)), uH - 0.03]).map(([b, r]) => [b, b === 'seg_1' || b === 'seg_2' ? [...r, under(300, 124, wl, 18)] : r]);

  // ---- the water that lies behind and under it
  f.bone('water');
  water(f, { x0: 40, x1: 860, y: wl + 4, d: 74, foam: 0 });
  splash(f, [306, wl + 2], 98, { back: true, h: 46 }); splash(f, [642, wl - 4], 46, { back: true, h: 24, n: 5 });

  // ---- the tail, back up out of the wash behind it: a flat blade, the fin running round its tip in torn rays
  const fringe = (R, u0, u1, v, h, n, torn) => { const a = [], b = []; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, q = R.at(u), k = Math.sin(Math.PI * Math.min(1, (i + 1.5) / n * 0.62)) * (torn.has(i) ? 0.12 : 1); b.push(R.on(u, v * 0.8)); a.push([...add(R.on(u, v), add(mul(q.n, Math.sign(v) * h * k * (i % 2 ? 0.86 : 1.04)), mul(q.d, -h * 0.42 * k))), i % 2 ? 0 : 1]); } return { a, b, poly: [...a, ...b.slice().reverse()] }; };
  const finLook = SK({ fill: '#343d48', light: '#66737f', shade: 0.25, inkW: 1.3, inkHeavy: 2.2, cast: false });
  const fin = (R, u0, u1, v, h, n, torn) => { const F = fringe(R, u0, u1, v, h, n, torn); f.part(F.poly, finLook); for (let i = 0; i <= n; i += 1) if (!torn.has(i)) { f.line([F.b[i], lerp(F.b[i], F.a[i], 0.55), lerp(F.b[i], F.a[i], 0.96)], 1.4, INK, { op: 0.6 }); if (i % 2) f.line([lerp(F.b[i], F.a[i], 0.4), lerp(F.b[i], F.a[i], 0.9)].map(p => add(p, [1.6, 0])), 1, '#94a3ad', { op: 0.5 }); } };
  split(f, () => {
    fin(T, 0.06, 0.99, 1, 30, 22, new Set([6, 13, 14])); fin(T, 0.06, 0.97, -1, 20, 18, new Set([5, 11]));
    const tp = T.band(0, 1, 1, -1, 26); f.part(tp, SK({ fill: '#434f5a' }));
    clipDraw(f, tp, () => { f.flat(T.band(0, 1, -0.3, -1.2), belly, { op: 0.75 }); for (let i = 0; i < 20; i++) f.stroke([T.on(i / 20, -0.1), T.on(i / 20 + 0.03, -0.45)], 3.4, skin, { op: 0.8 }); roundLight(f, T, LT, { sh: '#141a22', lw: 4.5, runs: 6 }); for (let i = 1; i < 16; i++) f.stroke([T.on(i / 17, 0.8), T.on(i / 17 + 0.03, 0.3), T.on(i / 17 + 0.01, -0.2)], 1.6, INK, { op: 0.45 }); f.line(T.edge(0.04, 0.93, 0.15), 1.4, '#a9b8c0', { op: 0.55 }); });
    for (const u of [0.5, 0.72, 0.92]) drip(f, T.on(u, -1.5), 1.2);
  }, T.cuts(['tail_1', 'tail_2', 'tail_3'], [0.42, 0.7]).map(([b, r]) => [b, b === 'tail_1' ? [...r, under(642, 60, wl - 4, 8)] : r]));

  // ---- the mouth: first the far side of it, so nothing behind the eel is seen between the jaws: the far lip, the wet
  // lining stretched between them, the throat
  f.bone('jaw');
  { const far = [...hF([[0.0, 0.0], [0.9, 0.0], [1.5, 0.02], [1.86, 0.06]]), ...jF([[1.72, 0.16], [1.5, 0.3], [0.9, 0.46], [0.1, 0.5]])]; // the web of the far cheek, drawn in between the tips
    const web = [...hF([[-0.1, 0.0], [0.8, 0.04], [1.5, 0.06], [1.72, 0.12]]), hF([[1.36, 0.5]])[0], ...jF([[1.5, 0.22], [1.2, 0.36], [0.6, 0.42], [-0.1, 0.4]])];
    f.part(web, { fill: '#4d2f35', shadow: '#1b0d12', light: '#6e444a', shade: 0.4, maxShade: 40, inkW: 1.6, inkHeavy: 2.4, cast: false });
    clipDraw(f, web, () => { f.flat(hF([[-0.2, 0.1], [0.4, 0.14], [0.86, 0.3], [0.94, 0.5], [0.62, 0.72], [0, 0.8]]), '#12070b', { op: 0.96 }); for (let i = 0; i < 6; i++) { const t = i / 5, a = hF([[0.86 + t * 0.62, 0.1]])[0], b = jF([[0.8 + t * 0.6, 0.32]])[0]; f.stroke([a, add(lerp(a, b, 0.5), [-13 + 4 * t, 0]), b], 2.4, '#1b0d12', { op: 0.8 }); f.stroke([add(a, [5, 0]), add(lerp(a, b, 0.5), [-8 + 4 * t, 0]), add(b, [5, 0])], 1.6, '#a2686a', { op: 0.55 }); } f.stroke(hF([[0.5, 0.17], [1.0, 0.18], [1.6, 0.12]]), 7, '#7a4a4e', { op: 0.8 }); }); }
  // the lower jaw: longer than the upper, heavy at its angle, the lip loose
  const jaw = jf([[-0.3, 0.3], [0.1, 0.36], [0.6, 0.38], [1.2, 0.33], [1.66, 0.22], [1.96, 0.12], [2.08, 0.18], [2.04, 0.34], [1.8, 0.5], [1.3, 0.66], [0.7, 0.78], [0.1, 0.84], [-0.34, 0.76]]);
  const fang = (F, x, y, h, dirY, lean) => { const r = h * 0.15 + 0.014, p = F([[x - r, y], [x + r, y - 0.004], [x + r * 0.4 - lean * 0.4, y + dirY * h * 0.6], [x - lean, y + dirY * h, 1], [x - r * 0.9 - lean * 0.3, y + dirY * h * 0.5]]); f.flat(p, '#dcd6bf', { stroke: INK, sw: 1.5 }); f.flat([p[0], p[4], p[3]], '#8f8a74', { op: 0.7 }); };
  for (const [x, h] of [[0.72, 0.14], [0.98, 0.2], [1.24, 0.16], [1.5, 0.22]]) fang(jF, x + 0.06, 0.32 - 0.1 * Math.max(0, x - 1.1), h * 0.8, -1, h * 0.4); // the far row
  f.part(jaw, SK({ fill: '#566370', maxShade: 26, shade: 0.3 }));
  clipDraw(f, jaw, () => { f.flat(jF([[-0.4, 0.62], [0.3, 0.64], [1.0, 0.56], [1.6, 0.42], [2.1, 0.28], [2.2, 0.8], [-0.4, 1.0]]), belly, { op: 0.8 }); for (let i = 0; i < 13; i++) f.stroke(jF([[0.0 + i * 0.15, 0.58 - 0.012 * i * i * 0.16], [-0.04 + i * 0.15, 0.7 - 0.01 * i]]), 4, skin, { op: 0.75 }); f.flat(jF([[-0.4, 0.74], [0.4, 0.74], [1.2, 0.62], [1.9, 0.42], [2, 1], [-0.4, 1.1]]), '#10141c', { op: 0.5 }); f.stroke(jF([[0.1, 0.46], [0.8, 0.47], [1.5, 0.38], [1.92, 0.24]]), 5, '#b4c5cf', { op: 0.55 }); f.line(jF([[-0.1, 0.5], [0.6, 0.54], [1.3, 0.47], [1.86, 0.3]]), 1.8, INK, { op: 0.6 }); for (let i = 0; i < 8; i++) f.flat(ell(jF([[0.35 + i * 0.2, 0.545 - i * 0.02 - (i > 4 ? (i - 4) * 0.02 : 0)]])[0], 2.6, 2.2, 0, 7), '#11161e'); });
  f.part(jF([[0.5, 0.4], [0.8, 0.36], [1.3, 0.29], [1.72, 0.18], [1.96, 0.1], [2.0, 0.15], [1.7, 0.25], [1.3, 0.35], [0.8, 0.43]]), { fill: '#7a4c50', shadow: '#33191d', shade: 0.4, inkW: 1.2, inkHeavy: 1.6, cast: false, hatch: false }); // gum
  for (const [x, h] of [[0.6, 0.12], [0.76, 0.2], [0.9, 0.13], [1.04, 0.25], [1.2, 0.17], [1.34, 0.29], [1.5, 0.18], [1.63, 0.31], [1.77, 0.2], [1.9, 0.24]]) fang(jF, x, 0.385 - 0.17 * Math.pow(Math.max(0, x - 0.6) / 1.3, 1.3) - 0.02, h, -1, h * 0.42);
  drip(f, jF([[1.5, 0.56]])[0], 1.7); f.stroke([jF([[1.94, 0.3]])[0], add(jF([[1.94, 0.3]])[0], [1, 26])], 2.4, '#a8c4d0', { op: 0.8 }); drip(f, add(jF([[1.94, 0.3]])[0], [1, 24]), 1.5);

  // ---- the body and the skull, one outline
  const skull = [[0.0, -0.76], [0.36, -0.75], [0.72, -0.62], [1.02, -0.44], [1.36, -0.34], [1.7, -0.28], [1.96, -0.2], [2.08, -0.08], [2.04, 0.05], [1.86, 0.12], [1.5, 0.1], [1.1, 0.1], [0.7, 0.18], [0.36, 0.3], [0.14, 0.4]], throat = [[-0.06, 0.66], [-0.36, 0.76]];
  const out = [...B.edge(0, uH - 0.03, 1, 54), ...hF(skull), ...hF(throat), ...B.edge(uH - 0.085, 0, -1, 54)];
  split(f, () => {
    // the back fin, high behind the nape, laid over and torn
    fin(B, 0.05, 0.86, 1, 46, 46, new Set([7, 8, 19, 28, 29, 38]));
    f.part(out, SK());
    clipDraw(f, out, () => {
      f.flat([...B.band(0, uH, 0.34, 1.3, 50)], back, { op: 0.75 }); for (let i = 0; i < 60; i++) { const u = i / 60 * uH; f.stroke([B.on(u, 0.5), B.on(u + 0.012, 0.3 - 0.16 * f.r())], rnd(f, 5, 11), back, { op: 0.7 }); } // the dark back, broken into the flank
      const be = u => -0.56 + 0.05 * Math.sin(u * 70) + 0.03 * Math.sin(u * 163);
      f.flat(B.band(0, 1, be, -1.3, 60), belly); f.flat(B.band(0, 1, -0.8, -1.3, 40), bellyS, { op: 0.65 });
      for (let i = 0; i < 74; i++) { const u = i / 74; f.stroke([B.on(u, be(u) + 0.07), B.on(u + 0.004, be(u) - 0.1 - 0.12 * f.r())], rnd(f, 3, 6), skin, { op: 0.85 }); }
      for (let i = 0; i < 88; i++) { const u = i / 88, k = 0.1 * f.r(); f.stroke([B.on(u, -0.62 - k), B.on(u + 0.004, -0.8), B.on(u, -1.02)], rnd(f, 1.5, 2.6), INK, { op: 0.4 }); } // creases round the belly
      // marbling of the back
      for (let i = 0; i < 90; i++) { const q = B.on(0.02 + f.r() * 0.92, 0.95 - 1.0 * f.r() * f.r()), r = rnd(f, 2, 6.5); f.flat([[q[0] - r * 2, q[1] + r * 0.2, 1], [q[0] - r * 0.3, q[1] - r * 0.8], [q[0] + r * 2.1, q[1] - r * 0.1, 1], [q[0] + r * 0.2, q[1] + r * 0.6]], i % 3 ? '#8496a1' : '#161c24', { op: i % 3 ? 0.36 : 0.55 }); }
    });
  clipDraw(f, out, () => {
    // the organs: stacked plates, each a slot of light under the skin, dull at the water and burning at the nape
    const n = 46, u0 = 0.13, u1 = 0.87, tp = u => Math.min(1, (u - u0 + 0.01) / 0.16, (u1 + 0.02 - u) / 0.07); f.flat(B.band(u0 - 0.01, u1 + 0.02, u => -0.2 + (0.3 + 0.03 * Math.sin(u * 90)) * tp(u), u => -0.2 - (0.32 + 0.02 * Math.sin(u * 71)) * tp(u), 60), '#1b222b', { op: 0.8 });
    for (let i = 0; i < n; i++) { const t = i / (n - 1), u = u0 + (u1 - u0) * t, w = (u1 - u0) / n * rnd(f, 0.52, 0.74), k = tp(u), top = -0.2 + (0.26 - 0.07 * f.r()) * k, low = -0.2 - (0.27 - 0.06 * f.r()) * k, hot = Math.pow(t, 1.7) * (i % 7 === 3 ? 0.4 : i % 5 === 1 ? 0.75 : 1), sl = 0.006;
      const pl = [[...B.on(u - sl, top), 1], B.on(u + w * 0.7, top * 0.55 + low * 0.45), B.on(u + w + sl, low * 0.8 + top * 0.2), [...B.on(u + w * 0.6 + sl, low), 1], B.on(u + sl * 0.6, low * 0.72 + top * 0.28), B.on(u - sl * 0.4, top * 0.7 + low * 0.3)];
      f.flat(pl, mix('#4c5a5b', '#d9a934', 0.06 + 0.94 * hot), { stroke: INK, sw: 1.7 }); f.stroke([B.on(u + w * 0.2, top * 0.8 + low * 0.2), B.on(u + w * 0.55, (top + low) / 2), B.on(u + w * 0.7 + sl, low * 0.85 + top * 0.15)], 3.6 * (0.45 + 0.6 * hot), mix('#7d8b88', lampL, hot), { op: 0.85 }); }
    for (const [u, r, op] of [[0.62, 70, 0.16], [0.74, 96, 0.26], [0.84, 104, 0.3]]) glow(f, B.on(u, -0.2), r, r, lamp, op);
    roundLight(f, B, LT, { sh: '#0f141c', u1: 0.95, deep: 0.62, op: 0.5, lw: 9, runs: 13, lop: 0.55 });
    f.line(B.edge(0.03, 0.93, u => 0.24 + 0.02 * Math.sin(u * 60), 60), 2, '#0f141b', { op: 0.75 }); for (let i = 0; i < 44; i++) f.flat(ell(B.on(0.03 + i * 0.0205, 0.245), 2.4, 1.9, 0, 7), '#b5c3c9', { op: 0.75 }); // the lateral line and its pores
    // skin bunched on the inside of each bend
    for (const [a, b, v] of [[0.1, 0.24, 1], [0.42, 0.6, -1], [0.68, 0.84, -1]]) for (let i = 0; i < 9; i++) { const u = a + (b - a) * i / 8, k = Math.sin(Math.PI * (i + 0.7) / 9.4); f.stroke([B.on(u, v * 1.02), B.on(u + 0.006, v * (0.86 - 0.12 * k)), B.on(u + 0.002, v * (0.78 - 0.34 * k))], 4.4, INK, { op: 0.62 }); f.stroke([B.on(u + 0.009, v * 0.98), B.on(u + 0.014, v * (0.8 - 0.1 * k))], 2.6, '#9fb0bb', { op: 0.45 }); }
    // old bites and burns
    for (const [u, v, r] of [[0.33, 0.45, 20], [0.66, 0.55, 15]]) { const c = B.on(u, v); for (let k = 0; k < 7; k++) { const a = -2.4 + k * 0.62; f.stroke([add(c, [Math.cos(a) * r, Math.sin(a) * r * 0.7]), add(c, [Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.1])], 3.4, '#a9b6bb', { op: 0.7 }); } }
    V.lichtenberg(f, B.on(0.5, 0.72), Math.atan2(B.at(0.5).d[1], B.at(0.5).d[0]) + 2.7, 150, 3, { pale: true, col: '#a7b2b4', depth: 3, op: 0.75 });
  });
    // the ship's lifeline round its trunk, corks still on it, and the end hanging
    for (const [u, sl] of [[0.225, 0.03], [0.26, 0.045]]) { const pts = [-1.04, -0.6, 0, 0.6, 1.05].map((v, i) => B.on(u + sl * (i - 2) / 2 + 0.012 * (1 - v * v), v)); f.stroke(pts.map(p => add(p, [1, 7])), 9, INK, { op: 0.5 }); rope(f, pts, 9, { col: '#8b7b58' }); }
    const cork = (c, a) => { const q = frame(c, a, 1); f.part(q([[-19, -9], [0, -14], [19, -9], [22, 2], [17, 12], [0, 15], [-18, 11], [-23, 1]]), { fill: '#86613c', shadow: '#3a2716', light: '#b08a5c', shade: 0.35, inkW: 1.6, inkHeavy: 2.6, cast: false }); for (const [x, y] of [[-10, -3], [2, 4], [10, -5], [-3, -8]]) f.stroke(q([[x - 3, y], [x + 1, y + 1.4], [x + 4, y]]), 2, '#2c1c10', { op: 0.8 }); f.stroke(q([[-19, 0], [0, 3], [20, 1]]), 3, '#2c1c10', { op: 0.8 }); };
    cork(B.on(0.236, -0.3), 0.7); cork(B.on(0.262, 0.42), 0.5); cork(B.on(0.208, 0.5), 0.8);
    const e = B.on(0.2, -0.98); rope(f, [e, add(e, [26, 44]), add(e, [22, 92]), add(e, [30, 128])], 8, { col: '#8b7b58', fray: true });
    // the boathook, broken off, its iron melted into the hide
    const h = B.on(0.565, 0.66), a = -2.62, t = frame(h, a, 1); f.part(t([[-6, -9], [60, -8], [118, -10], [128, -4, 1], [120, 0], [134, 5, 1], [110, 9], [60, 8], [-6, 9]]), { fill: '#6b5740', shadow: '#2a2018', light: '#9b8361', shade: 0.35, inkW: 1.7, inkHeavy: 3 }); for (const y of [-3, 3]) f.line(t([[34, y], [80, y + 1], [116, y - 1]]), 1.2, INK, { op: 0.6 });
    f.part(t([[-16, -13], [10, -13], [38, -11], [40, 11], [8, 14], [-18, 12]]), { fill: '#4b4846', shadow: '#17161a', light: '#85827c', shade: 0.4, inkW: 1.6, inkHeavy: 2.6, cast: false }); for (const [x, y] of [[-14, 10], [-8, -12], [0, 14]]) f.part(ell(t([[x, y]])[0], 9, 6, a + x, 8), { fill: '#54504c', shadow: '#17161a', light: '#8d8a82', shade: 0.4, inkW: 1.2, inkHeavy: 1.8, cast: false, hatch: false });
  }, cutsB);

  // ---- the head's own things
  f.bone('head');
  clipDraw(f, out, () => {
    f.flat(hF([[0.1, -0.9, 1], [0.4, -0.9], [1.0, -0.5], [1.7, -0.32], [2.2, -0.2], [2.0, -0.12], [1.4, -0.2], [0.9, -0.24], [0.4, -0.4], [-0.5, -0.36]]), back, { op: 0.6 });
    f.flat(hF([[-0.5, 0.42], [0.1, 0.24], [0.5, 0.12], [1.1, 0.02], [1.7, 0.03], [2.1, 0.0], [2.1, 0.3], [-0.5, 1]]), belly, { op: 0.55 });
    f.flat(hF([[-0.5, 0.5], [0.1, 0.36], [0.6, 0.2], [0.9, 0.12], [0.9, 0.3], [0, 0.9], [-0.5, 1]]), '#10141c', { op: 0.5 });
    // the bulge of the jaw muscle behind the eye, creased where it draws the jaw
    f.stroke(hF([[0.62, -0.62], [0.72, -0.36], [0.6, -0.08], [0.3, 0.12]]), 9, '#10151d', { op: 0.8 }); f.stroke(hF([[0.7, -0.56], [0.79, -0.34], [0.69, -0.08]]), 5, '#8fa1ad', { op: 0.6 });
    for (let i = 0; i < 4; i++) f.stroke(hF([[0.42 - i * 0.12, 0.2 + i * 0.05], [0.26 - i * 0.12, 0.02 + i * 0.05], [0.2 - i * 0.13, -0.2 + i * 0.06]]), 3.4, INK, { op: 0.6 });
    f.stroke(hF([[-0.1, -0.6], [0.24, -0.62], [0.5, -0.54]]), 10, '#a9bcc8', { op: 0.55 }); f.stroke(hF([[1.14, -0.3], [1.5, -0.25], [1.84, -0.17]]), 7, '#a9bcc8', { op: 0.6 });
    for (let i = 0; i < 9; i++) f.stroke(hF([[0.98 + i * 0.11, 0.06], [1.0 + i * 0.11, 0.0 - 0.01 * (i % 3)], [0.99 + i * 0.11, -0.06]]), 2.4, INK, { op: 0.5 }); // the lip drawn up off the teeth
    f.line(hF([[0.5, 0.12], [1.0, 0.0], [1.5, 0.0], [1.98, -0.04]]), 2, INK, { op: 0.65 });
  });
  // gill slit: a long loose fold with the dark under it
  f.flat(hF([[-0.2, -0.3], [-0.06, -0.14], [-0.03, 0.14], [-0.12, 0.38], [-0.18, 0.12], [-0.2, -0.1]]), '#07090d'); f.stroke(hF([[-0.2, -0.32], [-0.02, -0.14], [0.03, 0.14], [-0.1, 0.42]]), 6, '#8596a1', { op: 0.9 }); f.line(hF([[-0.18, -0.32], [0.03, -0.14], [0.08, 0.15], [-0.08, 0.42]]), 2, INK, { op: 0.8 });
  // the eye: small, set forward, filmed; a brow of muscle down over it
  f.flat(hF([[0.94, -0.3], [1.08, -0.42], [1.28, -0.38], [1.38, -0.26], [1.22, -0.15], [1.02, -0.17]]), '#0c1017', { op: 0.9 });
  f.part(hF(ell([1.17, -0.27], 0.088, 0.074, 0.1, 12)), { fill: '#a99b58', shadow: '#4c4120', light: '#d8cc8e', shade: 0.35, inkW: 1.6, inkHeavy: 2, cast: false, hatch: false }); f.flat(hF([[1.165, -0.33], [1.195, -0.29], [1.19, -0.23], [1.165, -0.205], [1.15, -0.25]]), '#07080a'); f.flat(hF(ell([1.2, -0.3], 0.016, 0.014, 0, 6)), '#fff');
  f.part(hF([[0.92, -0.34], [1.04, -0.47], [1.22, -0.44], [1.38, -0.31], [1.36, -0.27], [1.22, -0.315], [1.08, -0.3], [0.97, -0.26]]), SK({ fill: '#46525d', inkW: 1.7, inkHeavy: 2.4, cast: false, shade: 0.35, hatch: false })); f.line(hF([[1.0, -0.16], [1.18, -0.12], [1.34, -0.17]]), 1.8, INK, { op: 0.7 });
  f.part(hF([[1.78, -0.23], [1.84, -0.36], [1.93, -0.38], [1.96, -0.3], [1.9, -0.17]]), SK({ inkW: 1.6, inkHeavy: 2, cast: false, shade: 0.4 })); f.flat(hF(ell([1.9, -0.355], 0.04, 0.022, 0.2, 8)), '#07090d'); // tube nostril
  for (const [x, y] of [[1.5, -0.12], [1.66, -0.1], [1.82, -0.07], [1.34, -0.1]]) f.flat(hF(ell([x, y], 0.026, 0.02, 0, 7)), '#0c1017');
  // upper gum and teeth
  f.part(hF([[0.44, 0.25], [0.8, 0.13], [1.2, 0.07], [1.6, 0.07], [1.96, 0.05], [1.9, 0.13], [1.5, 0.15], [1.1, 0.15], [0.76, 0.21], [0.46, 0.32]]), { fill: '#7a4c50', shadow: '#33191d', shade: 0.4, inkW: 1.2, inkHeavy: 1.6, cast: false, hatch: false });
  for (const [x, h] of [[0.64, 0.12], [0.8, 0.18], [0.94, 0.13], [1.08, 0.25], [1.23, 0.16], [1.37, 0.31], [1.52, 0.18], [1.66, 0.33], [1.8, 0.2], [1.92, 0.27]]) fang(hF, x, 0.13 + 0.1 * Math.max(0, 0.9 - x), h, 1, h * 0.4);
  // the sleeve it came away with: a cuff with its button, caught over the front teeth
  { const p = hF([[1.42, 0.12]])[0]; f.part([add(p, [-24, -3]), add(p, [6, -9]), add(p, [38, -2]), add(p, [44, 34]), [...add(p, [38, 70]), 1], add(p, [26, 56]), [...add(p, [16, 88]), 1], add(p, [2, 60]), [...add(p, [-12, 76]), 1], add(p, [-22, 36])], { fill: '#39435a', shadow: '#151a26', light: '#5f6c86', shade: 0.35, inkW: 1.7, inkHeavy: 2.8 }); f.stroke([add(p, [-22, 12]), add(p, [8, 6]), add(p, [42, 12])], 3, '#151a26', { op: 0.9 }); for (const x of [-8, 10, 26]) f.stroke([add(p, [x, 14]), add(p, [x + 3, 36]), add(p, [x - 1, 58])], 3, '#151a26', { op: 0.75 }); f.part(ell(add(p, [32, 4]), 5.5, 5, 0, 10), { fill: '#a88d4c', shadow: '#4c3c1c', light: '#e2c988', shade: 0.4, inkW: 1.3, inkHeavy: 1.6, cast: false, hatch: false }); for (const [x, h] of [[1.37, 0.31], [1.66, 0.33]]) fang(hF, x, 0.13, h * 0.75, 1, h * 0.3); drip(f, add(p, [16, 88]), 1.4); }

  // ---- the breast fin: short, fleshy, spread
  f.bone('fin');
  { const o = B.on(uH - 0.09, -0.3), q = frame(o, 1.9, 1), P = q([[-14, -16], [22, -34], [62, -42], [94, -30], [102, -4], [92, 22], [58, 34], [18, 22], [-12, 14]]); f.part(P, SK({ fill: '#3f4b57', shade: 0.3, inkW: 1.7, inkHeavy: 3 })); for (let i = 0; i < 7; i++) { const t = i / 6; f.line(q([[4, -8 + t * 14], [44, -26 + t * 44], [88 - Math.abs(t - 0.4) * 20, -30 + t * 54]]), 2, INK, { op: 0.6 }); f.line(q([[30, -20 + t * 36], [76, -26 + t * 50]]), 1.2, '#9fb0bb', { op: 0.45 }); } f.stroke(q([[-8, -10], [2, 0], [-6, 12]]), 6, INK, { op: 0.5 }); }

  // ---- the water in front: thrown up round the trunk and the tail
  f.bone('water');
  splash(f, [302, wl + 2], 100, { h: 58, n: 9 }); splash(f, [640, wl - 2], 50, { h: 28, n: 5 });
  foamLine(f, [[420, wl + 6], [490, wl - 2], [570, wl + 6]], 9, { op: 0.8 }); foamLine(f, [[700, wl + 12], [752, wl + 4], [806, wl + 10]], 7, { op: 0.7 }); foamLine(f, [[86, wl + 18], [130, wl + 12], [176, wl + 20]], 8, { op: 0.7 });
  return require('./kit_foe3').tidy(f);
}
module.exports = { build: shockEel, heroes: [{ key: 'shock_eel', name: 'Shock Eel', tier: 'large', w: W, h: H, flip: true, build: shockEel }] };
