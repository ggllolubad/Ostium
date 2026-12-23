'use strict';
// Plague Fleas (SE, 2026-12-23). A lane between the mounds of the Hollow Barrow, moonlight. A rat-catcher has come up and swings his pole over the Billman, dead rats hung on it by their tails -> he shakes it: a dark dust of fleas falls out of their fur -> the Billman ducks under it, one arm over his head, the other hand dragging his collar shut; they are on him already.
// Close. Anchor: the pole over his head. Layers: lane -> rat-catcher -> him, collar -> pole, rats, fists -> dust -> single fleas.
const K = require('../r2kit'), BM = require('../parts_bm'), A5 = require('../parts_al5'), X = require('../parts_sh4'), { W2, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('t_barrow_fleas', { land: [420, 300], course: 'toxin' }), lit = '#d8f0d0'; X.burialLane(C);
  const butt = [1100, 316], tip = [120, 40], P = t => X.lerp(butt, tip, t), u = [-0.965, -0.264], k = 1.18;
  const F0 = { col: '#0c0908', rim: '#c8dcc0' }, g2 = P(0.4), g1 = P(0.2); A5.foeArm(C, F0, [960, 370], [812, 396], g2, k, { hand: null, lw: 4 });
  const F = A5.foeTall(C, [1000, 930], 800, { k, face: -1, bend: [0, 0, 0, 6, 0], head: -6, L: [560, 200], lit, eyes: 'wide', seed: 6, shadow: false, glow: 0.08 });
  const M = BM.man(C, { at: [352, 740], scale: 1.32, noBill: true, pose: { torso: 10, head: 14 }, n: [476, 500], f: [560, 318], el: { f: 1 }, lit, dx: -5 }); X.halo(C, 0.3, () => X.dimmed(C, 1.28, () => M.put()));
  X.el(C, 568, 434, 11, 12, '#2a1a10', 1, X.lb(C, 2));
  X.cowlUp(C, [[402, 446], [426, 424], [458, 430], [492, 446], [526, 456]], [[536, 480], [528, 520], [496, 548], [436, 552], [394, 520], [390, 480]], [480, 504]); X.dimmed(C, 1.2, () => M.over(["arm_n", "fist_n"]));
  X.ratPole(C, butt, tip, [[0.63, 0.54, -4], [0.73, 0.76, 6], [0.845, 0.6, -5], [0.955, 0.76, 4]]);
  PV.gripFist(C, g2, u, k, { ...F0, op: 0.95, lw: 3 }); A5.foeArm(C, F0, F.at(24.4, 0.1), [896, 446], g1, k, { hand: null, lw: 4 }); PV.gripFist(C, g1, u, k, { ...F0, op: 0.95, lw: 3 });
  X.fleaDust(C, P(0.97), P(0.5), 560, 420, { seed: 5, clear: [[508, 430, 34]] });
  for (const [x, y, a, z] of [[300, 330, 40, 34], [552, 372, 160, 40], [236, 474, 80, 30], [642, 462, 120, 36], [396, 520, 20, 30], [690, 330, -20, 28]]) X.flea(C, [x, y], a, z);
  void W2; return C.svg(); };
