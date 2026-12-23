'use strict';
// Witness Against It (restaged 2026-12-22, owner's ruling, director's staging). A timber hall by day. We stand among the townsfolk, close behind two of them, a man in a wool cap and a woman in a linen coif -> each has an arm out and points -> between their hands, alone in the light of the middle window, the foe with its axe, found out -> at its side, across the floor, the hunter already has his bow up and on it.
// 3D: the townsfolk an arm's length from us, cut by the bottom edge, heads turned away; foe and hunter five paces off, on the same floor, of one height. Layers: hall, light -> hunter -> foe, axe -> woman -> man, hands.
const K = require('../r2kit'), A = require('../parts_pv'), Y = require('../parts_x2'), G = require('../parts_pv4'), V = require('../parts_pv5'), VZ = require('../parts_vez'), { hy } = K;
module.exports = () => {
  const C = hy.card('pv_witness_against_it', { land: [560, 230] }), lit = '#ffe8c0', fy = 566;
  A.hall(C, { L: [540, 200], win: [[250, 40], [560, 48], [870, 40]] }); C.raw(`<path d="${G.PLc([[512, 90], [608, 90], [740, 612], [430, 612]])}" fill="#fff0cc" opacity="0.28" filter="url(#soft)"/>`); A.halo(C, [560, 330], 300, 0.6, '#fff0cc'); G.soft(C, 530, fy + 4, 150, 13, 0.6); G.soft(C, 950, fy + 4, 100, 10, 0.55);
  const s = 0.65; G.bowman(C, { torso: 2, thigh_f: -14, shin_f: 8, thigh_n: 12, shin_n: 4 }, { at: [930, fy - 200], scale: s, mirror: true, lit: { dx: 5, dy: 3, rim: lit } }, { deg: 1, state: 'loaded', cant: 42, span: 1.15 }).put();
  { const M = Y.foe(C, [[530, fy], [530, 470], [532, 372], [526, 292], [516, 240]], 0.76, -1, { L: [560, 60], lit, eyes: 'wide', seed: 9, glow: 0.18, head: 4, rimW: 3.6, wind: 0.1 }); M.arm([500, 304], [440, 352], [422, 268], 'open'); V.armed(C, [560, 304], [622, 362], [628, 272], 0.76, -88, { rim: lit, L: 96, side: 1, haft: 17, W: 64, back: 60 }); }
  V.townsBack(C, [1044, 556], 1.02, -1, { coat: '#3e4c60', light: '#8a9cb4', cap: 'coif', shawl: '#6e4a3a', skin: '#a88064', el: [902, 596], wr: [828, 536], aim: 214, rim: lit, seed: 60 });
  VZ.townsBack(C, [112, 372], 1.22, 1, { coat: '#6a4c30', cap: 'cap', capCol: '#742e24', el: [228, 472], wr: [270, 412], aim: -32, rim: lit, seed: 40 });
  return C.svg();
};
