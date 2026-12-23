'use strict';
// Cranequin (redrawn 2026-12-22). A camp by night, tilt wagons and a fire. He has laid his bow along the tailboard of his wagon -> the jack sits on the stock behind the nut, its toothed rack hooked on the string -> bent over it, his near hand round the stock's wrist, he winds the crank with the far one: the string comes back tooth by tooth.
// 3D: he stands behind the board, facing right; the bow lies along it, its upper face turned to us, near limb over the board's edge.
// Layers: camp -> him -> tailboard -> bow, rack, gear-box, crank -> arms, fists.
const K = require('../r2kit'), G = require('../parts_pvs').G, V = require('../parts_pvu').camp(), Q6 = require('../parts_pv6'), { hy } = K;
module.exports = () => {
  const C = hy.card('pv_cranequin', { land: [850, 380] }), s = 1.14, by = 476; { let n = 0; V.withRaw(C, t => { if (/fill="#1(21a1c|82224)"/.test(t) && !n++) return `<rect x="-10" y="290" width="1140" height="140" fill="${G.lg(C, [[0, '#141d1f', 0], [0.45, '#141d1f', 1]])}"/>` + t; return t; }, () => V.camp2(C)); }   // a dark wood behind the front pines: no sky in the gaps between them
  const X = G.bow(C, { butt: [384, 456], dir: [1, 0.01] }, { s: 1.36, cant: 42, draw: 0.72, span: 1.1, stirrup: 1.1 }), Q = G.cranequin(C, X, { at: 1.42, turn: -40, k: 1.16, arm: 66 }), o = { at: [306, 494], scale: s, lit: { dx: -5, dy: 4, rim: '#ffb870' } }, pose = { torso: 12, head: 14 };
  const arms = () => ({ f: { to: Q.g, hand: 'fist', grip: Q.d, elbow: -1 }, n: { hand: 'trigger', stock: X.hold(0.7, -26) } }); G.man(C, pose, o, arms()).put(); G.tailboard(C, by); require('../parts_pvu').bedroll(C, [218, 480], 92, 48);   // his blanket on the board, before the belt kit at his back
 
  G.soft(C, 580, by + 8, 330, 12, 0.6);
  // the same arms again over the board, with the bow between them, and his cape and head over their roots
  const mid = { mid: H => { H.arm('f'); H.card(() => { X.back(); Q.rack(); Q.box(); }); H.fore('f'); H.back('f'); H.hand('f'); H.card(X.front); H.arm('n'); }, top: H => { H.fore('n'); H.hand('n'); } }, a2 = arms(); a2.f.front = true;
  G.man(C, pose, Object.assign({}, o, { only: 'upper', glow: 0 }), Object.assign(a2, mid)).put();
  return C.svg();
};
