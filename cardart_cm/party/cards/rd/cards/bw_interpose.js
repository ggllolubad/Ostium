'use strict';
// Interpose: "Get behind the door. All of you." The bulwark plants the door and sets his shoulder to it; the volley
// breaks on its face in sparks; two of the company crouch in its shadow.
const { Card, poly, DK } = require('../kit');
const { rigFig } = require('../rig');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.skill, C = new Card('ip', { seed: 23, pal, focus: [900, 260], rays: 16, core: 1.25 });
  C.def('<filter id="shadowfig"><feColorMatrix values="0.12 0 0 0 0.01  0 0.2 0 0 0.04  0 0 0.22 0 0.05  0 0 0 1 0"/></filter>');
  // the company crouched in the door's shadow, behind the bulwark
  rigFig(C, 'oracle', { torso: 40, head: 20, thigh_n: -80, shin_n: 120, thigh_f: -60, shin_f: 120, upperarm_n: -40, forearm_n: -60 }, { at: [170, 520], scale: 0.62, filter: 'url(#shadowfig)' });
  rigFig(C, 'alchemist', { torso: 35, head: 15, thigh_n: -80, shin_n: 120, thigh_f: -70, shin_f: 120, upperarm_n: -30, forearm_n: -80 }, { at: [330, 560], scale: 0.66, filter: 'url(#shadowfig)' });
  // the volley from the right
  for (let i = 0; i < 8; i++) C.streaks({ from: [1060 - (i % 3) * 30, 60 + i * 66], dir: [-1, 0.06], n: 2, len: 260, spread: 6, col: pal[3], op: 0.5 });
  const pose = { torso: 14, head: 4, thigh_n: -34, shin_n: 36, thigh_f: 30, shin_f: 4, upperarm_f: -14, forearm_f: -6, upperarm_n: -20, forearm_n: -30, hand_n: 40 };
  const R = rigFig(C, 'bulwark', pose, { at: [600, 470], scale: 1.22, rot: -3, filter: 'url(#fig)' });
  // arrows broken on the door's face, sparks where the rest glance off
  const bb = R.bbox('door'), d = [bb[2], bb[1]];
  for (const [t, R2] of [[0.15, 60], [0.42, 90], [0.7, 70]]) C.burst([bb[2] - 10, bb[1] + (bb[3] - bb[1]) * t], R2, { dir: [1, 0] });
  const arrow = (x, y, a, L) => P.at(C, x, y, a, 1, C2 => { C2.cel(poly([[0, -4], [L, -4], [L, 4], [0, 4]]), '#6a4a2a', { w: 3.5, tone: 0 }); C2.cel(poly([[L - 4, -14], [L + 30, -8], [L + 30, 8], [L - 4, 14], [L + 8, 0]]), '#d8d0c0', { w: 3 }); });
  arrow(bb[2] + 120, bb[1] + (bb[3] - bb[1]) * 0.3, 176, 110); arrow(bb[2] + 150, bb[1] + (bb[3] - bb[1]) * 0.56, 188, 100);
  P.at(C, 990, 120, -40, 1, C2 => { C2.cel(poly([[0, -4], [70, -4], [72, 5], [0, 4]]), '#6a4a2a', { w: 3 }); C2.cel(poly([[-10, -10], [0, 0], [-10, 10], [-30, 6], [-30, -6]]), '#c8c0b0', { w: 3 }); });
  return C.svg();
};
