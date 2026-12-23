'use strict';
// Shield Rim (batch bw-A, 2026-12-22; restaged the same day). A camp at night, close. An axe was on its way down -> he has swung his door up level, both fists in the straps on its inner side, and drives its steel-shod end into the arm that holds the axe -> the forearm stops dead, the fingers fly open, the axe goes on without them.
// We stand on his side of the door: its ledges and straps face us, never its hinges or its ring. Anchor: the rim in the sleeve. Layers: camp, fires -> foe -> axe -> its arm -> door, rim -> straps -> his far arm -> him -> his near arm -> blood.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), Y = require('../parts_x2'), OE = require('../parts_grip'), Z = require('../parts_bw5'), F2 = require('../parts_fix2'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_shield_rim', { land: [850, 270] }), L = [930, 90], rim = '#ffc88c'; Z.nightCamp(C, {}); PV.halo(C, [960, 300], 340, 0.8, '#d07434');
  const F = Y.foe(C, [[1096, 780], [1088, 640], [1068, 500], [1034, 366], [1008, 296]], 1.24, -1, { L, lit: rim, eyes: 'wide', seed: 7, head: -14, rimW: 5, glow: 0.2, shadow: false });
  C.g('scale(1.9)', C2 => W.battleAxe(C2, [340, 56], [262, 22], { sd: -1, W: 40 }));
  // its axe arm: shoulder, elbow, and a forearm that has folded over the rim where there is no joint
  F.arm([896, 430], [872, 292], [786, 186], 'open'); F.arm([1016, 424], [904, 536], [884, 372], null); C.raw(`<path d="M862,330L906,330L914,400L866,400Z" fill="${F.col}"/>`); X.line(C, [[924, 336], [920, 345], [911, 353]], 3.4, rim, 0.8);
  // the door, level, head first; its inner side to us
  const q = [[832, 462], [820, 284], [250, 326], [250, 520]], P = Z.hisDoor(C, q, { edge: 'r', th: [-10, -30], back: true, lx: 1, sk: 1.2, tally: false });
  X.body(C, F2.PL([[800, 252], [842, 248], [858, 464], [818, 470]]), { col: '#a4acb2', dark: '#22262b', lite: '#fff4dc', w: 7, r: 9, sh: [-6, 4], kl: 0.9 }); X.line(C, [[840, 252], [855, 462]], 5, '#ffffff', 0.9); for (const t of [0.12, 0.5, 0.88]) PV.rivet(C, F2.L2([818, 254], [836, 464], t), 6.4, '#d0d4d6');
  const gn = [496, 444], gf = [606, 384]; for (const g of [gf, gn]) OE.strapGrip(C, g, 94, 1.25);
  const R = W.him(C, { torso: 20, head: -10 }, { at: [176, 560], scale: 1.16, feet: { n: [40, 860], f: [280, 860] }, lit: { rim: '#ffd0a0' } }, { n: { to: gn, len: 1.45, bend: 1, grip: 94 }, f: { to: gf, len: 1.75, bend: 1, grip: 94 } });
  R.top('f', null, true); R.draw({ far: false, near: false }); R.top('n', null, true);
  // the sleeve gives round the rim: hard folds from the corner; blood
  for (const e of [[[858, 276], [878, 282], [898, 276]], [[858, 300], [880, 312], [900, 312]], [[846, 246], [860, 234], [866, 218]]]) X.line(C, e, 3, rim, 0.8);
  Z.redRuns(C, [[868, 312, 96, 6], [880, 322, 54, 4.4]]); BM.flecks(C, [880, 262], 10, 110, -50, { spread: 60, seed: 6, col: '#c02418' });
  return C.svg();
};
