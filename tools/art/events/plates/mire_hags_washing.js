'use strict';
// The Hag's Washing (Rotmire): a washing line strung between two dead alders over the bog; shirts and shifts hang from
// it, and among them one whole pale human skin, empty, pegged by the shoulders; her stilt hut in the mist behind.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('mire_hags_washing', { room: 'mire_hut', crop: { cx: 0.25, zoom: 1.3, cy: 0.45, dim: 0.6 }, light: '#c8d0b8' });
  C.haze(600, 520, 1300, 300, '#c8ccbc', 0.45);
  // the bog, dark water and tussocks
  C.raw(`<path d="M-10,760L1210,740L1210,1090L-10,1090Z" fill="#1a1e16" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 14; i++) { const x = C.r() * 1200, y = 780 + C.r() * 280; C.cel(smooth([[x - 50, y], [x - 30, y - 24], [x + 30, y - 26], [x + 54, y]], true, 0.6), '#3a4228', { w: 4 }); }
  // the two dead alders
  const tree = (x, lean) => { C.cel(smooth([[x - 30, 1000], [x - 18, 600], [x - 8 + lean, 260], [x + 10 + lean, 260], [x + 22, 600], [x + 36, 1000]], true, 0.4), '#2a2620', { w: 6, rim: [-3, -3] });
    for (const [a, l, d] of [[-0.9, 160, 320], [-2.3, 140, 290], [-1.3, 200, 400], [-1.9, 120, 500]]) { const p0 = [x + lean * (1 - (d - 260) / 740), d], p1 = [p0[0] + Math.cos(a) * l, p0[1] + Math.sin(a) * l];
      C.raw(`<path d="M${f(p0[0])},${f(p0[1])}Q${f((p0[0] + p1[0]) / 2 + 20)},${f((p0[1] + p1[1]) / 2)} ${f(p1[0])},${f(p1[1])}" stroke="${INK}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M${f(p0[0])},${f(p0[1])}Q${f((p0[0] + p1[0]) / 2 + 20)},${f((p0[1] + p1[1]) / 2)} ${f(p1[0])},${f(p1[1])}" stroke="#2a2620" stroke-width="9" fill="none" stroke-linecap="round"/>`); } };
  tree(110, -10); tree(1090, 14);
  // the line, sagging
  const A = [120, 320], B = [1080, 300], line = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + Math.sin(t * Math.PI) * 70];
  C.raw(`<path d="M${A[0]},${A[1]}Q600,${(A[1] + B[1]) / 2 + 140} ${B[0]},${B[1]}" stroke="${INK}" stroke-width="6" fill="none"/><path d="M${A[0]},${A[1]}Q600,${(A[1] + B[1]) / 2 + 140} ${B[0]},${B[1]}" stroke="#8a7a5a" stroke-width="2.5" fill="none"/>`);
  const peg = p => C.raw(`<rect x="${f(p[0] - 5)}" y="${f(p[1] - 14)}" width="10" height="26" rx="3" fill="#6a5a3a" stroke="${INK}" stroke-width="3"/>`);
  // a linen shirt hanging by its shoulders from t0 to t1, its sleeves hanging
  const shirt = (t0, t1, len, col) => { const a = line(t0), b = line(t1), w = b[0] - a[0];
    C.cel(smooth([[a[0], a[1]], [b[0], b[1]], [b[0] + 4, b[1] + len * 0.3], [b[0] - w * 0.1, b[1] + len], [a[0] + w * 0.1, a[1] + len], [a[0] - 4, a[1] + len * 0.3]], true, 0.4), col, { w: 5, shadow: T.shR([a[0] + w * 0.6, a[1]]), rim: [-3, -3] });
    for (const [s, x] of [[-1, a[0]], [1, b[0]]]) C.cel(smooth([[x, (s < 0 ? a : b)[1] + 6], [x + s * 30, (s < 0 ? a : b)[1] + 30], [x + s * 26, (s < 0 ? a : b)[1] + len * 0.6], [x + s * 4, (s < 0 ? a : b)[1] + len * 0.6]], true, 0.5), col, { w: 4.5 });
    C.line(`M${f(a[0] + w * 0.5)},${f(a[1] + 20)}l0,${f(len * 0.8)}`, { w: 2, col: '#6a6a5a', op: 0.6 }); peg(a); peg(b); };
  shirt(0.08, 0.22, 230, '#c8c4b0'); shirt(0.62, 0.76, 260, '#b8b4a0'); shirt(0.8, 0.92, 200, '#c4bea8');
  // the skin, pegged by its shoulders: limp, pale, flat, the arms hanging to the fingers, the head fallen forward over
  // the line so no face shows
  const a = line(0.34), b = line(0.52), w = b[0] - a[0], skin = '#d4bca4';
  C.cel(smooth([[a[0], a[1]], [b[0], b[1]], [b[0] + 6, b[1] + 80], [b[0] - w * 0.08, b[1] + 260], [b[0] - w * 0.12, b[1] + 420], [b[0] - w * 0.3, b[1] + 520], [a[0] + w * 0.6, a[1] + 440], [a[0] + w * 0.4, a[1] + 520], [a[0] + w * 0.18, a[1] + 420], [a[0] + w * 0.12, a[1] + 260], [a[0] - 6, a[1] + 80]], true, 0.45), skin, { w: 5, shadow: T.shR([a[0] + w * 0.62, a[1]]), rim: [-3, -3], sh: 'rgba(90,50,40,0.35)' });
  for (const [s, x, y] of [[-1, a[0], a[1]], [1, b[0], b[1]]]) { C.cel(smooth([[x, y + 10], [x + s * 26, y + 40], [x + s * 30, y + 300], [x + s * 22, y + 360], [x + s * 4, y + 300], [x, y + 60]], true, 0.5), skin, { w: 4.5, sh: 'rgba(90,50,40,0.35)' });
    for (let k = 0; k < 4; k++) C.raw(`<path d="M${f(x + s * (8 + k * 6))},${f(y + 356)}l${f(s * 2)},${f(22 - Math.abs(k - 1.5) * 4)}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${f(x + s * (8 + k * 6))},${f(y + 356)}l${f(s * 2)},${f(22 - Math.abs(k - 1.5) * 4)}" stroke="${skin}" stroke-width="4" stroke-linecap="round"/>`); }
  C.cel(smooth([[a[0] + w * 0.25, a[1] + 10], [a[0] + w * 0.5, a[1] - 6], [a[0] + w * 0.75, a[1] + 14], [a[0] + w * 0.7, a[1] + 80], [a[0] + w * 0.3, a[1] + 80]], true, 0.6), '#c4ac94', { w: 4.5 });
  C.raw(`<path d="M${f(a[0] + w * 0.3)},${f(a[1] + 60)}q${f(w * 0.2)},14 ${f(w * 0.4)},0" stroke="#8a6a58" stroke-width="3" fill="none"/>`);
  for (const t of [0.2, 0.5, 0.8]) C.line(`M${f(a[0] + w * t)},${f(a[1] + 100)}q6,140 -4,300`, { w: 2, col: '#8a6a58', op: 0.6 });
  peg(a); peg(b);
  C.safe('skin', a[0] + w / 2, a[1] + 260);
  return C.svg();
};
