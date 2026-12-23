'use strict';
// Kindling (repair 2026-12-23). A winter wood at dusk, close: he holds an armful of dry sticks to his breast, one palm flat under it, the other arm laid over it -> the light of his own breast burns behind them -> and they have caught from it: flames run up between the sticks. His face is clear above them.
// Anchor: the bundle on his breast. Layers: wood -> him without the near arm, his light -> sticks -> flames among them -> near arm over them.
const K = require('../r2kit'), PV = require('../parts_pv'), M2 = require('../parts_vs2'), M = require('../parts_ve4'), C6 = require('../parts_ve6'), H = require('../parts_ve11'), Z = require('../parts_ve12'), { hy } = K;
module.exports = () => { const C = hy.card('ve_kindling', { land: [580, 300] }), r = PV.rng11(5), T = { k: 1.12, tint: [1.07, 1, 0.9], w: 4 }; M2.winterWood(C);
  const a = [398, 540], b = [716, 300];
  const R = M.monk(C, { torso: 2, head: 6 }, { at: [456, 584], scale: 1.42, lit: { dx: 5, rim: '#ffc890' } }, { n: { to: [578, 426], open: true, view: 'back', point: -58, bend: 1, spread: 0.12, curls: [0.2, 0.24, 0.3, 0.36], drop: 50, len: 1.05 }, f: { to: [664, 432], flat: true, point: -34, cup: 0.4, bend: 1, drop: 40, len: 1.05 } });
  PV.halo(C, [560, 330], 320, 0.5, '#ff9a48'); H.crisp(C, () => R.draw({ near: false }), T); R.heart('fire', 86, 1);
  H.crisp(C, () => R.top('f', ['back']), T); { const q = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 30]; PV.flames(C, [[0.66, 96, 34], [0.74, 130, 40], [0.82, 160, 46], [0.9, 176, 48], [0.97, 150, 42], [1.02, 104, 32]].map(([t, l, w], i) => ({ b: q(t), a: -88 + (i % 2 ? 7 : -7), L: l, w, s: i % 2 ? 9 : -9, ph: i * 2 })), { glow: 0.6 }); } const S = Z.faggot(C, a, b, 50, { n: 13, seed: 5 }); H.crisp(C, () => R.top('f', ['front']), T); PV.halo(C, R.breast(), 90, 0.5, '#ffb04a');
  const fl = []; for (const [t, o, L2, w] of [[0.56, -0.6, 54, 16], [0.62, -0.1, 74, 20], [0.68, 0.4, 66, 18], [0.74, -0.7, 88, 22], [0.79, 0.0, 112, 26], [0.84, 0.6, 80, 20], [0.9, -0.5, 116, 26], [0.95, 0.1, 128, 28], [0.99, 0.6, 78, 20], [1.0, -0.85, 62, 16]]) fl.push({ b: S.at(t, o), a: -86 + (r() - 0.5) * 16, L: L2, w, s: r() < 0.5 ? 7 : -7, ph: fl.length }); PV.flames(C, fl, {});
  H.crisp(C, () => R.top('n'), T); R.veins('n', 'fire', 0.9);
  for (let i = 0; i < 22; i++) PV.fleck(C, [640 + r() * 180, 60 + r() * 200], 1.6 + r() * 2.6, [0.3 - r() * 0.5, -1]);
  PV.snowFall(C, 46, 4); return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
