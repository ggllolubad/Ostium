'use strict';
// Forfeit (batch du-H, 2026-12-22). A gaming den, one lamp low over the table. The dice have stopped at one and one -> he stands over them and drives the great sword down through the foe's whole stake, purse and deed together, into the board -> the coins jump, the wood splits -> the foe across the table snatches back its hand.
// Anchor: the point in the purse. Layers: den -> foe -> table -> deed, purse -> blade -> coins, dice -> him -> lamp light.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_heavy_sentence', { land: [580, 440] }), L = [600, 110], lit = '#ffd488'; H.gamingDen(C);
  const M = Y.foe(C, [[950, 760], [946, 640], [934, 500], [908, 380], [878, 312]], 0.98, -1, { L, lit, eyes: 'wide', glow: 0.32, rimW: 4.6, seed: 5, head: -12, shadow: false });
  M.cleaver([948, 392], [1052, 400], [1070, 290], -80, 1, 1.1); H.gamingTable(C, 424);
  const P = [486, 508], a = 94, g = [P[0] - Math.cos(a * U.D2) * 212, P[1] - Math.sin(a * U.D2) * 212], k = 1.02; H.deed(C, [664, 484], 1); const pz = w => C.g(`translate(${2 * P[0]},0) scale(-1,1)`, () => H.purse(C, P, 1.1, w)); pz('back'); H.heading(C, g, a, 220, { k, w: 22, part: 'blade' }); pz('front');
  M.arm([876, 402], [806, 456], [752, 352], 'open', true); H.patch(C, [[786, 424], [808, 438], [842, 428]], M.col, 11); H.coinsUp(C, P); H.die(C, [724, 560], 24, -16); H.die(C, [782, 546], 23, 14);
  const o = { at: [286, 450], scale: 1.16, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 22, head: 4, cape: 16 }, o, { n: g, f: [g[0] - Math.cos(a * U.D2) * 44, g[1] - Math.sin(a * U.D2) * 44], feet: { n: [350, 800], f: [150, 800] } });
  H.heading(C, g, a, 220, { k, part: 'hilt' }); K.lit(C, () => R.draw(), { dx: 7, dy: -2, rim: '#ffdc9c' }); H.heading(C, g, a, 220, { k, part: 'hilt' }); H.foreLight(C, R, 'f', ['hand_f']); H.foreLight(C, R, 'n'); H.lampOver(C, [690, 96]); return C.svg(); };
