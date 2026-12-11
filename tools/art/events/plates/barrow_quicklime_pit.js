'use strict';
// The Quicklime Pit (Hollow Barrow): a square pit of white, dry quicklime seen from its rim, a wooden ladder leaning down
// into it; a long-handled shovel and an empty handcart at the edge. The cleanest place in the barrow.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('barrow_quicklime_pit', { room: 'barrow_hall', crop: { cx: 0.5, zoom: 1.4, cy: 0.42, dim: 0.5 }, light: '#e8e8e0' });
  // the barrow floor, packed earth and stone
  C.raw(`<path d="M-10,420L1210,400L1210,1090L-10,1090Z" fill="#2a2620" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 30; i++) C.raw(`<ellipse cx="${f(C.r() * 1200)}" cy="${f(430 + C.r() * 640)}" rx="${f(8 + C.r() * 20)}" ry="${f(4 + C.r() * 8)}" fill="${C.r() < 0.5 ? '#1a1612' : '#4a4234'}" opacity="0.6"/>`);
  // the pit: its near and far rims in perspective, the inner walls, the lime surface well below
  const R = [[260, 520], [960, 500], [1110, 860], [100, 900]];
  const D = 130, I = R.map(([x, y], i) => [x + (i === 0 || i === 3 ? 40 : -40), y + D * (i < 2 ? 0.6 : 0.2)]);
  C.cel(poly([R[0], R[1], I[1], I[0]]), '#3a342a', { w: 5, hatch: 0.35 });
  C.cel(poly([R[0], I[0], I[3], R[3]]), '#4a4236', { w: 5, hatch: 0.25 });
  C.cel(poly([R[1], R[2], I[2], I[1]]), '#2e2a22', { w: 5, hatch: 0.4 });
  C.cel(poly(I), '#e8e6de', { w: 5, hatch: 0, tone: 0.15 });
  for (let i = 0; i < 40; i++) { const u = C.r(), v = C.r(), p = [I[0][0] + (I[1][0] - I[0][0]) * u + (I[3][0] - I[0][0]) * v, I[0][1] + (I[1][1] - I[0][1]) * u + (I[3][1] - I[0][1]) * v];
    C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(10 + C.r() * 20)},${f((C.r() - 0.5) * 4)}" stroke="#b8b6ae" stroke-width="2" opacity="0.7"/>`); }
  C.raw(`<path d="${poly(I)}" fill="#ffffff" opacity="0.08"/>`);
  // the rim stones along the near edge
  for (let i = 0; i < 9; i++) { const t0 = i / 9, t1 = (i + 1) / 9, a = [R[3][0] + (R[2][0] - R[3][0]) * t0, R[3][1] + (R[2][1] - R[3][1]) * t0], b = [R[3][0] + (R[2][0] - R[3][0]) * t1, R[3][1] + (R[2][1] - R[3][1]) * t1];
    C.cel(poly([[a[0], a[1] - 12], [b[0], b[1] - 12], [b[0], b[1] + 30], [a[0], a[1] + 30]]), '#5a5448', { w: 4.5, shadow: poly([[a[0], a[1] + 10], [b[0], b[1] + 10], [b[0], b[1] + 34], [a[0], a[1] + 34]]), rim: [-2, -3] }); }
  // the ladder from the near rim down to the lime, leaning
  const L = [[520, 960], [600, 980], [690, 690], [630, 680]];
  for (const [a, b] of [[L[0], L[3]], [L[1], L[2]]]) C.raw(`<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="#7a6046" stroke-width="12" stroke-linecap="round"/>`);
  for (let i = 1; i < 6; i++) { const t = i / 6, a = [L[0][0] + (L[3][0] - L[0][0]) * t, L[0][1] + (L[3][1] - L[0][1]) * t], b = [L[1][0] + (L[2][0] - L[1][0]) * t, L[1][1] + (L[2][1] - L[1][1]) * t];
    C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="${INK}" stroke-width="13"/><path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#8a6e52" stroke-width="7"/>`); }
  C.raw(`<path d="M630,680l-4,14M690,690l-2,12" stroke="#e8e6de" stroke-width="8" opacity="0.8"/>`);
  // the shovel lying along the near rim
  C.raw(`<path d="M120,1010L520,1000" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M120,1010L520,1000" stroke="#7a6046" stroke-width="9" stroke-linecap="round"/>`);
  C.cel(smooth([[510, 980], [600, 974], [612, 1000], [600, 1026], [510, 1024]], true, 0.4), '#5a5856', { w: 5, rim: [-3, -3] });
  C.raw(`<path d="M530,990l60,-2" stroke="#e8e6de" stroke-width="6" opacity="0.8"/>`);
  // the empty handcart at the right edge, on the far side
  const H = [1000, 420];
  T.boxAt(C, [[H[0] - 120, H[1] - 90], [H[0] + 60, H[1] - 96], [H[0] + 56, H[1]], [H[0] - 116, H[1] + 4]], [60, -30], { col: '#4a3626', top: '#1a120c', side: '#3a2a1c' });
  C.cel(`M${H[0] - 70},${H[1] + 10}a42,42 0 1,0 84,0a42,42 0 1,0 -84,0Z`, '#3a2a1c', { w: 6 });
  C.raw(`<circle cx="${H[0] - 28}" cy="${H[1] + 10}" r="10" fill="#4a4642" stroke="${INK}" stroke-width="3"/>`);
  for (const dy of [-60, -40]) C.raw(`<path d="M${H[0] - 120},${H[1] + dy}L${H[0] - 260},${H[1] + dy + 36}" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M${H[0] - 120},${H[1] + dy}L${H[0] - 260},${H[1] + dy + 36}" stroke="#6a5038" stroke-width="7" stroke-linecap="round"/>`);
  C.safe('pit', 600, 700);
  return C.svg();
};
