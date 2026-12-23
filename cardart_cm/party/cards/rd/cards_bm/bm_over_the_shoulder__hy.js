'use strict';
// Over the Shoulder (bm, 2026-12-22). The passage of a castle gate. The Bulwark stands in front with his door; a swordsman lunges at him -> from behind, the bill runs in level over his shoulder and past the door's edge -> its spike is in the foe's breast before the sword gets there.
// Anchor: the spike's entry. Light: the open gate behind the foe, right. Layers: passage -> foe -> bill up to the wound -> Billman (behind) -> Bulwark, door (near) in front of the haft's middle.
const K = require('../r2kit'), F5 = require('../parts_fix5'), BM = require('../parts_bm'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_over_the_shoulder', { land: [860, 220] }), lit = '#ffe6b4', L = [980, 200]; BM.gatePassage(C);
  BM.shade(C, 160, 540, 130); BM.shade(C, 420, 606, 170); BM.shade(C, 920, 596, 150);
  const M = Y.foe(C, [[1030, 612], [1010, 510], [986, 410], [946, 316], [912, 250]], 0.94, -1, { L, lit, glow: 0.1, rimW: 4, wind: 0.6, eyes: 'wide', seed: 5, head: 0, far: { el: [906, 432], wr: [850, 462], hand: 'fist' } }); M.sword([966, 340], [1040, 398], [1054, 306], -98, 170, 11);
  const b = BM.bill(C, [10, 186], [902, 378], { side: 1, k: 0.94, hk: 1.42 }), P = BM.man(C, { at: [160, 336], scale: 0.8, pose: { torso: 4, head: 4 }, feet: { n: [62, 520], f: [262, 520] }, bill: b, n: 0.14, f: 0.44, lit, noBill: true, el: { n: 1, f: 1 } }); P.put();
  const B = W.him(C, { torso: 8, head: -6 }, { at: [420, 474], scale: 0.9, feet: { n: [330, 610], f: [520, 606] } }, { n: { to: [560, 500], grip: -90, len: 1.4, bend: 1 }, f: { to: [580, 430], grip: -90, len: 1.5 } }); K.lit(C, () => B.draw(), { dx: 5, dy: 4, rim: lit });
  BM.rest(C, b.haft(0.57), b.haft(0.8), 19); BM.rest(C, b.haft(0.58), b.haft(0.79), 12); b.upTo(188); F5.inked(C, () => B.only(['head'])); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']); W.doorAt(C, [612, 520], 4, 0.62); B.top('n', ['fore', 'hand']);
  BM.wound(C, b.at(188, 0), b.u, 1.15, { runs: [[-6, 80, 9], [9, 50, 7]] }); BM.flecks(C, [872, 366], -150, 90, 7); return C.svg(); };
