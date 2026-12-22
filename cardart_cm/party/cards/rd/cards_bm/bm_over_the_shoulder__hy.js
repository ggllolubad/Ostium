'use strict';
// Over the Shoulder (bm, 2026-12-22). The passage of a castle gate. The Bulwark stands in front with his door; a swordsman lunges at him -> from behind, the bill runs in level over his shoulder and past the door's edge -> its spike is in the foe's breast before the sword gets there.
// Anchor: the spike's entry. Light: the open gate behind the foe, right. Layers: passage -> foe -> bill up to the wound -> Billman (behind) -> Bulwark, door (near) in front of the haft's middle.
const K = require('../r2kit'), BM = require('../parts_bm'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_over_the_shoulder', { land: [860, 220] }), lit = '#ffe6b4', L = [980, 200]; BM.gatePassage(C);
  BM.shade(C, 160, 566, 130); BM.shade(C, 400, 604, 170); BM.shade(C, 900, 590, 150);
  const M = Y.foe(C, [[1016, 604], [996, 490], [970, 384], [926, 290], [894, 232]], 0.9, -1, { L, lit, glow: 0.1, rimW: 4, wind: 0.6, eyes: 'wide', seed: 5, head: 0, far: { el: [1016, 300], wr: [1076, 232], hand: 'open' } }); M.sword([916, 320], [880, 440], [800, 424], 176, 150, 11);
  const b = BM.bill(C, [24, 214], [894, 318], { side: 1, k: 0.92, hk: 1.45 }), P = BM.man(C, { at: [158, 356], scale: 0.8, pose: { torso: 6, head: 2 }, feet: { n: [54, 544], f: [262, 544] }, bill: b, n: 0.12, f: 0.44, lit, noBill: true, el: { n: -1, f: 1 } });
  const B = W.him(C, { torso: 6, head: -2 }, { at: [408, 404], scale: 0.88, feet: { n: [332, 588], f: [488, 582] } }, { n: { to: [536, 450], grip: -90, len: 1.4, bend: 1 }, f: { to: [560, 380], grip: -90, len: 1.5 } }); K.lit(C, () => B.draw(), { dx: 5, dy: 4, rim: lit }); W.doorAt(C, [584, 478], 4, 0.68); B.top('n', ['fore', 'hand']);
  b.upTo(188); BM.wound(C, b.at(188, 0), b.u, 1.15, { runs: [[-6, 88, 9], [9, 54, 7]] }); P.put();
  U.drops(C, [856, 330], [810, 390], 8, { r0: 4.4, spread: 50 }); return C.svg(); };
