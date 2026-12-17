'use strict';
// probe sheet (not a card): the base and its three paths at rest, through rig.js figOf
const hy = require('../hy'); const K = require('../r2kit'); const { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('bw_hunker', { land: [560, 300] });
  ['alchemist', 'alchemist_transmuter', 'alchemist_plaguewright', 'alchemist_apothecary'].forEach((k, i) => { K.lit(C, () => rigFig(C, k, { newRest: true }, { at: [150 + i * 275, 380], scale: 0.56, filter: 'url(#fig)' }));
    C.raw(`<text x="${150 + i * 275}" y="604" fill="#fff" font-size="16" text-anchor="middle">${k}</text>`); });
  return C.svg();
};
