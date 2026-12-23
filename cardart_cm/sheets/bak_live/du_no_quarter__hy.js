'use strict';
// No Quarter (batch du-b2, 2026-12-22). A hill fort at first light. Somebody has put up a white flag; he has cut it in two on its staff -> one half hangs, the other is falling -> over the wall behind it come three armed foes, and there will be no parley.
// Anchor: the cut cloth. Layers: hills -> foes -> wall -> staff, flag -> him, blade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_no_quarter', { land: [660, 230] }), L = [330, 260], lit = '#ffe8c0'; T.hillFort(C);
  const F = (s, k, o) => Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'wide', glow: 0.12, rimW: 4 }, o));
  { const M = F([[880, 462], [876, 420], [866, 350], [850, 278], [834, 234]], 0.66, { seed: 3, head: 2 }); M.sword([890, 296], [930, 240], [904, 170], -112, 150, 9); M.arm([846, 312], [796, 344], [782, 372], 'fist'); }
  { const M = F([[1080, 462], [1078, 400], [1070, 330], [1052, 236], [1034, 182]], 0.72, { seed: 7, head: 4 }); M.axe([1088, 262], [1124, 200], [1086, 124], -118, 84, 62, 1, 84); M.arm([1040, 276], [992, 316], [984, 366], 'fist'); }
  T.drystone(C, 610, 1140, 372, 492, { seed: 6 });
  T.whiteFlag(C, [516, 612], [504, 52], { h: 172, w0: 100, fall: [660, 196, 24], w1: 118 });
  { const M = F([[1010, 680], [1006, 590], [986, 510], [952, 440], [922, 400]], 0.68, { seed: 5, head: 4, wind: 0.3 }); M.cleaver([994, 450], [1056, 440], [1070, 370], -70, 1, 1.1); M.arm([946, 470], [880, 500], [838, 452], 'open', true); }
  const o = { at: [226, 356], scale: 0.94, hide: ['rapier', 'dagger'] }, g = [378, 346]; U.feetShadow(C, [120, 348], 600); U.rapier(C, g, -6, 270, { k: 1.15 });
  const R = U.fit(C, 'duelist', { torso: 26, head: -12, cape: 40, sash: 26 }, o, { n: g, f: [98, 254], feet: { n: [342, 566], f: [98, 568] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffe8c0' }); R.top(['hand_n']);
  return C.svg();
};
