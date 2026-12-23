'use strict';
// Spent Candles (or-b2 redraw, 2026-12-22). A chapel at the end of a night's vigil, the windows going grey. All over the floor the candles have burnt down to stubs -> she kneels among them and pinches out the last -> their smoke all drifts one way and curls round the outside of two companions asleep back to back, close to us, and thins away.
// Anchor: the smoke round the sleepers. Layers: chapel -> far stubs -> her -> stubs -> smoke -> sleepers -> near stubs.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), A3 = require('../parts_al3'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_spent_candles', { land: [800, 330] }), lit = '#cfe0f4'; const c = N.vigilNave(C); PV.halo(C, [330, 440], 260, 0.3, '#ffb060');
  const tips = [], put = list => { for (const [x, z, h, w, e] of list) { const p = c.P(x, 0, z), k = c.s(z); tips.push(N.stub(C, p, h * k, w * k, { seed: Math.round(x * 31 + z * 17 + 90), ember: e })); } };
  put([[-1.9, 4.6, 0.26, 0.06], [-1.2, 4.9, 0.14, 0.06], [-0.4, 4.8, 0.32, 0.06, 1], [0.15, 4.5, 0.12, 0.07], [0.8, 4.8, 0.22, 0.06], [1.5, 4.5, 0.15, 0.06], [2.3, 4.7, 0.3, 0.06], [0.5, 3.75, 0.27, 0.065, 1], [1.15, 3.8, 0.1, 0.07], [-2.1, 3.7, 0.16, 0.065]]);
  // a pier at the right for the two to sleep against
  A.lathe(C, [1010, 560], [[0, 120], [20, 120], [30, 98], [300, 92], [640, 92]], { col: '#6c6c7a', dark: '#111218', lite: '#c0cce0', w: 5, lx: -1, e: 0.14 });
  const o = { at: [236, 424], scale: 1.02, hide: ['skirt', 'hand_n'] }, w = [392, 418], R = O.orac(C, 'oracle', { torso: 14, head: 8 }, o, { n: w, f: [312, 452] }); K.lit(C, () => R.draw({ far: false }), { dx: 6, dy: 5, rim: lit }); N.kneelRobe(C, o.at, o.scale, { h: 124 });
  put([[-0.02, 2.95, 0.3, 0.06], [0.52, 2.8, 0.15, 0.065], [-1.9, 2.75, 0.12, 0.07], [-1.45, 2.45, 0.24, 0.065], [0.2, 2.42, 0.11, 0.07]]); const tp = tips[10], h = R.J('hand_n'); PV.halo(C, tp, 70, 0.6, '#ff9a4c');
  { const kk = 0.36, a = 34, t = A3.gloveHand(C, [0, 0], a, kk, { fg: A3.PINCH }).P(170, -38), at = [tp[0] - t[0], tp[1] - t[1] + 2]; N.LOG('sc hand ' + [at, h, tp].map(e => e.map(Math.round)).join(' | ')); N.cuffHand(C, R.J('forearm_n'), at, 17, () => A3.gloveHand(C, at, a, kk, { sk: '#b8a088', fg: A3.PINCH }).draw()); }
  // all the smoke goes the same way: up, round the outside of the two of them, and thins away
  for (const [i, q, w, k] of [[2, [[430, 300], [530, 214], [680, 170], [850, 120], [1010, 96], [1110, 150]], 9, 0.5], [7, [[552, 330], [604, 262], [700, 226], [820, 176], [930, 130], [1050, 150], [1100, 230]], 11, 0.55], [10, [[474, 356], [556, 330], [610, 300], [690, 262], [790, 214], [880, 168]], 10, 0.55], [11, [[566, 452], [600, 408], [606, 350], [650, 306], [740, 262], [820, 224]], 9, 0.5], [3, [[566, 330], [584, 300], [620, 286], [640, 300]], 4, 0.5], [4, [[700, 300], [720, 270], [760, 258]], 4, 0.5]]) N.curl(C, [tips[i], ...q], w, { op: k, seed: i + 2 });
  // the sleepers, back to back, solid, in front of it
  const oD = { at: [742, 676], scale: 1.36, mirror: true, hide: ['rapier', 'dagger', 'cape'] }, D = U.fit(C, 'duelist', { torso: -4, head: 40 }, oD, { n: [690, 610], f: [650, 650] }), oB = { at: [886, 690], scale: 1.36, hide: ['door', 'mace', 'bedroll'] }, B = U.fit(C, 'bulwark', { torso: 2, head: 30 }, oB, { n: [990, 650] }); K.lit(C, () => B.draw(), { dx: -7, dy: 5, rim: lit }); K.lit(C, () => D.draw(), { dx: 7, dy: 5, rim: lit });
  C.raw('<path d="M680,360Q684,349 695,349Q705,351 705,358Q696,366 682,364Z" fill="#a27c5a"/><circle cx="667" cy="367" r="4" fill="#5a4030"/>'); X.line(C, [[681, 359], [691, 364], [705, 359]], 3, '#1c100a'); for (const x of [685, 692, 699]) X.line(C, [[x, 363], [x - 2, 367]], 1.8, '#1c100a');
  C.raw('<ellipse cx="1035" cy="327" rx="11" ry="9" fill="#0c0a0a"/>'); // asleep: no light behind the visor
  put([[-0.5, 2.06, 0.13, 0.055], [0.1, 2.1, 0.2, 0.055], [-1.3, 2.04, 0.1, 0.06], [0.52, 2.05, 0.09, 0.055]]);
  return C.svg();
};
