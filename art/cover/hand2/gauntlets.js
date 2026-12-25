// The Bulwark's gauntlets for the itch cover ("The Hand"), drawn new on 2026-12-23 after his redrawn self (rigs_li/bulwark) and the big
// gauntlets on his cards: riveted lames over a brown leather glove, a strapped wrist, a flared cuff.
//   In 3D: we are the player, and these are our own hands, palms toward us. A left hand held up like that has its thumb on the outside
//   (screen left), a right hand on the screen's right. The card's foot stands in the palm, the thumb is laid across its face, and all
//   four fingers run up behind it and carry its back (Cole, 2026-12-24: one thumb in front, four fingers behind). They only show when
//   the left hand's card has burnt away, so the left hand has them drawn, palm side to us: glove leather, the lames of their backs just
//   coming round the edges, the last joints bent a little toward us. The right hand's never show and are left out.
//   Layers: back (cuff, wrist, fingers, palm) - the cards - front (thumb).
//   Light: the cards' fire from above; cold moonlight from behind on the outer edges.
// Local frame: origin = the middle of the card's foot, y down, drawn as the LEFT hand; the right hand is mirrored and differs in its wear.
'use strict';
const path = require('path');
const D = require(path.join(__dirname, '../../party/worlds/kit_drowned2'));
const { K: KIT, E, INK, clip, curve, band, cel, blush } = D;
const { add, sub, mul, lerp, rot, mix, ell, norm, Fig } = E;
const S = { c: '#6b717a', d: '#1e222b', l: '#e9bd86', spec: '#ffe9c0', rim: '#a9c8de', lea: '#5d4029', leaD: '#1c120c', leaL: '#c98c50' };
const setup = (seed, s) => new Fig(KIT.base(seed, { light: [0.12 * s, -0.99], shadowTint: '#141722', keyTint: '#ffd9a0', grimeY: null, groundY: 2000, inkW: 2.4, inkHeavy: 6.2, wobble: 2.1, rim: S.rim, rimDir: [-s, 0.25] }));
const steel = (o = {}) => Object.assign({ fill: S.c, shadow: S.d, light: S.l, shade: 0.34, maxShade: 16, hi: 0.12, tex: null, inkW: 2.2, inkHeavy: 5, k: 0.8 }, o);
const leather = (o = {}) => Object.assign({ fill: S.lea, shadow: S.leaD, light: S.leaL, shade: 0.3, maxShade: 18, inkW: 2.2, inkHeavy: 5.4 }, o);
// G: grip in cover space, a: turn (deg), s: 1 left hand, -1 right hand, k: size
const at = (G, a, s, k) => pts => pts.map(p => { const q = add(G, rot([p[0] * s * k, p[1] * k], a * Math.PI / 180)); return p.length > 2 ? [q[0], q[1], p[2]] : q; });
const rivet = (f, p, r = 5) => { f.flat(ell(add(p, [0, 2]), r * 1.25, r * 1.2, 0, 10), '#0a0b0f', { op: 0.7 }); f.flat(ell(p, r, r, 0, 10), '#7d828a', { stroke: INK, sw: 1.8 }); f.flat(ell(add(p, [0, -r * 0.35]), r * 0.62, r * 0.42, 0, 8), S.spec, { op: 0.95 }); };
const nick = (f, F, x, y, l, a, c = '#c9b9a0') => { const q = rot([l, 0], a); f.line(F([[x, y], [x + q[0], y + q[1]]]), 1.7, c, { op: 0.7, straight: true }); f.line(F([[x, y + 2], [x + q[0], y + q[1] + 2]]), 1.5, '#0c0d12', { op: 0.6, straight: true }); };

