'use strict';
// Gore: "The barber does not wash between patients. It saves time." The duelist flicks the blood off his blade in a
// wide red fan; his gloves are red to the wrist and the floor below is spattered.
const { Card, DK, f } = require('../kit');
const { rigFig } = require('../rig');
module.exports = () => {
  const pal = DK.PAL.attack, C = new Card('rh', { seed: 97, pal, focus: [640, 300], rays: 20, core: 1.1 });
  const pose = { torso: 8, head: 6, upperarm_n: -20, forearm_n: -60, hand_n: 40, upperarm_f: -40, forearm_f: -40, thigh_n: -30, shin_n: 30, thigh_f: 26, cape: -20 };
  const o = { at: [470, 500], scale: 1.15, rot: -2 };
  const R0 = rigFig(new Card('x', { back: false }), 'duelist', pose, o), tip = R0.tip('rapier'), hn = R0.J('hand_n'), hf = R0.J('hand_f');
  C.smear([hn[0] + 40, hn[1] - 260], [tip[0] + 40, tip[1] + 20], -200, 110, { col: '#6a0c08', core: '#c42018', op: 1 });
  rigFig(C, 'duelist', pose, Object.assign({ filter: 'url(#fig)' }, o));
  // red to the wrists: blood over both gloves
  for (const h of [hn, hf]) { C.raw(`<circle cx="${f(h[0])}" cy="${f(h[1])}" r="26" fill="#a0160e" opacity="0.75" style="mix-blend-mode:multiply"/>`); C.drops([[h[0] + 6, h[1] + 50, 0.8], [h[0] - 6, h[1] + 90, 0.6]], '#c41e14', { r: 9, dir: [0, 1] }); }
  const pts = []; for (let i = 0; i < 12; i++) pts.push([tip[0] + 40 + C.r() * 260, tip[1] - 140 + C.r() * 300, 0.5 + C.r() * 0.8]);
  C.drops(pts, '#c41e14', { r: 11, dir: [1, 0.4] });
  return C.svg();
};
