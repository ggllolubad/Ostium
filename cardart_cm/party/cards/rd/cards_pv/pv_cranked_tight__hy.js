'use strict';
// Cranked Tight (restaged 2026-12-22 with Windlass and Windlass Turn). A burnt-out house at a red dawn. He has set his back against the chimney that still stands, one boot under him, the other thrust out into the stirrup -> with both hands he leans the cranks round once more
// -> the cords stand like bars, the prod is bent to its last inch, the string is hard on the nut: one click more than the maker allowed.
// 3D: he faces left, turned a third toward us; the bow slopes from his belly to the ground before his far boot; its axle and prod are level (G.lean).
// Layers: house -> him -> far crank, far fist -> bow, cords, box -> near crank, near fist.
const K = require('../r2kit'), U = require('../parts_du2'), G = require('../parts_pv4'), { hy } = K;
module.exports = () => {
  const C = hy.card('pv_cranked_tight', { land: [330, 330] }), s = 0.92; G.burntHouse(C);
  const fr = G.lean(44, 42, -1), L = 4.03 * 85.78 * 0.95, foot = [508, 556], X = G.bow(C, { butt: [foot[0] - fr[0][0] * L, foot[1] - fr[0][1] * L], dir: [-0.6, 0.7] }, { frame: fr, s: 0.95, draw: 1.02, span: 1.3, stirrup: 1.25 }), W = G.windlass(C, X, { turn: -62, k: 1.3, arm: 0.72, grip: 84 }), t = X.tread(0, 0.58), at = [770, 418];
  for (const [x, w] of [[t[0], 100], [790, 90]]) G.soft(C, x, 572, w, 12, 0.7);
  const F = U.fit(C, 'pursuivant', { torso: -8, head: 16 }, { at, scale: s, rot: 0, mirror: true }, { feet: { f: [t[0] + 30, 548], n: [776, 548] } });
  const R = G.man(C, F.pose, { at, scale: s, mirror: true, lit: { dx: 5, dy: 3, rim: '#ffc48c' } }, { n: { to: W.gN, hand: 'fist', grip: W.dN }, f: { to: W.gF, hand: 'fist', grip: W.dF },
    mid: H => { H.card(W.far); H.back('f'); H.hand('f'); H.card(() => { X.back(); W.cords(); W.body(); X.front(); }); H.arm('n'); }, top: H => { H.card(W.near); H.fore('n'); H.back('n'); H.hand('n'); } }); R.put(); for (const b of ['shin_n','foot_n','foot_f','pelvis']) console.warn(b + F.J(b).map(Math.round) + ' ' + R.J(b).map(Math.round)); console.warn(JSON.stringify(F.pose));
  return C.svg();
};
