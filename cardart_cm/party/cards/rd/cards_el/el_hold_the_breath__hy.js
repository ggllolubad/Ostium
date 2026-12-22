'use strict';
// Gourd (el-p1, 2026-12-22). Sheltering under the arch of a bridge while it rains on the river. Close: he has blown his breath down into a bottle gourd and jammed his thumb
// on its mouth, cheeks still full -> the course glows and turns inside, through the thin skin; one wisp of it has got out past the thumb.
// Drawn with him at the left and turned over at the end. Layers: river, roofs, arch -> rain -> him -> gourd -> hand under it -> hand on its neck, thumb over the mouth -> wisp.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_hold_the_breath', { land: [700, 380], course }), cl = M.CC[course][3], B = E5.bridgeArch(C); B.rain();
  const p = [690, 520], k = 1.34, nk = [p[0], p[1] - 199 * k], bt = [p[0] - 30, p[1] - 8];
  const m = M.mage(C, { torso: 12, head: 0 }, { at: [330, 700], scale: 1.62, course }, { n: { to: [bt[0] - 40, bt[1] - 4], open: true, spread: 0.5, curl: 0.5, wrist: -10, bend: 1, len: 1.16, hand: 40 }, f: { to: [nk[0] - 6, nk[1] - 4], grip: 88, bend: 1, len: 1.24, hand: 36 } });
  PV.halo(C, [340, 330], 320, 0.45, '#0a0a0c'); const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, [p[0], p[1] - 110], 520, 1, cl), { op: 0.95, edge: [-22, -6] });
  { const c = m.H([349, 260]), z = 12.5 * 1.62, id = 'ck' + C.id_(); C.def(`<radialGradient id="${id}" cx="0.6" cy="0.35" r="0.65"><stop offset="0" stop-color="#947860"/><stop offset="0.6" stop-color="#74604e"/><stop offset="1" stop-color="#74604e" stop-opacity="0"/></radialGradient>`); C.raw(`<path d="M${f(c[0] - z * 0.9)},${f(c[1] - z * 0.3)}Q${f(c[0] - z * 0.7)},${f(c[1] + z * 1.0)} ${f(c[0] + z * 0.5)},${f(c[1] + z * 0.86)}" stroke="#2a1c16" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.6"/>`); }
  const g = E5.gourd(C, p, k, course), mo = g.mouth; m.top('f', ['hand']); m.eye();
  // the thumb jammed on the mouth, and what has got out past it
  C.raw(`<path d="M${mo[0] - 27},${mo[1] - 4}h54v26h-54Z" fill="#8a5a26" stroke="#120c0a" stroke-width="5" stroke-linejoin="round"/><path d="M${mo[0] - 20},${mo[1] + 5}h40" stroke="#f0cc88" stroke-width="3" opacity="0.7"/>`); m.top('f', ['hand']);
  { const q = [[-46, 46], [-50, 26], [-44, 6], [-30, -9], [-8, -15], [14, -14], [24, -7], [20, 0], [4, 3], [-12, 6], [-20, 18], [-18, 40]].map(e => [mo[0] + e[0], mo[1] + e[1]]), d = smooth(q, true, 0.8); C.raw(`<path d="${d}" fill="#77614d" stroke="#120c0a" stroke-width="5"/><path d="${smooth([[-42, 28], [-37, 8], [-22, -5], [0, -9]].map(e => [mo[0] + e[0], mo[1] + e[1]]), false)}" stroke="#a88c70" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.6"/><path d="M${mo[0] - 34},${mo[1] - 2}q6,5 7,11M${mo[0] - 28},${mo[1] - 6}q6,5 7,10" stroke="#2a1e18" stroke-width="2.2" fill="none"/>`); }
  E5.wisp(C, course, [mo[0] + 26, mo[1] - 2], 92);
  // the full cheek
  m.top('n'); m.veins('n');
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
