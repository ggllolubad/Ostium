'use strict';
// Black Wax (WE, 2026-12-23). The candle stand before a burnt altar: candles as tall as men, all burning black. The Hexweaver sets both palms to one of them and tips it on the edge of its iron pan -> the black wax standing in its top runs over the lip on to a foe's shoulder -> it creeps down the robe and eats holes in it, and there are stars in the holes.
// Anchor: the wax on the shoulder. Layers: apse, row of candles -> foe -> wax and holes -> candle -> its flame -> her.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), A5 = require('../parts_al5'), G = require('../parts_wo1'), J = require('../parts_wo5'), H = require('../parts_wo2'), H7 = require('../parts_hx7'), { hy } = K;
module.exports = () => { const C = hy.card('w_pyre_black_wax', { land: [740, 250], course: 'void' }), lit = '#dcc4ff';
  J.candleApse(C, { v: [600, 250], row: [[-3.0, 4.6, 1.5], [-3.9, 4.0, 1.9], [-1.95, 4.9, 1.25], [-0.75, 5.0, 1.3], [0.45, 5, 1.2], [2.75, 4.8, 1.5], [3.6, 4.3, 1.8]] });
  // the foe, leaning away, one hand up at the wax
  H.armed(C, { rim: lit }, [936, 250], [1030, 262], [1052, 178], 0.84, -78, { kind: 'axe', L: 92, back: 60, W: 70, side: -1 });
  const M = A5.foeTall(C, [884, 602], 490, { k: 0.8, face: -1, bend: [-6, 2, 14, 30, 42], head: 12, L: [700, 200], lit, glow: 0.2, eyes: 'wide', seed: 6, armN: [[800, 344], [748, 300], { hand: 'open' }] });
  const q = J.greatCandle(C, [470, 590], 432, 80, 31, { black: true, flame: 1.5 });
  // the wax: off the lip, on to the shoulder, down the robe
  const s0 = q.lip, sh = [832, 246];
  J.waxSpill(C, [[[[s0[0] - 26, s0[1] - 6], [s0[0] + 8, s0[1] - 4], [790, 212], [822, 236], [842, 262]], [6, 15, 11, 13, 26]], [[[812, 250], [838, 246], [872, 254]], [8, 17, 6]], [[[834, 254], [838, 300], [832, 350], [838, 396]], [20, 13, 9, 7]], [[[856, 256], [868, 296], [866, 330]], [15, 8, 6]], [[[820, 256], [812, 290], [814, 312]], [12, 6, 5]]], { seed: 6 });
  for (const [x, y, a, b, t, sd] of [[836, 418, 24, 30, 10, 3], [872, 348, 17, 21, -12, 5], [874, 470, 15, 19, 20, 8]]) J.starHole(C, [x, y], a, b, t, { seed: sd });
  // her
  const o = { at: [372, 372], scale: 0.98, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, wf = [556, 292], wn = [520, 352], R = U.fit(C, 'hexweaver', { torso: 22, head: -4, skirt: 14 }, o, { n: wn, f: wf, feet: { n: [246, 556], f: [404, 556] } });
  G.shade(C, 330, 584, 140, 12, 0.6); K.lit(C, () => R.draw(), { dx: 5, dy: 4, rim: lit, solid: 1 });
  H7.flatHand(C, wf, -34, 0.44, 1); H7.flatHand(C, wn, -28, 0.46, 1);
  return C.svg(); void PV; void sh; void M; };
