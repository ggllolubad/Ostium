'use strict';
// Forfeit (batch du-H, 2026-12-22). A gaming den, one lamp low over the table. The dice have stopped at one and one -> he stands over them and drives the great sword down through the foe's whole stake, purse and deed together, into the board -> the coins jump, the wood splits -> the foe across the table snatches back its hand.
// Anchor: the point in the purse. Layers: den -> foe -> table -> deed, purse -> blade -> coins, dice -> him -> lamp light.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_heavy_sentence', { land: [580, 440] }), L = [600, 110], lit = '#ffd488'; H.gamingDen(C);
  const M = Y.foe(C, [[950, 760], [946, 640], [934, 500], [908, 380], [878, 312]], 0.98, -1, { L, lit, eyes: 'wide', glow: 0.32, rimW: 4.6, seed: 5, head: -12, shadow: false });
  M.cleaver([948, 392], [1052, 400], [1070, 290], -80, 1, 1.1); H.gamingTable(C, 424);
  const P = [494, 520], a = 94, g = [P[0] - Math.cos(a * U.D2) * 224, P[1] - Math.sin(a * U.D2) * 224], k = 1.02; H.deed(C, [690, 482], 1); H.stake(C, P, 0.94, 'back'); H.heading(C, g, a, 232, { k, w: 20, part: 'blade' }); H.stake(C, P, 0.94, 'front');
  M.arm([876, 402], [806, 456], [752, 352], 'open', true); H.patch(C, [[786, 424], [808, 438], [842, 428]], M.col, 11); for (const [x, y, R1, t, s] of [[580, 340, 14, 50, 0.6], [606, 396, 16, -28, 0.7], [548, 384, 12, 80, 0.45], [660, 372, 13, 20, 0.5], [640, 440, 14, -50, 0.4]]) H.coin(C, [x, y], R1, t, s); H.die(C, [744, 562], 24, -16); H.die(C, [802, 548], 23, 14);
  const o = { at: [299, 450], scale: 1.16, rot: 2, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 20, head: 4, cape: 16 }, o, { n: g, f: [g[0] - Math.cos(a * U.D2) * 44, g[1] - Math.sin(a * U.D2) * 44], feet: { n: [350, 800], f: [150, 800] } });
  H.twoHand(C, R, { dx: 7, dy: -2, rim: '#ffdc9c' }, () => H.heading(C, g, a, 232, { k, part: 'hilt' })); H.lampOver(C, [690, 96]); return C.svg(); };
