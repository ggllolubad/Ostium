'use strict';
// Knotwork (or_reading_the_knots, or-b2 redraw, 2026-12-22). A net loft over a harbour. The Augur ties one knot small, in a short length of twine between her fingers -> the same knot, huge, works itself shut round the foe's great sword -> it stares at a blade it can no longer use. No cord touches the foe and none leads to it.
// Anchor: the knot on the sword. Layers: loft, nets -> foe -> knot's back, sword, knot's front -> her -> twine, hands.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W3 = require('../parts_bw3'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), A3 = require('../parts_al3'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_reading_the_knots', { land: [420, 210] }), L = [570, 180], lit = '#e8ecdc'; const c = N.netLoft(C); N.netSwag(C, [-30, 60], [330, 96], 150, { seed: 4 }); N.netSwag(C, [760, 96], [1150, 40], 170, { seed: 6 });
  const M = Y.foe(C, [[170, 740], [172, 620], [176, 500], [184, 390], [196, 320]], 1.16, 1, { L, lit, eyes: 'wide', seed: 5, head: -4, rimW: 4, glow: 0.12 });
  const a = -58, g = [324, 408], u = [Math.cos(a / 57.3), Math.sin(a / 57.3)], kp = [g[0] + u[0] * 212, g[1] + u[1] * 212];
  M.arm([124, 420], [150, 540], [286, 462], null); PV.halo(C, kp, 190, 0.5, '#d8b0ff'); W3.longSword(C, g, a, 430, { w: 26, lit: '#f8faf4', grip: 84 }); N.bladeTurns(C, kp, a, [-122, -95, 86, 113], 33, 25); N.reefKnot(C, kp, a + 90, 92, { w: 0.27, ends: [1.62, 1.16, 1.16, 1.62] }); { const Q = N.fr(kp, a + 90, 92); for (const [x, y, d] of [[-1.62, -0.26, 180], [-1.16, 0.26, 180], [1.16, -0.26, 0], [1.62, 0.26, 0]]) U.frayed(C, Q(x, y), a + 90 + d, 24, 9, 3, '#f0d8a0'); } M.grip([g[0] - u[0] * 44, g[1] - u[1] * 44], a, 1.0); M.arm([250, 420], [350, 500], [340, 424], null); M.grip([g[0] - u[0] * 8, g[1] - u[1] * 8], a, 1.05);
  const o = { at: [850, 566], scale: 1.42, mirror: true, hide: ['hand_n'] }, wf = [588, 452], wn = [772, 424], R = O.orac(C, 'oracle_augur', { torso: 8, head: 10 }, o, { n: wn, f: wf }); K.lit(C, () => R.draw(), { dx: 7, dy: 5, rim: lit });
  // the same knot, small, in a hand's length of twine
  const m = [664, 368], kk = 0.46, hand = (w, tp, a2, sd, sk) => { const t = A3.gloveHand(C, [0, 0], a2, kk, { side: sd, fg: A3.PINCH }).P(170, -38), at = [tp[0] - t[0], tp[1] - t[1]]; return { at, draw: () => A3.gloveHand(C, at, a2, kk, { sk, side: sd, fg: A3.PINCH }).draw() }; };
  PV.halo(C, m, 100, 0.6, '#d8b0ff'); N.reefKnot(C, m, 4, 30, { w: 0.3, ends: [1.9, 1.7, 1.9, 1.7] }); const F1 = hand(wf, [606, 366], -66, 1, '#a08a74'), F2 = hand(wn, [724, 372], 206, -1, '#b8a088'); N.LOG('kn ' + JSON.stringify([F1.at, F2.at, R.J('forearm_n'), R.F.J('forearm_n')].map(e => e.map(Math.round))));
  N.cuffHand(C, R.F.J('forearm_n'), F1.at, 21, F1.draw, { lite: '#d8d0c0' }); N.cuffHand(C, R.J('forearm_n'), F2.at, 23, F2.draw, { lite: '#d8d0c0' });
  return C.svg();
};
