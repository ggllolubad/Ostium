'use strict';
const K = require('../r2kit'), P = require('../r2parts'), V = require('../parts_vs'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_banked_coals', { land: [560, 200] }); P.inkDefs(C); V.defs(C);
  const H = [{ view: 'palm', sq: 0.6, curls: [0.3, 0.35, 0.4, 0.45], spread: 0.0, thumb: [-0.2, 0.4], cdir: 1 },
             { view: 'palm', sq: 0.5, curls: [0.6, 0.62, 0.65, 0.7], spread: 0.0, thumb: [0, 0.3], cdir: -1 },
             { view: 'back', sq: 0.5, curls: [0.5, 0.55, 0.6, 0.65], spread: 0.0, thumb: [-0.3, 0.3], cdir: 1 },
             { view: 'palm', sq: 0.4, curls: [0.4, 0.45, 0.5, 0.55], spread: 0.0, thumb: [-0.5, 0.2], cdir: 1 }];
  H.forEach((hd, i) => { const o = { at: [150 + i * 270, 420], scale: 1.3, hide: ['nimbus', 'sleeve_n', 'sleeve_f', 'upperarm_f', 'forearm_f', 'hand_f'].concat(V.HIDE_STACKS), hands: { n: hd } };
    const R = V.draw(C, { upperarm_n: -40, forearm_n: -110, hand_n: -100 }, o);
    C.raw(`<text x="${150 + i * 270 - 100}" y="40" fill="#fff" font-size="16">${JSON.stringify(hd).slice(0, 40)}</text>`); });
  return C.svg();
};
