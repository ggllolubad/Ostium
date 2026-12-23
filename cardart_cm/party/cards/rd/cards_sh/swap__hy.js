'use strict';
// Swap (SA, 2026-12-22). A flooded cloister at evening, one plank over the water. Bulwark and Duelist change places on it, back to back -> the Duelist (going right) has lifted his sword arm behind him -> the Bulwark (going left, door before him) ducks through under it; their back feet have already passed each other, their wet prints run on past, and the plank sags under both.
// Whole figures. Anchor: the plank (the cam's floor points). Layers: place -> plank, prints -> Duelist -> Bulwark, both arms -> door -> his fingers over its edge.
const K = require('../r2kit'), W = require('../parts_bw'), B5 = require('../parts_bw5'), U = require('../parts_du2'), G = require('../parts_sh1'), { overEdge } = require('../parts_grip'), { hy } = K;
module.exports = () => { const C = hy.card('swap', { land: [560, 240] }), c = G.floodCloister(C), lit = { dx: -6, dy: 5, rim: '#ffd8a0' };
  const top = G.plankOver(C, c, -3.4, 3.4, 0.32, 2.8, 3.3, { mid: 0.05 }), s = 0.68, dx = 668, bx = 500;
  G.wetPrints(C, top, [[-2.1, 0.66], [-1.62, 0.84], [-1.12, 0.66], [-0.64, 0.84]], 1); G.wetPrints(C, top, [[2.26, 0.2], [1.8, 0.4], [1.34, 0.2]], -1, 1.25);
  const yF = top(0.4, 0.86)[1] + 3, yN = top(-0.2, 0.22)[1] + 3, ank = 47 * s, g = [dx - 90, yF - 442 * s - 52];
  const d = U.fit(C, 'duelist', { torso: 9, head: -6, cape: 16, sash: 14 }, { at: [dx, yF - 316 * s], scale: s, hide: ['rapier', 'dagger'] }, { n: g, f: [dx + 92, yF - 452 * s], feet: { n: [dx - 104, yF - ank], f: [dx + 92, yF - ank] }, heel: { n: 14 } });
  U.feetShadow(C, [dx - 96, dx + 100], yF, 0.7);
  U.rapier(C, g, 187, 262, { part: 'blade', k: 0.95 }); K.lit(C, () => d.draw(), { ...lit, solid: 1 }); U.rapier(C, g, 187, 262, { part: 'hilt', k: 0.84 }); d.top(['hand_n']);
  const E = [bx - 158, yN - 400 * s], E2 = [bx - 150, yN - 236 * s];
  const R = W.him(C, { torso: 27, head: -18 }, { at: [bx, yN - 258 * s], scale: s, mirror: true, feet: { n: [bx + 156, yN - 50 * s], f: [bx - 78, yN - 50 * s] }, lit }, { n: { to: [E2[0] + 16, E2[1]], bend: 1, grip: -90, len: 1.35 }, f: { to: [E[0] + 16, E[1]], grip: -90 } });
  R.shadow(yN); G.halo(C, 0.14, () => R.draw());
  const DP = B5.hisDoor(C, [[bx - 262, yN - 478 * s], [bx - 168, yN - 466 * s], [bx - 158, yN - 26], [bx - 252, yN - 18]], { edge: 'r', th: [15, -3], kn: 'l', lx: -1, seed: 4, sk: 0.7, tally: false });
  for (let i = 0; i < 4; i++) G.line(C, [DP(0.24 + i * 0.13, 0.24 + (i % 2) * 0.008), DP(0.245 + i * 0.13, 0.35 - (i % 3) * 0.008)], 3.6, '#ece0c0', 0.95); G.line(C, [DP(0.2, 0.375), DP(0.66, 0.215)], 3.6, '#ece0c0', 0.95);
  overEdge(C, [E[0] + 4, E[1]], 176, 0.8); overEdge(C, [E2[0] + 6, E2[1]], 176, 0.8);
  return C.svg(); };
