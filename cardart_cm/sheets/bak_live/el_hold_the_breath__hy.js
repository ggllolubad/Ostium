'use strict';
// Gourd (el-p1, redrawn 2026-12-22). Sheltering under the arch of a bridge while it rains on the river. Close: he has blown his breath down into a squat gourd bottle and corked it, the flat cork tied
// down with cord; cheeks still full, he carries it before him on both hands and watches it -> the course strains inside, seen only through the thin wall.
// Drawn with him at the left and turned over at the end. Layers: river, arch, rain -> him -> far hand -> gourd -> near hand under it.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_hold_the_breath', { land: [640, 380], course }), cl = M.CC[course][3], B = E5.bridgeArch(C); B.rain();
  const p = [742, 548], k = 1.42, wn = [604, 574], wf = [846, 588];
  const m = M.mage(C, { torso: 14, head: 6 }, { at: [330, 706], scale: 1.62, course }, { n: { to: wn, open: true, bend: 1, len: 1.16 }, f: { to: wf, open: true, bend: 1, len: 1.3 } });
  PV.halo(C, [340, 330], 320, 0.45, '#0a0a0c'); m.top('f', ['mouth', 'fore', 'sleeve'], true); const dr = () => m.draw({ near: false, far: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, [p[0], p[1] - 90], 560, 1, cl), { op: 0.95, edge: [-22, -6] });
  // the full cheek
  { const c = m.H([349, 260]), z = 12.5 * 1.62; C.raw(`<path d="M${f(c[0] - z * 0.9)},${f(c[1] - z * 0.5)}Q${f(c[0] - z * 0.8)},${f(c[1] + z * 1.0)} ${f(c[0] + z * 0.5)},${f(c[1] + z * 0.86)}" stroke="#2a1c16" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.7"/>`); } m.eye();
  const hF = E.handCup(C, wf, -66, 1.0, { course }), hN = E.handCup(C, wn, -4, 1.12, { course }); hF.draw('far'); hF.draw('near'); hN.draw('far'); E6.gourd6(C, p, k, course);
  m.top('n', ['mouth', 'fore', 'sleeve']); hN.draw('near'); m.veins('n');
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
