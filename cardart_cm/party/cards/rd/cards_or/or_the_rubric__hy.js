'use strict';
// Book of Hours (or_the_rubric, second drawing, 2026-12-22). A small private chapel, painted saints on gold. The Fatebinder holds out a little jewelled prayer book, one page gilded -> the red words lift off that page in one single line -> it sweeps up and round behind her two companions, over them like an arm.
// Anchor: the book. Layers: oratory -> the line of words -> companions -> her -> book, hand.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), A3 = require('../parts_al3'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_the_rubric', { land: [560, 330] }), lit = '#ffe0a0', RED = { col: '#e02c1c', edge: '#2a0504', ew: 2.6 }; N.oratory(C, { pk: 0.7, stars: 0.4 });
  const way = [[46, 470], [70, 330], [134, 206], [250, 122], [400, 80], [560, 68], [700, 84], [796, 142], [836, 226], [826, 320], [786, 386], [738, 424]], st = N.onPath(way, t => 32 - 17 * Math.pow(t, 3)), T = 'vigilate ergo quia nescitis qua hora dominus vester venturus sit', w0 = N.scriptW(T);
  const words = () => N.script(C, T, (x, t) => st.P(0.3 + x * (st.len - 0.8) / w0, t), Object.assign({ nib: 0.29 }, RED)), mid = Array.from({ length: 12 }, (_, i) => st.P(st.len * (0.01 + i / 11 * 0.97), 0.55)); C.raw(`<path d="${A.ribD(mid, [6, 28, 32, 28, 14], 70, 0, 3)}" fill="#ff5a30" opacity="0.2" filter="url(#soft)"/>`); words();
  const oB = { at: [214, 616], scale: 1.12, hide: ['door', 'mace', 'bedroll'] }, B = U.fit(C, 'bulwark', { torso: 0, head: 0 }, oB, { n: [290, 560] }); K.lit(C, () => B.draw(), { dx: -6, dy: 5, rim: lit });
  const oD = { at: [976, 612], scale: 1.18, mirror: true, hide: ['dagger', 'rapier'] }, D = U.fit(C, 'duelist', { torso: -2, head: 0 }, oD, { n: [902, 564], f: [1052, 594] }); K.lit(C, () => D.draw(), { dx: 6, dy: 5, rim: lit });
  const o = { at: [462, 606], scale: 1.36, hide: ['hand_n', 'quill'] }, w = [588, 498], R = O.orac(C, 'oracle_fatebinder', { torso: 6, head: 12 }, o, { n: w, f: [640, 470] }); K.lit(C, () => R.draw(), { dx: 5, dy: 5, rim: lit });
  const G = N.hoursBook(C, [664, 470], 96, 132, 4); PV.halo(C, G.PR(0.5, 0.4), 120, 0.5, '#ffd060');
  for (let i = 0; i < 7; i++) N.script(C, ['deus in ad', 'domine ad', 'gloria pat', 'sicut erat', 'et nunc et', 'in secula', 'amen'][i], (x, t) => G.PL(0.88 - x * 0.092, 0.2 + i * 0.115 - t * 0.05), { nib: 0.26, col: i % 3 ? '#2c1c10' : '#c02418' });
  // its last word still lying on the gilded page
  N.clip(C, 'M676,336H800V470H676Z', words);
  const h = R.J('hand_n'); N.LOG('rub ' + h.map(Math.round)); N.cuffHand(C, R.J('forearm_n'), h, 24, () => A3.gloveHand(C, [h[0] - 4, h[1]], -14, 0.5, { sk: '#b8a088', fg: { thumb: { d: -44, b: [30, 20], w: 30 }, index: { d: -8, b: [18, 26] }, middle: { d: 1, b: [20, 28] }, ring: { d: 9, b: [22, 28] }, little: { d: 18, b: [24, 28] } } }).draw(), { lite: lit });
  return C.svg();
};
