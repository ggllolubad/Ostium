'use strict';
// Overfill (repair 2026-12-21). A dark cell; the only light is his. He kneels, turned three-quarter to us, both hands cupped at his breast -> light and water well up out
// of his chest, fill the hands, and go over them in one bright overflow -> down to a pool spreading on the flags. Anchor: the cupped hands.
// Layers: cell -> pool -> him -> the welling at his breast -> far hand -> the fall -> near arm and hand -> its light.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_vs2'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ve_overfill', { land: [600, 330] }), r = PV.rng11(6), hd = [612, 322], fl = [668, 566];
  PV.stoneRoom(C, { floorY: 498, L: [600, 330], R: 620, warm: '#6e5a42', cold: '#08090b', bw: 118, bh: 56, seed: 9, floorWarm: '#6a5a44', floorCold: '#0a0a0c' }); PV.halo(C, [590, 290], 430, 0.6, '#ffc870');
  U.lightPool(C, [fl[0] - 6, fl[1] + 4], 300, 40);
  const s = 1.3, R = M.monk(C, { torso: 4, head: 14 }, { at: [500, 404], scale: s, legs: { n: { k: [560, 572], a: [400, 582] }, f: { k: [612, 566], a: [470, 578] } } }, { n: { to: [hd[0] - 26, hd[1] + 14], open: true, curl: 0.62, spread: 0.12, bend: 1, len: 1.15, wrist: -8, roll: 0.34 }, f: { to: [hd[0] - 14, hd[1] - 12], open: true, curl: 0.6, spread: 0.12, bend: 1, len: 1.15, wrist: -12, roll: 0.34 } });
  R.draw({ near: false }); const b = R.breast(); PV.halo(C, b, 150, 0.95, '#ffd070'); PV.halo(C, b, 64, 1, '#fffbe4');
  U.lightFall(C, [[b[0] + 2, b[1] - 12], [b[0] + 26, b[1] + 8], [hd[0] - 34, hd[1] - 40], [hd[0] - 6, hd[1] - 4]], 34, 24, { drops: 0, seed: 3 }); R.top('f', ['hand']);
  U.lightFall(C, [[hd[0] - 20, hd[1] - 14], [hd[0] + 26, hd[1] - 18], [hd[0] + 46, hd[1] + 40], [fl[0] + 14, 430], [fl[0] + 8, fl[1] + 2]], 20, 34, { seed: 5, drops: 16 });
  R.top('n'); U.lightSplash(C, [fl[0] + 8, fl[1]], 74); PV.halo(C, hd, 90, 0.6, '#fff0b8');
  for (let i = 0; i < 16; i++) { const q = [hd[0] + (r() - 0.4) * 190, hd[1] - 20 - r() * 170]; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(1.4 + r() * 2.6)}" fill="#fff2c0" opacity="${f(0.5 + r() * 0.5)}"/>`); }
  return C.svg();
};
