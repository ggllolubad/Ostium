'use strict';
// The Fairy Ring (Blighted Garden): a perfect ring of pale mushrooms in the grass, and inside it the grass short and
// greener, the air still and sweet: motes hang in it without drifting; outside the ring, the blight.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('fairy_ring', { room: 'garden_grove', crop: { cx: 0.62, zoom: 1.35, cy: 0.5, dim: 0.6 }, light: '#f0e6c8' });
  C.raw(`<path d="M-10,600L1210,580L1210,1090L-10,1090Z" fill="#3a3a2a" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 60; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(620 + C.r() * 460)}l${f((C.r() - 0.5) * 10)},${f(-14 - C.r() * 16)}" stroke="#5a5a3a" stroke-width="2.5"/>`);
  const O = [600, 820], rx = 340, ry = 110;
  // inside the ring: greener, shorter grass, a soft light, motes hanging still
  C.raw(`<ellipse cx="${O[0]}" cy="${O[1]}" rx="${rx}" ry="${ry}" fill="#4a5a34"/>`);
  C.lightPool(O[0], O[1] - 60, 360, '#f4ecc8', 0.3);
  for (let i = 0; i < 30; i++) { const a = C.r() * Math.PI * 2, r = Math.sqrt(C.r()); C.raw(`<circle cx="${f(O[0] + Math.cos(a) * rx * 0.8 * r)}" cy="${f(O[1] - 40 - C.r() * 260)}" r="${f(1.5 + C.r() * 2.5)}" fill="#fff8d8" opacity="0.8"/>`); }
  // the mushrooms: pale caps on short stems all round the ring, back half smaller
  const shroom = (x, y, s) => { C.cel(smooth([[x - 8 * s, y], [x - 6 * s, y - 34 * s], [x + 6 * s, y - 34 * s], [x + 8 * s, y]], true, 0.3), '#e0d8c4', { w: 3.5 });
    C.cel(smooth([[x - 30 * s, y - 30 * s], [x - 22 * s, y - 50 * s], [x, y - 58 * s], [x + 22 * s, y - 50 * s], [x + 30 * s, y - 30 * s]], true, 0.6), '#ece4d0', { w: 4.5, shadow: T.shR([x + 4 * s, y - 60 * s]), rim: [-2, -2], rimCol: '#ffffff' }); };
  const N = 30; const list = [];
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, x = O[0] + Math.cos(a) * rx, y = O[1] + Math.sin(a) * ry, s = 0.8 + (Math.sin(a) + 1) * 0.35 + C.r() * 0.2; list.push([x, y, s]); }
  list.sort((p, q) => p[1] - q[1]).forEach(([x, y, s]) => shroom(x, y, s));
  C.safe('ring', O[0], O[1]);
  return C.svg();
};
