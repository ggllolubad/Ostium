'use strict';
// Glass Globe (el-p1, 2026-12-22). A quay in fog, a ship's masts going up into grey. He heaves up a great clouded glass globe in both hands -> the course turns round
// in it -> in its clear heart three foes stand, far off, each in its own colour of light.
// Drawn with him at the left and turned over at the end. Layers: fog, ship, quay -> him -> far hand -> globe -> near hand.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_clouded_sight', { land: [720, 260], course }), cl = M.CC[course][3], c = [690, 236], R = 184; E5.fogQuay(C);
  const m = M.mage(C, { torso: 16, head: -14 }, { at: [336, 474], scale: 1.18, course }, { n: { to: [c[0] - 104, c[1] + 172], open: true, spread: 0.7, curl: 0.5, wrist: -30, bend: 1, len: 1.24, hand: 36 }, f: { to: [c[0] + 34, c[1] + 190], open: true, spread: 0.7, curl: 0.5, wrist: -52, bend: 1, len: 1.5, hand: 36 } });
  PV.halo(C, [330, 330], 300, 0.4, '#1a2022'); const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, c, 520, 1, cl), { op: 0.9, edge: [-20, -4] });
  const oth = M.COURSES.filter(x => x !== course), pick = [oth[0], oth[2], oth[4]]; E5.seeGlobe(C, c, R, course, { inside: () => { C.raw(`<path d="M${c[0] - R},${c[1] + 66}H${c[0] + R}V${c[1] + R}H${c[0] - R}Z" fill="#10181a" opacity="0.6" filter="url(#soft)"/>`); for (const [i, [x, y, k, o]] of [[-98, 70, 0.29, { bend: [0, 0, 4, 8, 12], face: 1, head: -6 }], [92, 72, 0.3, { bend: [0, 4, 8, 18, 26], face: -1, head: 10 }], [-4, 92, 0.37, { bend: [0, 0, 2, -4, -10], face: -1, head: -4 }]].entries()) { const p = [c[0] + x, c[1] + y], cs = pick[i]; { const col = M.CC[cs][cs === 'void' ? 0 : 3]; C.raw(`<path d="M${p[0] - 24},${c[1] - R}H${p[0] + 24}L${p[0] + 58},${p[1] + 8}H${p[0] - 58}Z" fill="${col}" opacity="0.62" filter="url(#soft)"/>`); PV.halo(C, [p[0], p[1] - 90], 88, 0.9, col); } PV.halo(C, [p[0], p[1] - 70], 60, 0.7, M.CC[cs][cs === 'void' ? 0 : 3]); E.stand(C, p, k, Object.assign({ L: [p[0], p[1] - 220], lit: M.CC[cs][3], eyes: 'wide', seed: 5 + i, glow: 0.2, rimW: 2.4, near: { el: [-60, -180], wr: [-70, -100], hand: 'open', sh: [-20, -250] } }, o)); } } });
  m.eye(); m.top('n'); m.veins('n');
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
