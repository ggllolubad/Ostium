'use strict';
// A Honey Cell (Venom Spires): one broken-open cell of the comb brimming with dark honey, heavy and glossy, a slow drip
// running from its lip; burns of static branching over the wax round it (shown as scorch on the surface, never bolts).
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('honey_cell', { room: 'hive_comb', crop: { cx: 0.3, zoom: 1.6, cy: 0.5, dim: 0.45 }, light: '#ffc870' });
  const R = 110, hx = R * Math.sqrt(3), M = [600, 520];
  for (let row = -1; row < 8; row++) for (let col = -1; col < 7; col++) { const x = col * hx + (row % 2) * hx / 2 + 20, y = row * R * 1.5 + 40;
    const pts = Array.from({ length: 6 }, (_, i) => [x + Math.cos(Math.PI / 6 + i * Math.PI / 3) * R, y + Math.sin(Math.PI / 6 + i * Math.PI / 3) * R]);
    const isM = Math.hypot(x - M[0], y - M[1]) < 60; if (isM) { M[0] = x; M[1] = y; continue; }
    C.raw(`<path d="${poly(pts)}" fill="${(row + col) % 3 ? '#5a4020' : '#6a4c26'}" stroke="${INK}" stroke-width="7"/><path d="${poly(pts.map(([px, py]) => [x + (px - x) * 0.82, y + (py - y) * 0.82]))}" fill="#7a5a30" opacity="0.6"/>`); }
  // the open cell: thick wax walls, the honey nearly black, glossy, a bead running over the lip
  const pts = Array.from({ length: 6 }, (_, i) => [M[0] + Math.cos(Math.PI / 6 + i * Math.PI / 3) * R, M[1] + Math.sin(Math.PI / 6 + i * Math.PI / 3) * R]);
  C.cel(poly(pts), '#8a6430', { w: 8, rim: [-4, -4], rimCol: '#ffd890' });
  const inner = pts.map(([px, py]) => [M[0] + (px - M[0]) * 0.74, M[1] + (py - M[1]) * 0.74]);
  const hg = 'hg' + C.id_(); C.def(`<radialGradient id="${hg}" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#8a4a10"/><stop offset="0.6" stop-color="#3a1806"/><stop offset="1" stop-color="#1a0a02"/></radialGradient>`);
  C.raw(`<path d="${poly(inner)}" fill="url(#${hg})" stroke="${INK}" stroke-width="5"/><path d="M${M[0] - 40},${M[1] - 40}q30,-16 60,-6" stroke="#ffe0a0" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  C.raw(`<path d="M${M[0] + 20},${M[1] + R * 0.9}q-6,60 4,140q10,30 -4,40q-18,-10 -10,-40q8,-70 -4,-140Z" fill="#4a2208" stroke="${INK}" stroke-width="4"/><path d="M${M[0] + 16},${M[1] + R * 0.95}l2,110" stroke="#c88a40" stroke-width="3" opacity="0.7"/>`);
  // the static: fine branching scorch over the wax round the cell
  const burn = (x, y, a, L, w) => { const q = [[x, y]]; for (let k = 0; k < 5; k++) { const p = q[q.length - 1], b = a + (C.r() - 0.5) * 1.2; q.push([p[0] + Math.cos(b) * L / 5, p[1] + Math.sin(b) * L / 5]); if (C.r() < 0.4 && w > 2) burn(q[q.length - 1][0], q[q.length - 1][1], b + 0.9, L * 0.4, w * 0.6); }
    C.raw(`<path d="M${q.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#1a0c04" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/>`); };
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; burn(M[0] + Math.cos(a) * R * 1.05, M[1] + Math.sin(a) * R * 1.05, a, 200, 5); }
  C.safe('cell', M[0], M[1]);
  return C.svg();
};
