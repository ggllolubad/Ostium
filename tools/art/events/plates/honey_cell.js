'use strict';
// A Honey Cell (Venom Spires): "A cell of dark honey, crackling with static." Close on the comb: rows of deep open
// cells, empty and dark, their wax walls pale where the light catches them. One near the middle is full to the brim
// with honey so dark it is nearly black, glossy, a bead of it over the lip; and round it the wax is scorched in
// branching burns where the static has been jumping, the nearest walls blackened and sagging.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('honey_cell', { room: 'hive_comb', crop: { cx: 0.3, zoom: 1.6, cy: 0.5, dim: 0.45 }, light: '#ffc870' });
  const R = 92, hx = R * Math.sqrt(3);
  let M = null;
  const hexAt = (x, y, r) => Array.from({ length: 6 }, (_, i) => [x + Math.cos(Math.PI / 6 + i * Math.PI / 3) * r, y + Math.sin(Math.PI / 6 + i * Math.PI / 3) * r]);
  C.raw(`<rect x="0" y="0" width="1200" height="1080" fill="#8a6430"/>`);
  for (let row = -1; row < 10; row++) for (let col = -1; col < 9; col++) { const x = col * hx + (row % 2) * hx / 2 + 10, y = row * R * 1.5 + 20;
    if (row === 4 && col === 3) { M = [x, y]; continue; }
    const d = Math.hypot(x - 560, y - 560), dim = Math.min(1, d / 700);
    // an open cell: the wall's rim, the walls going down into the dark, the far wall lit
    const rim = hexAt(x, y, R - 4), hole = hexAt(x + 6, y + 8, R * 0.74), back = hexAt(x - 4, y - 6, R * 0.74);
    C.raw(`<path d="${poly(rim)}" fill="#a07838" stroke="${INK}" stroke-width="5"/><path d="${poly(back)}" fill="#6a4a20"/><path d="${poly(hole)}" fill="#120a04"/>`);
    if (dim > 0.4) C.raw(`<path d="${poly(rim)}" fill="#0a0604" opacity="${((dim - 0.4) * 0.8).toFixed(2)}"/>`); }
  // the full cell: honey to the brim, nearly black, a glossy meniscus and a bead running over the lip
  const rim = hexAt(M[0], M[1], R - 4), fill = hexAt(M[0], M[1], R * 0.8);
  C.raw(`<path d="${poly(rim)}" fill="#a07838" stroke="${INK}" stroke-width="6"/>`);
  const hg = 'hg' + C.id_(); C.def(`<radialGradient id="${hg}" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#d08a2a"/><stop offset="0.45" stop-color="#6a3008"/><stop offset="1" stop-color="#160802"/></radialGradient>`);
  C.raw(`<path d="${poly(fill)}" fill="url(#${hg})" stroke="${INK}" stroke-width="4"/><path d="M${M[0] - 40},${M[1] - 36}q30,-20 64,-8" stroke="#ffe8b0" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.85"/><circle cx="${M[0] + 30}" cy="${M[1] + 26}" r="6" fill="#ffd890" opacity="0.6"/>`);
  C.raw(`<path d="M${M[0] + 14},${M[1] + R * 0.78}q-10,40 0,90a16,16 0 1,0 20,0q8,-50 -2,-90Z" fill="#3a1606" stroke="${INK}" stroke-width="4"/><path d="M${M[0] + 14},${M[1] + R * 0.84}l2,70" stroke="#c88a40" stroke-width="3" opacity="0.7"/>`);
  C.glow(M[0], M[1], 260, '#ffc870', 0.6); C.lightPool(M[0], M[1], 300, '#ffb050', 0.35);
  // the static's burns: blackened wax round the cell and branching scorch running out over the walls
  const sc = 'sc' + C.id_(); C.def(`<filter id="${sc}"><feGaussianBlur stdDeviation="14"/></filter>`);
  C.raw(`<path d="M${M[0] - R * 1.8},${M[1]}a${R * 1.8},${R * 1.8} 0 1,0 ${R * 3.6},0a${R * 1.8},${R * 1.8} 0 1,0 ${-R * 3.6},0Z M${M[0] - R},${M[1]}a${R},${R} 0 1,1 ${R * 2},0a${R},${R} 0 1,1 ${-R * 2},0Z" fill-rule="evenodd" fill="#140804" opacity="0.55" filter="url(#${sc})"/>`);
  C.raw(`<path d="${poly(rim)}" fill="none" stroke="#1a0c04" stroke-width="10" opacity="0.6"/>`);
  const burn = (x, y, a, L, w) => { const q = [[x, y]]; for (let k = 0; k < 6; k++) { const p = q[q.length - 1], b = a + (C.r() - 0.5) * 1.3; q.push([p[0] + Math.cos(b) * L / 6, p[1] + Math.sin(b) * L / 6]); if (C.r() < 0.35 && w > 2.5) burn(q[q.length - 1][0], q[q.length - 1][1], b + (C.r() - 0.5) * 1.6, L * 0.5, w * 0.6); }
    const d = 'M' + q.map(p => f(p[0]) + ',' + f(p[1])).join('L'); C.raw(`<path d="${d}" stroke="#3a1a06" stroke-width="${f(w * 3)}" fill="none" stroke-linecap="round" opacity="0.45"/><path d="${d}" stroke="#0a0402" stroke-width="${f(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`); };
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.4; burn(M[0] + Math.cos(a) * R * 0.95, M[1] + Math.sin(a) * R * 0.95, a, 280, 7); }
  C.safe('cell', M[0], M[1]);
  return C.svg();
};
