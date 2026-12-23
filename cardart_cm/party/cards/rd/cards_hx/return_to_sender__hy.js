'use strict';
// Recoil (return_to_sender; hx-M 2026-12-22). Bare chalk downs on a windy day, a white horse cut in the far slope. From below the foe has thrown its spear up at her -> she stands on a barrow top, staff planted, and holds up a hand glass: in it the spear still comes on -> the real one has gone round before the glass and flies back point first the way it came; the foe, arm still out from the throw, ducks.
// Anchor: the spear. Layers: downs, horse -> foe -> trail -> her, staff -> glass -> fist -> spear.
const K = require('../r2kit'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), HU = require('../parts_hxu'), PV = require('../parts_pv'), U = require('../parts_du2'), W5 = require('../parts_bw5'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z6 = require('../parts_hx6'), Z = require('../parts_hx7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('return_to_sender', { land: [420, 300] }), lit = '#fffbe4'; Z.openDowns(C);
  Z6.shade(C, 166, 592, 120, 13, 0.7); const M = Y.foe(C, [[150, 592], [142, 538], [140, 486], [150, 440], [168, 406]], 0.72, 1, { L: [340, 80], lit, eyes: 'wide', seed: 5, rimW: 4, alw: 3.4, head: 4, shadow: false });
  M.arm([130, 466], [66, 420], [104, 346], 'open', true); M.arm([184, 470], [254, 476], [316, 436], 'open');
  const gf = [756, 212], c = [733, 118], o = { at: [934, 306], scale: 0.94, mirror: true, hide: ['pin', 'poppet', 'hand_f'] }, gn = [1030, 262], R = U.fit(C, 'hexweaver', { torso: 4, head: -4, skirt: 22 }, o, { n: gn, f: gf, flip: 'n', feet: { n: [880, 470], f: [984, 470] } });
  Z6.shade(C, 930, 480, 110, 10, 0.6); J.litClean(C, R, { dx: 7, dy: 4, rim: lit }); H.thornStaff(C, [1024, 490], [1044, 150], 9, { seed: 11, bend: 6 }); R.top(['hand_n']);
  Z.flightTrail(C, [[694, 172], [672, 194], [646, 214], [616, 236]], { w: 8, gap: 12 });
  Z.handGlass(C, c, 46, 58, 80, 60, () => Z.spearAtUs(C, [709, 84], [749, 152], 62, 17), { tilt: -4 }); HU.farFist(C, R, 0.94, { m: -1 }); HR.wraps(C, R.J('hand_f'), U.ang(R.J('forearm_f'), R.J('hand_f')), 14);
  W5.spear(C, [606, 244], [306, 356], { w: 13, hl: 92, hw: 19 }); 
  return C.svg();
};