// a plated digit along its middle line, root to tip: leather glove under it, n lames riding over each other toward the tip, a
// cupped plate over its end. Nearer the root lies on top.
function digit(f, F, mid, w0, w1, n, o = {}) {
  const c = curve(mid, 10), m = c.length - 1, T = t => { const x = Math.max(0, Math.min(0.9999, t)) * m, i = Math.floor(x); return lerp(c[i], c[Math.min(m, i + 1)], x - i); };
  const d = t => norm(sub(T(Math.min(1, t + 0.06)), T(Math.max(0, t - 0.06)))), W = t => (w0 + (w1 - w0) * t) / 2, X = (t, u, e = 0) => { const q = T(t), v = d(t), nn = [-v[1], v[0]]; return add(add(q, mul(nn, u * W(t))), mul(v, e)); };
  const end = [X(1, 0.98), X(1, 0.86, W(1) * 0.5), X(1, 0.45, W(1) * 0.86), X(1, 0, W(1) * 0.98), X(1, -0.45, W(1) * 0.86), X(1, -0.86, W(1) * 0.5), X(1, -0.98)];
  const L = [], R = []; for (let i = 0; i <= 10; i++) { L.push(X(i / 10, 0.94)); R.push(X(i / 10, -0.94)); }
  const shape = [...L, ...end, ...R.reverse()];
  // its shade on what it lies on
  { const id = f.id('sh'); f.defs.push(`<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="8"/></filter>`); f.raw(`<path d="${E.smooth(F(shape).map(p => add(p, o.cast || [6, 14])))}" fill="#05050a" opacity="0.62" filter="url(#${id})"/>`); }
  f.part(F(shape), leather({ inkHeavy: 6.4 }));
  const cut = o.cuts || [...Array(n + 1)].map((_, i) => i / n), bow = o.bow ?? 9;
  for (let i = n - 1; i >= 0; i--) {   // from the tip back to the root
    const a = Math.max(0, cut[i] - 0.03), b = cut[i + 1], last = i === n - 1, e = last ? null : bow;
    const rd = -W(0) * (o.cop ?? 0.62), top = i ? [X(a, 1.06, bow * 0.5), X(a, 0.5, bow), X(a, 0, bow * 1.2), X(a, -0.5, bow), X(a, -1.06, bow * 0.5)] : [X(0, 1.08, rd * 0.1), X(0, 0.72, rd * 0.72), X(0, 0, rd), X(0, -0.72, rd * 0.72), X(0, -1.08, rd * 0.1)];
    const side = u => [X(lerp([a, 0], [b, 0], 0.35)[0], u * 1.1), X(lerp([a, 0], [b, 0], 0.7)[0], u * 1.08)];
    const low = last ? end.map((p, j) => { const q = T(1); return add(q, mul(sub(p, q), 1.12)); }) : [X(b, 1.08, 2), X(b, 0.55, e * 0.9), [...X(b, 0, e * 1.7), 0], X(b, -0.55, e * 0.9), X(b, -1.08, 2)];
    const pts = [...top.slice().reverse(), ...side(1), ...low, ...side(-1).reverse()];
    const dd = f.part(F(pts), steel({ maxShade: 13, cast: true, castOp: 0.8 }));
    clip(f, dd, () => {
      // three planes across a rounded plate: the far side in shade, the crown bright
      f.flat(F([X(a, -1.3, i ? 0 : -50), X(a, -0.5, i ? 0 : -50), X((a + b) / 2, -0.42), X(b, -0.5, 14), X(b, -1.3, 20)]), S.d, { op: 0.62 }); f.flat(F([X(a, -1.3), X(a, -0.5), X((a + b) / 2, -0.42), X(b, -0.5, 14), X(b, -1.3, 20)]), `url(#hatch${f.o.seed})`, { op: 0.6 });
      f.flat(F([X(a, 0.72), X(a, 0.2), X((a + b) / 2, 0.16), X(b, 0.24, 8), X(b, 0.7, 6)]), '#b99a78', { op: 0.55 }); f.stroke(F([X(a, 0.44, 8), X((a + b) / 2, 0.42), X(b, 0.46, last ? 10 : 2)]), 6.5, S.spec, { op: 0.85 });
      if (!last) f.stroke(F([X(b, 0.95, -2), X(b, 0.5, e * 0.9 - 5), X(b, 0, e * 1.7 - 6), X(b, -0.5, e * 0.9 - 5), X(b, -0.95, -2)]), 3.6, '#e7cfa6', { op: 0.6 });
      for (let j = 0; j < 3; j++) { const t = a + (b - a) * f.r(), u = f.r() * 1.4 - 0.6; f.line(F([X(t, u), X(Math.min(1, t + 0.05), u + 0.35)]), 1.6, f.r() > 0.5 ? '#d9c7a8' : '#12141a', { op: 0.65, straight: true }); } });
    if (!last || o.tipRivet) { const q = F([X((a + b) / 2 + 0.01, 0.02, last ? 0 : 1)])[0]; if (o.rivets !== false) rivet(f, q, o.rv ?? 4.6); }
  }
}

