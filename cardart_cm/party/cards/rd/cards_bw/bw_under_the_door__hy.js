'use strict';
// Saint's Banner. Chain: the banner is planted in the ground -> the saint's light falls from it in a circle round its
// foot, and whoever stands in it is warded (Block and Ward).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_under_the_door', { land: [560, 240] }); P.inkDefs(C);
  const id = 'bw_under_the_door', at = [560, 300], h = 600, foot = P.objFr(id, at, h, 0, [0.5, 1]);
  C.raw(`<ellipse cx="560" cy="590" rx="330" ry="44" fill="#f4e2a0" opacity="0.35" filter="url(#soft2)"/><ellipse cx="560" cy="590" rx="330" ry="44" fill="none" stroke="#f4e2a0" stroke-width="4" opacity="0.7"/>`);
  C.glow(560, 300, 300, '#f4e2a0', 0.4);
  // the ailments at the edge, pushed back from the light
  K.obj(C, id, { at, h });
  C.raw(`<ellipse cx="${f(foot[0])}" cy="${f(foot[1] - 4)}" rx="26" ry="8" fill="#2a1a0c"/>`);
  return C.svg();
};
