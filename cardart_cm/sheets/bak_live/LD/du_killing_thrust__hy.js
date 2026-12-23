'use strict';
// Killing Thrust (batch du-F, 2026-12-22). Night outside, a great fire within: a wide doorway full of it. We stand behind the foe. He has met it on the threshold with one straight thrust -> the blade has gone right through -> the last hand of it stands out of the black back toward us, wet; past the hood his face, quite calm. The foe's axe is already falling.
// Anchor: the point. 3D: the foe's back to us, half turned to him at the right; the blade comes out toward us and to the left, so it broadens as it nears. Layers: door, fire -> him -> foe -> point.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), T3 = require('../parts_du3'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('du_killing_thrust', { land: [700, 380] }), L = [820, 260], lit = '#ffb860'; T.fireDoor(C);
  // the blade is one straight line from guard to point: drawn whole, the foe over it, then its far half again, clipped where it leaves the back
  const g = [676, 372], a = 166, Ln = 520, o = { at: [922, 632], scale: 1.5, mirror: true, hide: ['rapier', 'dagger'] }, u = [Math.cos(a * U.D2), Math.sin(a * U.D2)], P = d => [g[0] + u[0] * d, g[1] + u[1] * d], R = U.fit(C, 'duelist', { torso: 14, head: -4, cape: 16, sash: 10 }, o, { n: g, f: [1056, 560], feet: { n: [830, 1040], f: [1050, 1040] } });
  T.steel(C, g, a, Ln, { w: 17, k: 1.7, part: 'blade' }); K.lit(C, () => R.draw(), { dx: 8, dy: 3, rim: '#ffc870' }); T.steel(C, g, a, 100, { k: 1.6, part: 'hilt' }); T.rimArm(C, R, ['upperarm_n', 'forearm_n', 'hand_n'], { col: '#ffc870' });
  W.battleAxe(C, [44, 112], [116, 352], { sd: 1, W: 78 });
  const M = Y.foe(C, [[452, 860], [454, 730], [452, 570], [444, 400], [452, 284]], 1.42, 1, { L, lit, rear: true, seed: 5, head: -14, rimW: 5, glow: 0.24, shadow: false, folds: 6 });
  M.arm([352, 372], [250, 352], [178, 226], 'open');
  const x = 226, w = P(x), Q = (d, y) => [g[0] + u[0] * d - u[1] * y, g[1] + u[1] * d + u[0] * y]; T3.thinRun(C, [[w[0] + 2, w[1] + 14], [w[0] + 8, w[1] + 90], [w[0] + 2, w[1] + 176]], 9, 4); T3.thinRun(C, [[w[0] - 16, w[1] + 18], [w[0] - 22, w[1] + 60], [w[0] - 18, w[1] + 104]], 6, 9);
  T.clothMouth(C, Q, x, 17); const id = 'kt' + C.id_(); C.def(`<clipPath id="${id}"><path d="M${Q(x, -60)}L${Q(x, 60)}L${Q(700, 60)}L${Q(700, -60)}Z"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); T.steel(C, g, a, Ln, { w: 17, k: 1.7, part: 'blade' }); T.smearOut(C, Q, d => 17 * (1 - 0.55 * (d - 27) / (Ln - 71)), x, x + 190, 5); C.raw('</g>'); T.clothMouth(C, Q, x, 17, 'front');
  T.gobs(C, [[P(x + 176)[0], P(x + 176)[1] + 30, 5, 1.57, 1.9], [P(x + 180)[0], P(x + 180)[1] + 68, 3.8, 1.57, 1.8]]); return C.svg(); };