// a finger from its palm side, along its middle line, root to tip: j are the two joints (0..1), the last one bent toward us
function finger(f, F, mid, w0, w1, j) {
  const c = curve(mid, 10), m = c.length - 1, T = t => { const x = Math.max(0, Math.min(0.9999, t)) * m, i = Math.floor(x); return lerp(c[i], c[Math.min(m, i + 1)], x - i); };
  const d = t => norm(sub(T(Math.min(1, t + 0.06)), T(Math.max(0, t - 0.06)))), W = t => (w0 + (w1 - w0) * t) / 2 * (1 - 0.07 * (Math.exp(-(((t - j[0]) / 0.05) ** 2)) + Math.exp(-(((t - j[1]) / 0.05) ** 2)))), X = (t, u, e = 0) => { const q = T(t), v = d(t); return add(add(q, mul([-v[1], v[0]], u * W(t))), mul(v, e)); };
  const cap = k => [X(1, k), X(1, 0.9 * k, W(1) * 0.5), X(1, 0.5 * k, W(1) * 0.9), X(1, 0, W(1) * 1.04), X(1, -0.5 * k, W(1) * 0.9), X(1, -0.9 * k, W(1) * 0.5), X(1, -k)];
  // the plates on its back, seen edge on past both sides, one a joint
  const cut = [0.0, j[0] - 0.02, j[1] - 0.02, 1];
  for (let i = 0; i < 3; i++) { const a = cut[i], b = cut[i + 1] - (i < 2 ? 0.03 : 0), end = i === 2 ? cap(1.2) : [X(b, 1.16), X(b, -1.16)];
    const p = f.part(F([X(a, 1.1), X((a + b) / 2, 1.27), ...end, X((a + b) / 2, -1.27), X(a, -1.1)]), steel({ maxShade: 7, inkHeavy: 5 })); clip(f, p, () => { f.stroke(F([X(a + 0.02, 1.18), X((a + b) / 2, 1.2), X(b - 0.02, 1.12)]), 3, S.spec, { op: 0.7 }); f.stroke(F([X(a + 0.02, -1.18), X((a + b) / 2, -1.2), X(b - 0.02, -1.12)]), 3, S.rim, { op: 0.6 }); }); }
  const L = [], R = []; for (let i = 0; i <= 16; i++) { L.push(X(i / 16, 1)); R.push(X(i / 16, -1)); }
  const g = f.part(F([...L, ...cap(1), ...R.reverse()]), leather({ maxShade: 13, shade: 0.3, inkHeavy: 5.6 }));
  clip(f, g, () => {
    const seg = [[-0.05, j[0]], [j[0], j[1]], [j[1], 1.1]];
    seg.forEach(([a, b], i) => { const k = (a + b) / 2, h = b - a;   // the pad of each joint swells toward us, brightest on the last, which is bent to the light
      blush(f, F([X(a + h * 0.2, 0.5), X(k, 0.66), X(b - h * 0.18, 0.5), X(b - h * 0.14, -0.3), X(k, -0.46), X(a + h * 0.2, -0.3)]), ['#8a5e35', '#94673b', '#ab7a48'][i], [0.55, 0.6, 0.8][i], 5);
      f.flat(F([X(a, -1.2), X(a, -0.62), X(k, -0.74), X(b, -0.6), X(b, -1.2)]), S.leaD, { op: 0.5 }); });
    f.stroke(F([X(j[1] + (1 - j[1]) * 0.3, 0.3), X(j[1] + (1 - j[1]) * 0.62, 0.36), X(1, 0.26)]), 4, '#e6b078', { op: 0.55 });
    for (const q of j) { f.stroke(curve(F([X(q, 1.1, 2), X(q, 0.4, -4), X(q, -0.4, -4), X(q, -1.1, 2)]), 5), 5, '#0d0805', { op: 0.85 }); f.stroke(curve(F([X(q + 0.035, 0.7, 1), X(q + 0.035, 0, -3), X(q + 0.035, -0.7, 1)]), 5), 2.4, '#0d0805', { op: 0.6 }); f.stroke(curve(F([X(q - 0.025, 0.8, 1), X(q - 0.025, 0, -3), X(q - 0.025, -0.6, 1)]), 5), 2.4, '#c08a55', { op: 0.55 }); }
    for (const u of [0.8, -0.8]) f.line(curve(F([X(0.02, u), X(0.3, u), X(0.6, u), X(0.98, u * 0.94)]), 5), 2, u > 0 ? '#c89a62' : '#8a6038', { op: 0.65, dash: '6 6' });
    for (let i = 0; i < 9; i++) { const t = f.r(), u = f.r() * 1.4 - 0.7; f.line(F([X(t, u), X(Math.min(1, t + 0.03), u + 0.22)]), 1.5, f.r() > 0.5 ? '#0f0906' : '#b98350', { op: 0.5 }); } });
}

