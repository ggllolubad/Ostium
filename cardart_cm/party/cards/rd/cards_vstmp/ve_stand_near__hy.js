'use strict';
const K = require('../r2kit'), P = require('../r2parts'), V = require('../parts_vs'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_stand_near', { land: [560, 200] }); P.inkDefs(C); V.defs(C);
  const poses = [[-40, 160, 70, -40], [-30, 140, 80, -20], [-60, 170, 100, 0], [-20, 150, 60, -60]];
  poses.forEach(([ua, fe, uf, ff], i) => { const o = { at: [140 + i * 280, 360], scale: 0.62, hide: ['nimbus', 'sleeve_n', 'sleeve_f'].concat(V.HIDE_STACKS), hands: { n: V.FIST } };
    V.draw(C, { torso: 4, upperarm_n: ua, forearm_n: fe, upperarm_f: uf, forearm_f: ff }, o);
    C.raw(`<text x="${140 + i * 280 - 80}" y="40" fill="#fff" font-size="18">${ua} ${fe} ${uf} ${ff}</text>`); });
  return C.svg();
};
