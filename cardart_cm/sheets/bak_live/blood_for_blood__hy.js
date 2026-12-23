'use strict';
// Feud (hx-J 2026-12-22). A narrow lane at evening, two front doors open straight across from each other, a chalk tally over each. She has come out of hers and the foe out of its own, both armed -> it has its sword up, and she is half a step sooner: down in a long lunge, her bone knife gone in under the lifted arm -> the foe jolts on it, the sword still in the air.
// Anchor: the knife under the raised arm. Layers: lane, doors, washing -> foe -> knife, wound -> her -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), L6 = require('../parts_hx6'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('blood_for_blood', { land: [640, 340] }), lit = '#ffe0ac'; J.feudLane(C);
  H.shade(C, 752, 594, 130); const M = Y.foe(C, [[770, 592], [764, 498], [752, 402], [736, 318], [722, 274]], 0.86, -1, { L: [548, 120], lit, eyes: 'wide', seed: 5, rimW: 4, head: -12 }); J.up(C, M, [784, 356], [846, 412], [866, 346]);
  M.sword([722, 326], [640, 258], [634, 154], -46, 170, 10);
  const e = [694, 360], g = [582, 386]; L6.boneKnife(C, g, [e[0] + 14, e[1] - 3], { w: 11, back: 34 }); J.stabGash(C, e, -12);
  const s = 0.98, o = { at: [370, 420], scale: s, hide: ['pin', 'poppet'] }, R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 22, head: -14, skirt: 22 }, o, { n: g, f: [618, 298], feet: { n: [496, 588], f: [262, 592] } }, { back: 14 }); H.shade(C, 380, 596, 170); J.litClean(C, R, { dx: -7, dy: 4, rim: lit }); J.armSores(C, R, s);
  L6.boneKnife(C, g, [e[0] + 14, e[1] - 3], { w: 11, back: 34 }); J.stabGash(C, e, -12); R.top(['hand_f']); R.top(['hand_n']);
  return C.svg();
};
