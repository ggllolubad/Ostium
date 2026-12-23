'use strict';
// Gourd (el-p1; the gourd and both hands redrawn 2026-12-23). Sheltering under the arch of a bridge while it rains on the river. Close: he has blown his breath down into a dried bottle gourd and shut its lid by the bent stem; cheeks still full, he holds it before him between his two hands
// and watches it -> the course shines out through the long slits cut in its flanks.
// Drawn with him at the left and turned over at the end. Layers: river, arch, rain -> him -> far sleeve -> gourd -> far finger ends -> near arm, near hand laid round its near side.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), E6 = require('../parts_el6'), X = require('../parts_el14'), { hy, f } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_hold_the_breath', { land: [640, 380], course }), cl = M.CC[course][3], B = E5.bridgeArch(C); B.rain();
  const p = [742, 584], k = 1.32, wn = [600, 520], wf = [668, 556], sk = '#a58872';
  const m = M.mage(C, { torso: 14, head: 6 }, { at: [330, 706], scale: 1.62, course }, { n: { to: wn, open: true, bend: 1, len: 1.16 }, f: { to: wf, open: true, bend: 1, len: 1.2 } });
  PV.halo(C, [340, 330], 320, 0.45, '#0a0a0c'); m.top('f', ['mouth', 'fore', 'sleeve'], true); const dr = () => m.draw({ near: false, far: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, [p[0], p[1] - 130], 560, 1, cl), { op: 0.95, edge: [-22, -6] });
  // the full cheek
  { const c = m.H([349, 260]), z = 12.5 * 1.62; C.raw(`<path d="M${f(c[0] - z * 0.9)},${f(c[1] - z * 0.5)}Q${f(c[0] - z * 0.8)},${f(c[1] + z * 1.0)} ${f(c[0] + z * 0.5)},${f(c[1] + z * 0.86)}" stroke="#2a1c16" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.7"/>`); } m.eye();
  const g = X.gourd14(C, p, k, course), e = (x, y, a, l) => [...g.Q(x, y), a, l];
  X.graded(C, () => X.tips14(C, [e(80, 112, 197, 62), e(88, 87, 190, 64), e(86, 62, 184, 62), e(74, 38, 176, 54)].reverse(), 25, { sk, course }));
  m.top('n', ['mouth', 'fore', 'sleeve']); X.graded(C, () => X.hold14(C, wn, 0.66, { a: -3, sk, course, curl: 0.5 }));
  { const S = E6.sleeve6(C, m.el_n, [wn[0] - 4, wn[1]], -3, 31, {}); S.front(); m.top('n', ['sleeve']); }
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
