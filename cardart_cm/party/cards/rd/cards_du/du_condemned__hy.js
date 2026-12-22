'use strict';
// Noose (urgent2 2026-12-22): a poacher's wire snare for an ankle. A wood's edge by moonlight. Close to us he crouches behind an oak and knocks in the last peg with a mallet -> a small bright wire loop stands across the deer path, no higher than a boot -> far down the
// moonlit path three armed foes come on, lantern in front, straight toward it. Anchor: the loop on the ground. Nothing hangs, nothing is near a neck.
// Layers: sky, wood -> path -> foes -> grass -> him -> loop, pegs, mallet -> near grass.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_condemned', { land: [690, 220] }), lit = '#d4e8e0', LN = [744, 304]; Y.woodEdge(C, { moon: [880, 104], gy: 330 });
  Y.trodden(C, [[790, 334], [770, 364], [716, 420], [640, 500], [590, 660]], [26, 48, 84, 132, 220]);
  for (const [x, y, w, s] of [[566, 356, 13, 2], [980, 360, 17, 4], [470, 372, 19, 6], [1056, 392, 30, 7]]) Y.oakTrunk(C, x, y, w, { sd: x < 880 ? 1 : -1, seed: s, col: '#26322f' });
  Y.grass(C, [[-10, 690, 344, 352, 150, 16], [770, 1130, 346, 356, 110, 16], [-10, 640, 392, 402, 130, 26], [760, 1130, 396, 408, 90, 26]]);
  // the three, coming on
  PV.halo(C, LN, 170, 0.8, '#ffc870');
  { const M = Y.foe(C, [[852, 382], [850, 350], [846, 316], [838, 286], [832, 270]], 0.29, -1, { L: LN, lit: '#ffd8a0', seed: 7, rimW: 2.4, alw: 2 }); M.axe([856, 292], [878, 304], [880, 282], -84, 44, 26, 1, 40); }
  { const M = Y.foe(C, [[664, 392], [664, 358], [664, 322], [666, 290], [668, 272]], 0.3, 1, { L: LN, lit: '#ffd8a0', seed: 4, rimW: 2.4, alw: 2 }); M.cleaver([650, 294], [628, 310], [630, 284], -96, -1, 1.2); }
  { const M = Y.foe(C, [[764, 412], [764, 370], [762, 328], [756, 288], [750, 268]], 0.36, -1, { L: [720, 340], lit: '#ffd8a0', seed: 5, rimW: 2.8, alw: 2.2 }); M.sword([784, 294], [812, 318], [822, 346], 64, 70, 5); M.arm([742, 296], [716, 312], [696, 300], 'fist'); PV.cageLantern(C, [694, 340], 0.34, 0, { glow: 210 }); X.line(C, [[694, 304], [694, 316]], 3, INK); }
  Y.oakTrunk(C, 40, 600, 74, { sd: 1, seed: 9, col: '#222a28' });
  // him, down on one knee
  const g = [444, 330], h2 = [424, 350], o = { at: [204, 458], scale: 1.16, hide: ['rapier', 'dagger'] }; const R = U.fit(C, 'duelist', { torso: 36, head: -26, cape: 6, sash: 10 }, o, { n: g, f: h2, feet: { n: [318, 610], f: [66, 612] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#d4e8e0' });
  Y.peg(C, [546, 572], 72, -3, 25); Y.peg(C, [752, 566], 66, 6, 23); Y.wireSnare(C, [644, 518], 54, [750, 512]);
  Y.mallet(C, g, [514, 262]); R.top(['hand_f']); R.top(['hand_n']); for (const [x, y, a, b] of [[556, 306, 566, 336], [574, 292, 588, 320], [536, 318, 542, 346]]) X.line(C, [[x, y], [a, b]], 3.4, '#f4ecd0', 0.8);
  Y.grass(C, [[-10, 440, 612, 606, 90, 46], [770, 1130, 612, 604, 90, 44], [560, 770, 616, 614, 26, 20], [440, 560, 614, 612, 14, 22]], { seed: 8 });
  PV.flipCard(C); return C.svg();
};
