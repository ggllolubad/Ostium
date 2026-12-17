'use strict';
const hy = require('../hy'); const K = require('../r2kit'); const A = require('../parts_al');
module.exports = () => {
  const C = hy.card('al_chaser', { land: [560, 300] });
  ['alchemist', 'alchemist_transmuter', 'alchemist_plaguewright', 'alchemist_apothecary'].forEach((k, i) => {
    const R = A.hero(C, { newRest: true }, { cls: k, at: [150 + i * 275, 380], scale: 0.56 }); R.put();
    C.raw(`<text x="${150 + i * 275}" y="604" fill="#fff" font-size="16" text-anchor="middle">${k}</text>`); });
  return C.svg();
};
