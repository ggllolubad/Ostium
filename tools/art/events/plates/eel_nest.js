'use strict';
// An Eel Nest (anywhere): "The passage narrows to a pool thick with eels. On the far side, a glint of gold." Down a
// stone passage that closes in toward its far end, the floor is all black water, and the water is all eels: wet backs
// arching out of it, one rearing with its jaw open, the rest a knot under the surface. Beyond them a dry step with a
// spill of coins catching the only light.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('eel_nest', { room: 'belfry', crop: { cx: 0.5, zoom: 1.5, cy: 0.42, dim: 0.4 }, light: '#a8c8c0' });
  // the passage in perspective: walls closing toward a far arch at the upper right of centre
  const V = [690, 360];
  C.raw(`<path d="M-10,-10L560,250L560,560L-10,1090Z" fill="#26241e"/><path d="M1210,-10L820,250L820,560L1210,1090Z" fill="#1e1c18"/><path d="M-10,-10L1210,-10L820,250L560,250Z" fill="#141210"/>`);
  // coursed stone: the bed joints running to the far end, the joints between stones staggered course by course
  for (let j = 0; j < 10; j++) { const y = -10 + j * 115; C.raw(`<path d="M-10,${y}L560,${f(250 + (y - 250) * 0.4)}" stroke="#0e0c0a" stroke-width="4"/><path d="M1210,${y}L820,${f(250 + (y - 250) * 0.4)}" stroke="#0a0908" stroke-width="4"/>`);
    for (let i = 0; i < 6; i++) { const t = Math.pow((i + (j % 2) * 0.5) / 6, 1.4), y2 = y + 115; if (t > 0.98) continue;
      const xl = -10 + 570 * t, a1 = -10 + 260 * t + (y + 10) * (1 - t * 0.6) / 1, ya = y + (250 - y) * t * 0.6, yb = y2 + (250 - y2) * t * 0.6;
      C.raw(`<path d="M${f(xl)},${f(ya)}L${f(xl)},${f(yb)}" stroke="#0e0c0a" stroke-width="${f(4 - t * 2)}"/><path d="M${f(1210 - 390 * t)},${f(ya)}L${f(1210 - 390 * t)},${f(yb)}" stroke="#0a0908" stroke-width="${f(4 - t * 2)}"/>`); } }
  // the far step, dry, and the coins on it in a cold shaft of light
  C.raw(`<path d="M560,250L820,250L820,520L560,520Z" fill="#0a0808"/><path d="M590,470L800,470L820,530L560,530Z" fill="#4a4438" stroke="${INK}" stroke-width="4"/>`);
  C.raw(`<path d="M640,250L760,250L790,500L610,500Z" fill="#c8dcd8" opacity="0.12"/>`);
  T.coins(C, [[640, 486], [672, 492], [700, 484], [730, 494], [690, 500], [655, 500], [756, 488], [716, 470]], 0, 8, { col: '#b8a060', hi: '#f0e0a0', size: 13 });
  C.glow(698, 488, 110, '#f0dca0', 0.8); C.lightPool(698, 488, 200, '#f0dca0', 0.4);
  // the water filling the floor from wall to wall
  C.raw(`<path d="M560,530L820,530L1210,1090L-10,1090Z" fill="#0c1412" stroke="${INK}" stroke-width="4"/>`);
  // eels: a tapered body along a curve, dark and wet, a fin along the back, a pale throat; nosing out of or back into
  // the water, each break ringed with ripples
  const eel = (cl, w, { jaw = false, prof } = {}) => {
    const n = cl.length, L = [], R = [], FN = [];
    for (let i = 0; i < n; i++) { const a = cl[Math.max(0, i - 1)], b = cl[Math.min(n - 1, i + 1)], u = F.limb ? [b[0] - a[0], b[1] - a[1]] : 0, l = Math.hypot(u[0], u[1]) || 1, v = [-u[1] / l, u[0] / l], t = i / (n - 1), ww = w * (prof === 'arch' ? 0.85 + Math.sin(t * Math.PI) * 0.15 : t < 0.15 ? 0.7 + t * 2 : 1 - (t - 0.15) * 0.95);
      L.push([cl[i][0] + v[0] * ww, cl[i][1] + v[1] * ww]); R.push([cl[i][0] - v[0] * ww, cl[i][1] - v[1] * ww]); FN.push([cl[i][0] + v[0] * ww * (1.7 + 0.25 * Math.sin(i * 2.3)), cl[i][1] + v[1] * ww * (1.7 + 0.25 * Math.sin(i * 2.3))]); }
    // the long fin along the back, thin and dark, its edge rippling
    const fin = FN.slice(1, -1).concat(L.slice(1, -1).reverse()); C.raw(`<path d="${smooth(fin, true, 0.6)}" fill="#2e3a24" opacity="0.85" stroke="${INK}" stroke-width="2.5"/>`);
    for (let i = 1; i < n - 1; i++) C.raw(`<path d="M${f(L[i][0])},${f(L[i][1])}L${f(FN[i][0])},${f(FN[i][1])}" stroke="#101608" stroke-width="1.6" opacity="0.7"/>`);
    const out = L.concat(R.reverse());
    C.cel(smooth(out, true, 0.7), '#1c2416', { w: 5, shadow: F.crescent(out, w * 0.5), hatch: 0.2, rim: [-4, -4], rimW: 5 });
    C.line(smooth(L.slice(1), false, 0.7), { w: 4, col: '#9ab0a0', op: 0.7 });
    C.line(smooth(R.slice(1, -1).map((p, i) => p), false, 0.7), { w: 3, col: '#a8a070', op: 0.5 });
    if (jaw) { const h = cl[0], d = [cl[0][0] - cl[1][0], cl[0][1] - cl[1][1]], l = Math.hypot(d[0], d[1]), u = [d[0] / l, d[1] / l], v = [-u[1], u[0]];
      const tip = [h[0] + u[0] * w * 1.6, h[1] + u[1] * w * 1.6], up = [tip[0] + v[0] * w * 0.9, tip[1] + v[1] * w * 0.9], lo = [tip[0] - v[0] * w * 0.5 + u[0] * -w * 0.3, tip[1] - v[1] * w * 0.5 + u[1] * -w * 0.3];
      C.cel(poly([[h[0] + v[0] * w * 0.7, h[1] + v[1] * w * 0.7], up, [h[0] + u[0] * w * 0.4, h[1] + u[1] * w * 0.4], lo, [h[0] - v[0] * w * 0.7, h[1] - v[1] * w * 0.7]]), '#26301e', { w: 5 });
      C.fill(poly([[h[0] + u[0] * w * 0.3, h[1] + u[1] * w * 0.3], [up[0] - u[0] * 8, up[1] - u[1] * 8], [lo[0] + v[0] * 6, lo[1] + v[1] * 6]]), '#5a1a14', 0.9);
      for (let k = 0; k < 4; k++) { const p = [h[0] + u[0] * w * (0.5 + k * 0.28) + v[0] * w * 0.5, h[1] + u[1] * w * (0.5 + k * 0.28) + v[1] * w * 0.5]; C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(-v[0] * 9)},${f(-v[1] * 9)}" stroke="#e8e0cc" stroke-width="3"/>`); } }
  };
  const ring = (x, y, r) => { for (const k of [1, 1.6]) C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * k)}" ry="${f(r * k * 0.3)}" fill="none" stroke="#7a9a92" stroke-width="2.5" opacity="${0.8 / k}"/>`); };
  // eels writhing on the surface: long bodies in S-curves, head first, tapering to the tail, a ring where each breaks
  // the water; the far ones small, the near ones large, knotted over each other
  const eelS = (x, y, len, ang, w, ph) => { const cl = [], a = ang * Math.PI / 180, u = [Math.cos(a), Math.sin(a) * 0.45], v = [-u[1], u[0]];
    for (let i = 0; i <= 14; i++) { const t = i / 14, s = Math.sin(t * Math.PI * 2.2 + ph) * len * 0.12 * (0.4 + t); cl.push([x + u[0] * len * t + v[0] * s, y + u[1] * len * t + v[1] * s * 0.5]); }
    eel(cl, w); const h = cl[0]; C.raw(`<path d="M${f(h[0] - w * 0.3)},${f(h[1] - w * 0.1)}l${f(-u[0] * w * 0.9)},${f(-u[1] * w * 0.9 - w * 0.15)}" stroke="#5a1a14" stroke-width="3"/>`); ring(cl[14][0], cl[14][1], w * 1.2); };
  for (let i = 0; i < 30; i++) { const y = 600 + Math.pow(i / 30, 1.1) * 460 + (C.r() - 0.5) * 30, sc = (y - 520) / 560, half = 130 + (y - 530) * 0.95, x = 690 - half + C.r() * half * 1.5;
    eelS(x, y, 120 + sc * 380, (C.r() - 0.5) * 300, 5 + sc * 24, C.r() * 6); }
  // the one rearing at us out of the middle, jaw open
  const cl = []; for (let i = 0; i <= 14; i++) { const t = i / 14; cl.push([560 + Math.sin(t * 5) * 50 * (1 - t) + t * 40, 560 + t * 440]); }
  eel(cl, 36, { jaw: true }); ring(600, 1000, 80);
  // the knot of them under the surface, seen as darker coils
  for (let i = 0; i < 14; i++) { const x = 200 + C.r() * 800, y = 760 + C.r() * 300; C.raw(`<path d="M${f(x)},${f(y)}q40,-20 80,0t80,0" stroke="#050806" stroke-width="${f(10 + C.r() * 12)}" fill="none" opacity="0.5" stroke-linecap="round"/>`); }
  C.safe('gold', 698, 488);
  return C.svg();
};