function backOf(seed, G, a, s, k, v) {
  const f = setup(seed, s), F = at(G, a, s, k);
  // ---- the cuff: a flared bell of plate, its rim rolled over a wire at the wrist, a raised keel down the middle
  { const c = [[-86, 158], [-46, 167], [0, 170], [46, 167], [88, 158], [104, 200], [134, 270], [166, 350], [186, 460], [-184, 460], [-164, 350], [-132, 270], [-102, 200]], d = f.part(F(c), steel({ maxShade: 34, inkHeavy: 7 }));
    clip(f, d, () => { cel(f, F([[52, 150], [220, 150], [240, 470], [118, 470], [84, 320], [62, 220]]), S.d, 0.66, 0.6); cel(f, F([[-84, 178], [-14, 188], [-20, 262], [-34, 330], [-112, 322], [-132, 262]]), '#b0926f', 0.5, 0); cel(f, F([[-78, 184], [-48, 190], [-62, 240], [-88, 250], [-104, 232]]), '#e0bd8c', 0.45, 0);
      f.flat(F([[-260, 268], [-60, 292], [0, 296], [60, 292], [260, 268], [260, 500], [-260, 500]]), '#0b0d13', { op: 0.62 }); f.stroke(curve(F([[-140, 262], [-70, 281], [0, 286], [70, 281], [140, 262]]), 6), 7, S.spec, { op: 0.7 }); f.line(curve(F([[-150, 268], [-70, 288], [0, 293], [70, 288], [150, 268]]), 6), 5.5, INK);
      f.stroke(curve(F([[-2, 180], [-5, 230], [-8, 284]]), 5), 8, S.spec, { op: 0.65 }); f.stroke(curve(F([[8, 180], [8, 230], [6, 284]]), 5), 10, '#0d0f15', { op: 0.75 }); f.stroke(curve(F([[-98, 192], [-122, 250], [-150, 330], [-170, 450]]), 5), 10, S.rim, { op: 0.8 });
      for (const dy of [0, 7]) f.line(curve(F([[-120, 246 + dy], [-60, 262 + dy], [0, 266 + dy], [60, 262 + dy], [122, 246 + dy]]), 6), dy ? 1.8 : 2.6, dy ? '#cdb48c' : '#0d0f15', { op: 0.7 });
      for (const [x, y, l, an] of v.nicks) nick(f, F, x, y, l, an);
      f.stroke(curve(F([[-92, 184], [-40, 194], [0, 197], [46, 193], [96, 184]]), 5), 7, '#0d0f15', { op: 0.7 }); });
    const rm = f.part(F(band(curve([[-92, 162], [-46, 171], [0, 175], [46, 171], [94, 162]], 5), Array(21).fill(17))), steel({ maxShade: 6, inkHeavy: 4.6 })); clip(f, rm, () => { f.stroke(curve(F([[-86, 158], [0, 170], [88, 158]]), 5), 5, S.spec, { op: 0.9 }); });
    for (const [x, y] of [[-86, 206], [-50, 214], [50, 213], [88, 205]]) rivet(f, F([[x, y]])[0], 5.6 * k); }
  // ---- mail between the cuff and the glove
  { const m = f.part(F([[-78, 118], [0, 126], [80, 116], [86, 160], [0, 170], [-84, 160]]), { fill: '#3d424b', shadow: '#0e1016', light: '#b08a5e', shade: 0.4, maxShade: 14, inkHeavy: 5 }); clip(f, m, () => { for (let r = 0; r < 6; r++) for (let i = -8; i <= 8; i++) { const x = (i + (r % 2) * 0.5) * 11, y = 120 + r * 8.6 + 8 * (1 - (x / 86) ** 2); f.line(F([[x - 5.4, y + 4], [x - 3, y - 1.6], [x + 3, y - 1.6], [x + 5.4, y + 4]]), 2.5, INK, { op: 0.95 }); f.line(F([[x - 3.6, y - 0.4], [x, y - 2.6], [x + 3.4, y - 0.6]]), 1.6, r < 2 ? '#d7a870' : '#8b939e', { op: 0.75 }); } f.flat(F([[-90, 146], [0, 156], [90, 144], [90, 180], [-90, 180]]), '#05060a', { op: 0.55 }); }); }
  // ---- the back plate of the hand, seen only where it comes round the outer edge
  f.part(F([[70, -60], [104, -50], [117, -6], [117, 50], [106, 100], [84, 122], [66, 100], [70, 20]]), steel({ maxShade: 10 })); f.stroke(F([[108, -40], [112, 20], [104, 88]]), 5, S.rim, { op: 0.35 }); for (const y of [-20, 42]) rivet(f, F([[107, y]])[0], 4.2);
  // ---- the four fingers up the card's back: little, ring, middle, first, each nearer the thumb a little in front
  if (v.fingers) {
    finger(f, F, [[68, -28], [70, -78], [63, -124], [52, -160]], 42, 34, [0.42, 0.73]);
    finger(f, F, [[30, -44], [31, -110], [26, -168], [18, -212]], 47, 38, [0.42, 0.73]);
    finger(f, F, [[-18, -46], [-20, -120], [-22, -184], [-26, -232]], 49, 39, [0.42, 0.73]);
    finger(f, F, [[-66, -40], [-70, -106], [-71, -164], [-68, -208]], 48, 38, [0.42, 0.73]);
  }
  // ---- the palm: glove leather, worn pale on its mounds, dark in its creases
  { const p = [[-96, -70], [60, -80], [96, -30], [104, 30], [96, 84], [74, 122], [20, 134], [-40, 132], [-78, 118], [-104, 70], [-112, 0]], d = f.part(F(p), leather({ maxShade: 26, shade: 0.3, inkHeavy: 6.6 }));
    clip(f, d, () => { cel(f, F([[-60, 78], [0, 84], [60, 76], [120, 60], [110, 150], [-110, 150], [-90, 96]]), S.leaD, 0.6, 0.5); blush(f, F([[10, 88], [62, 82], [88, 92], [62, 116], [14, 118]]), '#9c6a3a', 0.6, 7); blush(f, F([[34, 0], [70, -8], [88, 20], [86, 62], [58, 82], [30, 60], [22, 28]]), '#96683c', 0.62, 9); f.stroke(curve(F([[100, -34], [50, -22], [6, -34], [-40, -54]]), 5), 5, '#0d0805', { op: 0.75 }); f.stroke(curve(F([[94, 4], [40, 2], [-10, -18], [-62, -26]]), 5), 5, '#0d0805', { op: 0.7 }); f.stroke(curve(F([[26, 8], [16, 44], [24, 84]]), 5), 3.4, '#0d0805', { op: 0.55 }); f.stroke(curve(F([[-58, -10], [-34, 40], [-26, 84], [-34, 130]]), 5), 7, '#0d0805', { op: 0.85 }); f.stroke(curve(F([[-30, 98], [20, 100], [70, 90]]), 5), 5, '#0d0805', { op: 0.6 });
      f.line(curve(F([[96, -20], [92, 40], [80, 92], [52, 124]]), 5), 2.6, '#c89a62', { op: 0.75, dash: '8 6' }); f.line(curve(F([[-20, 128], [30, 126], [72, 112]]), 5), 2.4, '#0d0805', { op: 0.7 }); for (let i = 0; i < 16; i++) { const x = -20 + f.r() * 100, y = 60 + f.r() * 60; f.line(F([[x, y], [x + 4 + f.r() * 9, y - 4 + f.r() * 8]]), 1.5, f.r() > 0.5 ? '#0f0906' : '#b98350', { op: 0.5 }); } }); }
  // ---- the strap that shuts it, across the root of the palm
  { const st = curve([[-90, 116], [-40, 128], [10, 131], [60, 124], [96, 108]], 6), d = f.part(F(band(st, st.map(() => 21))), leather({ fill: '#3c2719', maxShade: 7, inkHeavy: 5 })); clip(f, d, () => { f.line(F(st.map(p => add(p, [0, -7]))), 2, '#c08a52', { op: 0.8, dash: '6 5' }); f.line(F(st.map(p => add(p, [0, 7]))), 2, '#8a6038', { op: 0.6, dash: '6 5' }); });
    const b = [v.buckle, 130], q = (x, y) => F([[b[0] + x, b[1] + y]])[0]; f.line([q(-15, -15), q(15, -16), q(16, 13), q(-14, 14), q(-15, -15)], 9, INK, { straight: true }); f.line([q(-15, -15), q(15, -16), q(16, 13), q(-14, 14), q(-15, -15)], 5, '#8b8272', { straight: true }); f.line([q(-14, -15), q(14, -16)], 2.4, S.spec, { op: 0.9, straight: true }); f.line([q(-15, 0), q(18, -2)], 6.4, INK, { straight: true }); f.line([q(-15, 0), q(18, -2)], 3.2, '#a99f8c', { straight: true }); }
  return f;
}
function frontOf(seed, G, a, s, k, v) {
  const f = setup(seed, s), F = at(G, a, s, k), g = v.grip || {};
  // the ball of the thumb: leather, rising out of the palm toward us
  { const b = [[-112, 6], [-96, -26], [-66, -30], [-40, 0], [-24, 44], [-26, 88], [-50, 118], [-84, 114], [-112, 78], [-120, 40]], d = f.part(F(b), leather({ maxShade: 24, inkHeavy: 6.6 })); clip(f, d, () => { cel(f, F([[-130, 70], [-70, 78], [-10, 60], [-10, 130], [-130, 130]]), S.leaD, 0.55, 0.5); blush(f, F([[-92, 0], [-62, -4], [-46, 30], [-60, 56], [-92, 46]]), '#b07a44', 0.6, 8); f.line(curve(F([[-104, 90], [-70, 104], [-38, 92], [-30, 60]]), 5), 2.6, '#c89a62', { op: 0.75, dash: '8 6' }); for (const q of [[[-58, 6], [-44, 34], [-42, 70]], [[-74, 20], [-60, 44], [-58, 74]]]) f.stroke(F(q), 4, '#0d0805', { op: 0.55 }); }); }
  digit(f, F, [[-84, 54], [-88, 12], [-74, -32], [-45, -71], [-16, -104]], 70, 52, 4, { bow: 10, cuts: [0, 0.27, 0.5, 0.72, 1], cast: [12 * s, 16], rv: 5.4, tipRivet: false });
  return f;
}
const V1 = { buckle: 40, fingers: true, nicks: [[-70, 240, 30, 0.7], [-40, 260, 22, 0.5], [40, 250, 34, -0.6], [-20, 214, 18, 0.9]] }, V2 = { buckle: 22, nicks: [[-84, 226, 24, -0.4], [-30, 236, 40, 0.3], [30, 222, 20, 1.0], [56, 262, 30, 0.6]] };
module.exports = (GL, GR) => ({
  hand_l_back: () => backOf(307, GL.p, GL.a, 1, GL.k, V1), hand_l_front: () => frontOf(311, GL.p, GL.a, 1, GL.k, V1),
  hand_r_back: () => backOf(313, GR.p, GR.a, -1, GR.k, V2), hand_r_front: () => frontOf(317, GR.p, GR.a, -1, GR.k, V2) });
