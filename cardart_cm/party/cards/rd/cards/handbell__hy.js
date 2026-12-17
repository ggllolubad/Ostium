'use strict';
// Handbell (hybrid): the bell swung hard; its note goes out in rings and the foes on every side clutch their hoods.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('handbell', { land: [560, 300] });
  hy.foe(C, 'cower', { at: [150, 600], h: 470, flip: true });
  hy.foe(C, 'cower', { at: [980, 600], h: 490 });
  hy.foe(C, 'cower', { at: [830, 580], h: 440, back: true });
  hy.V.ring(C, 'handbell', { at: [540, 290], h: 440, rot: -30, ringAt: [600, 380] });
  return C.svg();
};
