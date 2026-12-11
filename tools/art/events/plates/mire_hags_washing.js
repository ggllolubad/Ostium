'use strict';
// The Hag's Washing (Rotmire): "A line of washing strung between two dead alders. Shirts, shifts, and one whole skin,
// pegged out with the rest." A sagging line from a dead alder close on the left to another out in the bog; on it two
// shirts and a long shift, grey and dripping, and between them a whole human skin pegged by the shoulders, limp and
// flat, its arms and legs hanging empty, the hands and feet dangling, its hair hanging down over where the face was.
// Behind, in the mist, the hag's hut on its stilts with a light in it.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('mire_hags_washing', { room: 'mire_hut', crop: { cx: 0.25, zoom: 1.3, cy: 0.45, dim: 0.5 }, light: '#c8d0b8' });
  C.haze(600, 500, 1400, 300, '#b8c0a8', 0.5);
  // the hut out in the bog on its stilts, grey in the mist, one window lit
  C.raw(`<g opacity="0.75">`);
  for (const x of [760, 800, 900, 940]) C.raw(`<path d="M${x},430L${x + (x % 3) * 4 - 4},600" stroke="${INK}" stroke-width="14"/><path d="M${x},430L${x + (x % 3) * 4 - 4},600" stroke="#3a3a30" stroke-width="7"/>`);
  C.cel(poly([[730, 300], [970, 296], [976, 436], [726, 440]]), '#3a3a2e', { w: 6, hatch: 0.3 });
  C.cel(poly([[700, 310], [850, 200], [1000, 304]]), '#2a2a20', { w: 6 });
  C.raw(`<rect x="800" y="340" width="50" height="46" fill="#ffb060" stroke="${INK}" stroke-width="5"/>`); C.glow(825, 362, 90, '#ffb060', 0.6);
  C.raw(`<path d="M960,440L1010,600M990,440L1040,600" stroke="${INK}" stroke-width="6"/>`);
  for (let i = 0; i < 6; i++) C.raw(`<path d="M${966 + i * 8},${460 + i * 24}l30,0" stroke="${INK}" stroke-width="5"/>`);
  C.raw(`</g>`);
  C.haze(860, 420, 700, 260, '#c0c8b0', 0.35);
  // the bog: black water with green scum, tussocks and reeds
  C.raw(`<path d="M-10,600Q600,580 1210,600L1210,1090L-10,1090Z" fill="#1c2018" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 16; i++) { const x = C.r() * 1200, y = 640 + C.r() * 420, w = 40 + (y - 600) * 0.3; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(w * 0.2)}" fill="#3a4a2a" opacity="0.6"/>`); }
  for (let i = 0; i < 70; i++) { const x = C.r() * 1200, y = 620 + C.r() * 460, h = 30 + (y - 600) * 0.25; C.raw(`<path d="M${f(x)},${f(y)}q${f((C.r() - 0.5) * 20)},${f(-h * 0.6)} ${f((C.r() - 0.5) * 30)},${f(-h)}" stroke="#5a6040" stroke-width="${f(2 + (y - 600) / 200)}" fill="none"/>`); }
  // the two dead alders: one close on the left, one out in the water at the right
  const tree = (x, yb, h, w, k) => { const pts = [[x - w, yb], [x - w * 0.6, yb - h * 0.5], [x - w * 0.4, yb - h], [x + w * 0.3, yb - h], [x + w * 0.5, yb - h * 0.5], [x + w, yb]];
    C.cel(smooth(pts, true, 0.5), '#2e2a24', { w: 6, shadow: F.crescent(pts, w * 0.6), hatch: 0.3, rim: [-4, -4], rimW: 5 });
    for (const [a, l, d] of [[-60, 0.5, 0.75], [-120, 0.45, 0.85], [-40, 0.35, 0.95], [-140, 0.3, 0.6]]) { const p = [x, yb - h * d], r = a * Math.PI / 180, q = [p[0] + Math.cos(r) * h * l, p[1] + Math.sin(r) * h * l];
      C.raw(`<path d="M${f(p[0])},${f(p[1])}Q${f((p[0] + q[0]) / 2 + 10)},${f((p[1] + q[1]) / 2 - 20)} ${f(q[0])},${f(q[1])}" stroke="${INK}" stroke-width="${f(w * 0.4 * k + 6)}" fill="none" stroke-linecap="round"/><path d="M${f(p[0])},${f(p[1])}Q${f((p[0] + q[0]) / 2 + 10)},${f((p[1] + q[1]) / 2 - 20)} ${f(q[0])},${f(q[1])}" stroke="#2e2a24" stroke-width="${f(w * 0.4 * k)}" fill="none" stroke-linecap="round"/>`); } };
  tree(110, 1100, 1060, 70, 1); tree(1120, 700, 520, 30, 1);
  // the line, sagging between them
  const A = [130, 250], B = [1110, 300], line = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + Math.sin(t * Math.PI) * 120];
  C.raw(`<path d="M${A[0]},${A[1]}Q${(A[0] + B[0]) / 2},${(A[1] + B[1]) / 2 + 240} ${B[0]},${B[1]}" stroke="${INK}" stroke-width="7" fill="none"/><path d="M${A[0]},${A[1]}Q${(A[0] + B[0]) / 2},${(A[1] + B[1]) / 2 + 240} ${B[0]},${B[1]}" stroke="#8a8670" stroke-width="3" fill="none"/>`);
  const peg = p => C.raw(`<rect x="${f(p[0] - 6)}" y="${f(p[1] - 14)}" width="12" height="30" rx="3" fill="#6a5a40" stroke="${INK}" stroke-width="3"/>`);
  const drip = (x, y) => C.raw(`<path d="M${f(x)},${f(y)}l0,${f(16 + C.r() * 20)}" stroke="#a8b098" stroke-width="2.5" opacity="0.7"/>`);
  // a shirt: sleeves out, hem hanging
  const shirt = (t, w, h, col) => { const p = line(t), q = [p[0], p[1] + 4];
    const pts = [[q[0] - w, q[1]], [q[0] - w * 1.6, q[1] + h * 0.15], [q[0] - w * 1.5, q[1] + h * 0.38], [q[0] - w * 0.9, q[1] + h * 0.3], [q[0] - w * 0.85, q[1] + h], [q[0] + w * 0.9, q[1] + h + 6], [q[0] + w * 0.9, q[1] + h * 0.3], [q[0] + w * 1.5, q[1] + h * 0.4], [q[0] + w * 1.6, q[1] + h * 0.16], [q[0] + w, q[1]]];
    C.cel(smooth(pts, true, 0.35), col, { w: 5, shadow: F.crescent(pts, w * 0.5), hatch: 0.25, rim: [-3, -3] });
    for (let i = 0; i < 3; i++) C.line(`M${f(q[0] - w * 0.5 + i * w * 0.5)},${f(q[1] + h * 0.3)}l${f(6)},${f(h * 0.6)}`, { w: 2.4, op: 0.5 });
    peg([q[0] - w, q[1]]); peg([q[0] + w, q[1]]); for (let i = 0; i < 3; i++) drip(q[0] - w * 0.7 + i * w * 0.7, q[1] + h + 4); };
  shirt(0.14, 70, 230, '#8a8c80'); shirt(0.78, 50, 170, '#6a6c62');
  // the shift: long and narrow
  { const p = line(0.62), q = [p[0], p[1] + 4], pts = [[q[0] - 50, q[1]], [q[0] - 64, q[1] + 300], [q[0] - 30, q[1] + 296], [q[0], q[1] + 310], [q[0] + 40, q[1] + 294], [q[0] + 64, q[1] + 304], [q[0] + 50, q[1]]];
    C.cel(smooth(pts, true, 0.35), '#a8a490', { w: 5, shadow: F.crescent(pts, 30), hatch: 0.25, rim: [-3, -3] }); peg([q[0] - 50, q[1]]); peg([q[0] + 50, q[1]]); }
  // the skin: pegged by its shoulders, a flat empty body hanging straight down, creased and slack, arms and legs
  // hanging, the hands and feet dangling, the head flopped forward with its hair falling over where the face was
  const p0 = line(0.38), S = [p0[0], p0[1] + 6], sk = '#c8a898', skD = '#a8887a';
  // empty, it hangs flat and narrow, the sides rippled where nothing fills them, the legs two crumpled flat tubes
  const body = []; for (let i = 0; i <= 8; i++) { const t = i / 8, y = S[1] + t * 280, w = 70 - t * 26 + (i % 2 ? -8 : 4); body.push([S[0] - w, y]); }
  for (let i = 8; i >= 0; i--) { const t = i / 8, y = S[1] + t * 280 + 4, w = 70 - t * 26 + (i % 2 ? 6 : -8); body.push([S[0] + w, y]); }
  const flat = (a, b, w0, w1, n = 7) => { const L = [], R = []; for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t + Math.sin(t * 9 + a[0]) * 6, y = a[1] + (b[1] - a[1]) * t, w = (w0 + (w1 - w0) * t) * (i % 2 ? 0.75 : 1.1); L.push([x - w, y]); R.push([x + w, y]); } return L.concat(R.reverse()); };
  for (const sx of [-1, 1]) { const a = flat([S[0] + sx * 66, S[1] + 16], [S[0] + sx * 70, S[1] + 230], 20, 9); C.cel(smooth(a, true, 0.6), skD, { w: 4.5, shadow: F.crescent(a, 8), hatch: 0.2 });
    F.hand(C, [S[0] + sx * 70, S[1] + 230], [sx * -0.15, 1], 58, { mode: 'limp', skin: skD, face: -sx });
    const l = flat([S[0] + sx * 26, S[1] + 270], [S[0] + sx * 30 + sx * 10, S[1] + 470], 24, 10, 9); C.cel(smooth(l, true, 0.6), skD, { w: 4.5, shadow: F.crescent(l, 8), hatch: 0.2 });
    F.foot(C, [S[0] + sx * 40, S[1] + 470], [sx * 0.15, 1], 60, { bare: true, skin: skD }); }
  C.cel(smooth(body, true, 0.6), sk, { w: 5, shadow: F.crescent(body, 30), hatch: 0.22, rim: [-3, -3] });
  for (let i = 0; i < 5; i++) C.line(`M${f(S[0] - 46 + i * 4)},${f(S[1] + 50 + i * 46)}q${f(46)},${f(14)} ${f(92 - i * 8)},0`, { w: 2.4, op: 0.5 });
  C.line(`M${S[0] - 20},${S[1] + 20}q10,120 -6,240M${S[0] + 22},${S[1] + 24}q-8,110 8,230`, { w: 2.2, op: 0.45 });
  // the head flopped forward over the line, hair hanging down the front
  C.cel(smooth([[S[0] - 40, S[1] - 6], [S[0] - 30, S[1] - 40], [S[0] + 30, S[1] - 42], [S[0] + 42, S[1] - 6], [S[0] + 30, S[1] + 60], [S[0] - 30, S[1] + 60]], true, 0.6), skD, { w: 5 });
  for (let i = 0; i < 9; i++) C.raw(`<path d="M${f(S[0] - 34 + i * 8.5)},${f(S[1] - 30)}q${f((C.r() - 0.5) * 16)},${f(60)} ${f((C.r() - 0.5) * 14)},${f(110 + C.r() * 40)}" stroke="#2a1e16" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  peg([S[0] - 70, S[1]]); peg([S[0] + 70, S[1]]);
  for (let i = 0; i < 2; i++) drip(S[0] - 30 + i * 60, S[1] + 480);
  C.safe('skin', S[0], S[1] + 250);
  return C.svg();
};
