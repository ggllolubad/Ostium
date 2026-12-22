'use strict';
// Kindling (repair 2026-12-22). A winter wood at dusk, close: he clasps an armful of dry sticks to his breast with both arms -> the light of his own breast burns
// behind them -> and they have caught from it: small flames run up between the sticks. Anchor: the bundle on his breast.
// Layers: wood -> him without arms, his light -> sticks -> flames among them -> far arm over them -> near arm over them.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_vs2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ve_kindling', { land: [580, 300] }), r = PV.rng11(5); M.winterWood(C);
  const R = M.monk(C, { torso: 4, head: 14 }, { at: [500, 560], scale: 1.42, legs: {} }, { n: { to: [604, 386], grip: -54, bend: 1, len: 1.1 }, f: { to: [486, 470], grip: -54, bend: -1, len: 1.3 } });
  PV.halo(C, [560, 330], 330, 0.6, '#ff9a48'); R.draw({ near: false, far: false }); R.heart('fire', 86, 1);
  const S = M.sticks(C, [420, 566], [700, 176], 17, 62, { seed: 6 }); PV.halo(C, R.breast(), 120, 0.75, '#ffb04a');
  const fl = []; for (const [t, o, L2, w] of [[0.5, -0.7, 60, 15], [0.56, -0.2, 84, 19], [0.62, 0.3, 74, 17], [0.7, -0.55, 96, 20], [0.74, 0.12, 118, 23], [0.8, 0.66, 78, 17], [0.88, -0.3, 108, 21], [0.93, 0.36, 84, 18], [0.98, -0.72, 60, 14], [0.46, 0.5, 46, 12]]) { const p = S.at(t, o); fl.push({ b: p, a: -84 + (r() - 0.5) * 18, L: L2, w, s: r() < 0.5 ? 7 : -7, ph: fl.length }); } PV.flames(C, fl, {});
  R.top('f'); R.top('n'); R.veins('n', 'fire', 0.9);
  for (let i = 0; i < 26; i++) PV.fleck(C, [600 + r() * 200, 40 + r() * 260], 1.6 + r() * 2.6, [0.3 - r() * 0.5, -1]);
  PV.snowFall(C, 46, 4); return C.svg();
};
