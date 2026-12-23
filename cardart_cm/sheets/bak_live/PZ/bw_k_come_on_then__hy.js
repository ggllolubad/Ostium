'use strict';
// War Drum (redrawn 2026-12-22). A bare hill at night, a fire behind. The Bulwark has stood a war drum on the grass and beats it with two sticks -> one stick is on the skin, dust jumping from it, the other is up for the next stroke -> out of the dark the foes turn and come to him, weapons out.
// Anchor: the stick's head on the skin. Layers: hill, fire -> foes -> drum -> sticks -> him, fists.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), O2 = require('../parts_or2'), Y = require('../parts_x2'), BM = require('../parts_bm'), X1 = require('../parts_fix1'), F3 = require('../parts_fix3'), F2 = require('../parts_fix2'), { hy } = K;
module.exports = () => { const C = hy.card('bw_k_come_on_then', { land: [600, 390] }), lit = '#ffc078', L = [790, 380]; X1.fireHill(C, { fire: [740, 420] });
  { const M = Y.foe(C, [[86, 520], [86, 468], [88, 408], [96, 356], [104, 318]], 0.58, 1, { L, lit, glow: 0.12, rimW: 4, eyes: 'wide', seed: 8, head: 0 }); M.sword([66, 356], [30, 410], [34, 340], -84, 96, 9); }
  { const M = Y.foe(C, [[862, 480], [862, 436], [860, 386], [854, 344], [848, 312]], 0.46, -1, { L, lit, glow: 0.12, rimW: 4, eyes: 'wide', seed: 3, head: 0 }); M.sword([836, 344], [810, 386], [806, 342], -96, 74, 7); }
  { const M = Y.foe(C, [[1040, 600], [1044, 530], [1042, 446], [1034, 374], [1024, 316]], 0.78, -1, { L, lit, glow: 0.12, rimW: 4.6, eyes: 'wide', seed: 5, head: 0 }); M.cleaver([992, 380], [956, 478], [930, 430], -112, -1, 1.05); }
  BM.shade(C, 620, 592, 180); BM.shade(C, 330, 604, 190); F3.warDrum(C, [640, 384], 114); X1.drumBeat(C, [630, 376], 114);
  const n = [494, 304], h = [548, 196], R = W.him(C, { torso: 18, head: 0 }, { at: [300, 356], scale: 0.92, feet: { n: [196, 558], f: [350, 562] } }, { n: { to: n, grip: 30, len: 1.4, bend: 1 }, f: { to: h, grip: -52, len: 1.5, bend: 1 } });
  R.shadow(604); K.lit(C, () => R.draw(), { dx: -5, dy: 4, rim: lit }); X1.drumStick(C, [h[0] - 34, h[1] + 56], [h[0] + 66, h[1] - 112], 1.05); R.top('f', ['hand']); X1.drumStick(C, [n[0] - 44, n[1] - 24], [632, 374], 1.1); R.top('n', ['hand']); return C.svg(); };
