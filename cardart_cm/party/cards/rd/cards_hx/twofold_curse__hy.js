'use strict';
// Twofold Curse (new picture 2026-12-22). A gardener's shed under a grey sky, its door open on the beds. She has torn a plain sackcloth doll in two at the waist and holds a half in each fist, straw falling out between them -> both halves still twitch, arms and legs jerking -> out on the path the foe is doubled over in two places at once, breast and belly, a hand clapped to each.
// Anchor: the tear between her fists. Layers: shed -> garden, foe -> door frame -> her -> straw -> doll's halves -> her fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hxl'), F7 = require('../parts_fix7'), { hy } = K;
module.exports = () => {
  const C = hy.card('twofold_curse', { land: [500, 320] }), lit = '#f0ecd8', D = Z.pottingShed(C);
  D.out(() => { H.shade(C, 912, 516, 96); const M = Y.foe(C, [[926, 522], [946, 452], [952, 384], [922, 318], [886, 276]], 0.7, -1, { L: [760, 240], lit: '#fbf6e0', eyes: 'wide', seed: 5, head: 4, rimW: 3.6 }); Z.hexKnot(C, [890, 362], 44); Z.hexKnot(C, [884, 452], 44); M.arm([910, 356], [858, 424], [896, 456], 'open', true); M.arm([946, 336], [990, 400], [916, 372], 'open', true); });
  D.frame();
  const s = 1.34, o = { at: [216, 556], scale: s, hide: ['pin', 'poppet'] }, n = [430, 474], fr = [528, 318], R = U.fit(C, 'hexweaver', { torso: 4, head: 0, skirt: 18 }, o, { n, f: fr }); J.litClean(C, R, { dx: 8, dy: 3, rim: lit });
  Z.dollHalf(C, [fr[0] + 14, fr[1] + 14], 14, 1.04, 'top'); Z.dollHalf(C, [n[0] + 10, n[1] - 14], 8, 0.98, 'bot'); Z.straws(C, [500, 404], 46, 40, 24, { seed: 5 }); Z.straws(C, [470, 578], 110, 22, 20, { seed: 8, down: 0 });
  Z.twitch(C, [652, 296], -20, 1.1); Z.twitch(C, [446, 232], 200, 1.1); Z.twitch(C, [530, 566], 20, 1.1); Z.twitch(C, [344, 592], 150, 1);
  F7.clip(C, 'M446,0H1120V612H446Z', () => R.top(['forearm_f', 'hand_f'])); R.top(['hand_f']); F7.clip(C, 'M330,0H1120V612H330Z', () => R.top(['forearm_n'])); R.top(['hand_n']); return C.svg();
};
