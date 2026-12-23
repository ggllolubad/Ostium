'use strict';
// Cranequin (redrawn 2026-12-22). A camp by night, tilt wagons and a fire. He has laid his bow along the tailboard of his wagon -> the jack sits on the stock behind the nut, its toothed rack hooked on the string -> bent over it, one hand holding the stock down, he winds the crank: the string comes back tooth by tooth.
// 3D: he stands behind the board, facing right; the bow lies along it, its upper face turned to us, near limb over the board's edge.
// Layers: camp -> him -> tailboard -> bow, rack, gear-box, crank -> arms, fists.
const K = require('../r2kit'), G = require('../parts_pv4'), { hy } = K;
module.exports = () => {
  const C = hy.card('pv_cranequin', { land: [850, 380] }), s = 1.24, by = 452; G.wagonCamp(C);
  const X = G.bow(C, { butt: [330, 436], dir: [1, 0.02] }, { s: 1.36, cant: 40, draw: 0.72, span: 1.14, stirrup: 1.1 }), Q = G.cranequin(C, X, { at: 1.02, turn: 72, k: 1.08, arm: 60 }), o = { at: [330, 596], scale: s, lit: { dx: -5, dy: 4, rim: '#ffb870' } }, pose = { torso: 16, head: 14 };
  const arms = () => ({ n: { to: Q.g, hand: 'fist', grip: Q.d }, f: { hand: 'cradle', stock: X.hold(2.0) } }); G.man(C, pose, o, arms()).put(); G.tailboard(C, by);
  G.soft(C, 560, by + 6, 320, 12, 0.6);
  G.man(C, pose, Object.assign({}, o, { only: 'arms', glow: 0.3 }), Object.assign(arms(), { mid: H => { H.back('f'); H.card(() => { X.back(); Q.rack(); Q.box(); }); H.hand('f'); H.card(X.front); H.arm('n'); H.back('n'); H.hand('n'); } })).put();
  return C.svg();
};
