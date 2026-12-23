'use strict';
// Shield Rim (batch bw-A, 2026-12-22; restaged the same day). A camp at night, close. An axe was on its way down -> he has swung his door up level, both fists in the straps on its inner side, and drives its steel-shod end into the arm that holds the axe -> the forearm stops dead, the fingers fly open, the axe goes on without them.
// We stand on his side of the door: its ledges and straps face us, never its hinges or its ring. Anchor: the rim in the sleeve. Layers: camp, fires -> foe -> axe -> its arm -> door, rim -> straps -> his far arm -> him -> his near arm -> blood.
const K = require('../r2kit'), V = require('../parts_lvb'), BM = require('../parts_bm'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), Y = require('../parts_x2'), OE = require('../parts_grip'), Z = require('../parts_bw5'), F2 = require('../parts_fix2'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_shield_rim', { land: [850, 270] }), L = [930, 90], rim = '#ffc88c'; Z.nightCamp(C, {}); C.raw('<path d="M-20,470L240,452L620,440L980,446L1140,460V640H-20Z" fill="#140e0b" filter="url(#soft)"/>'); for (let i = 0; i < 24; i++) { const x = 6 + i * 47 + (i * 37 % 19), y = 470 - (i * 29 % 23); X.line(C, [[x, 640], [x + 5, 560], [x + 9, y]], 13, '#090605'); X.line(C, [[x + 6, 620], [x + 11, 560], [x + 14, y + 8]], 1.8, '#6a4024', 0.5); } PV.halo(C, [960, 300], 340, 0.8, '#d07434');
  const F = Y.foe(C, [[1096, 780], [1088, 640], [1068, 500], [1034, 366], [1008, 296]], 1.24, -1, { L, lit: rim, eyes: 'wide', seed: 7, head: -14, rimW: 5, glow: 0.2, shadow: false, ak: 0.82 });
  C.g('scale(1.9)', C2 => W.battleAxe(C2, [340, 56], [262, 22], { sd: -1, W: 40 }));
  // its axe arm: shoulder, elbow, and a forearm that has folded over the rim where there is no joint
  F.arm([896, 404], [874, 296], [800, 206], 'open'); F.arm([1050, 448], [922, 452], [886, 344], null); C.raw(`<path d="M868,316L908,318L914,376L872,378Z" fill="${F.col}"/><path d="M906,322L926,350L952,328L996,420L960,436L926,420L912,376Z" fill="${F.col}"/>`); X.line(C, [[908, 312], [911, 346], [922, 380], [946, 398], [976, 402]], 3.4, rim, 0.8);
  C.raw(`<path d="M904,286L934,316L962,346L946,366L912,352Z" fill="${F.col}"/>`);
  // the door, level, head first; its inner side to us
  const q = [[832, 462], [820, 284], [250, 326], [250, 520]], P = Z.hisDoor(C, q, { edge: 'r', th: [-10, -30], back: true, lx: 1, sk: 1.2, tally: false });
  X.body(C, F2.PL([[800, 252], [842, 248], [858, 464], [818, 470]]), { col: '#a4acb2', dark: '#22262b', lite: '#fff4dc', w: 7, r: 9, sh: [-6, 4], kl: 0.9 }); X.line(C, [[840, 252], [855, 462]], 5, '#ffffff', 0.9); for (const t of [0.12, 0.5, 0.88]) PV.rivet(C, F2.L2([818, 254], [836, 464], t), 6.4, '#d0d4d6');
  const gn = [424, 456], gf = [588, 336]; const straps = () => { for (const g of [gf, gn]) OE.strapGrip(C, [g[0] + 1, g[1] - 2], 94, 1.25); };
  const R = W.him(C, { torso: 20, head: -10 }, { at: [176, 560], scale: 1.16, feet: { n: [40, 860], f: [280, 860] }, lit: { rim: '#ffd0a0' } }, { n: { to: gn, len: 1.45, bend: 1, grip: 94 }, f: { to: gf, len: 1.75, bend: -1, grip: 94 } });
  V.calm(C, () => R.draw()); straps(); V.top(C, R, 'f', ['hand']); V.top(C, R, 'n', ['hand']);
  // the rim has gone into the sleeve: cloth stands up round it in hard folds and laps over the steel; the blood starts there
  for (const [y, h, d] of [[284, 26, 14], [322, 19, 9], [358, 22, 12]]) { const x = 844 + (y - 250) * 0.072; C.raw(`<path d="M${x + 16},${y - h}C${x - d * 0.2},${y - h * 0.9} ${x - d},${y - h * 0.3} ${x - d * 0.8},${y + 2}C${x - d * 0.4},${y + h * 0.6} ${x + 4},${y + h * 0.9} ${x + 16},${y + h}Z" fill="${F.col}"/>`); X.line(C, [[x + 12, y - h * 0.96], [x - d * 0.7, y - h * 0.4], [x - d * 0.7, y + h * 0.3], [x + 10, y + h * 0.95]], 3, rim, 0.85); X.line(C, [[x + 8, y - 2], [x + 26, y - 6], [x + 40, y - 14]], 2.6, rim, 0.6); }
  F2.drip(C, [853, 300], 92, 9, 3); F2.drip(C, [862, 344], 130, 11, 5, { fall: 22 }); F2.drip(C, [872, 368], 50, 8, 8); BM.flecks(C, [872, 262], 9, 100, -50, { spread: 60, seed: 6, col: '#c02418' });
  return C.svg();
};
