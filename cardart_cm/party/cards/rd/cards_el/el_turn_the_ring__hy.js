'use strict';
// Signet (el-p2, 2026-12-22). A closed carriage by night, moonlit trees going by. Very close: his left hand lies out before him; finger and thumb of the other turn the heavy signet on it -> its stone wakes with the course,
// and the course runs up the veins of the hand it sits on.
// Anchor: the ring on the forefinger. Layers: carriage -> him -> ring hand -> ring -> the turning finger and thumb over it.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_turn_the_ring', { land: [600, 380], course }), cl = M.CC[course][3]; E6.coachNight(C, { warm: cl });
  const wn = [446, 500], wf = [566, 164], m = M.mage(C, { torso: 16, head: 8 }, { at: [70, 800], scale: 1.94, course }, { n: { to: wn, open: true, bend: 1, len: 1.1 }, f: { to: wf, open: true, bend: -1, len: 1.1 } });
  const H1 = E6.hand6(C, wn, -7, 1.72, { course, side: 1, fg: { thumb: { d: -34, b: [18, 14] }, index: { d: -3, b: [5, 6], w: 31, seg: [48, 32, 26] }, middle: { d: 1, b: [6, 6] }, ring: { d: 6, b: [8, 8] }, little: { d: 14, b: [8, 8] } } }), rp = H1.P(131, -33);
  const dr = () => m.draw({ near: false, far: false }); PV.halo(C, [240, 300], 330, 0.4, '#0a0808'); m.top('f', ['mouth', 'fore', 'sleeve'], true); dr(); E4.onFig(C, dr, () => PV.halo(C, rp, 620, 1, cl), { op: 0.95, edge: [-26, -6] }); m.eye(); const S1 = E6.sleeve6(C, m.el_n, wn, -7, 45), S2 = E6.sleeve6(C, m.el_f, wf, 52, 37, { col: '#5e5240', lite: '#a8997a' }); S1.back(); H1.draw(); S1.front(); m.top('n', ['sleeve']);
  M.light(C, course, rp, 190, 0.8); E6.signet(C, rp, -8, 60, course, { k: 1.16, turn: 11 });
  const H2 = E6.hand6(C, wf, 52, 1.42, { course, side: -1, fg: { thumb: { d: -42, seg: [60, 58], b: [50] }, index: { d: 34, seg: [46, 36, 28], b: [-22, -44], w: 26 }, middle: { d: 16, seg: [34, 20, 12], b: [6, 6] }, ring: { d: 16, seg: [30, 18, 10], b: [6, 6] }, little: { d: 22, seg: [24, 14, 10], b: [4, 4] } } }); S2.back(); H2.draw(); S2.front(); m.top('f', ['sleeve']); m.only(['head']); m.eye();
  return C.svg();
};
module.exports.courses = true;
