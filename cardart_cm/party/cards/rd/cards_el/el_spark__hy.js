'use strict';
// Spark (repair 2026-12-21). A wine cellar, his fist big in the foreground: the thumb has just snapped up -> one bright grain of the course has left the nail in a rising arc -> it has come down on the
// shoulder of a foe walking off down the vault and gone off, small and fierce; the foe wrenches round under it, clutching the arm.
// Anchor: the thumbnail and the foe's shoulder. Layers: cellar -> foe -> hit -> arc and grain -> him -> the big fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_spark', { land: [760, 250], course }), cl = M.CC[course][3], c = E.wineCellar(C, {});
  const p = c.P(0.5, 0, 2.05), k = c.s(2.05) * 1.8 / 490, sh0 = [p[0] - 70 * k, p[1] - 270 * k];
  PV.halo(C, [p[0], p[1] - 260 * k], 300, 0.5, '#8a6a48');
  const F = E.stand(C, p, k, { bend: [10, 2, -10, 0, 22], dy: [0, 0, 4, 8, 14], face: 1, head: -4, L: sh0, lit: cl, eyes: 'slit', seed: 4, glow: 0.3, far: { el: [120, -170], wr: [150, -78], hand: 'open', sh: [40, -240] }, near: { el: [64, -156], wr: [-34, -204], hand: 'open', sh: [50, -236] } });
  const q = F.at(23.6, -0.96); M.take(C, course, F, { c: [q[0] + 34, q[1] + 84], r: 40 }, {}); M.hit(C, course, q, 62, { dir: [0.6, 0.8], avoid: F.eyesAt.map(e => [...e, 30]) });
  const at = [120, 700], R = M.mage(C, { torso: 8, head: -6 }, { at, scale: 1.75, course, legs: null, bag: false }, { n: { to: [404, 470], open: true, bend: 1, len: 1.1 } }), wr = [404, 470], H = E.handFist(C, wr, -12, 1.12, { side: 1, thumb: 'up', course });
  R.draw({ near: false }); R.eye();
  // the grain's way: up off the nail and down on the shoulder
  const n = H.nail, way = PV.curve([n, [n[0] + 70, n[1] - 96], [(n[0] + q[0]) / 2 + 26, Math.min(n[1], q[1]) - 92], [q[0] - 40, q[1] - 44], q], 60); PV.arcStreak(C, way.slice(3, 53), 1.5, 9, { col: M.CC[course][1], op: 0.75 }); const g = way[15], g1 = way[18]; M.grain(C, course, g, 17, { dir: [g1[0] - g[0], g1[1] - g[1]], tail: 5 }); M.light(C, course, n, 70, 0.8);
  R.top('n', ['mouth', 'fore', 'sleeve'], true); H.draw(); R.veins('n', course, 1, 0.46, 0.95);
  return C.svg();
};
module.exports.courses = true;
