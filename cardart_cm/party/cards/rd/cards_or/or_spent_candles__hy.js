'use strict';
// Spent Candles (OR, 2026-12-23). A chapel at the end of a night's vigil, the windows going grey. All over the floor the candles have burnt down to stubs -> she kneels among them and pinches out the last between finger and thumb -> their smoke all drifts one way and curls round the outside of two companions asleep back to back, close to us, and thins away.
// Anchor: the smoke round the sleepers. Layers: chapel -> far stubs -> her -> stubs -> smoke -> sleepers -> near stubs.
const { K, A, PV, X, U, N, Q, hy } = require('../parts_orr');
module.exports = () => {
  const C = hy.card('or_spent_candles', { land: [800, 330] }), lit = '#cfe0f4'; const c = N.vigilNave(C); PV.halo(C, [330, 440], 260, 0.3, '#ffb060');
  const tips = [], put = list => { for (const [x, z, h, w, e] of list) { const p = c.P(x, 0, z), k = c.s(z); tips.push(N.stub(C, p, h * k, w * k, { seed: Math.round(x * 31 + z * 17 + 90), ember: e })); } };
  put([[-1.9, 4.6, 0.26, 0.06], [-1.2, 4.9, 0.14, 0.06], [-0.4, 4.8, 0.32, 0.06, 1], [0.15, 4.5, 0.12, 0.07], [0.8, 4.8, 0.22, 0.06], [1.5, 4.5, 0.15, 0.06], [2.3, 4.7, 0.3, 0.06], [0.5, 3.75, 0.27, 0.065, 1], [1.15, 3.8, 0.1, 0.07], [-2.1, 3.7, 0.16, 0.065]]);
  A.lathe(C, [1010, 560], [[0, 120], [20, 120], [30, 98], [300, 92], [640, 92]], { col: '#6c6c7a', dark: '#111218', lite: '#c0cce0', w: 5, lx: -1, e: 0.14 });
  put([[-0.02, 2.95, 0.3, 0.06], [-1.9, 2.75, 0.12, 0.07]]); const tp = tips[10]; PV.halo(C, tp, 70, 0.6, '#ff9a4c');
  C.raw('<ellipse cx="240" cy="566" rx="170" ry="14" fill="#08080e" opacity="0.6" filter="url(#soft)"/>');
  const R = Q.seer(C, { at: [226, 420], scale: 0.98, kneel: 1, torso: 16, head: 8, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [tp[0], tp[1] - 3], hand: 'pinch', abs: 40, dir: [-0.2, 1] } }); R.draw();
  put([[0.52, 2.8, 0.15, 0.065], [-1.45, 2.3, 0.24, 0.065], [0.2, 2.42, 0.11, 0.07]]);
  // all the smoke goes the same way: up, round the outside of the two of them, and thins away
  for (const [i, q, w, k] of [[2, [[430, 300], [530, 214], [680, 170], [850, 120], [1010, 96], [1110, 150]], 9, 0.5], [7, [[552, 330], [604, 262], [700, 226], [820, 176], [930, 130], [1050, 150], [1100, 230]], 11, 0.55], [10, [[474, 340], [556, 326], [610, 300], [690, 262], [790, 214], [880, 168]], 10, 0.55], [12, [[566, 452], [600, 408], [606, 350], [650, 306], [740, 262], [820, 224]], 9, 0.5], [3, [[566, 330], [584, 300], [620, 286], [640, 300]], 4, 0.5], [4, [[700, 300], [720, 270], [760, 258]], 4, 0.5]]) N.curl(C, [tips[i], ...q], w, { op: k, seed: i + 2 });
  const oD = { at: [742, 676], scale: 1.36, mirror: true, hide: ['rapier', 'dagger', 'cape'] }, D = U.fit(C, 'duelist', { torso: -4, head: 40 }, oD, { n: [690, 610], f: [650, 650] }), oB = { at: [838, 694], scale: 1.36, hide: ['door', 'mace', 'bedroll', 'upperarm_f', 'forearm_f', 'hand_f'] }, B = U.fit(C, 'bulwark', { torso: 13, head: 7 }, oB, { n: [986, 660] }); K.lit(C, () => B.draw(), { dx: -7, dy: 5, rim: lit, solid: 1 }); K.lit(C, () => D.draw(), { dx: 7, dy: 5, rim: lit, solid: 1 });
  C.raw('<path d="M680,360Q684,349 695,349Q705,351 705,358Q696,366 682,364Z" fill="#a27c5a"/><circle cx="667" cy="367" r="4" fill="#5a4030"/>'); X.line(C, [[681, 359], [691, 364], [705, 359]], 3, '#1c100a'); for (const x of [685, 692, 699]) X.line(C, [[x, 363], [x - 2, 367]], 1.8, '#1c100a');
  { const e = B.P('head', [344, 188]); C.raw(`<ellipse cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" rx="11" ry="9" fill="#0c0a0a"/>`); } // asleep: no light behind the visor
  put([[-0.5, 2.06, 0.13, 0.055], [0.1, 2.1, 0.2, 0.055], [-1.3, 2.04, 0.1, 0.06], [0.52, 2.05, 0.09, 0.055]]);
  return C.svg();
};
