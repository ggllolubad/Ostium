'use strict';
// Closing Whirl (batch du-F, 2026-12-22). A beech ride in red leaf, low sun down its length. He comes out of the last turn low on one knee-bent leg, one foot still dragging, shoulders thrown back against the hips, rapier low and dagger high; one band of leaves winds up through both points, the cape stands out behind him -> the turn has caught two: one topples away to the left, one to the right, neither has its feet under it.
// Anchor: him, low, inside the ring of leaves. Layers: ride -> far half of the spiral -> foes -> swish -> him -> blades -> near half of the spiral.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), T = require('../parts_du6'), { hy } = K;
module.exports = () => { const C = hy.card('du_closing_whirl', { land: [430, 300] }), L = [430, 260], lit = '#ffd890'; T.autumnAvenue(C); const F0 = B2.F0(C, { L, lit, glow: 0.2 });
  // left: going over backward, opened low across the belly
  BM.foeLeg(C, F0, [250, 470], [292, 536], [350, 582], 4, 0.9);
  const A1 = Y.foe(C, [[312, 508], [276, 462], [226, 398], [180, 320], [156, 264]], 0.86, 1, { L, lit, eyes: 'wide', seed: 5, head: -20, rimW: 4, glow: 0.16, shadow: false }); A1.arm([212, 330], [262, 240], [336, 208], 'open'); A1.arm([176, 344], [96, 380], [44, 330], 'open');
  // right: taller, spun off, opened across the breast; its axe still in its fist
  const A2 = Y.foe(C, [[976, 588], [994, 498], [1024, 404], [1058, 314], [1076, 262]], 0.88, -1, { L, lit, eyes: 'wide', seed: 9, head: -14, rimW: 5, glow: 0.2 }); A2.axe([1066, 366], [1096, 430], [1046, 474], 66, 66, 50, 1, 60); 
  const o = { at: [668, 452], scale: 0.93, mirror: true, hide: ['rapier', 'dagger', 'cape'] }, g = [556, 392], a = 168, tip = [g[0] + Math.cos(a * U.D2) * 266, g[1] + Math.sin(a * U.D2) * 266]; U.feetShadow(C, [540, 900], 594, 1);
  const R = U.fit(C, 'duelist', { torso: -10, head: 8, sash: 70 }, o, { n: g, f: [820, 214], feet: { n: [536, 568], f: [906, 576] }, heel: { f: 44 } }), bb = R.bbox('hand_f'), h = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2], b = 14, tip2 = [h[0] + Math.cos(b * U.D2) * 132, h[1] + Math.sin(b * U.D2) * 132];
  T.leafWind(C, [[930, 178], [880, 146], [770, 120], [620, 118], [470, 158], [392, 226]], { w: 24, n: 40, s: 15, near: [1.05, 0.7], seed: 5, op: 0.3 });
  const sn = R.J('upperarm_n'), sf = R.J('upperarm_f'); T.capeFlare(C, [sn[0] + 34, sn[1] - 22], [sf[0] + 8, sf[1] - 14], [[708, 530], [744, 502], [790, 508], [814, 466], [850, 446], [850, 398], [874, 352], [852, 304]], { lit });
  BM.cut(C, [[232, 430], [262, 452], [306, 462]], 26, [[8, 52, 7], [36, 30, 5]], { seed: 4 }); BM.cut(C, [[984, 266], [1012, 298], [1054, 308]], 24, [[8, 50, 7], [28, 28, 5]], { seed: 6 });
  T.steel(C, g, a, 266, { w: 10, part: 'blade', wet: [0.6, 0.98] }); T.dag(C, h, b, 132, { k: 1.4, wet: [0.6, 0.98] }); K.lit(C, () => R.draw(), { dx: -5, dy: 4, rim: lit }); T.steel(C, g, a, 100, { k: 1.3, part: 'hilt' }); T.rimArm(C, R, ['upperarm_n', 'forearm_n', 'hand_n'], { col: '#ffd890' }); T.rimArm(C, R, ['forearm_f', 'hand_f'], { col: '#ffd890' });
  T.leafWind(C, [[370, 520], [450, 556], [620, 566], [780, 540], [868, 500], [914, 440]], { w: 24, n: 88, s: 18, near: [1, 0.8], seed: 8, op: 0.42 }); return C.svg(); };
