'use strict';
// Sweep: "Two foes in reach is one foe too many. For them." One flat cut that takes both: the duelist wrenched round
// in the turn, the blade's arc a crescent of light across the card, two foes cut along it.
const { Card, smooth, DK } = require('../kit');
const { rigFig } = require('../rig');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.attack, C = new Card('sw', { seed: 61, pal, focus: [840, 300], rays: 20, core: 1.1 });
  const foe = (x, y, s) => P.at(C, x, y, 0, s, C2 => { const D = '#2a0a08';
    C2.fill(smooth([[-60, 300], [-70, 120], [-40, 0], [0, -20], [50, 0], [70, 120], [60, 300]]), D);
    C2.fill(smooth([[-34, -20], [-30, -90], [0, -110], [34, -86], [34, -20], [0, -6]]), D);
    C2.raw(`<circle cx="-10" cy="-62" r="5" fill="${pal[3]}"/><circle cx="14" cy="-64" r="4" fill="${pal[3]}"/>`); });
  C.img('/home/claude/ostium/assets/art/rigs/hollow_wanderer/full.png', { at: [790, 330], h: 600, rot: 4, dark: 0.35 }); C.img('/home/claude/ostium/assets/art/rigs/mold_wight/full.png', { at: [1000, 350], h: 560, rot: -6, dark: 0.45 });
  const pose = { torso: 20, head: -10, upperarm_n: -92, forearm_n: -8, hand_n: 10, upperarm_f: 100, forearm_f: 40, thigh_n: -52, shin_n: 60, thigh_f: 46, cape: -50 };
  const o = { at: [300, 470], scale: 1.08, rot: 6 };
  const R0 = rigFig(new Card('x', { back: false }), 'duelist', pose, o), tip = R0.tip('rapier');
  C.smear([40, 520], [1120, 300], 200, 90);
  for (const [x, y] of [[800, 350], [990, 370]]) { C.raw(`<path d="M${x - 90},${y + 14}L${x + 90},${y - 14}" stroke="#fff6e0" stroke-width="8" stroke-linecap="round"/>`); C.drops([[x + 40, y - 40, 1], [x + 70, y - 10, 0.8], [x + 20, y - 70, 0.7]], '#b01e14', { r: 9, dir: [1, -0.3] }); }
  rigFig(C, 'duelist', pose, Object.assign({ filter: 'url(#fig)' }, o));
  return C.svg();
};
