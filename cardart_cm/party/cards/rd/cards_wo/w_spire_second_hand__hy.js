'use strict';
// Minute Hand (WD, 2026-12-23). High on the outside of the Stilled Spire at night, the great dial lit from within, seen from beside it. The minute hand stands out level like a branch -> the Duelist is out on its tip, knees bent, blade down and ready -> it will come round to the foe on the balcony under him, who has looked up.
// Anchor: the hand with the man on it. Layers: aurora, far towers -> wall -> dial, hours -> hour hand, minute hand -> him, blade -> foe -> balcony coping.
const K = require('../r2kit'), PV = require('../parts_pv'), A5 = require('../parts_al5'), V = require('../parts_pv5'), U = require('../parts_du2'), W = require('../parts_bw'), V4 = require('../parts_ve4a'), I = require('../parts_wo3'), G = require('../parts_wo1'), D = require('../parts_wo4'), { hy } = K;
module.exports = () => { const C = hy.card('w_spire_second_hand', { land: [560, 330], course: 'frost' }), lit = '#d4fff0';
  D.aurora(C, [-10, -10, 1130, 622], { seed: 9, bands: [[0.36, 0.42, 0.5, 1], [0.6, 0.74, 0.4, 0.8], [0.2, 0.1, 0.3, 0.6]], stars: 120 }); D.farTowers(C, 560, { x0: 760 });
  const R = 392, pl = D.plane3([318, 402], 42, 1500, 60), at = pl.D; D.towerWall(C, at, { x0: -560, x1: 492, y0: -460, y1: 560, R: R * 1.17, seed: 5 });
  PV.halo(C, at(0, 0), 620, 0.5, '#c8fff0'); D.dialFace(C, at, R, { glass: ['#f4fff8', '#8cc8c0'] });
  // both hands on one axle through the middle of the dial: their planes are slid along so that the axle covers the point where the spokes meet
  const tn = Math.tan(42 / 57.2958), ax = z0 => (x, y, z) => at(x + z0 * tn, y, z); D.dialHand(C, ax(12), -34, R * 0.6, 44, { kind: 'hour', z0: 4, z1: 16 }); const h = D.dialHand(C, ax(34), 86, R * 0.99, 40, { z0: 18, z1: 44 }); h.hub(34, 6);
  const top = t => h.Q(t, 0.36); I.hoarOn(C, [top(0.1), top(0.36), top(0.62)], 9, { seed: 3 });
  for (const [t, l] of [[0.14, 40], [0.26, 26], [0.4, 54], [0.55, 34], [0.8, 46]]) { const p = h.Q(t, t > 0.7 ? -0.96 : -0.42); W.icicle(C, p, l, l * 0.1, { seed: t * 50 }); }
  // the foe on the balcony below
  const k = 0.52, F = { L: [420, 420], lit, glow: 0.12, eyes: 'wide', seed: 5 };
  V.armed(C, [716, 548], [774, 540], [784, 484], k, -52, { kind: 'axe', L: 58, side: -1, rim: lit }); A5.foeTall(C, [676, 780], 340, { ...F, k, face: -1, bend: [0, 0, 2, 8, 12], head: -26, shadow: false, armN: [[622, 566], [598, 508], { hand: 'open', flip: true }] });
  D.balcony(C, at, { y: -132, x0: 250, x1: 560, z: 150, seed: 4 });
  // him
  const s = 0.54, bk = top(0.47), fr = h.Q(0.8, 0.94), dx = (bk[0] + fr[0]) / 2 - 479.8, dy = (bk[1] + fr[1]) / 2 - 341.1, g = [566 + dx, 206 + dy], a = 42, R0 = U.fit(C, 'duelist', { torso: 20, head: 14, cape: 44, sash: 30 }, { at: [474 + dx, 222 + dy], scale: s, hide: ['rapier', 'dagger'] }, { n: g, f: [396 + dx, 134 + dy], aimN: a, feet: { n: [bk[0], bk[1] - 45 * s], f: [fr[0] - 4, fr[1] - 42 * s + 7] } });
  G.shade(C, bk[0] + 6, bk[1] + 1, 34, 5, 0.6, '#04060a'); G.shade(C, fr[0] + 6, fr[1] + 4, 32, 5, 0.6, '#04060a');
  V4.bright(C, 1.2, () => K.lit(C, () => R0.draw(), { dx: -4, dy: -3, rim: lit, solid: 1 })); U.rapier(C, g, a, 150, {}); R0.top(['hand_n']);
  for (const [q, w] of [[[[bk[0] - 14, bk[1] + 1], [bk[0] + 34, bk[1] - 1]], 3.4], [[[fr[0] - 14, fr[1] + 1], [fr[0] + 30, fr[1] + 3]], 3.4]]) G.line(C, q, w, '#0a0806', 0.85);
  return C.svg(); };
