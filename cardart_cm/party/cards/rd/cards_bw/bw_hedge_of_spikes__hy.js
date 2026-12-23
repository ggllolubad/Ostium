'use strict';
// Palisade (batch bw-B, third round 2026-12-22). A war camp at dusk. Right across the front runs a hedge of sharpened stakes, breast high, their fresh-cut points bright against the sky, slanting out to the left where the foe will come from -> behind it the company stands upright, weapons up -> at its open end he drives the last one, still blunt: the mace is over his head in both hands, on its way down. His door leans on a water cask.
// Anchor: the bruised head of the last stake under the lifted mace. Layers: camp -> company -> hedge, back row and front -> cask, door -> last stake -> him -> mace, chips of the last blow.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), Y = require('../parts_x2'), U = require('../parts_du2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), O2 = require('../parts_or2'), E4 = require('../parts_el4'), B = require('../parts_bw6'), V = require('../parts_lvb'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_hedge_of_spikes', { land: [716, 320] }), lit = '#ffd8a0'; B.fieldCamp(C);
  const o = O2.orac(C, 'oracle', { torso: -8, head: -4 }, { at: [494, 334], scale: 0.8, mirror: true }, { n: [446, 206], f: [452, 240] }); BM.litUp(C, () => o.draw(), { dx: 5, dy: 4, rim: lit, k: 1.25 }); B2.pole(C, [452, 560], [440, 44], 11, { brk: false, col: '#6a4a30' }); B.body(C, B.S([[429, 50], [428, 32], [440, 18], [452, 32], [451, 50]]), { col: '#b8903c', dark: '#3a2408', lite: '#fff2b8', w: 4, r: 5 }); o.hand('n');
  const d = BM.duel(C, { torso: 3, head: -2, cape: 2 }, { at: [340, 316], scale: 0.8, mirror: true }, { n: [274, 214], f: [300, 250] }, { lit, dx: 5 }); d.put(); const g = d.fist('n'); U.rapier(C, g, -112, 170, {}); d.top(['hand_n']);
  const b = BM.bill(C, [118, 600], [92, 36], { side: -1, k: 0.8, hk: 1.2 }), P = BM.man(C, { at: [192, 330], scale: 0.8, mirror: true, pose: { torso: 0, head: 0 }, bill: b, n: [108, 246], f: [99, 184], lit, dx: 5, noBill: true }); P.putWith(b);
  [[24, 552], [128, 548], [232, 552], [338, 548], [444, 552], [548, 548]].forEach(([x, y], i) => B.sharpStake(C, [x + 40, y], [x - 78 - (i % 3) * 6, 296 - (i % 2) * 16], 12, { seed: i + 11, col: '#52382c' }));
  [[-10, 590], [94, 596], [200, 590], [304, 597], [410, 591], [514, 596], [616, 590]].forEach(([x, y], i) => B.sharpStake(C, [x + 48, y], [x - 94 + (i % 3) * 7, 256 + (i * 37 % 30)], 17, { seed: i + 3 }));
  E4.cask(C, [1072, 592], 132, 50, { lite: '#ffd8a0' }); X.frontDoor(C, [[1004, 214], [1086, 236], [1060, 588], [964, 588]], { th: 15, seed: 6, col: '#7a5638' });
  B.sharpStake(C, [812, 596], [712, 318], 19, { seed: 21, blunt: true });
  const R = W.him(C, { torso: 2, head: -2 }, { at: [900, 390], scale: 0.82, mirror: true, feet: { n: [958, 572], f: [836, 576] }, lit: { dx: -5, dy: 4, rim: lit } }, { n: { to: [946, 92], mace: true, grip: 192, len: 1.35, bend: -1, maxBend: 150 }, f: { to: [868, 76], len: 1.35, bend: 1, grip: 192 } });
  R.shadow(608); V.calm(C, () => R.draw()); { const a = Math.atan2(R.maceHead_n[1] - 92, R.maceHead_n[0] - 946) / V.D2; V.haftThrough(C, [946, 92], a, Math.hypot(R.maceHead_n[1] - 92, R.maceHead_n[0] - 946) - 20, 58, 10, { col: '#5c4434', dark: '#140c08', lite: '#e0b888' }); } V.top(C, R, 'f', ['hand']); V.top(C, R, 'n', ['hand']); B.maceOver(C, R, 1.0, { lit });
  W.chips(C, [712, 312], 200, 7, { spread: 150, R: 78, seed: 5, cols: ['#ffe0ac', '#c89058', '#8a5c38'] });
  return C.svg();
};
