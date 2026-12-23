'use strict';
// Deep Winter (new picture, 2026-12-22). The northern chapel stands in snow to its eaves, one pane lit. Before it he has stood so long behind his door that the snow has come up to his belt and lies on his shoulders: he is rooted there -> three foes came over the drifts at him
// -> the cold stopped them in mid-stride, blades up, solid, hung with icicles. Nothing moves. Anchor: the gap between the first foe's blade and the door. Layers: sky, chapel -> far drift -> third, second foe -> drift -> first foe, its lifted knee -> him, door, hands -> near drift to his belt -> a few flakes.
const K = require('../r2kit'), W = require('../parts_bw'), PV = require('../parts_pv'), BM = require('../parts_bm'), B5 = require('../parts_bw5'), B6 = require('../parts_bw6'), G2 = require('../parts_grip'), Q4 = require('../parts_fix4'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_deep_winter', { land: [600, 250], course: 'frost' }), L = [700, 60]; Q4.buriedChapel(C, { x: 330, sl: 300 });
  Q4.snowBank(C, [[-30, 316], [160, 300], [380, 310], [600, 302], [860, 314], [1150, 300]], { top: '#c4d8ea', low: '#6c90b4' });
  const sp = (x, y, k, ln) => [[x, y], [x + ln * 0.25, y - 100 * k], [x + ln * 0.55, y - 196 * k], [x + ln * 0.88, y - 276 * k], [x + ln, y - 312 * k]];
  Q4.frozenFoe(C, sp(70, 470, 0.56, 30), 0.56, 1, { L, seed: 4, head: 4 }, (M, s) => { s ? M.arm([72, 322], [42, 276], [52, 214], 'fist') : M.axe([72, 322], [42, 276], [52, 214], -80, 78, 50, 1, 60); M.arm([112, 332], [150, 366], [184, 336], 'open'); }, [[42, 296, 22, 4], [150, 378, 26, 5], [28, 300, 18, 4]], { d: 7, seed: 4 });
  Q4.frozenFoe(C, sp(228, 520, 0.7, 40), 0.7, 1, { L, seed: 9, head: 0 }, (M, s) => { s ? M.arm([232, 334], [196, 270], [216, 196], 'fist') : M.sword([232, 334], [196, 270], [216, 196], -68, 128, 9); M.arm([282, 346], [330, 388], [366, 350], 'open'); }, [[196, 296, 28, 5], [326, 404, 34, 6], [344, 396, 22, 4]], { d: 8, seed: 7 });
  Q4.snowBank(C, [[-30, 410], [120, 424], [260, 452], [420, 446], [560, 420], [720, 396], [900, 380], [1150, 376]], { top: '#d8e6f2', low: '#5c84ae' });
  // the first: one knee still coming up out of the snow
  { const k = 0.92; BM.foeLeg(C, { rim: '#cfe6fa' }, [430, 480], [544, 484], [552, 548], 8, k); Q4.frozenFoe(C, sp(376, 640, k, 74), k, 1, { L, seed: 12, head: -6 }, (M, s) => { s ? M.arm([404, 372], [372, 292], [416, 214], 'fist') : M.sword([404, 372], [372, 292], [416, 214], -46, 176, 11); M.arm([466, 388], [502, 440], [526, 392], 'open'); }, [[344, 330, 34, 6], [498, 460, 44, 7], [516, 450, 26, 5], [470, 172, 26, 4.4], [500, 142, 34, 5]], { d: 9, seed: 5 }); W.snowOn(C, [452, 170], [528, 92], 8, 4); W.snowOn(C, [222, 152], [262, 82], 6, 3); W.snowOn(C, [58, 132], [112, 128], 7, 5); }
  // him, his door between them: rooted
  const R = W.him(C, { torso: 6, head: 2 }, { at: [884, 384], scale: 0.98, mirror: true, feet: { n: [914, 640], f: [840, 640] }, lit: { rim: '#dcecfa' } }, { n: { to: [756, 214], len: 1.35, bend: 1 }, f: { to: [756, 306], len: 1.3, bend: 1 } });
  Q4.unlit(() => R.farArm()); R.draw({ far: false, near: false });
  const DQ = [[598, 96], [722, 82], [728, 560], [606, 548]]; B5.hisDoor(C, DQ, { edge: 'r', th: [20, 4], kn: 'l', lx: -1, seed: 6 }); W.crust(C, [[594, 96], [660, 86], [724, 80], [744, 86]], 15, { seed: 5 });
  Q4.unlit(() => R.top('n', ['upper', 'fore'])); for (const y of [214, 308]) G2.overEdge(C, [742, y], 180, 1.12);
  for (const [b, d] of [['head', 12]]) B6.clip(C, b === 'head' ? 'M700,20H1000V120H700Z' : 'M800,60H1000V198H800Z', () => W.settle(C, () => R.only([b]), d, { seed: 6 }));
  B6.clip(C, 'M700,60H1000V230H700Z', () => W.settle(C, () => R.top('n', ['upper']), 9, { seed: 6 }));
  for (const [x, y, l, w] of [[872, 392, 30, 5.4]]) W.icicle(C, [x, y], l, w, { seed: x });
  // the drift: heaped on the door, level with his belt
  Q4.snowBank(C, [[-30, 560], [160, 556], [340, 566], [480, 556], [560, 516], [606, 456], [664, 418], [740, 392], [820, 372], [900, 366], [1000, 384], [1150, 372]]); for (const q of [[[640, 470], [740, 440], [880, 420]], [[560, 560], [720, 520], [940, 500]], [[120, 590], [300, 594], [460, 588]], [[880, 460], [980, 450], [1100, 452]]]) { B6.line(C, q, 9, '#7ca0c6', 0.4, 'style="filter:blur(4px)"'); B6.line(C, q.map(e => [e[0], e[1] - 7]), 4, '#ffffff', 0.55); }
  PV.snowFall(C, 26, 5); return C.svg();
};
