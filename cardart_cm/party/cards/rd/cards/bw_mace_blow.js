'use strict';
// Mace Blow: "Short step. Over the top edge. Again." From low, the bulwark leans in over his door and brings the mace
// down past its top edge; the smear of the swing arcs over him and the blow lands in a burst at the viewer's side.
const { Card, DK } = require('../kit');
const { rigFig } = require('../rig');
module.exports = () => {
  const pal = DK.PAL.attack, C = new Card('mb', { seed: 11, pal, focus: [860, 400], rays: 18, core: 1.4 });
  const pose = { torso: 24, head: 4, upperarm_n: -98, forearm_n: -14, hand_n: 150, thigh_n: -38, shin_n: 42, thigh_f: 34, upperarm_f: 6 };
  const o = { at: [330, 560], scale: 1.25, rot: 6 };
  const R0 = rigFig(new Card('x', { back: false }), 'bulwark', pose, o), head = R0.tip('mace'), hand = R0.J('hand_n');
  C.smear([hand[0] - 40, -120], head, -200, 130);
  C.streaks({ from: head, dir: [0.4, 1], n: 10, len: 420, spread: 220, col: pal[3], op: 0.35 });
  C.burst([head[0] + 50, head[1] + 60], 140, { dir: [0.4, 1] });
  rigFig(C, 'bulwark', pose, Object.assign({ filter: 'url(#fig)' }, o));
  return C.svg();
};
