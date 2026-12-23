'use strict';
// Measure the Neck (batch du-H, 2026-12-22). A long gallery of arches in the sun. Near and huge his gloved fist holds up a pair of brass callipers -> far down the gallery an armed foe has stopped -> from here its neck sits exactly between the two points.
// Nothing is near the foe: the points are held before our eye. Anchor: the gap between the points. Layers: gallery -> foe -> stub, fist -> legs.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_measure_the_neck', { land: [650, 250] }), L = [400, 200], lit = '#ffe8b8'; H.archGallery(C, { vp: [650, 214] });
  const k = 0.6, q = (x, y) => [650 + x * k, 474 - y * k], M = Y.foe(C, [q(8, 0), q(8, 110), q(6, 220), q(0, 320), q(-2, 374)], k, -1, { L, lit, eyes: 'wide', glow: 0.24, rimW: 4, seed: 5, head: 0 });
  M.axe(q(52, 300), q(168, 268), q(192, 372), -84, 62, 50, 1, 66); M.arm(q(-50, 300), q(-160, 262), q(-196, 356), 'open');
  const N = q(0, 356), J = [596, 470], a = U.ang(J, N), D = Math.hypot(N[0] - J[0], N[1] - J[1]), u = [Math.cos(a * U.D2), Math.sin(a * U.D2)], g = [J[0] - u[0] * 96, J[1] - u[1] * 96];
  H.callipers(C, J, a, D, 118, { k: 1.05, stub: 150, part: 'stub' });
  const o = { at: [40, 1440], scale: 3.7, hide: ['rapier', 'dagger', 'cape'] }, R = U.fit(C, 'duelist', { torso: 0 }, o, { n: g }); BM.litUp(C, () => R.draw(), { dx: 4, dy: 12, rim: '#ffe0a0', k: 1.55 });
  H.callipers(C, J, a, D, 118, { k: 1.05, part: 'legs' }); return C.svg(); };
