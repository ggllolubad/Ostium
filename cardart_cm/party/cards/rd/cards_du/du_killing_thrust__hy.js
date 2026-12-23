'use strict';
// Killing Thrust (batch du-F, 2026-12-22). Night outside, a great fire within: a wide doorway full of it. We stand behind the foe. He has met it on the threshold with one straight thrust -> the blade has gone right through -> the last hand of it stands out of the black back toward us, wet; past the hood his face, quite calm. The foe's axe is already falling.
// Anchor: the point. 3D: the foe's back to us, half turned to him at the right; the blade comes out toward us and to the left, so it broadens as it nears. Layers: door, fire -> him -> foe -> point.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), T3 = require('../parts_du3'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('du_killing_thrust', { land: [700, 380] }), L = [820, 260], lit = '#ffb860'; T.fireDoor(C);
  const g = [664, 392], a = U.ang(g, [462, 412]), o = { at: [912, 632], scale: 1.5, mirror: true, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 14, head: -4, cape: 16, sash: 10 }, o, { n: g, f: [1050, 560], feet: { n: [820, 1040], f: [1040, 1040] } }); T.steel(C, g, a, 190, { w: 13, k: 1.7, part: 'blade' }); K.lit(C, () => R.draw(), { dx: 8, dy: 3, rim: '#ffc870' }); T.steel(C, g, a, 100, { k: 1.6, part: 'hilt' }); R.top(['hand_n']);
  W.battleAxe(C, [44, 112], [116, 352], { sd: 1, W: 78 });
  const M = Y.foe(C, [[452, 860], [454, 730], [452, 570], [444, 400], [452, 284]], 1.42, 1, { L, lit, rear: true, seed: 5, head: -14, rimW: 5, glow: 0.24, shadow: false, folds: 6 });
  M.arm([352, 372], [250, 352], [178, 226], 'open');
  T3.thinRun(C, [[470, 436], [476, 520], [468, 604]], 11, 4); T3.thinRun(C, [[448, 440], [440, 490], [446, 536]], 7, 9);
  const t = [212, 524]; T.pointOut(C, [462, 412], t, 14, 25); T.gobs(C, [[214, 552, 9, 1.5, 1.7], [208, 594, 7, 1.5, 1.6], [300, 524, 8, 1.5, 1.6], [306, 570, 6, 1.5, 1.5]]); return C.svg(); };
