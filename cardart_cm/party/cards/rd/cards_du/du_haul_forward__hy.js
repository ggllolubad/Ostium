'use strict';
// Haul Forward (new picture, 2026-12-22; the chain and the ring at a foe's neck are gone). An open stair up a keep's wall, held by a line of foes with round shields. The duelist has got his free hand over the rim of the
// first one's shield, blade held back in the other, and throws his weight back -> shield and foe come down out of the line at him, off balance, its sword swinging wide -> the two behind it stand in the gap that it leaves.
// Anchor: the fist over the shield's rim. Layers: sky, wall, stair -> the two behind -> the hauled foe -> shield -> blade -> him -> fist on the rim.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_tu'), D6 = require('../parts_du6'), X1 = require('../parts_fix1'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_haul_forward', { land: [520, 250] }), lit = '#fff0cc', L = [200, 80], S = T.castleStair(C), o1 = { L, lit, eyes: 'open', glow: 0.12, rimW: 3.6 };
  // the line behind, two steps up, shields up
  { const y = S.top(1040), M = Y.foe(C, [[1050, y], [1050, y - 74], [1048, y - 150], [1040, y - 218], [1032, y - 254]], 0.6, -1, { ...o1, seed: 7, head: 4 }); M.sword([1056, y - 226], [1096, y - 206], [1092, y - 270], -80, 120, 9); PV.roundShield(C, [1002, y - 134], 50, 68, 4, { lit, seed: 6 }); }
  { const y = S.top(900), M = Y.foe(C, [[906, y], [906, y - 82], [904, y - 166], [896, y - 240], [888, y - 280]], 0.66, -1, { ...o1, seed: 9, head: 8 }); M.axe([912, y - 246], [962, y - 226], [958, y - 296], -84, 70, 56, -1, 50); PV.roundShield(C, [852, y - 148], 56, 76, -4, { lit, seed: 4 }); }
  // the hauled one: bent forward down the steps, its feet still a step behind
  const M = Y.foe(C, [[760, 540], [742, 462], [712, 376], [668, 306], [638, 268]], 0.84, -1, { ...o1, eyes: 'wide', seed: 5, head: -22, rimW: 4.4, wind: 0.3, shadow: false }); C.raw('<ellipse cx="760" cy="512" rx="96" ry="12" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  M.sword([704, 322], [780, 312], [786, 226], -112, 170, 11);
  const h = [196, 312], g = [476, 320], sc = [556, 374]; 
  
  const o = { at: [376, 402], scale: 0.9, rot: -8, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: -16, head: 12, cape: -16, sash: -14 }, o, { n: g, f: h, feet: { n: [464, 594], f: [206, 600] }, heel: { f: 8 } }); U.feetShadow(C, [464, 212], 608, 0.9); D6.steel(C, h, -142, 236, { w: 9, part: 'blade' }); K.lit(C, () => R.draw(), { dx: 5, dy: 5, rim: lit }); D6.steel(C, h, -142, 236, { w: 9, part: 'hilt' });
  R.top(['hand_f']); PV.roundShield(C, sc, 96, 122, -22, { lit, seed: 3, side: 1 }); C.raw('<ellipse cx="482" cy="336" rx="24" ry="20" fill="#000" opacity="0.5" filter="url(#soft)"/>'); R.top(['hand_n']);
  return C.svg();
};
