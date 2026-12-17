'use strict';
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), V = require('../parts_vs'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_lift', { land: [560, 200], course: 'frost' }); P.inkDefs(C); V.defs(C);
  const poses = [[20, 15, -80, 100], [25, 20, -70, 100], [15, 10, -85, 100], [20, 0, -60, 100]];
  poses.forEach(([tor, hd, ua, fe], i) => { const bo = { at: [150 + i * 270, 430], scale: 0.62, mirror: true, hide: ['door', 'mace', 'upperarm_f', 'forearm_f', 'hand_f'] };
    const R = V.hero(C, 'bulwark', { torso: tor, head: hd, thigh_n: -74, shin_n: 104, thigh_f: -14, shin_f: 96, upperarm_n: ua, forearm_n: fe }, bo);
    const hb = R.bbox('head'); C.raw(`<rect x="${f(hb[0])}" y="${f(hb[1])}" width="${f(hb[2]-hb[0])}" height="${f(hb[3]-hb[1])}" fill="none" stroke="#f0f" stroke-width="1"/><text x="${150 + i * 270 - 60}" y="60" fill="#fff" font-size="18">${tor} ${hd} ${ua} ${fe}</text>`); });
  return C.svg();
};
