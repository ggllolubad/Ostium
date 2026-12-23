'use strict';
// Signet (el-p2, 2026-12-22; EI, 2026-12-23; staged anew by EM, 2026-12-23: only his two hands and a big signet). A closed carriage by night, a moonlit moor going by. Very close, over his arms (he sits at the left, out of the picture, both sleeves come in from the left edge):
// his right hand lies out before him, a heavy signet on its forefinger, the band right round the finger; finger and thumb of the left hand come over from behind and take the seal by its two ends to turn it -> its stone wakes with the course, and the course runs up the veins of the hand.
// Anchor: the seal. Layers: carriage -> ring hand and its sleeve -> ring -> the turning hand and its sleeve over it.
const Z = require('../parts_el21'), { E9, PV, M, E4, E6, hy, CC } = Z;
const N22 = require('../parts_el22'); // EN, 23 Dec: the new signs of the courses (no runes)
const N9 = require('../parts_el29'); // VD, 23 Dec: effects by course
module.exports = (course = 'fire') => Z.softWater15(() => {
  const C = hy.card('el_turn_the_ring', { land: [600, 380], course }), cl = CC[course][3]; Z.moor21(C, () => E6.coachNight(C, { warm: cl, win: [640, 26, 1060, 316] }));
  // the veins of shadow: thin violet lines under the skin like those of the other courses (were white sticks in black)
  const V0 = CC.void.slice(), veins = on => { if (course === 'void') CC.void.splice(0, 4, ...(on ? ['#9a5ae8', '#d2acff', '#8a4ad8', V0[3]] : V0)); };
  const k1 = 2.5, wn = [292, 474], ha = -6, H1 = E6.hand6(C, wn, ha, k1, { course, side: 1, fg: { thumb: { d: -36, b: [20, 14], seg: [40, 36] }, index: { d: -3, b: [4, 4], w: 37, seg: [58, 36, 27], y: -5 }, middle: { d: 2, b: [6, 6], y: 2 }, ring: { d: 6, b: [8, 8], y: 1 }, little: { d: 13, b: [8, 8], y: 0 } } }), rp = H1.P(142, -44.6);
  const k2 = 2.1, hb = 43, ch = Math.cos(hb / 57.3), sh = Math.sin(hb / 57.3), at2 = (x, y) => [(x * ch + y * sh) * k2, (x * sh - y * ch) * k2], sc = [rp[0] + 4, rp[1] - 12], o2 = at2(140, -52), wf = [sc[0] - o2[0], sc[1] - o2[1]];
  const H2 = E6.hand6(C, wf, hb, k2, { course, side: -1, fg: { thumb: { d: -40, seg: [52, 48], b: [32], w: 30 }, index: { d: 24, seg: [38, 25, 18], b: [-22, -34], w: 26 }, middle: { d: 20, seg: [38, 24, 15], b: [-12, -22] }, ring: { d: 22, seg: [36, 22, 14], b: [-10, -18] }, little: { d: 28, seg: [28, 17, 12], b: [-8, -14] } } });
  PV.halo(C, [300, 420], 420, 0.4, '#0a0808'); M.light(C, course, rp, 420, 0.4);
  const S1 = E6.sleeve6(C, [-120, 560], wn, ha, 27 * k1, {}), S2 = E6.sleeve6(C, [-140, -70], wf, hb, 27 * k2, { col: '#5e5240', lite: '#a8997a' }); E9.graded(C, () => { S1.back(); veins(1); H1.draw(); veins(0); N22.knuckles22(C, H1, k1, {}); S1.front(); });
  M.light(C, course, rp, 260, 0.8); Z.ring21(C, rp, ha - 3, 37 * k1 * 1.04, course, { z: 1.0 });
  E9.graded(C, () => { S2.back(); veins(1); H2.draw(); veins(0); N22.knuckles22(C, H2, k2, {}); S2.front(); }); void E4;
  return C.svg();
});
module.exports.courses = true;
