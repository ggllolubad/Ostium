'use strict';
// Palisade (batch bw-B2, 2026-12-22). A war camp at dusk. Right across the front runs a hedge of sharpened stakes, slanting up and out to the left where the foe will come from -> behind it the company stands upright and ready -> at its right end he drives the last stake, its head still blunt, two-handed with the mace. His door stands by. Anchor: mace head on the stake's head.
// Light: the fire and the sunset, left. Layers: camp -> company -> hedge -> his door -> last stake -> him -> mace, chips.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), U = require('../parts_du2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), O2 = require('../parts_or2'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_hedge_of_spikes', { land: [700, 330] }), lit = '#ffd8a0'; B.fieldCamp(C);
  const o = O2.orac(C, 'oracle', { torso: -8, head: -4 }, { at: [494, 330], scale: 0.8, mirror: true }, { n: [452, 250], f: [446, 300] }); BM.litUp(C, () => o.draw(), { dx: 5, dy: 4, rim: lit, k: 1.25 });
  const d = BM.duel(C, { torso: 3, head: -2, cape: 2 }, { at: [340, 316], scale: 0.8, mirror: true }, { n: [274, 232], f: [294, 306] }, { lit, dx: 5 }); d.put(); const g = d.fist('n'); U.rapier(C, g, -112, 176, {}); d.top(['hand_n']);
  const b = BM.bill(C, [118, 600], [92, 36], { side: -1, k: 0.8, hk: 1.2 }), P = BM.man(C, { at: [192, 330], scale: 0.8, mirror: true, pose: { torso: 0, head: 0 }, bill: b, n: [111, 300], f: [101, 214], lit, dx: 5, noBill: true }); P.putWith(b);
  // the hedge, back row then front
  [[24, 556], [128, 552], [232, 556], [338, 552], [444, 556], [548, 552]].forEach(([x, y], i) => B.sharpStake(C, [x + 26, y], [x - 62 - (i % 3) * 6, 392 - (i % 2) * 14], 12, { seed: i + 11, col: '#52382c' }));
  [[-10, 590], [94, 596], [200, 590], [304, 597], [410, 591], [514, 596], [616, 590]].forEach(([x, y], i) => B.sharpStake(C, [x + 34, y], [x - 78 + (i % 3) * 7, 372 + (i * 37 % 26)], 16, { seed: i + 3 }));
  X.frontDoor(C, [[1010, 206], [1096, 222], [1108, 570], [1014, 584]], { th: 16, seed: 6, col: '#7a5638' });
  B.sharpStake(C, [772, 592], [690, 342], 18, { seed: 21, blunt: true });
  const R = W.him(C, { torso: 10, head: 6 }, { at: [906, 338], scale: 0.88, mirror: true, feet: { n: [968, 556], f: [852, 562] }, lit: { dx: -5, dy: 4, rim: lit } }, { n: { to: [880, 258], mace: true, grip: 162, len: 1.25, bend: 1, maxBend: 110 }, f: { to: [820, 278], len: 1.3, bend: -1, grip: 162 } });
  R.shadow(600); R.draw(); R.top('n', ['mace'], true); R.top('f', ['hand'], true); R.top('n', ['fore', 'hand'], true); B.maceOver(C, R, 1.0, { lit });
  W.chips(C, [694, 338], 200, 9, { spread: 150, R: 84, seed: 5, cols: ['#ffe0ac', '#c89058', '#8a5c38'] });
  return C.svg();
};
