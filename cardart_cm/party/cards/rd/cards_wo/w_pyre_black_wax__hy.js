'use strict';
// Black Wax (WE, 2026-12-23). The candle stand before a burnt altar: candles as tall as men, all burning black. The Hexweaver sets both palms to one of them and tips it on the edge of its iron pan -> the black wax standing in its top runs over the lip on to a foe's shoulder -> it creeps down the robe and eats holes in it, and there are stars in the holes.
// Anchor: the wax on the shoulder. Layers: apse, row of candles -> foe -> wax and holes -> candle -> its flame -> her.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), A5 = require('../parts_al5'), G = require('../parts_wo1'), J = require('../parts_wo5'), H = require('../parts_wo2'), H7 = require('../parts_hx7'), FX = require('../parts_fxd'), { hy } = K;
module.exports = () => { const C = hy.card('w_pyre_black_wax', { land: [740, 250], course: 'void' }), lit = '#dcc4ff';
  J.candleApse(C, { v: [600, 250], row: [[-3.0, 4.6, 1.5], [-3.9, 4.0, 1.9], [-1.95, 4.9, 1.25], [-0.75, 5.0, 1.3], [0.45, 5, 1.2], [2.75, 4.8, 1.5], [3.6, 4.3, 1.8]] });
  // the foe, leaning away, its free hand thrown down and out
  H.armed(C, { rim: lit }, [878, 250], [972, 262], [1000, 180], 0.84, -76, { kind: 'axe', L: 92, back: 60, W: 70, side: -1 });
  const M = A5.foeTall(C, [830, 602], 490, { k: 0.8, face: -1, bend: [-8, 0, 10, 26, 40], head: 14, L: [700, 200], lit, glow: 0.2, eyes: 'wide', seed: 6, armN: [[752, 372], [700, 424], { hand: 'open' }] });
  // its iron dish, plain to see: the spike it stood on is bare, the candle leans on its lower edge inside the rim
  const dish = FX.pricket(C, [521, 579], 79, { tip: 34, sx: -25 }); dish.back(); let q; G.clip(C, 'M-10,-10H1130V540H640L558,582L470,535L440,500H-10Z', () => { q = J.greatCandle(C, [508, 590], 424, 92, 29, { black: true, flame: 1.5 }); }); dish.front();
  // the wax: out of the cup, over the lip in one thick fall, spread over the shoulder, down the robe in tongues
  J.waxSheet(C, [[664, 172], [684, 190], [714, 204], [738, 226], [748, 250], [742, 272], [733, 296], [730, 322], [734, 346], [743, 348], [748, 322], [756, 310], [764, 338], [768, 386], [776, 424], [792, 426], [797, 396], [798, 346], [808, 328], [818, 348], [822, 392], [834, 390], [838, 344], [847, 308], [860, 288], [862, 266], [846, 252], [818, 246], [792, 234], [774, 210], [752, 188], [728, 174], [700, 164], [676, 162]], [[[[706, 184], [740, 202], [762, 234]], 8], [[[754, 262], [776, 255], [812, 261]], 7], [[[776, 294], [778, 338], [782, 388]], 6], [[[740, 296], [737, 312], [738, 330]], 5], [[[824, 288], [828, 318], [829, 364]], 5]]);
  for (const [x, y, a, b, t, sd] of [[794, 452, 36, 40, 10, 3], [838, 402, 21, 24, -12, 5], [854, 490, 19, 23, 20, 8]]) J.starHole(C, [x, y], a, b, t, { seed: sd });
  // her
  const o = { at: [380, 372], scale: 0.98, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, wf = [590, 294], wn = [544, 372], R = U.fit(C, 'hexweaver', { torso: 22, head: -4, skirt: 14 }, o, { n: wn, f: wf, feet: { n: [246, 556], f: [404, 556] } });
  G.shade(C, 330, 584, 140, 12, 0.6); K.lit(C, () => R.draw(), { dx: 5, dy: 4, rim: lit, solid: 1 });
  J.hxHand(C, wf, -52, 0.36, 1, { arm: -40 }); J.hxHand(C, wn, -44, 0.38, 1, { arm: 8 });
  return C.svg(); void PV; void M; void H7; };
