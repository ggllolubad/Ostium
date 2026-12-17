'use strict';
// Windward Shield: the shield braced into a blizzard coming off the foes' side; the snow drives in and parts round it,
// rime building on its weather edge, the lee behind it still.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_windward_shield', { land: [760, 300], course: 'frost' }), at = [500, 300], h = 460;
  // the blizzard driving in from the right: cold wisps and ice splinters on the wind, parting above and below the shield
  P.inkDefs(C);
  for (const [pts, wd] of [[[[1180, 60], [900, 90], [700, 70], [480, 20]], 26], [[[1180, 240], [900, 230], [720, 150], [560, 60]], 22], [[[1180, 380], [900, 400], [720, 470], [560, 560]], 22], [[[1180, 560], [900, 560], [700, 590], [480, 640]], 26]])
    C.raw(FX.stroke(C.r, 'frost', pts, wd));
  for (let i = 0; i < 12; i++) { const y = 40 + C.r() * 540, x = 760 + C.r() * 340, bend = y < at[1] ? -1 : 1, L = 160 + C.r() * 160;
    P.dry(C, [[x, y], [x - L * 0.5, y + bend * L * 0.05], [x - L, y + bend * L * 0.3]], 7 + C.r() * 6, '#e8eef2', { dry: 1, body: false, op: 0.45, bristles: 5 }); }
  hy.fall(C, 'frost', [760, 40, 1120, 560], 14, { slant: -2.2 });
  // the shield planted point-down in the snow, a drift banked against its weather side and a crust on its foot
  C.raw(`<ellipse cx="${at[0]}" cy="598" rx="320" ry="22" fill="#000" opacity="0.4" filter="url(#soft2)"/>`);
  K.obj(C, 'bw_windward_shield', { at: [at[0], at[1] + 40], h, rot: -4 });
  P.at(C, [at[0] + 40, 588], 0, 1, C2 => C2.cel(K.smooth([[-200, 30], [-120, 10], [20, 0], [140, -40], [260, -10], [380, 20], [380, 40], [-200, 40]], true, 0.6), '#dfe8ee', { w: 4, shadow: K.poly([[-220, 24], [400, 24], [400, 60], [-220, 60]]), sh: 'rgba(60,80,100,0.35)', hatch: 0.15 }));
  // rime packed on its weather edge and icicles under its rim, the game's own frost marks
  const c = FX.COL.frost;
  for (let i = 0; i < 5; i++) { const t = i / 4; C.raw(FX.hoar(C.r, [at[0] + 160 - t * 40, at[1] - 130 + t * 300], 34, 5, c)); }
  return C.svg();
};
