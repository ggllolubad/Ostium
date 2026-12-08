'use strict';
// Hunker: "Sabatons in the mud. Let them try." The bulwark sunk low behind the planted door, shoulder to it, boots
// driven into the mud; blows break on the door and mud kicks up round his feet.
const { Card, smooth, poly, DK, f } = require('../kit');
const { rigFig } = require('../rig');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.skill, C = new Card('hk', { seed: 301, pal, focus: [860, 320], rays: 16 });
  for (let i = 0; i < 6; i++) C.streaks({ from: [1080 - (i % 2) * 40, 120 + i * 70], dir: [-1, 0.1], n: 2, len: 240, spread: 8, col: pal[3], op: 0.5 });
  // the mud he's sunk in
  C.fill('M0,520C200,500 500,530 760,505C900,495 1040,515 1120,510L1120,612L0,612Z', '#1a120a');
  C.fill('M0,540C260,525 520,548 1120,532L1120,612L0,612Z', '#100a06');
  const pose = { torso: 30, head: 14, thigh_n: -70, shin_n: 95, thigh_f: -10, shin_f: 70, foot_f: -20, upperarm_f: -10, forearm_f: -20, upperarm_n: -30, forearm_n: -60, hand_n: 40 };
  const R = rigFig(C, 'bulwark', pose, { at: [520, 400], scale: 1.12, rot: -2, filter: 'url(#fig)' });
  // mud thrown up round the boots
  for (const ft of ['foot_n', 'foot_f']) { const p = R.J(ft); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (C.r() - 0.5) * 2.2, d = 30 + C.r() * 90, q = [p[0] + Math.cos(a) * d, p[1] + 30 + Math.sin(a) * d * 0.7], s = 5 + C.r() * 9; C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(s)}" ry="${f(s * 0.7)}" fill="#2a1c10" stroke="#120a06" stroke-width="2"/>`); } }
  const bb = R.bbox('door');
  for (const [t, R2] of [[0.2, 80], [0.5, 110], [0.78, 70]]) C.burst([bb[2] - 6, bb[1] + (bb[3] - bb[1]) * t], R2, { dir: [1, 0] });
  return C.svg();
};
