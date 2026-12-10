'use strict';
// The Queen's Portion (Venom Spires): a wall of dark hexagonal comb and in it one sealed cell larger than the rest, its
// pale wax cap stamped with a crown, a warm glow through it from what lies inside; drones clustered off at a distance.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('hive_queens_portion', { room: 'hive_comb', crop: { cx: 0.6, zoom: 1.5, cy: 0.45, dim: 0.45 }, light: '#ffc870' });
  // the comb: rows of hexagonal cells across the whole plate, most dark and open, some capped
  const R = 52, hx = R * Math.sqrt(3), BIG = [720, 540];
  for (let row = -1; row < 15; row++) for (let col = -1; col < 14; col++) {
    const x = col * hx + (row % 2) * hx / 2, y = row * R * 1.5;
    if (Math.hypot(x - BIG[0], y - BIG[1]) < 190) continue;
    const pts = Array.from({ length: 6 }, (_, i) => [x + Math.cos(Math.PI / 6 + i * Math.PI / 3) * R, y + Math.sin(Math.PI / 6 + i * Math.PI / 3) * R]);
    const capped = (row * 7 + col * 3) % 5 === 0;
    C.raw(`<path d="${poly(pts)}" fill="${capped ? '#6a5030' : '#1e140a'}" stroke="${INK}" stroke-width="5"/>`);
    if (!capped) C.raw(`<path d="${poly(pts.map(([px, py]) => [x + (px - x) * 0.7 + 6, y + (py - y) * 0.7 + 8]))}" fill="#0a0604"/>`);
    else C.raw(`<path d="${poly(pts.map(([px, py]) => [x + (px - x) * 0.8, y + (py - y) * 0.8]))}" fill="#8a6a40" opacity="0.6"/>`);
    C.raw(`<path d="M${f(pts[3][0])},${f(pts[3][1])}L${f(pts[4][0])},${f(pts[4][1])}L${f(pts[5][0])},${f(pts[5][1])}" stroke="#a88050" stroke-width="2.5" fill="none" opacity="0.5"/>`);
  }
  // the great cell, its walls thick, the cap swelling, lit from behind
  const pts = Array.from({ length: 6 }, (_, i) => [BIG[0] + Math.cos(Math.PI / 6 + i * Math.PI / 3) * 170, BIG[1] + Math.sin(Math.PI / 6 + i * Math.PI / 3) * 170]);
  C.lightPool(BIG[0], BIG[1], 420, '#ffb050', 0.5);
  C.cel(poly(pts), '#4a3420', { w: 8, rim: [-4, -4], rimCol: '#ffc870', rimW: 10 });
  const cap = pts.map(([px, py]) => [BIG[0] + (px - BIG[0]) * 0.82, BIG[1] + (py - BIG[1]) * 0.82]);
  const cg = 'cg' + C.id_(); C.def(`<radialGradient id="${cg}" cx="0.5" cy="0.55" r="0.6"><stop offset="0" stop-color="#fff0c8"/><stop offset="0.6" stop-color="#e8c890"/><stop offset="1" stop-color="#b88a50"/></radialGradient>`);
  C.raw(`<path d="${poly(cap)}" fill="url(#${cg})" stroke="${INK}" stroke-width="6"/>`);
  C.glow(BIG[0], BIG[1] + 10, 160, '#ffd890', 0.7);
  // the crown pressed into the soft wax: a sunken mark, not a badge; its upper edges in shadow where the stamp bit in,
  // its lower edges catching the glow, set a little askew, wax squeezed up round it
  const cr = [[-62, 32], [-70, -22], [-36, 4], [-2, -42], [32, 2], [66, -26], [58, 34]].map(([x, y]) => [x * Math.cos(0.12) - y * Math.sin(0.12), x * Math.sin(0.12) + y * Math.cos(0.12)]).map(([x, y]) => [BIG[0] + x, BIG[1] + y]);
  const sm = 'sm' + C.id_(); C.def(`<filter id="${sm}"><feGaussianBlur stdDeviation="2"/></filter>`);
  C.raw(`<path d="${poly(cr)}" fill="#c8a070" opacity="0.9" filter="url(#${sm})"/>`);
  C.raw(`<path d="${poly(cr)}" fill="none" stroke="#6a4a24" stroke-width="5" stroke-linejoin="round" transform="translate(2 3)" opacity="0.8"/><path d="${poly(cr)}" fill="none" stroke="#fff4d8" stroke-width="3" stroke-linejoin="round" transform="translate(-2 -3)" opacity="0.7"/>`);
  for (const p of [cr[1], cr[3], cr[5]]) C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1] - 10)}" r="8" fill="#c8a070" stroke="#6a4a24" stroke-width="3" opacity="0.9"/>`);
  C.raw(`<path d="${smooth(cr.map(([x, y]) => [BIG[0] + (x - BIG[0]) * 1.25, BIG[1] + (y - BIG[1]) * 1.25]), true, 0.8)}" fill="none" stroke="#f4dca8" stroke-width="6" opacity="0.35"/>`);
  // honey weeping from under the cap's lower edge
  for (const [dx, l] of [[-60, 70], [10, 110], [80, 50]]) { const x = BIG[0] + dx, y = BIG[1] + 140; C.raw(`<path d="M${x - 16},${y - 10}Q${x - 6},${y + l * 0.5} ${x - 8},${y + l - 10}A11,11 0 1,0 ${x + 8},${y + l - 10}Q${x + 6},${y + l * 0.5} ${x + 16},${y - 10}Z" fill="#c07a20" stroke="${INK}" stroke-width="3"/><path d="M${x - 5},${y}L${x - 4},${y + l * 0.6}" stroke="#ffd890" stroke-width="3"/>`); }
  // the drones, a dark cluster off to the upper left
  for (let i = 0; i < 18; i++) { const x = 150 + C.r() * 260, y = 120 + C.r() * 200, a = (C.r() - 0.5) * 80, s = 0.6 + C.r() * 0.5;
    C.raw(`<g transform="translate(${f(x)},${f(y)}) rotate(${f(a)}) scale(${f(s)})"><ellipse cx="-16" cy="-12" rx="20" ry="8" fill="#a8a490" opacity="0.6" transform="rotate(-30 -16 -12)"/><ellipse cx="0" cy="0" rx="22" ry="11" fill="#1a1208" stroke="${INK}" stroke-width="3"/><path d="M-6,-10l0,20M6,-10l0,20" stroke="#8a6a20" stroke-width="4"/><circle cx="24" cy="0" r="8" fill="#1a1208"/></g>`); }
  C.safe('cap', BIG[0], BIG[1]);
  return C.svg();
};
