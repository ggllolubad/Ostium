'use strict';
// Fire Flask (hybrid): the game's flask model in flight, wick blazing, fire streaming behind, about to land.
const { Card, DK } = require('../kit');
module.exports = () => {
  const pal = DK.PAL.fire, C = new Card('ffh', { seed: 229, pal, focus: [900, 430], rays: 18, course: 'fire' });
  C.streaks({ from: [640, 260], dir: [1, 0.6], n: 12, len: 460, spread: 160, col: pal[3], op: 0.45 });
  C.efStroke('fire', [[120, 60], [300, 120], [480, 200], [600, 250]], 50);
  C.img('/home/claude/ostium/build/emblem2/_objcut/fl_fire.png', { at: [700, 320], h: 480, rot: 64, filter: 'url(#fig)' });
  C.ef('fire', [960, 470], 140, [1, 0.6]);
  return C.svg();
};
