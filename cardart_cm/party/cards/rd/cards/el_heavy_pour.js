'use strict';
// Deluge: "The great working is one gesture. Everything before it was the ink." The elementalist flings both arms
// down and the sky empties: a wall of water comes down on the foes and breaks into a wave.
const { Card, smooth, DK } = require('../kit');
const { rigFig } = require('../rig');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.water, C = new Card('dl', { seed: 351, pal, focus: [820, 200], rays: 20, course: 'water' });
  for (const [x, s] of [[860, 1.0], [1010, 0.85]]) P.at(C, x, 420, 0, s, C2 => { const D = '#061422'; C2.fill(smooth([[-60, 300], [-66, 100], [-30, -10], [40, -10], [70, 100], [60, 300]]), D); C2.fill(smooth([[-30, -10], [-36, -90], [0, -110], [40, -86], [30, -10]]), D); });
  // the water coming down in a column and breaking
  C.efStroke('water', [[700, -60], [760, 80], [860, 220], [920, 330]], 90);
  C.ef('water', [930, 380], 190, [1, 0.3]);
  C.ef('water', [780, 470], 130, [-1, 0.2]);
  const pose = { torso: 14, head: -10, upperarm_n: -60, forearm_n: -30, upperarm_f: -40, forearm_f: -20, thigh_n: -30, shin_n: 30, thigh_f: 26 };
  rigFig(C, 'elementalist', pose, { at: [320, 470], scale: 1.1, rot: -2, hide: ['sign'], filter: 'url(#fig)' });
  return C.svg();
};
