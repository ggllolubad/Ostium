'use strict';
// The Queen's Portion (Venom Spires): a wall of dark hexagonal comb and in it one sealed cell larger than the rest, its
// pale wax cap stamped with a crown, a warm glow through it from what lies inside; drones clustered off at a distance.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('hive_queens_portion', { room: 'hive_comb', crop: { cx: 0.6, zoom: 1.5, cy: 0.45, dim: 0.45 }, light: '#ffc870' });
  // the comb: rows of hexagonal cells across the whole plate, most dark and open, some capped
  const R = 52, hx = R * Math.sqrt(3), BIG = [720, 540];
  for (let row = -1; row < 15; row++) for (let col = -1; col < 10; col++) {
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
  // the crown pressed into the wax
  const cr = [[-60, 30], [-66, -24], [-34, 6], [0, -40], [34, 6], [66, -24], [60, 30]].map(([x, y]) => [BIG[0] + x, BIG[1] + y]);
  C.raw(`<path d="${poly(cr)}" fill="#c89a5a" stroke="#7a5428" stroke-width="7" stroke-linejoin="round"/><path d="${poly(cr)}" fill="none" stroke="#fff4d8" stroke-width="2" transform="translate(-3 -3)" opacity="0.8"/>`);
  for (const [x, y] of [[-66, -24], [0, -40], [66, -24]]) C.raw(`<circle cx="${BIG[0] + x}" cy="${BIG[1] + y - 10}" r="9" fill="#c89a5a" stroke="#7a5428" stroke-width="5"/>`);
  // the drones, a dark cluster off to the upper left
  for (let i = 0; i < 18; i++) { const x = 150 + C.r() * 260, y = 120 + C.r() * 200, a = (C.r() - 0.5) * 80, s = 0.6 + C.r() * 0.5;
    C.raw(`<g transform="translate(${f(x)},${f(y)}) rotate(${f(a)}) scale(${f(s)})"><ellipse cx="-16" cy="-12" rx="20" ry="8" fill="#a8a490" opacity="0.6" transform="rotate(-30 -16 -12)"/><ellipse cx="0" cy="0" rx="22" ry="11" fill="#1a1208" stroke="${INK}" stroke-width="3"/><path d="M-6,-10l0,20M6,-10l0,20" stroke="#8a6a20" stroke-width="4"/><circle cx="24" cy="0" r="8" fill="#1a1208"/></g>`); }
  C.safe('cap', BIG[0], BIG[1]);
  return C.svg();
};
