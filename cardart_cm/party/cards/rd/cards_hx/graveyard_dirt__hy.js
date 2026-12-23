'use strict';
// Graveyard Dirt (hx-J 2026-12-22). A new grave on a wet grey morning, the sexton's spade standing in its heap. She lunges out of the left with her whole arm thrown through and her hand just open -> a fistful of the grave's earth crosses and bursts over the foe's face and breast: clods, a finger bone, burying beetles, green in the dust -> it reels, an arm across its eyes.
// Anchor: the burst of earth from her open hand. Layers: churchyard -> foe -> burst -> her -> open hand -> heap, spade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), E6 = require('../parts_el6'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('graveyard_dirt', { land: [800, 250] }), lit = '#f4f8e8'; J.newGrave(C);
  H.shade(C, 930, 600, 150); const M = Y.foe(C, [[900, 640], [904, 540], [918, 430], [944, 326], [968, 276]], 1.12, -1, { L: [560, 60], lit, eyes: 'wide', seed: 5, rimW: 4, head: -20 }); M.arm([990, 376], [1062, 430], [1068, 340], 'open'); M.arm([884, 380], [800, 440], [786, 356], 'open', true);
  const s = 1.24, o = { at: [196, 470], scale: s, hide: ['pin', 'poppet', 'hand_n'] }, w = [488, 214], R = U.fit(C, 'hexweaver', { torso: 26, head: -20, skirt: 24 }, o, { n: w, f: [70, 220], feet: { n: [330, 660], f: [60, 660] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  J.openHand(C, R, w, 0.56);
  J.dirtBurst(C, [w[0] + 70, w[1] - 10], [856, 262], 120);
  J.fingerBone(C, [700, 176], 66, -24); J.graveBeetle(C, [764, 306], 50, 20); J.graveBeetle(C, [650, 232], 42, -40); J.graveBeetle(C, [896, 372], 46, 100); J.fingerBone(C, [826, 380], 44, 60);
  J.newHeap(C, 330, 760, 520); J.graveSpade(C, [560, 540], [610, 352]); J.clod(C, [540, 548], 17, 4); J.clod(C, [584, 552], 20, 9);
  return C.svg();
};
