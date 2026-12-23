'use strict';
// Measure the Neck (batch du-H, 2026-12-22). A long gallery of arches in the sun. Near and huge his gloved fist holds up a pair of brass callipers -> far down the gallery an armed foe has stopped -> from here its neck sits exactly between the two points.
// Nothing is near the foe: the points are held before our eye. Anchor: the gap between the points. Layers: gallery -> foe -> stub, fist -> legs.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_measure_the_neck', { land: [650, 250] }), L = [400, 200], lit = '#ffe8b8'; H.archGallery(C, { vp: [630, 210] });
  const k = 0.6, q = (x, y) => [630 + x * k, 470 - y * k], M = Y.foe(C, [q(8, 0), q(8, 110), q(6, 220), q(0, 320), q(-2, 374)], k, -1, { L, lit, eyes: 'wide', glow: 0.24, rimW: 4, seed: 5, head: 0 });
  M.axe(q(52, 300), q(178, 268), q(204, 372), -82, 62, 50, 1, 66); M.arm(q(-50, 300), q(-166, 244), q(-216, 330), 'open');
  const N = q(0, 352), g = [592, 552], a = U.ang(g, N), u = [Math.cos(a * U.D2), Math.sin(a * U.D2)], J = [g[0] + u[0] * 64, g[1] + u[1] * 64], D = Math.hypot(N[0] - J[0], N[1] - J[1]);
  H.callipers(C, J, a, D, 104, { k: 1.05, stub: 84, part: 'stub' });
  const o = { at: [78, 1078], scale: 2.9, hide: ['rapier', 'dagger', 'cape'] }, R = U.fit(C, 'duelist', { torso: 0, head: 2 }, o, { n: g }); BM.litUp(C, () => R.draw(), { dx: 4, dy: 10, rim: '#ffe0a0', k: 1.5 });
  H.callipers(C, J, a, D, 104, { k: 1.05, part: 'legs' }); return C.svg(); };
