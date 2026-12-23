'use strict';
// Nightwatch (batch bw-B2, 2026-12-22). A bare hilltop in deep snow over a sleeping village. One sky: the last of the sunset at the left, full night at the right -> all through it he has stood here with his door on its foot before him, both hands on it, and the snow has come up to his knees; a strip of night between him and it
// -> from an iron arm bolted to the door one small horn lantern burns over its top, on his helm, his hands and the boards. Anchor: the lantern. Layers: sky, valley, hill -> him + door (nightShape) -> drift over his shins -> lantern, its light on the boards and the snow.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), Q4 = require('../parts_fix4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_hold_through_the_night', { land: [700, 260] }); const H = B.watchHill(C, { moon: [1000, 112] });
  const LN = [886, 68], FL = [LN[0], LN[1] + 58], DQ = [[688, 122], [802, 138], [806, 536], [686, 556]];
  PV.halo(C, FL, 330, 0.5, '#ff9c3c');
  const R = W.him(C, { torso: 3, head: 0 }, { at: [560, 316], scale: 0.79, feet: { n: [530, 528], f: [588, 530] } }, { n: { to: [662, 262], len: 1.3, bend: 1, grip: 86 }, f: { to: [668, 196], len: 1.3, bend: 1, grip: 86 } });
  Q4.lanternLit(C, () => { R.draw({ near: false }); }, FL, 370, { k: 0.36, rimR: 520 });
  Q4.lanternLit(C, () => { R.top('n', ['upper', 'fore'], true); }, FL, 370, { k: 0.4, rimR: 520 });
  Q4.lanternLit(C, () => X.frontDoor(C, DQ, { th: 22, seed: 6 }), FL, 440, { k: 0.4, d: [-3, 3], rimR: 460 });
  Q4.lanternLit(C, () => { G2.overEdge(C, [668, 194], 0, 0.92); G2.overEdge(C, [667, 266], 0, 0.95); }, FL, 460, { k: 0.5, d: [-3, 2], rimR: 360 });
  Q4.lanternLit(C, () => Q4.ironArm(C, [752, 192], [LN[0], LN[1] - 1]), FL, 300, { k: 0.5, d: [-2, -3], rimR: 300 });
  B.hornLantern(C, LN, 0.94); PV.halo(C, [840, 520], 190, 0.7, '#ffb050');
  // snow to the knees: a drift heaped against him and the door, longer on the lee side
  const top = [[180, 660], [300, 606], [410, 560], [480, 512], [522, 490], [570, 484], [620, 492], [676, 496], [740, 504], [806, 502], [870, 526], [1000, 566], [1130, 620], [1200, 660]]; C.raw(`<path d="${smooth(top, false, 0.9)}L1200,670H180Z" fill="${B.lin(C, [[0, '#9c94bc'], [0.35, '#88a4dc'], [0.68, '#f0c08c'], [0.78, '#a8b0d8'], [1, '#4468b4']], [330, 0, 1080, 0])}"/>`); C.raw(`<path d="${smooth(top.map(p => [p[0], p[1] + 44]), false, 0.9)}L1200,700H180Z" fill="#4c68ac" opacity="0.5" filter="url(#soft)"/>`); B.line(C, top, 5, '#f4f8ff', 0.9);
  for (const q of [[[520, 540], [580, 530], [650, 534]], [[690, 548], [760, 540], [840, 548]], [[440, 576], [520, 566], [610, 572]], [[720, 584], [820, 574], [920, 584]]]) B.line(C, q, 3, '#f0f4ff', 0.5);
  // snow lying on his shoulders, his helm, the door's top
  B.clip(C, 'M560,30H680V74L640,80L586,72L560,60Z', () => W.settle(C, () => R.only(['head']), 9, { seed: 4 })); W.crust(C, [[676, 128], [690, 121], [746, 129], [802, 138]], 9, { seed: 5 });
  return C.svg();
};
