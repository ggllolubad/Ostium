'use strict';
// Light Feet (batch du-b2, 2026-12-22). An inn's long table by firelight. The foe has swept a full long blade across the board at his ankles -> he is off the table, knees tucked, soles a hand's breadth over the steel -> the blade goes on under him.
// Anchor: the blade under the feet. Layers: room -> foe -> table -> blade -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), G = require('../parts_al3'), F3 = require('../parts_fix3'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_light_feet', { land: [560, 400] }), L = [420, 330], lit = '#ffd49a'; F6.innPlain(C, { L: [300, 300] });
  const M = Y.foe(C, [[1010, 660], [1000, 540], [976, 430], [932, 330], [886, 270]], 0.94, -1, { L, lit, eyes: 'wide', seed: 5, head: 6, rimW: 4, glow: 0.12 });
  X.tableTop(C, 446, 548); C.raw('<rect x="-10" y="585" width="1140" height="40" fill="#0c0705"/>'); F3.handUp(C, M, [1000, 378], [1050, 426], [1046, 344], { flip: true });
  G.candleBranch(C, [196, 500], 0.62); G.loaf(C, [320, 512], 42);
  C.raw('<ellipse cx="470" cy="486" rx="180" ry="18" fill="#000" opacity="0.5" filter="url(#soft)"/><ellipse cx="560" cy="474" rx="260" ry="8" fill="#000" opacity="0.4" filter="url(#soft)"/>');
  F6.foeSword(C, M, [916, 390], [866, 470], [790, 428], 181, 450, 15);
  const o = { at: [446, 226], scale: 0.7, rot: 0, hide: ['rapier', 'dagger'] }, g = [544, 152], R = U.fit(C, 'duelist', { torso: 10, head: 8, cape: 58, sash: 50 }, o, { n: g, f: [336, 130], feet: { n: [522, 326], f: [388, 318] }, heel: { n: 14, f: 30 } });
  F6.him(C, R, { dx: 5, dy: 5, rim: '#ffd49a' }); F6.rapierIn(C, R, g, -20, 236, { k: 1.05, kh: 0.76 });
  return C.svg();
};
