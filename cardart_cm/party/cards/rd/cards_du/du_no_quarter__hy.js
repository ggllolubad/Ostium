'use strict';
// No Quarter (batch du-b2, 2026-12-22). A hill fort at first light. Three foes give up: one holds up a white flag, one lowers its sword, one shows empty hands -> he cuts straight through the flag in its bearer's hands, blade level along the cut -> the upper half topples off: no quarter.
// Anchor: the cut, on the blade's own line. Layers: hills -> foes -> wall -> bearer -> staff, lower half -> blade -> upper half -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), T = require('../parts_du4'), D6 = require('../parts_du6'), W = require('../parts_bw'), X1 = require('../parts_fix1'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_no_quarter', { land: [660, 230] }), L = [330, 260], lit = '#ffe8c0'; T.hillFort(C);
  const F = (s, k, o) => Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'wide', glow: 0.12, rimW: 4 }, o));
  { const M = F([[952, 470], [952, 422], [950, 364], [946, 312], [940, 268]], 0.58, { seed: 3, head: -4 }); M.arm([922, 316], [884, 366], [884, 312], 'open'); }
  const M2 = F([[1080, 470], [1080, 414], [1076, 346], [1068, 284], [1060, 236]], 0.68, { seed: 7, head: -2 });
  T.drystone(C, 610, 1140, 372, 492, { seed: 6 }); M2.sword([1042, 294], [1002, 344], [1016, 392], 100, 104, 10);
  W.sword(C, [930, 566], [1052, 584], { w: 10 }); BM.shade(C, 800, 600, 110);
  const g = [446, 222], a = -13.5, len = 268, Q = [Math.cos(a * U.D2), Math.sin(a * U.D2)], foot = [722, 604], top = [706, 40], tip = [g[0] + Q[0] * len, g[1] + Q[1] * len], fl = { y0: 62, y1: 268, w: 178, fall: [-46, -16, -15] };
  X1.cutFlag(C, foot, top, g, tip, { ...fl, part: 'low' }); const bearer = () => F([[812, 602], [814, 536], [814, 462], [810, 392], [804, 336]], 0.76, { seed: 5, head: -6 }); let M = bearer(); M.arm([788, 410], [752, 492], [719, 456], null); M = bearer(); M.grip([719, 456], -91.6); M.arm([782, 398], [764, 440], [715, 372], null); M.grip([715, 372], -91.6);
  const o = { at: [236, 356], scale: 0.94, rot: 2, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [120, 352], 600); D6.steel(C, g, a, len, { w: 10, part: 'blade' }); X1.cutFlag(C, foot, top, g, tip, { ...fl, part: 'top' });
  const R = U.fit(C, 'duelist', { torso: 22, head: -8, cape: 40, sash: 26 }, o, { n: g, f: [104, 262], feet: { n: [352, 566], f: [104, 568] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffe8c0' }); D6.steel(C, g, a, len, { w: 10, part: 'hilt' }); R.top(['hand_n']);
  return C.svg();
};
