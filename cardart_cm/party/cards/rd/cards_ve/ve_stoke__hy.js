'use strict';
// Stoke. At a limekiln in a hillside by night he drives a log down into the glaring draw arch with both hands and all his weight; Billman and Duelist stand warming themselves at the other side of the glare.
// Anchor: the log's end in the fire. Layers: hill, kiln -> far part of the log in the arch, flames over its end -> Duelist, Billman at the right -> him -> log -> his hands.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), G = require('../parts_ve10'), H = require('../parts_ve11'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_stoke', { land: [600, 480] }), lit = '#ffb060', k = G.limeKiln(C, { m: [620, 520] }); G.limeHeap(C, [64, 548], 80, 84, k.T);
  const a = [318, 297], b = [640, 486], on = t => lerp(a, b, t), ga = 30.5;
  const R = M.monk(C, { torso: 16, head: 0 }, { at: [246, 372], scale: 0.84, rot: 6, lit: { dx: -5, rim: lit }, legs: { n: { a: [128, 562] }, f: { a: [338, 562] } } }, { n: { to: on(0.19), grip: ga, bend: 1, drop: 36, hand: 92 }, f: { to: on(0.48), grip: ga, view: 'palm', bend: 1, len: 1.12, drop: 30, hand: 92 } });
  const LOG = () => { C6.barkLog(C, a, b, 21, { lit: '#ffc070' }); V.clipIn(C, 'M508,300H732V530H508Z', () => C6.blaze(C, 566, 706, 532, 96, { n: 6, seed: 5 })); };
  R.shadow(134, 586, 80); R.shadow(342, 586, 80); H.crisp(C, () => R.draw({ near: false }), { k: 1.14, tint: [1.05, 1, 0.92] }); LOG(); H.crisp(C, () => { R.top('f', ['hand']); R.top('n', ['mouth', 'fore', 'hand', 'sleeve']); }, { k: 1.14, tint: [1.05, 1, 0.92], w: 2.6 });
  const bl = BM.bill(C, [1070, 600], [1078, 60], { side: -1, k: 0.76, hk: 1.3, shine: true, lift: 0.8 }), P = BM.man(C, { at: [1026, 376], scale: 0.76, mirror: true, pose: { torso: 2, head: 2 }, feet: { n: [1056, 584], f: [994, 582] }, bill: bl, n: 0.42, f: 0.56, lit, dx: 5, noBill: true }); BM.shade(C, 1026, 596, 90); H.crisp(C, () => { P.put(); bl.put(); P.over(['fist_f', 'fist_n']); }, { k: 1.12, tint: [1.06, 1, 0.9] });
  const D = BM.duel(C, { torso: 4, head: 2 }, { at: [832, 376], scale: 0.76, mirror: true, hide: ['rapier', 'dagger'] }, { n: [742, 330], f: [750, 290], feet: { n: [864, 586], f: [802, 584] } }, { lit, dx: 5 }); BM.shade(C, 858, 594, 90); H.crisp(C, () => D.put(), { k: 1.12, tint: [1.06, 1, 0.9] });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
