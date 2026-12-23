'use strict';
// Gas Pocket (WA, 2026-12-23). A wide gallery of the pits seen from beside the foe. Far down the wagonway, before the lit working, the Pursuivant has shot -> the bolt carries a burning rag -> it flies into the yellow bank of gas that hangs round a foe: at its point the first flash runs out into the gas.
// Anchor: the bolt's point in the gas. Layers: gallery -> him -> gas behind -> foe -> gas at its foot and back -> bolt -> flash.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), G4 = require('../parts_pv4'), V = require('../parts_pv5'), G = require('../parts_wo1'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('w_pits_gas_pocket', { land: [650, 262] }), P = [640, 268];
  G.pits(C, { L: [300, 280], far: [262, 300, 150, 112], gy: 392, seed: 4, yel: 0.2, R: 760, sets: [[168, 352, 404, 214, 13, 0.62], [60, 500, 470, 118, 24, 0.95, [118, 62, 46]]], rails: [[560, 640], [276, 392], 330, 26] });
  const o = { at: [236, 330], scale: 0.52, lit: { dx: 3, dy: 3, rim: '#ffd490' } }, R0 = G4.bowman(C, { torso: 4, thigh_f: -16, thigh_n: 14 }, o, { deg: 1, cant: 40, span: 1.35 }); G.shade(C, 240, 488, 90, 9); R0.put();
  const gas = { body: '#c8a824', shade: '#6c5410', lite: '#ffee8c' }, S = q => smooth(q, true, 0.9);
  A3.gasMass(C, [S([[664, 250], [716, 160], [810, 90], [930, 62], [1060, 90], [1150, 140], [1150, 620], [700, 620], [620, 560], [600, 470], [640, 380]])], { ...gas, seed: 6, thin: 0.4, tear: 60, op: 0.92 });
  const f = [872, 604], L = [640, 270], lit = '#ffd060';
  V.armed(C, [936, 306], [1004, 300], [1022, 210], 0.86, -78, { kind: 'axe', L: 112, side: -1, rim: '#e8b850' });
  const M = A5.foeTall(C, f, 494, { k: 0.86, face: -1, bend: [-10, -6, 6, 26, 34], head: -12, L, lit, glow: 0.2, eyes: 'wide', seed: 5, armN: [[776, 356], [742, 278], { hand: 'open', flip: true }] }); G.sign(C, M, 'brim', { sd: 1 });
  A3.gasMass(C, [S([[610, 520], [680, 488], [770, 520], [850, 540], [960, 516], [1050, 470], [1150, 420], [1150, 640], [600, 640]]), S([[1004, 330], [1060, 280], [1150, 260], [1150, 460], [1040, 440]])], { ...gas, seed: 9, thin: 0.46, tear: 50, op: 0.9 });
  // the bolt: a rag bound behind its head, burning back along the shaft
  const u = [0.998, 0.06]; PV.halo(C, P, 210, 0.8, '#ffb040');
  G.flash(C, [P[0] + 46, P[1] + 2], [[790, 104], [728, 150], [690, 220], [684, 280], [664, 350], [640, 430]], { way: 4 });
  G.line3(C, [[P[0] - 290, P[1] - 18], [P[0] - 150, P[1] - 9]], '#ffd890'); PV.bolt(C, [P[0] + 22, P[1] + 1], u, 190, { w: 13, head: 'heavy' });
  G.fireRag(C, [P[0] - 62, P[1] - 4], 3.4, 34);
  return C.svg(); };
