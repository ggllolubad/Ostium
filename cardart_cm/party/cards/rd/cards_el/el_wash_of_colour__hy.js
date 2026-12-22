'use strict';
// Wash Bowl (repair 2026-12-21). A tiled bath hall seen from a little above: on the step at the back left he heaves a wide copper bowl from his shoulder -> what was in it breaks on the tiles as the course and
// sweeps down the floor toward us as a low wave -> it takes three foes at the shins: the first is thrown over backwards, the second staggers with its skirts caught, the third, near us with its back turned, looks down too late.
// Anchor: the bowl's mouth and the wave's foot line. Layers: hall -> him, bowl -> first and second foe -> wave -> near foe -> wave's front round it.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_wash_of_colour', { land: [620, 420], course }), [c0, c1, c2, cl] = M.CC[course], c = E.bathHouse(C, {}), kk = z => c.s(z) * 1.8 / 490;
  c.box(-4.2, -2.2, 0, 0.32, 3.3, 4.3, '#b8ac92'); c.tiled([-4.2, 0.325, 3.3], [2.0, 0, 0], [0, 0, 1], 9, 4, '#b8ac92', { brick: false, cols: ['#b8ac92', '#4e7674'], seed: 3, w: 1.4 });
  const ph = c.P(-2.75, 0.32, 3.6), sm = c.s(3.6) * 1.8 / 606 * 1.12, hp = [ph[0], ph[1] - 296 * sm], m = [hp[0] + 150, hp[1] - 158];
  const R = M.mage(C, { torso: 12, head: -8 }, { at: hp, scale: sm, course, legs: { n: { a: [ph[0] - 40, ph[1] - 16] }, f: { a: [ph[0] + 46, ph[1] - 16] } } }, { n: { to: [m[0] - 34, m[1] + 44], grip: 118, bend: 1, len: 1.1 }, f: { to: [m[0] - 46, m[1] - 18], grip: 118, bend: 1, len: 1.2 } }); R.shadow(ph[0], ph[1] + 4, 150);
  const a1 = c.P(-0.62, 0, 3.7), a2 = c.P(0.42, 0, 3.15), a3 = c.P(1.66, 0, 2.35), k1 = kk(3.75) * 1.06, k2 = kk(3.15) * 1.06, k3 = kk(2.35) * 1.06, land = c.P(-1.6, 0, 3.7), path = [land, c.P(-0.75, 0, 3.4), c.P(0.3, 0, 3.0), c.P(1.24, 0, 2.62)];
  const tox = course === 'toxin'; if (tox) M.sweep(C, course, path, { h: 92, w: 92, part: [[a1[0], a1[1], 92 * k1], [a2[0], a2[1], 92 * k2], [a3[0], a3[1], 92 * k3]] });
  const F1 = E.stand(C, a1, k1, { bend: [6, 2, 0, -8, -22], dy: [0, 2, 6, 14, 24], face: -1, head: 18, L: [a1[0] - 80, a1[1] - 20], lit: cl, eyes: 'wide', seed: 3, glow: 0.3, near: { el: [66, -150], wr: [30, -76], hand: 'fist', sh: [30, -232] } });
  const F2 = E.stand(C, a2, k2, { bend: [-26, 0, 26, 60, 80], dy: [0, 4, 12, 26, 38], face: -1, head: -12, L: [a2[0] - 80, a2[1] - 10], lit: cl, eyes: 'open', seed: 6, glow: 0.3, near: { el: [10, -160], wr: [-44, -110], hand: 'open', sh: [50, -230] }, far: { el: [146, -190], wr: [186, -104], hand: 'open', sh: [70, -236] } });
  M.take(C, course, F1, { c: F1.at(6, 0.2), r: 44 }, { seed: 3 }); M.take(C, course, F2, { c: F2.at(6, 0.2), r: 52 }, { seed: 5 });
  R.farArm(); E.copperBowl(C, m, 34, 58, {}); R.draw({ far: false }); R.top('n'); R.top('f', ['hand']); R.veins('n'); R.eye(); M.light(C, course, m, 80, 0.8);
  M.cast(C, course, [m[0] + 6, m[1] + 6], [land[0] + 34, land[1] + 6], { w: 92, sag: -14, seed: 6, avoid: F1.eyesAt.map(e => [...e, 60]) });
  const F3 = E.stand(C, [a3[0], a3[1]], k3, { bend: [0, 0, 2, 6, 4], dy: [0, 2, 6, 10, 16], face: -1, head: 22, L: [a3[0] - 160, a3[1] - 40], lit: cl, eyes: 'open', seed: 8, glow: 0.34, near: { el: [-60, -150], wr: [-116, -190], hand: 'open', sh: [-20, -240] } });
  M.take(C, course, F3, { c: F3.at(6, 0.4), r: 60 }, { seed: 9 });
  if (!tox) M.sweep(C, course, path, { h: 92, w: 62, meet: [[a1[0] - 6, a1[1] - 40], [a2[0] - 14, a2[1] - 50], [a3[0] - 60, a3[1] - 90]] });
  if (tox) return C.svg(); M.hit(C, course, [land[0] + 34, land[1] + 2], 50, { dir: [0.6, 1], seed: 4 }); for (const [p, z] of [[[a1[0] - 4, a1[1] - 14], 32], [[a2[0] - 14, a2[1] - 18], 38], [[a3[0] - 52, a3[1] - 44], 48]]) M.hit(C, course, p, z, { dir: [1, 0.2], seed: Math.round(z) });
  E.eyes(C, F1, k1); E.eyes(C, F2, k2);
  return C.svg();
};
module.exports.courses = true;
