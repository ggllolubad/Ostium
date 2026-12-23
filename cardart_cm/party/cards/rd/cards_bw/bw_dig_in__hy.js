'use strict';
// Dig In (batch bw-A, 2026-12-22). The floor of a great church, seen from low down, the east window blazing behind them. Three foes throw themselves on the outer side of his door, one with its shoulder, one with both palms, one with a pole at the top ->
// he has it by the grip bar on the inner side and gives nothing -> the lower edge has gone down through the paving: flagstones stand up round it like broken ice, earth and mortar flying; the last one has jammed against his back heel. Anchor: the torn floor.
// Layers: nave -> far foes -> him -> door (inner side) -> his hands -> near foe -> the floor's broken edge and slabs in front.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), BM = require('../parts_bm'), Y = require('../parts_x2'), Z = require('../parts_bw5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_dig_in', { land: [480, 540] }), L = [770, 200], lit = '#ffe8b4'; Z.churchAisle(C, {});
  Z.soft(C, 760, 566, 300, 16, 0.5);
  // one hangs its weight on the top edge from the far side: its hood over the wood, both hands on it
  const F2 = Y.foe(C, [[730, 520], [726, 400], [716, 262], [690, 164], [670, 122]], 0.72, -1, { L, lit, eyes: 'open', seed: 6, head: 6, rimW: 3.4, shadow: false, col0: '#4a3f31' });
  const R = W.him(C, { torso: 22, head: -12 }, { at: [246, 346], scale: 0.92, feet: { n: [80, 552], f: [322, 552] } }, { n: { to: [480, 366], len: 1.8, bend: 1, grip: -86 }, f: { to: [490, 222], len: 1.3, bend: 1, grip: -86 } });
  R.shadow(600); R.draw(); const q = [[452, 138], [562, 156], [534, 600], [420, 616]];
  Z.hisDoor(C, q, { edge: 'r', th: [30, -6], back: true, lx: 1 });
  F2.arm([690, 206], [640, 226], [572, 150], 'fist'); F2.arm([668, 196], [590, 200], [520, 138], 'fist');
  Z.gripBar(C, [[498, 180], [478, 410]], 15); R.top('f', ['fore', 'hand'], true); R.top('n', null, true);
  // the near one: its whole side against the planks, one forearm up
  const F1 = Y.foe(C, [[780, 626], [774, 548], [756, 466], [722, 390], [698, 358]], 0.88, -1, { L, lit, eyes: 'wide', seed: 4, head: 8, rimW: 4 }); F1.arm([716, 430], [690, 520], [600, 500], 'open');
  // the third drives a pole at it, across the near one's front
  const F3 = Y.foe(C, [[1044, 622], [1042, 520], [1026, 416], [998, 334], [980, 298]], 0.9, -1, { L, lit, eyes: 'open', seed: 9, head: 4, rimW: 4, shadow: false }); F3.arm([1052, 384], [1118, 436], [1066, 318], null); F3.arm([1006, 372], [964, 452], [914, 346], null); Z.pole(C, [1140, 304], [564, 412], 18); F3.grip([1066, 318], 170); F3.grip([914, 346], 170); Z.knockAt(C, [564, 412], 26);
  // the floor, torn open
  Z.tornBed(C, [[366, 560], [430, 540], [540, 536], [660, 552], [770, 588], [800, 650], [290, 650], [330, 600]]);
  Z.flag(C, [[330, 566], [356, 548], [432, 470], [424, 530]], [14, 12], { seed: 21, w: 4, col: '#ccb994' });
  Z.flag(C, [[552, 606], [590, 506], [734, 462], [706, 590]], [-16, 12], { seed: 5, col: '#ccb994' });
  Z.flag(C, [[300, 604], [352, 562], [470, 492], [452, 578]], [16, 14], { seed: 3, col: '#ccb994' });
  Z.crumbs(C, [500, 560], -90, 150, 200, 30, { seed: 5 }); 
  Z.flag(C, [[640, 640], [690, 584], [846, 596], [820, 660]], [-6, 22], { seed: 12, col: '#b8a684' });
  Z.flag(C, [[236, 660], [300, 610], [470, 566], [448, 670]], [18, 16], { seed: 9, col: '#ccb994' }); Z.flag(C, [[494, 660], [520, 586], [610, 598], [622, 664]], [-10, 18], { seed: 14, col: '#c0ae8a' });
  Z.flag(C, [[4, 600], [34, 520], [70, 486], [52, 584]], [15, 6], { seed: 7 }); Z.crumbs(C, [90, 596], -60, 120, 90, 9, { seed: 8 });
  return C.svg();
};
