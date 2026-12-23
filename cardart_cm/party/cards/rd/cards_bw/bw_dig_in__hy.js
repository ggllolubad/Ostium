'use strict';
// Dig In (batch bw-A, redrawn 2026-12-22). The floor of a great church, seen from low down, the east window blazing behind. A foe has come up the nave with a squared beam and drives it at his door with all its weight ->
// he gives way by inches: the door's foot has gone down through the paving and ploughs a furrow the length of the beam, flagstones standing up along it like broken ice and heaped before his heels ->
// and there it stops. Anchor: the furrow and the door's foot in it. Layers: nave -> foe -> furrow (back) -> him -> door -> his fingers -> beam -> furrow (front) -> stone flying.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), OE = require('../parts_grip'), Z = require('../parts_bw5'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_dig_in', { land: [500, 540] }), L = [770, 200], lit = '#ffe8b4'; Z.churchAisle(C, { v: [800, 372] });
  Z.ploughed(C, [500, 560], [930, 508], 66, 'back', { seed: 5, n: 4 });
  Z.soft(C, 1000, 570, 120, 12, 0.6); const F = Y.foe(C, [[1064, 588], [1054, 486], [1020, 384], [972, 304], [946, 270]], 0.92, -1, { L, lit, eyes: 'open', seed: 9, head: 6, rimW: 4 }); 
  const R = W.him(C, { torso: 20, head: -10 }, { at: [212, 350], scale: 0.9, feet: { n: [66, 552], f: [304, 556] } }, { n: { to: [392, 398], len: 1.5, bend: 1 }, f: { to: [366, 232], len: 1.35, bend: 1 } });
  R.shadow(600); R.draw();
  const q = [[384, 116], [552, 84], [590, 580], [424, 620]]; Z.hisDoor(C, q, { edge: 'l', th: [-26, -8], kn: 'r', lx: 1, scars: [[0.5, 0.36, 0.62, 0.42, 6]] });
  OE.overEdge(C, [393, 232], 2, 1.2); OE.overEdge(C, [406, 398], 2, 1.2);
  // the foe carries the beam on both hands: arms down from its shoulders, wrists under the wood
  F.arm([1050, 372], [1118, 446], [1052, 392], null); F.arm([978, 356], [930, 450], [866, 388], null);
  C.raw('<path d="M892,340L958,340L950,392L926,410L900,392Z" fill="' + F.col + '"/>');
  Z.timber(C, [1150, 336], [498, 318], 34); for (const [x, w] of [[1050, [1066, 408]], [862, [880, 408]]]) F2.cupHand(C, [x, 334 - (x - 824) * 0.0276 + 28], 48, 0.92, { col: F.col, rim: lit, thumb: false, wrist: w }); Z.knockAt(C, [486, 318], 34);
  Z.ploughed(C, [520, 566], [930, 512], 60, 'front', { seed: 8, n: 3 });
  // the heap the door's foot has pushed up before it, and what his heels have
  for (const [s, t, sd] of [[[[300, 610], [344, 540], [452, 500], [430, 596]], [15, 14], 3], [[[196, 660], [262, 598], [424, 566], [396, 668]], [17, 16], 9], [[[392, 662], [446, 574], [572, 566], [560, 664]], [12, 18], 12], [[[-6, 606], [22, 520], [62, 486], [48, 590]], [14, 8], 7], [[[60, 640], [92, 588], [172, 592], [160, 644]], [8, 14], 15]]) Z.flag(C, s, t, { seed: sd, col: '#d8c69e', lit: '#fff6dc' });
  Z.crumbs(C, [470, 560], -90, 150, 220, 34, { seed: 5, col: '#c8b48c' }); Z.crumbs(C, [70, 590], -70, 120, 90, 10, { seed: 8, col: '#c8b48c' });
  return C.svg();
};
