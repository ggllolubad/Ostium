'use strict';
// A Fallen Feather (Torn Sky): an angel's feather as long as a spear lying across the broken flagstones of the ruins,
// white and faintly lit, its shaft gilt (holy, so gold is allowed); a gust lifting its vanes.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('fallen_feather', { room: 'sky_gate', crop: { cx: 0.15, zoom: 1.4, cy: 0.5, dim: 0.65 }, light: '#f4ecd0' });
  // the ruined floor: cracked flagstones, some tipped up
  C.raw(`<path d="M-10,620L1210,600L1210,1090L-10,1090Z" fill="#6a6a6a" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 8; i++) C.raw(`<path d="M${-200 + i * 200},1090L${200 + i * 110},620" stroke="#2a2a2a" stroke-width="4" opacity="0.7"/>`);
  for (const y of [680, 790, 950]) C.raw(`<path d="M-10,${y}L1210,${y - 14}" stroke="#2a2a2a" stroke-width="4" opacity="0.7"/>`);
  C.cel(poly([[880, 780], [1060, 770], [1100, 700], [920, 720]]), '#8a8a88', { w: 5, rim: [-3, -3] });
  // the feather, laid diagonally across the floor, a little light coming off it
  const A = [100, 940], B = [1120, 640];
  C.lightPool((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 520, '#fff4d8', 0.35);
  const d = [B[0] - A[0], B[1] - A[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]], P = (t, k) => [A[0] + d[0] * t + n[0] * k, A[1] + d[1] * t + n[1] * k];
  const vane = (side, lift) => { const pts = [P(0.08, 0)]; for (let i = 0; i <= 10; i++) { const t = 0.08 + i * 0.09, w = side * (60 + Math.sin(t * Math.PI) * 120) * (1 + lift * (t - 0.5)); pts.push(P(t, w)); } pts.push(P(1, 0)); return pts; };
  const lo = vane(1, 0), hi = vane(-1, 0.5);
  C.cel(smooth(lo, true, 0.6), '#e8e4d8', { w: 6, shadow: smooth([...lo.slice(1, -1), P(0.9, 10), P(0.1, 10)], true, 0.6), rim: [-3, -3], rimCol: '#ffffff' });
  C.cel(smooth(hi, true, 0.6), '#f4f0e6', { w: 6, rim: [-4, -4], rimCol: '#ffffff', rimW: 8 });
  for (let i = 0; i < 24; i++) { const t = 0.12 + i * 0.036, a = P(t, 0), side = i % 2 ? 1 : -1, b = P(t + 0.05, side * (40 + Math.sin(t * Math.PI) * 120)); C.raw(`<path d="M${f(a[0])},${f(a[1])}Q${f((a[0] + b[0]) / 2)},${f((a[1] + b[1]) / 2 + 10)} ${f(b[0])},${f(b[1])}" stroke="#a8a49a" stroke-width="2" fill="none"/>`); }
  // the gilt shaft
  C.raw(`<path d="M${f(P(0, 0)[0])},${f(P(0, 0)[1])}L${f(P(1, 0)[0])},${f(P(1, 0)[1])}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M${f(P(0, 0)[0])},${f(P(0, 0)[1])}L${f(P(1, 0)[0])},${f(P(1, 0)[1])}" stroke="#d4a84a" stroke-width="8" stroke-linecap="round"/>`);
  C.safe('feather', (A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
  return C.svg();
};
