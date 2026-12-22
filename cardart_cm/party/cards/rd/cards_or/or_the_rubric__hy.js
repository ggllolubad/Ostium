'use strict';
// Book of Hours (or_the_rubric, or-b3 redraw, 2026-12-22). A small private chapel, gold on blue. The Fatebinder holds out a little jewelled prayer book, one page gilded -> the red words lift off that page in a single running line -> the line goes right round her two companions like a ring drawn about them.
// Anchor: the ring of words. Layers: oratory -> the ring's far half -> her -> companions -> book, hand -> words rising -> the ring's near half.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), A3 = require('../parts_al3'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_the_rubric', { land: [560, 330] }), lit = '#ffe0a0', RED = { col: '#e02c1c', edge: '#2a0504', ew: 2.6 }; N.oratory(C);
  const E = a => { const t = a * Math.PI / 180; return [560 + Math.cos(t) * 536, 336 + Math.sin(t) * (Math.sin(t) < 0 ? 196 : 218)]; }, arc = (a0, a1) => Array.from({ length: 19 }, (_, i) => E(a0 + (a1 - a0) * i / 18));
  const bk = N.onPath(arc(184, 358), t => 21 + 5 * Math.abs(t - 0.5)), T1 = 'vigilate ergo quia nescitis qua hora dominus vester venturus sit', w1 = N.scriptW(T1); PV.halo(C, [560, 200], 460, 0.3, '#ff6a40'); N.script(C, T1, (x, t) => bk.P(0.5 + x * (bk.len - 1) / w1, t), Object.assign({ nib: 0.27 }, RED));
  const oB = { at: [214, 616], scale: 1.12, hide: ['door', 'mace', 'bedroll'] }, B = U.fit(C, 'bulwark', { torso: 0, head: 0 }, oB, { n: [290, 560] }); K.lit(C, () => B.draw(), { dx: -6, dy: 5, rim: lit });
  const oD = { at: [924, 608], scale: 1.18, mirror: true, hide: ['dagger', 'rapier'] }, D = U.fit(C, 'duelist', { torso: -2, head: 0 }, oD, { n: [850, 560], f: [1000, 590] }); K.lit(C, () => D.draw(), { dx: 6, dy: 5, rim: lit });
  const o = { at: [462, 606], scale: 1.36, hide: ['hand_n', 'quill'] }, w = [588, 498], R = O.orac(C, 'oracle_fatebinder', { torso: 6, head: 12 }, o, { n: w, f: [640, 470] }); K.lit(C, () => R.draw(), { dx: 5, dy: 5, rim: lit });
  const G = N.hoursBook(C, [664, 470], 96, 132, 4); PV.halo(C, G.PR(0.5, 0.4), 120, 0.5, '#ffd060');
  for (let i = 0; i < 7; i++) N.script(C, ['deus in ad', 'domine ad', 'gloria pat', 'sicut erat', 'et nunc et', 'in secula', 'amen'][i], (x, t) => G.PL(0.88 - x * 0.092, 0.2 + i * 0.115 - t * 0.05), { nib: 0.26, col: i % 3 ? '#2c1c10' : '#c02418' });
  { const st = N.onPath([G.PR(0.12, 0.86), G.PR(0.5, 0.6), [742, 330], [738, 262], [764, 200], [820, 168]], t => 11 + 12 * t), T2 = 'domine labia mea aperies', w2 = N.scriptW(T2); PV.halo(C, [744, 280], 90, 0.35, '#ff7a50'); N.script(C, T2, (x, t) => st.P(x * (st.len - 0.6) / w2, t), Object.assign({ nib: 0.28 }, RED)); }
  const h = R.J('hand_n'); N.LOG('rub ' + h.map(Math.round)); N.cuffHand(C, R.J('forearm_n'), h, 24, () => A3.gloveHand(C, [h[0] - 4, h[1]], -14, 0.5, { sk: '#b8a088', fg: { thumb: { d: -44, b: [30, 20], w: 30 }, index: { d: -8, b: [18, 26] }, middle: { d: 1, b: [20, 28] }, ring: { d: 9, b: [22, 28] }, little: { d: 18, b: [24, 28] } } }).draw(), { lite: lit });
  const fw = N.onPath(arc(173, 7), t => 27 + 9 * Math.sin(Math.PI * t)), T3 = 'deus in adiutorium meum intende domine ad adiuvandum', w3 = N.scriptW(T3); N.script(C, T3, (x, t) => fw.P(0.4 + x * (fw.len - 0.8) / w3, t), Object.assign({ nib: 0.27 }, RED, { ew: 3.4 }));
  return C.svg();
};
