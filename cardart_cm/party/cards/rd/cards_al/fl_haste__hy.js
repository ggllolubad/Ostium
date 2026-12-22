'use strict';
// Quicksilver, fl_haste (B+ pass 2026-12-22). A still life: a scribe's desk under a window. A sand-glass filled with quicksilver -> the silver goes through the waist in one bright rushing thread, has filled the
// foot and burst out through the glass in rolling beads -> beside it a quill, only just let go, has not yet reached the desk. Layers: window, desk -> sheet, ink-horn -> glass -> beads -> quill.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { line } = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_haste', { land: [560, 330] }); A3.scribeWindow(C); const r = PV.rng11(6);
  // the sheet he was writing, and the ink
  C.raw(`<path d="${smooth([[108, 486], [330, 470], [392, 560], [372, 574], [120, 594], [72, 580]], true, 0.12)}" fill="#e4dabc" stroke="${INK}" stroke-width="4.5"/>`); for (let i = 0; i < 5; i++) line(C, [[128 - i * 5, 504 + i * 14], [220, 497 + i * 14], [[316, 322, 328, 236, 0][i] || 160, 491 + i * 14]], 3.4, '#4a3c2c', 0.8);
  A2.shadow(C, 196, 470, 44, 7, 0.5); A.lathe(C, [196, 468], [[0, 34], [10, 40], [34, 34], [46, 20], [54, 24]], { e: 0.24, col: '#4a4e58', dark: '#0e1014', lite: '#dfe6f0', w: 4.4, top: 'open', inside: '#0a0c12', lx: 1 });
  const g = A3.quickGlass(C, [548, 566], 516, 128, { a: 3 }), s = g.spill;
  g.crack(); const sil = (d, k = 1) => { C.raw(`<path d="${d}" fill="#c4ced6" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`); };
  // out of the crack: a thin bright string, thick at its root, breaking before the desk; under it a shallow round-edged pool still spreading in lobes
  { const c = [s[0] + 70, 570], el = (x, y, a, b) => `M${f(c[0] + x - a)},${f(c[1] + y)}a${a},${b} 0 1 0 ${2 * a},0a${a},${b} 0 1 0 ${-2 * a},0Z`; C.raw(`<ellipse cx="${c[0] + 14}" cy="${c[1] + 18}" rx="112" ry="15" fill="#000" opacity="0.5" filter="url(#soft)"/>`); A3.wetMass(C, [el(0, 0, 60, 17), el(-34, 4, 34, 12), el(46, 4, 40, 12), el(20, -8, 34, 12), el(82, 6, 22, 8), el(10, 12, 40, 9)], { body: '#b4c0ca', low: '#5a6672', lite: '#ffffff', deep: '#141a20', r: 7, edge: 3.4, gloss: 1.4 }); C.raw(`<path d="${smooth([[c[0] - 48, c[1] + 3], [c[0] - 6, c[1] - 4], [c[0] + 44, c[1] + 1], [c[0] + 84, c[1] + 6], [c[0] + 30, c[1] + 8], [c[0] - 20, c[1] + 9]], true, 0.8)}" fill="#2c3640" opacity="0.75"/>`); }
  { const d = A.ribD([[s[0] - 6, s[1] - 2], [s[0] + 20, s[1] + 6], [s[0] + 38, s[1] + 38], [s[0] + 45, s[1] + 74]], [9, 12, 7, 2.5], 30, 0.1, 4); sil(d); A3.clip(C, d, () => C.raw(`<path d="${d}" fill="none" stroke="#2c3640" stroke-width="7" transform="translate(5,1)"/><path d="${d}" fill="none" stroke="#ffffff" stroke-width="5" transform="translate(-2,-1)"/>`)); A3.silverBead(C, [s[0] + 47, s[1] + 92], 7, { sq: 1.2, sh: false }); A3.silverBead(C, [s[0] + 50, s[1] + 114], 5, { sq: 1.2, sh: false }); }
  for (const [x, y, w] of [[836, 540, 17], [880, 572, 22], [932, 530, 12], [968, 562, 15], [1010, 586, 19], [1044, 540, 9], [790, 594, 14], [904, 604, 11], [1084, 572, 8], [430, 588, 13], [404, 566, 7]]) A3.silverBead(C, [x, y], w); for (const [x, y, w] of [[720, 474, 8], [742, 500, 6], [706, 506, 5]]) A3.silverBead(C, [x, y], w, { sq: 0.95, sh: false });
  A3.fallingQuill(C, [856, 392], 118, 300, { ink: 3 }); C.raw(`<ellipse cx="846" cy="506" rx="64" ry="7" fill="#000" opacity="0.35" filter="url(#soft)"/>`);
  return C.svg();
};
