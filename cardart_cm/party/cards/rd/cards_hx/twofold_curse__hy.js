'use strict';
// Twofold Curse (new picture 2026-12-22). A gardener's shed under a grey sky, its door open on the beds. She has torn a plain sackcloth doll in two at the waist and holds a half in each fist, straw falling out between them -> both halves still twitch, arms and legs jerking -> out on the path the foe is doubled over in two places at once, breast and belly, a hand clapped to each.
// Anchor: the tear between her fists. Layers: shed -> garden, foe -> door frame -> her -> straw -> doll's halves -> her fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hxl'), { hy } = K;
module.exports = () => {
  const C = hy.card('twofold_curse', { land: [500, 320] }), lit = '#f0ecd8', D = Z.pottingShed(C);
  D.out(() => { H.shade(C, 912, 516, 96); const M = Y.foe(C, [[930, 522], [940, 450], [946, 384], [912, 322], [868, 292]], 0.7, -1, { L: [760, 240], lit: '#fbf6e0', eyes: 'wide', seed: 5, head: 10, rimW: 3.6 }); Z.hexKnot(C, [888, 366], 30); Z.hexKnot(C, [908, 446], 30); M.arm([934, 344], [968, 410], [914, 446], 'open', true); M.arm([890, 338], [838, 398], [884, 370], 'open'); });
  D.frame();
  const s = 1.34, o = { at: [216, 556], scale: s, hide: ['pin', 'poppet'] }, n = [444, 446], fr = [540, 256], R = U.fit(C, 'hexweaver', { torso: 8, head: 2, skirt: 18 }, o, { n, f: fr }); J.litClean(C, R, { dx: 8, dy: 3, rim: lit });
  Z.dollHalf(C, [fr[0] + 6, fr[1] + 34], 12, 1.06, 'top'); Z.dollHalf(C, [n[0] + 6, n[1] - 26], 10, 1.06, 'bot'); Z.straws(C, [502, 352], 66, 56, 30, { seed: 5 }); Z.straws(C, [470, 578], 110, 22, 20, { seed: 8, down: 0 });
  Z.twitch(C, [646, 246], -20, 1.1); Z.twitch(C, [452, 190], 200, 1.1); Z.twitch(C, [548, 540], 20, 1.1); Z.twitch(C, [372, 560], 150, 1);
  R.top(['hand_f']); R.top(['hand_n']); return C.svg();
};
