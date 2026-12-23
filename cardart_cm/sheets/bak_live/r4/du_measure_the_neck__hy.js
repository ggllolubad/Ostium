'use strict';
// Measure the Neck (batch du-H, 2026-12-22). A long gallery of arches in the sun. Near and huge his gloved fist holds up a pair of brass callipers -> far down the gallery an armed foe has stopped -> from here its neck sits exactly between the two points.
// Nothing is near the foe: the points are held before our eye. Anchor: the gap between the points. Layers: gallery -> foe -> stub, fist -> legs.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_measure_the_neck', { land: [650, 250] }), L = [400, 200], lit = '#ffe8b8'; H.archGallery(C, { vp: [630, 194] });
  const k = 0.6, q = (x, y) => [636 + x * k, 424 - y * k], M = Y.foe(C, [q(8, 0), q(8, 110), q(6, 220), q(0, 320), q(-2, 374)], k, -1, { L, lit, eyes: 'wide', glow: 0.24, rimW: 4, seed: 5, head: 0 });
  M.axe(q(52, 300), q(196, 264), q(236, 366), -80, 62, 50, 1, 66); M.arm(q(-50, 300), q(-176, 250), q(-232, 340), 'open');
  const N = q(-2, 372), g = [608, 488], a = U.ang(g, N), u = [Math.cos(a * U.D2), Math.sin(a * U.D2)], J = [g[0] + u[0] * 108, g[1] + u[1] * 108], D = Math.hypot(N[0] - J[0], N[1] - J[1]);
  const o = { at: [166, 1008], scale: 2.6, rot: 2, hide: ['rapier', 'dagger', 'cape', 'upperarm_f', 'forearm_f', 'hand_f'] }, ps = H.aimHand(C, { torso: 0, head: 2 }, o, { n: g }, a), R = U.fit(C, 'duelist', ps, o, { n: g }); const lo = { dx: 4, dy: 10, rim: '#ffe0a0', k: 1.5 }; BM.litUp(C, () => R.draw(), lo); H.callipers(C, J, a, D, 84, { k: 1.15, stub: 192, part: 'stub' }); BM.litUp(C, () => H.foreLight(C, R, 'n', ['hand_n']), { dx: 0, dy: 0, k: 1.5 });
  H.callipers(C, J, a, D, 84, { k: 1, part: 'legs' }); return C.svg(); };
