'use strict';
// Mantle. In a burning farmyard he has thrown his great dark mantle wide and holds it up like a wall before the Duelist and the Alchemist; the rain of burning arrows flies into it and goes out in its cloth.
// Anchor: the mantle. Layers: yard on fire -> arrows -> mantle (their points come through, smoking) -> him from behind, both fists on its edge -> the two sheltered, on our side.
const FX1 = require('../parts_fxa'), K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), U = require('../parts_du2'), A = require('../parts_al'), M = require('../parts_ve4'), V = require('../parts_ve4a'), D = require('../parts_ve7'), C6 = require('../parts_ve6'), X = require('../parts_fxb'), Y = require('../parts_vez'), { hy } = K;
module.exports = () => { const C = hy.card('ve_mantle', { land: [560, 220] }), lit = '#ffb870'; C6.burningYard6(C, {});
  [[330, 96, 116], [424, 118, 108], [496, 96, 104], [584, 62, 98], [652, 96, 96], [840, 118, 72], [250, 62, 118], [900, 76, 70], [700, 16, 92], [410, 20, 110], [760, 20, 82]].forEach(([x, y, a], i) => D.fireArrow(C, [x, y + 30], a, 140, 1.12, i + 3));
  const a = [366, 128], b = [752, 112];
  FX1.heldMantle(C, [a[0], a[1] - 12], [b[0], b[1] - 12], [122, 560], [1006, 556], [[230, 576], [340, 562], [450, 574], [560, 566], [670, 576], [786, 562], [900, 574]], { sag: 56, clasp: 0.74, pokes: [[470, 330, 1, 0.8], [250, 478, 1, 0.9], [664, 356, -1, 0.8], [902, 470, -1, 0.9]] });
  const R = M.monkBack(C, { at: [560, 372], scale: 0.74, turn: 0.4, lit: { rim: lit } }, { n: { to: a, grip: -28, bend: -1, len: 1.2, drop: 36 }, f: { to: b, grip: 212, bend: 1, len: 1.2, drop: 36 } });
  V.shade(C, 560, 604, 120, 10, 0.6); FX1.crisp(C, () => R.draw()); // a fold of the hem comes up through each fist
  Y.hemTuft(C, [a[0] - 2, a[1] - 6], -104, 0.92); Y.hemTuft(C, [b[0] + 2, b[1] - 6], -76, 0.92); FX1.crisp(C, () => { R.top('n', ['hand']); R.top('f', ['hand']); }, { w: 0, glow: 0 });
  const Du = BM.duel(C, { torso: 12, head: 2, cape: -8 }, { at: [372, 462], scale: 0.74 }, { n: [432, 372], f: [444, 330], feet: { n: [298, 556], f: [430, 566] }, heel: { n: 60 } }, { lit, dx: -5 }); BM.shade(C, 356, 588, 110); FX1.crisp(C, () => Du.put(), { k: 1.2 });
  const al = U.fit(C, 'alchemist', { torso: 12, head: 6 }, { at: [768, 462], scale: 0.74, mirror: true, hide: ['apron'] }, { n: [704, 392], f: [692, 350], feet: { n: [842, 558], f: [706, 566] }, heel: { n: 60 } }); BM.shade(C, 776, 588, 110); FX1.crisp(C, () => BM.litUp(C, () => al.draw(), { rim: lit }), { k: 1.2 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
