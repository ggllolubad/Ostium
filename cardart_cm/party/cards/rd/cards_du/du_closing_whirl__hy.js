'use strict';
// Closing Whirl (batch du-F, 2026-12-22). A beech ride in red leaf, low sun down its length. He comes out of the last turn low on one knee-bent leg, both blades flung wide, cape and leaves still going round him -> the turn has caught two: one topples away to the left, one to the right, neither has its feet under it.
// Anchor: him, low, inside the ring of leaves. Layers: ride -> far half of the whirl -> foes -> swish -> him -> blades -> near half of the whirl.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), W = require('../parts_bw'), T = require('../parts_du6'), { hy } = K;
module.exports = () => { const C = hy.card('du_closing_whirl', { land: [430, 300] }), L = [430, 260], lit = '#ffd890', c = [650, 0]; T.autumnAvenue(C);
  const turns = [[556, 262, 40], [452, 236, 44], [330, 250, 60], [226, 214, 50]]; T.whirl(C, c, turns, 'back', { seed: 5, n: 40, s: 16 });
  const F0 = B2.F0(C, { L, lit, glow: 0.2 });
  W.sword(C, [262, 96], [330, 22], { w: 11 });
  // left: going over backward, one boot in the air
  BM.foeLeg(C, F0, [280, 460], [316, 532], [376, 580], 4, 0.9);
  const A1 = Y.foe(C, [[330, 504], [290, 456], [232, 394], [182, 318], [156, 262]], 0.86, 1, { L, lit, eyes: 'wide', seed: 5, head: -20, rimW: 4, glow: 0.16, shadow: false }); A1.arm([214, 330], [262, 238], [336, 206], 'open'); A1.arm([176, 344], [96, 380], [44, 330], 'open'); 
  BM.cut(C, [[214, 330], [236, 372], [282, 398]], 24, [[8, 50, 8], [34, 34, 6]], { seed: 4 });
  // right
  BM.foeLeg(C, F0, [986, 520], [962, 566], [924, 596], 170, 0.86); 
  const A2 = Y.foe(C, [[956, 556], [974, 484], [1002, 404], [1030, 328], [1044, 274]], 0.8, -1, { L, lit, eyes: 'wide', seed: 9, head: -18, rimW: 4, glow: 0.16 }); A2.arm([1006, 338], [946, 296], [914, 214], 'open'); A2.arm([1050, 346], [1094, 420], [1078, 494], 'open'); BM.cut(C, [[978, 382], [1002, 408], [1034, 412]], 22, [[10, 44, 7]], { seed: 6 });
  const arc = Array.from({ length: 17 }, (_, i) => { const t = (-20 + i * 12.6) * U.D2; return [c[0] + Math.cos(t) * 330, 392 + Math.sin(t) * 74]; }); B2.trail(C, arc, 40, { op: 0.75, side: -1, pw: 0.8 });
  const o = { at: [668, 470], scale: 0.92, mirror: true, hide: ['rapier', 'dagger', 'cape'] }, g = [512, 398]; U.feetShadow(C, [560, 880], 594, 1);
  const R = U.fit(C, 'duelist', { torso: 30, head: -12, cape: 40, sash: 66 }, o, { n: g, f: [816, 352], feet: { n: [556, 572], f: [868, 574] }, heel: { f: 30 } }), bb = R.bbox('hand_f'), h = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2];
  T.capeSwirl(C, [[590, 296], [668, 226], [790, 206], [894, 270], [926, 372], [872, 462], [760, 520]], [[610, 330], [690, 290], [770, 286], [828, 324], [838, 380], [800, 430], [748, 470]], { lit });
  T.steel(C, g, 186, 232, { w: 10, part: 'blade', wet: [0.62, 0.98] }); T.dag(C, h, -8, 120, { k: 1.4, wet: [0.5, 0.95] }); K.lit(C, () => R.draw(), { dx: -5, dy: 4, rim: lit }); T.steel(C, g, 186, 100, { k: 1.3, part: 'hilt' }); R.top(['hand_n', 'hand_f']);
  T.whirl(C, c, turns.slice(0, 2), 'front', { seed: 8, n: 24, s: 16 }); return C.svg(); };
