'use strict';
// Graveyard Dirt (hx-J 2026-12-22). A new grave on a wet grey morning, the sexton's spade standing in its heap. She lunges out of the left with her whole arm thrown through and her hand just open -> a fistful of the grave's earth crosses and bursts over the foe's face and breast: clods, a finger bone, burying beetles, green in the dust -> it reels, an arm across its eyes.
// Anchor: the burst of earth from her open hand. Layers: churchyard -> foe -> burst -> her -> open hand -> heap, spade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), E6 = require('../parts_el6'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('graveyard_dirt', { land: [800, 250] }), lit = '#f4f8e8'; J.newGrave(C);
  H.shade(C, 930, 600, 150); const M = Y.foe(C, [[886, 640], [890, 540], [902, 430], [918, 328], [934, 280]], 1.1, -1, { L: [560, 60], lit, eyes: 'wide', seed: 5, rimW: 4, head: -12 }); J.up(C, M, [966, 378], [1036, 440], [1046, 352]); J.up(C, M, [868, 392], [792, 470], [750, 420], true);
  const s = 1.24, o = { at: [180, 474], scale: s, hide: ['pin', 'poppet', 'hand_n'] }, w = [470, 304], R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 18, head: -20, skirt: 24 }, o, { n: w, f: [560, 392], feet: { n: [330, 660], f: [60, 660] } }, { back: 32 }); J.litClean(C, R, { dx: 7, dy: 4, rim: lit });
  const b = [858, 276]; J.dirtBurst(C, [w[0] + 74, w[1] - 14], b, 118, { seed: 12 }); M.eyesAt.forEach(() => 0);
  { const a = U.ang(R.J('forearm_n'), w); require('../parts_hxu').palm6(C, w, a - 4, s, { side: -1, open: 1.2, k: 0.42 }); require('../parts_hxr').wraps(C, w, a, 13.2 * s, { n: 4 }); }
  J.fingerBone(C, [690, 216], 62, -24); J.graveBeetle(C, [752, 340], 46, 20); J.graveBeetle(C, [622, 244], 38, -40); J.graveBeetle(C, [916, 400], 44, 100); J.fingerBone(C, [822, 412], 42, 60);
  J.newHeap(C, 330, 760, 520); J.graveSpade(C, [596, 546], [552, 350]); J.clod(C, [576, 552], 17, 4); J.clod(C, [620, 556], 20, 9); R.top(['hand_f']);
  return C.svg();
};
