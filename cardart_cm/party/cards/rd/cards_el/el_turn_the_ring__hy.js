'use strict';
// Signet (el-p2, 2026-12-22; repaired by EI, 2026-12-23). A closed carriage by night, a moonlit moor going by. Very close: his left hand lies out before him, the heavy signet on its forefinger, the band going round the finger, the seal
// face up; finger and thumb of the other hand turn it by the two ends of the seal -> its stone wakes with the course, and the course runs up the veins of the hand it sits on.
// Anchor: the ring on the forefinger. Layers: carriage -> him -> ring hand -> ring -> the turning finger and thumb over it.
const Z = require('../parts_el15'), { E9, PV, M, E4, E6, hy } = Z;
module.exports = (course = 'fire') => Z.softWater15(() => {
  const C = hy.card('el_turn_the_ring', { land: [600, 380], course }), cl = M.CC[course][3]; Z.plainMoor15(C, () => E6.coachNight(C, { warm: cl }));
  const wn = [424, 508], wf = [602, 158], ha = -7, k1 = 1.84, m = M.mage(C, { torso: 14, head: 0 }, { at: [70, 800], scale: 1.94, course }, { n: { to: wn, open: true, bend: 1, len: 1.1 }, f: { to: wf, open: true, bend: -1, len: 1.1 } });
  const H1 = E6.hand6(C, wn, ha, k1, { course, side: 1, fg: { thumb: { d: -34, b: [18, 14] }, index: { d: -3, b: [4, 4], w: 36, seg: [52, 34, 26], y: -3 }, middle: { d: 2, b: [6, 6], y: 3 }, ring: { d: 7, b: [8, 8], y: 3 }, little: { d: 15, b: [8, 8], y: 3 } } }), rp = H1.P(138, -39);
  const dr = () => m.draw({ near: false, far: false }); PV.halo(C, [240, 300], 330, 0.4, '#0a0808'); m.top('f', ['mouth', 'fore', 'sleeve'], true); dr(); E4.onFig(C, dr, () => PV.halo(C, rp, 620, 1, cl), { op: 0.95, edge: [-26, -6] }); m.eye(); const S1 = E6.sleeve6(C, m.el_n, wn, ha, 48), S2 = E6.sleeve6(C, m.el_f, wf, 56, 37, { col: '#5e5240', lite: '#a8997a' }); S1.back(); H1.draw(); S1.front(); m.top('n', ['sleeve']);
  M.light(C, course, rp, 190, 0.8); Z.ring15(C, rp, ha - 3, 36 * k1, course);
  const H2 = E6.hand6(C, wf, 56, 1.4, { course, side: -1, fg: { thumb: { d: -36, seg: [60, 58], b: [50] }, index: { d: 23, seg: [46, 40, 31], b: [-20, -40], w: 26 }, middle: { d: 14, seg: [34, 20, 12], b: [6, 6] }, ring: { d: 16, seg: [30, 18, 10], b: [6, 6] }, little: { d: 22, seg: [24, 14, 10], b: [4, 4] } } }); S2.back(); H2.draw(); S2.front(); m.top('f', ['sleeve']); m.only(['head']); m.eye();
  return C.svg();
});
module.exports.courses = true;
