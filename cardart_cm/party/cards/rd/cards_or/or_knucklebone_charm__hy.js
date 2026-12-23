'use strict';
// Omen Stone (or_knucklebone_charm; OT, 2026-12-23). A shingle beach under chalk cliffs, a grey morning, nobody on it. The Augur holds a great holed sea-stone up in both hands, clear before the Bulwark -> through the hole the same beach is not empty: a foe is coming across the stones with its axe up. He is warned.
// Anchor: the hole. Layers: beach -> Bulwark -> her far arm -> her -> stone, what it shows -> her fingers over its edge.
const { K, PV, Q, N, W, foe, hy, f, line, himBox, overArm, box } = require('../parts_orz'), OF = require('../parts_orf'), Z = require('../parts_ors');
module.exports = () => {
  const C = hy.card('or_knucklebone_charm', { land: [560, 290] }), c = [586, 268], lit = '#f4f4e0'; Z.shingleBeach2(C); N.pebbles(C, 330, 420, 700, { seed: 4, s0: 3, s1: 8 }); N.pebbles(C, 400, 640, 620, { seed: 3, s0: 7, s1: 38 });
  const B = W.him(C, { torso: 6, head: 4 }, { at: [172, 596], scale: 1.5, hide: ['bedroll'] }, { n: { to: [330, 596], open: true, curl: 0.4, bend: 1, len: 1.2 }, f: { to: [330, 520], open: true, curl: 0.3 } }); B.draw(); N.LOG('omen helm ' + himBox({ torso: 6, head: 4 }, { at: [172, 596], scale: 1.5 }, 'head').map(Math.round));
  const stone = () => OF.swapRaw(C, () => Z.omenStone2(C, c, 158, 132, [-22, -6, 88, 80], () => { Z.shingleBeach2(C, { warm: true }); N.pebbles(C, 300, 430, 420, { seed: 8, s0: 4, s1: 16, x0: 400, x1: 780 }); PV.halo(C, [c[0] - 10, c[1] - 20], 170, 0.5, '#ffc070'); const F = foe(C, [548, 364], 0.38, -1, { L: [470, 200], lit: '#ffe0b0', rimW: 3, head: 2, shadow: false, near: { sh: [34, -288], el: [92, -226], wr: [136, -308], hand: 'open' } }); F.axe([-116, -300], [-112, -370], -94, 80, -1, 62, 76); }), z => /stroke="#c8b8a0"/.test(z), () => {});
  const lt = { dx: -5, dy: 5, rim: lit }, R = Q.seer(C, { cls: 'oracle_augur', at: [952, 540], scale: 1.36, mirror: true, torso: 6, head: 2, lit: lt }, { n: { to: [c[0] + 118, c[1] + 82], hand: 'hook', abs: 196, dir: [0.1, 1] }, f: { to: [c[0] + 112, c[1] - 70], hand: 'hook', abs: 186, dir: [0.1, 1] } });
  // she first, whole; then the stone in front of her far sleeve; her far hand whole over its edge and her near arm
  R.draw(); stone(); overArm(C, { wrap: R.wrap, arm: q => R.hand(q) }, 'f', box(560, 60, 800, 330), lt); overArm(C, R, 'f', 'M734,184L748,214L758,250L759,290L750,330H800L812,262L800,214V184Z', lt); overArm(C, R, 'n', box(560, 60, 890, 560), lt, null);
  return C.svg();
};
