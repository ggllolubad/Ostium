'use strict';
// Answering Steel (batch du-F, 2026-12-22). A walled garden, a wide dry basin with a stone fish. Close. The cleaver came down at him -> his guard has taken it and it is still sliding off the rings -> in the same motion his point has gone on, straight through the wrist that holds it.
// Anchor: the blade through the wrist, hilt and cleaver just under it. Layers: garden, fish -> foe, its forearm -> blade -> cleaver -> him, hilt.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), T3 = require('../parts_du3'), HX = require('../parts_hx'), { hy } = K;
module.exports = () => { const C = hy.card('du_answering_steel', { land: [640, 300] }), L = [700, 60], lit = '#ffe8b8'; T.dryFountain(C, { fish: [226, 136], k: 0.78 });
  const M = Y.foe(C, [[1064, 960], [1060, 760], [1048, 590], [1024, 430], [1008, 344]], 1.42, -1, { L, lit, eyes: 'wide', seed: 5, head: 2, rimW: 5, glow: 0.18, shadow: false });
  const o = { at: [150, 810], scale: 1.74, hide: ['rapier', 'dagger'] }, g = [478, 486], a = -50, P = d => [g[0] + Math.cos(a * U.D2) * d, g[1] + Math.sin(a * U.D2) * d], w = P(244);
  const R = U.fit(C, 'duelist', { torso: 20, head: -6, cape: 20, sash: 10 }, o, { n: g, f: [40, 660], feet: { n: [260, 1300], f: [60, 1300] } });
  // the cleaver, stopped on the rings of his guard; his blade past it, in under the wrist and out above: drawn before the arm, so the arm covers the part inside
  const fist = [w[0] - 78, w[1] - 30], ca = 112, cu = [Math.cos(ca * U.D2), Math.sin(ca * U.D2)]; HX.steelCleaver(C, fist, cu, 1, 1.42 * 1.12, {});
  T.steel(C, g, a, 418, { w: 14, k: 2.0, part: 'blade', wet: [0.56, 0.99] }); M.arm([1016, 480], [862, 430], fist, null); M.grip([fist[0] - cu[0] * 20, fist[1] - cu[1] * 20], ca);
  const i0 = P(205); T3.slit(C, [[i0[0] - 14, i0[1] - 10], [i0[0] + 1, i0[1] - 3], [i0[0] + 17, i0[1] + 7]], 8); T3.thinRun(C, [[i0[0] + 12, i0[1] + 6], [i0[0] + 16, i0[1] + 70], [i0[0] + 12, i0[1] + 136]], 8, 4); T3.thinRun(C, [[i0[0] + 22, i0[1] + 8], [i0[0] + 30, i0[1] + 40], [i0[0] + 28, i0[1] + 74]], 5.5, 7); T.bloodArc(C, P(282), -40, 130, 70, { seed: 5, w: 6 });
  K.lit(C, () => R.draw(), { dx: 7, dy: 5, rim: lit }); T.steel(C, g, a, 100, { k: 2.0, part: 'hilt' }); R.top(['hand_n']); return C.svg(); };
