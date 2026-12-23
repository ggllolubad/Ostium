'use strict';
// Fulfil the Omen, "Shrike" (repair 2026-12-21). A lone thorn tree on a heath, small prey already hung on it. The crow-wife's arm goes up and out -> the omen comes as a
// huge grey shrike, black-masked, wings wide -> its claws in the foe's breast, it drives him backward on to the long thorns, which come out through him.
// Anchor: the foe's breast. Layers: heath, tree, its prey -> foe -> thorn points through him -> crow-wife -> shrike.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_fulfil_the_omen', { land: [520, 280] }), L = [470, 300], lit = '#e8ccb0'; O.heath(C);
  O.thornLimbs(C, [[[[1090, 640], [1062, 500], [1040, 380], [1066, 240], [1040, 110], [1060, -20]], 48, 20], [[[1050, 400], [960, 300], [860, 236], [760, 214]], 20, 5], [[[1046, 180], [960, 110], [850, 74], [740, 84]], 16, 4], [[[1056, 300], [1110, 220], [1140, 190]], 14, 7], [[[1046, 470], [980, 440], [910, 440]], 15, 6]], { len: 52, seed: 6 });
  O.prey(C, [1006, 156], 1.15); O.prey(C, [1098, 258], 1, 'mouse'); 
  const F = { spine: [[742, 650], [768, 556], [812, 470], [858, 408], [912, 352]], k: 1.08, face: -1, head: -8, L, lit, eyes: 'wide', seed: 6, glow: 0.3, far: { el: [900, 500], wr: [958, 566], hand: 'open' } }; PV.halo(C, [840, 380], 260, 0.35, '#e8c8a8'); const M = PV.cloak(C, F); PV.sleeve(C, [812, 452], [716, 516], [636, 470], 1.06, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', lw: 3.2 });
  for (const [x, y, a, l] of [[846, 500, 192, 84], [882, 446, 200, 66], [800, 572, 186, 70]]) { U.runs(C, [[x - l * 0.2, y + 4, 60, 5], [x - l * 0.05, y + 6, 34, 4]]); O.thorn(C, [x, y], a, l, 9, { wet: 0.8, lit: '#f0d8b8' }); }
  const o = { cls: 'oracle_augur', at: [196, 424], scale: 1.12 }, R = O.orac(C, 'oracle_augur', { torso: 4, head: -14 }, o, { n: [342, 172], open: 'n', sp: 0.5, cu: 0.1, wn: 8 }); C.raw('<ellipse cx="190" cy="600" rx="150" ry="14" fill="#000" opacity="0.5" filter="url(#soft)"/>'); R.draw();
  O.bird(C, [628, 324], 22, 262, 'shrike', { up: 1, feet: [776, 446], head: 14, gape: 16, tail: { a: 176, L: 0.62, sp: 24 }, far: { E: [0.3, -0.5], Z: [0.46, -0.86], a0: -62, a1: -150, Lp: 0.86, Ls: 0.62 }, near: { E: [-0.06, -0.48], Z: [-0.1, -0.92], a0: -112, a1: -196, Lp: 0.98, Ls: 0.72 } });
  return C.svg();
};
