'use strict';
// Beak Mask (hybrid): the mask stands guard in its herb smoke; the plague blown at it breaks on the ward.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('al_beak_mask', { land: [560, 300] });
  hy.stream(C, 'toxin', [[1120, 200], [980, 240], [880, 280]], 70);
  hy.V.ward(C, 'al_beak_mask', { at: [520, 300], h: 330, rot: 8, R: 300, foe: false });   // the plague blown at it is the blow
  return C.svg();
};
