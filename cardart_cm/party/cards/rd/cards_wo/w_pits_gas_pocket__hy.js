'use strict';
// Gas Pocket (WA, 2026-12-23). A wide gallery of the pits seen from beside the foe. Far down the wagonway, before the lit working, the Pursuivant has shot -> the bolt carries a burning rag -> it flies into the yellow bank of gas that hangs round a foe: at its point the first flash runs out into the gas.
// Anchor: the bolt's point in the gas. Layers: gallery -> him -> gas behind -> foe -> gas at its foot and back -> bolt -> flash.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), G4 = require('../parts_pv4'), V = require('../parts_pv5'), G = require('../parts_wo1'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('w_pits_gas_pocket', { land: [650, 262] }), P = [640, 268];
  G.pits(C, { L: [300, 280], far: [300, 290, 190, 120], gy: 392, seed: 4, yel: 0.2, R: 760, sets: [[60, 500, 470, 118, 24, 0.95, [118, 62, 46]]], rails: [[560, 640], [276, 392], 330, 26] });
  const o = { at: [236, 330], scale: 0.52, lit: { dx: 3, dy: 3, rim: '#ffd490' } }, R0 = G4.bowman(C, { torso: 4, thigh_f: -16, thigh_n: 14 }, o, { deg: 1, cant: 40, span: 1.35 }); G.shade(C, 240, 488, 90, 9); R0.put();
  const gas = { body: '#c8a824', shade: '#6c5410', lite: '#ffee8c' }, S = q => smooth(q, true, 0.9);
  A3.gasMass(C, [S([[664, 250], [716, 160], [810, 90], [930, 62], [1060, 90], [1150, 140], [1150, 620], [700, 620], [620, 560], [600, 470], [640, 380]])], { ...gas, seed: 6, thin: 0.4, tear: 60, op: 0.92 });
  PV.halo(C, P, 210, 0.8, '#ffb040');
  const f = [872, 604], L = [640, 270], lit = '#ffd060';
  V.armed(C, [936, 306], [1040, 296], [1066, 196], 0.86, -88, { kind: 'axe', L: 112, side: -1, rim: '#e8b850' });
  const M = A5.foeTall(C, f, 494, { k: 0.86, face: -1, bend: [-10, -6, 6, 26, 34], head: -12, L, lit, glow: 0.2, eyes: 'wide', seed: 5, armN: [[782, 372], [786, 276], { hand: 'open', flip: true }] }); G.sign(C, M, 'brim', { sd: 1, hem: false });
  A3.gasMass(C, [S([[610, 520], [680, 488], [770, 520], [850, 540], [960, 516], [1050, 470], [1150, 420], [1150, 640], [600, 640]]), S([[1004, 330], [1060, 280], [1150, 260], [1150, 460], [1040, 440]])], { ...gas, seed: 12, thin: 0.26, tear: 50, op: 1 });
  // the bolt: a rag bound behind its head, burning back along the shaft
  const u = [0.998, 0.06];
  G.flash(C, [P[0] + 46, P[1] + 2], [[790, 104], [728, 150], [690, 220], [684, 280], [664, 350], [640, 430]], { way: 4 });
  const Bt = d => [P[0] + 22 - u[0] * d, P[1] + 1 - u[1] * d]; PV.bolt(C, Bt(0), u, 226, { w: 12, head: 'heavy', vane: '#e8dcb8' });
  { const q = Bt(66); A2.tornFire(C, [A2.tongue([q[0] + 6, q[1] - 6], 204, 104, 17, 18, 3), A2.tongue([q[0] - 6, q[1] - 8], 222, 88, 16, 20, 4), A2.tongue([q[0] + 12, q[1] - 8], 242, 62, 13, 16, 5), A2.tongue([q[0] - 8, q[1] + 5], 184, 50, 7, 10, 6)], [], { seed: 5, warp: 12, r: [3, 6, 11], eat: 0, glow: 0.7 }); }
  // the rag: three turns bound tight behind the head, one loose end
  { const w = (d, h) => { const q = Bt(d); return [q[0] - u[1] * h, q[1] + u[0] * h]; }; C.raw(`<path d="${smooth([w(82, 6), w(98, 16), w(106, 26), w(94, 24), w(84, 14)], true, 0.5)}" fill="#6a3c1c" stroke="#120906" stroke-width="3.6"/>`); for (const d of [86, 74, 62, 51]) C.raw(`<path d="${smooth([w(d + 8, -11), w(d - 4, -13), w(d - 7, 0), w(d - 4, 13), w(d + 8, 11), w(d + 5, 0)], true, 0.7)}" fill="${d % 4 ? '#8a5228' : '#74431f'}" stroke="#120906" stroke-width="3.6"/>`); for (const d of [84, 72, 60]) G.line(C, [w(d, -9), w(d - 4, 0), w(d - 2, 8)], 2, '#ffce80', 0.8); }
  return C.svg(); };
