'use strict';
// Battering Ram (helper C, 2026-12-22). A long castle passage: he has come the whole length of it at a run behind his door -> the door, an iron ram's head bolted on its face, hits two foes full on; the planks bow -> both go over backward, off their heels.
// Anchor: the ram's head on the first foe's breast. Layers: passage -> far foe -> him, far arm -> door -> near arm -> ram -> near foe -> dust.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), { overEdge, strapGrip } = require('../parts_grip'), PV = require('../parts_pv'), Z = require('../parts_bw7'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_weight_of_the_door', { land: [700, 250] }), L = [980, 150], lit = '#fff0cc'; Z.longPassage(C);
  Z.runDust(C, 60, 420, 580, { seed: 6 });
  const R = W.him(C, { torso: 32, head: -20 }, { at: [262, 378], scale: 0.84, feet: { n: [104, 548], f: [402, 552] } }, { n: { to: [486, 366], len: 1.3, bend: 1, grip: -84 }, f: { to: [484, 226], len: 1.3, bend: 1, grip: -84 } });
  // the second foe, already knocked clear
  C.raw('<g transform="translate(116,56) scale(0.9)">');
  { const k = 0.58, M0 = { rim: lit }; BM.foeLeg(C, M0, [960, 472], [919, 493], [873, 478], -52, k); BM.foeLeg(C, M0, [982, 480], [954, 528], [906, 537], -40, k);
    const M = Y.foe(C, [[962, 487], [986, 418], [1018, 362], [1044, 320], [1057, 297]], k, -1, { L, lit, seed: 5, head: -16, eyes: 'wide', shadow: false }); M.arm([1018, 334], [977, 307], [962, 258], 'open'); W.battleAxe(C, [1012, 217], [1049, 124], { W: 50, sd: -1 }); } C.raw('</g>');
  C.raw('<g transform="translate(-46,0)">');
  R.shadow(596); R.draw();
  const P = Z.door(C, [[498, 82], [618, 108], [596, 568], [468, 590]], [-26, 4], { L, bow: [24, 0], hits: [[0.24, 0.3], [0.76, 0.64, 0.15]], tally: [0.14, 0.64, 0.18], seed: 7 });
  for (const y of [0.29, 0.555]) { const p = P(0, y); overEdge(C, [p[0] - 23, p[1] + 4], 4, 1.05); }
  // the first foe: the ram's muzzle is in its breast, it folds round the blow, heels off the floor
  { const k = 0.8, M0 = { rim: lit }; BM.foeLeg(C, M0, [808, 456], [746, 500], [672, 484], -46, k); BM.foeLeg(C, M0, [828, 468], [784, 536], [714, 548], -34, k);
    const M = Y.foe(C, [[796, 500], [830, 420], [836, 340], [824, 274], [812, 232]], k, -1, { L, lit, seed: 8, head: 4, eyes: 'wide', shadow: false, w: [96, 92, 78, 78, 42] });
    B2.dent(C, [772, 296], 52, 0, lit); M.arm([800, 262], [728, 252], [676, 196], 'open'); }
  W.sword(C, [716, 88], [640, 26], { w: 8 });
  Z.ramBoss(C, P(0.6, 0.38), 3, 0.98, { lit });
  C.raw('</g>');
  return C.svg();
};
