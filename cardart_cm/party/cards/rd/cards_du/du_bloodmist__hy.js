'use strict';
// Blood Cup (batch du-b1, 2026-12-22). A lord's banquet hall by night, the table laid. He has thrown a jewelled cup of blood across it, fingers round the stem -> it leaves the cup in one torn fan, ragged sheet, gobs, mist -> into the eyes of three armed guests, who fling up arms.
// Anchor: the fan of blood. Layers: hall -> foes -> table -> him, cup -> blood.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), G = require('../parts_al3'), T = require('../parts_du3'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_bloodmist', { land: [760, 230] }), L = [420, 180], lit = '#ffd49a'; G.feastHall(C);
  const F = (s, k, o) => Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'wide', glow: 0.14, rimW: 4 }, o));
  { const M = F([[728, 560], [722, 470], [714, 380], [700, 306], [690, 262]], 0.62, { seed: 3, head: -6 }); M.sword([734, 320], [780, 280], [768, 214], -76, 120, 8); }
  { const M = F([[1052, 560], [1048, 470], [1040, 390], [1024, 312], [1012, 270]], 0.64, { seed: 7, head: -4 }); M.arm([1000, 330], [960, 372], [958, 306], 'open', true); M.cleaver([1056, 330], [1100, 290], [1086, 226], -80, 1, 0.9); }
  { const M = F([[886, 640], [884, 520], [880, 410], [870, 316], [858, 262]], 0.8, { seed: 5, head: -12 }); M.arm([842, 350], [788, 392], [772, 322], 'open', true); M.axe([914, 340], [962, 270], [940, 190], -104, 96, 66, 1, 90); }
  G.feastTable(C, 470, 560); G.candleBranch(C, [640, 520], 0.8); G.loaf(C, [512, 530], 44); G.fowlDish(C, [900, 536], 0.8);
  const g = [452, 212], a = -14, o = { at: [252, 372], scale: 1.02, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 16, head: 2, cape: 44, sash: 24 }, o, { n: g, f: [84, 300], feet: { n: [360, 660], f: [150, 660] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffd49a' });
  const cup = T.goblet(C, g, a, 0.96); R.top(['hand_n']); T.bloodFan(C, cup.c, [[[700, 214], 40], [[866, 214], 58], [[1010, 258], 34]]);
  return C.svg();
};
