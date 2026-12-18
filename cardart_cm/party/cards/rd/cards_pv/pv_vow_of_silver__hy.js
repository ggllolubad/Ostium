'use strict';
// Vow of Silver (object card: it floats). Chain: an open breviary floats, seen a little from above (parts_pv bookOpen:
// two pages bowing up from the spine, gutter, stacked page edges, the boards, a curled corner) -> across it lies a silver bolt, diagonally, its shaft
// engraved along its length with a spiral band of incised lines (no letters), its silver head gleaming -> the vow binds
// what it strikes (Ward lost, Confess).
// Layers: shadow haze -> book (openBook, with rubric marks) -> ribbon marker -> bolt -> engraving -> glints.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), X = require('../parts_ex'), HX = require('../parts_hx'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_vow_of_silver', { land: [860, 120] });
  P.inkDefs(C);
  C.glow(560, 460, 380, '#000000', 0.3);
  const sp = [560, 360];
  const bk = A.bookOpen(C, sp, 250, 280, { lift: 46 });
  // a red ribbon marker hanging from the gutter over the near edge
  C.raw(`<path d="M${f(sp[0] + 4)},${f(sp[1] - 30)}Q${f(sp[0] + 14)},${f(sp[1] + 40)} ${f(sp[0] - 6)},${f(sp[1] + 190)}" stroke="${INK}" stroke-width="11" fill="none"/><path d="M${f(sp[0] + 4)},${f(sp[1] - 30)}Q${f(sp[0] + 14)},${f(sp[1] + 40)} ${f(sp[0] - 6)},${f(sp[1] + 190)}" stroke="#9a1e14" stroke-width="7" fill="none"/><path d="M${f(sp[0] - 12)},${f(sp[1] + 186)}l6,14l6,-10l6,12" stroke="#9a1e14" stroke-width="3" fill="none"/>`);
  // the silver bolt lying across it, diagonally, slightly above the pages
  const tip = [890, 210], u0 = [1, -0.5], ul = Math.hypot(...u0), u = [u0[0] / ul, u0[1] / ul], L = 560;
  C.raw(`<path d="M${f(tip[0] - u[0] * L)},${f(tip[1] - u[1] * L + 26)}L${f(tip[0])},${f(tip[1] + 26)}" stroke="#000" stroke-width="16" opacity="0.3" filter="url(#soft)"/>`);   // its shadow on the pages
  A.bolt(C, tip, u, L, { w: 18, head: 'silver', shaft: '#c8ccd0', vane: ['#a8acb0', '#e0e4e8'], halo: 3 });
  // the engraving: a spiral band of incised lines along the shaft (diagonal strokes wrapping it, a fine border either side)
  const n = [-u[1], u[0]];
  for (let i = 0; i < 26; i++) { const d = L * 0.3 + i * 12, c = [tip[0] - u[0] * d, tip[1] - u[1] * d]; C.raw(`<path d="M${f(c[0] + n[0] * 8 - u[0] * 4)},${f(c[1] + n[1] * 8 - u[1] * 4)}L${f(c[0] - n[0] * 8 + u[0] * 4)},${f(c[1] - n[1] * 8 + u[1] * 4)}" stroke="#4a5056" stroke-width="1.6"/>`); }
  for (const k of [-6, 6]) { const a = [tip[0] - u[0] * (L * 0.3) + n[0] * k, tip[1] - u[1] * (L * 0.3) + n[1] * k], b = [tip[0] - u[0] * (L * 0.3 + 312) + n[0] * k, tip[1] - u[1] * (L * 0.3 + 312) + n[1] * k]; C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#5a6066" stroke-width="1.2"/>`); }
  HX.glint(C, [tip[0] - u[0] * 30, tip[1] - u[1] * 30], 44, -30); HX.glint(C, [tip[0] - u[0] * 260, tip[1] - u[1] * 260], 20, 60);
  return C.svg();
};
