'use strict';
// Windlass (restaged 2026-12-22: the box and drums hung in empty air). First light in the bell chamber of the abbey tower ("as the abbey bell counts the hours"). He has set his bow on its nose, his boot in the stirrup -> the windlass sits on the butt
// -> bent over it, a hand on each crank -> the cords haul the claw up the stock and the string with it: half drawn.
// 3D: he faces right; the bow stands a stride before him, its string side away from him and toward us; near crank toward us, far crank beyond.
// Layers: belfry, bell -> him -> far crank, far fist -> bow, cords, box -> near crank, near arm, near fist -> cape, head.
const K = require('../r2kit'), U = require('../parts_du2'), G = require('../parts_mx').longCrank(1.62), { hy } = K;
module.exports = () => {
  const C = hy.card('pv_windlass', { land: [560, 300] }), s = 0.88; G.belfry(C);
  const X = G.bow(C, { butt: [618, 262], dir: [0.02, 1] }, { s: 0.87, cant: 54, draw: 0.55, span: 1.25, stirrup: 1.2 }), W = G.windlass(C, X, { turn: 158, k: 1.32, arm: 0.7, grip: 62 }), nose = X.tread(0, 0.6), at = [418, 326];
  for (const [x, w] of [[nose[0], 96], [360, 80]]) G.soft(C, x, 574, w, 11, 0.65);
  const F = U.fit(C, 'pursuivant', { torso: 26, head: 14 }, { at, scale: s, rot: 0 }, { feet: { f: [nose[0] - 26, 547], n: [330, 547] } });
  const R = G.man(C, F.pose, { at, scale: s, lit: { dx: -5, dy: 4, rim: '#ffd8a0' } }, { n: { to: W.gN, hand: 'fist', grip: W.dN }, f: { to: W.gF, hand: 'fist', grip: W.dF },
    mid: H => { H.card(W.far); H.back('f'); H.hand('f'); H.card(() => { X.back(); W.cords(); W.body(); X.front(); }); H.arm('n'); }, top: H => { H.card(W.near); H.fore('n'); H.back('n'); H.hand('n'); } }); R.put();
  return C.svg();
};
