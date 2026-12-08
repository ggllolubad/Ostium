'use strict';
// Great Helm (hybrid): the helm stands guard; blows coming in break on the ward round it.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_scar_tissue', { land: [560, 300] });
  hy.V.ward(C, 'bw_scar_tissue', { at: [520, 310], h: 440, rot: -3, R: 290 });
  return C.svg();
};
