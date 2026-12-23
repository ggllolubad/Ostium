'use strict';
// Vicar. On a covered stair over a town he has shouldered the Duelist out of the way and stands on that very step: the sword that was meant for the other man comes down on his own crossed sleeves, and stops.
// Anchor: the blade on the crossed forearms. Layers: town, arcade, stair -> Duelist reeling down the steps at the right -> foe above at the left -> him -> blade -> light at the crossing.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), G = require('../parts_ve10'), H = require('../parts_ve11'), X = require('../parts_fxb'), { hy } = K;
module.exports = () => { const C = hy.card('ve_take_their_place', { land: [600, 190] }), lit = '#fff0cc', s = G.coveredStair(C, { x0: 1200, y0: 700, run: 135, rise: 34, n: 10, RT: 500, posts: [44, 446, 840, 1236] });
  const p6 = s.on(6, 0.8), F = B.foe(C, [p6[0], p6[1] + 3], 466, 1, { bend: [-10, 2, 8, 24, 40], dy: [0, 0, 2, 6, 12], head: 12, L: [640, 160], lit, eyes: 'open', seed: 5 });
  const D = BM.duel(C, { torso: -18, head: -8 }, { at: [972, 420], scale: 0.86, mirror: true }, { n: [868, 352], f: [1066, 338], feet: { n: [1066, 656], f: [918, 620] } }, { lit, dx: 5 }); H.crisp(C, () => D.put(), { k: 1.12 });
  // what the other man carried comes over to him as well
  G.fireLick(C, [[944, 268], [908, 232], [864, 216], [824, 220], [794, 238]], 15, { seed: 6 }); for (const [x, y, z] of [[918, 320, 9], [896, 301, 6], [876, 291, 10], [852, 284, 5], [834, 285, 8], [812, 290, 5], [796, 299, 7], [780, 311, 4], [858, 300, 3.4], [902, 318, 3.4]]) { PV.halo(C, [x, y], z * 3.4, 0.6, '#8ae03a'); G.P(C, G.S([[x - z * 1.5, y + z * 0.2], [x - z * 0.4, y - z * 0.8], [x + z * 0.8, y - z * 0.7], [x + z, y + z * 0.2], [x + z * 0.3, y + z * 0.9], [x - z * 0.7, y + z * 0.7]]), '#6cb824', G.ST(2.4, '#1c3808')); C.raw(`<circle cx="${x}" cy="${y - z * 0.3}" r="${z * 0.26}" fill="#f0ffc0"/>`); }
  const n3 = s.on(3), f4 = s.on(4), lt = { k: 1.14 }, R = M.monk(C, { torso: -14, head: 12 }, { at: [684, 338], scale: 0.88, mirror: true, lit: { dx: 5, rim: lit }, legs: { n: { a: [n3[0] + 14, n3[1] - 25] }, f: { a: [f4[0] + 2, f4[1] - 25] } } }, { n: { to: [556, 112], grip: 331, bend: 1, drop: 30, roll: 0.86, len: 1.1 }, f: { to: [646, 96], grip: 214, bend: 1, drop: 26, roll: 0.86, len: 1.1 } });
  const w = [452, 104], x = [582, 166], a = Math.atan2(x[1] - w[1], x[0] - w[0]) * 180 / Math.PI; V.foeArm(C, F, F.sh(-1), [p6[0] - 62, 288], [p6[0] - 36, 372], { open: 76, curl: 0.4 }, 0.68);
  R.shadow(n3[0] + 16, n3[1], 70); R.shadow(f4[0], f4[1], 70); H.crisp(C, () => R.draw(), lt);
  F.arm(F.sh(1), [410, 214], w, null); V.dagger(C, { arm() {}, grip: F.grip }, null, null, w, a, 150, 1.1); H.crisp(C, () => R.top('n', ['mouth', 'fore', 'hand', 'sleeve']), lt);
  X.clash(C, [559, 156], 27, { seed: 5, a: 20 }); // the blade is caught in the crossing of his arms
  
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
