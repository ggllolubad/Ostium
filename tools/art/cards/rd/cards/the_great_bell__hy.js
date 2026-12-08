'use strict';
// The Great Bell (hybrid): the game's bell caught at the top of its swing, sound breaking out of it in rings; the
// foes either side cower with their hands to their hoods.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('the_great_bell', { land: [560, 330] });
  hy.foe(C, 'cower', { at: [150, 600], h: 470, flip: true });
  hy.foe(C, 'cower', { at: [990, 600], h: 490 });
  hy.V.ring(C, 'the_great_bell', { at: [560, 280], h: 560, rot: -24, ringAt: [560, 360] });
  return C.svg();
};
