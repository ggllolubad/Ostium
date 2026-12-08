'use strict';
// Chaser: "One for the hero, one for the foe. Both thrown hard." The alchemist hurls a full tankard overarm; ale
// sheets off it in a wide arc, the small glass already flying after it.
const { Card, smooth, poly, capsule, DK, f } = require('../kit');
const { rigFig } = require('../rig');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.attack, C = new Card('ch', { seed: 149, pal, focus: [860, 200], rays: 18, core: 1.2 });
  const pose = { torso: 26, head: 6, upperarm_n: -110, forearm_n: -50, hand_n: 0, upperarm_f: 50, forearm_f: -30, thigh_n: -44, shin_n: 46, thigh_f: 36 };
  const o = { at: [380, 520], scale: 1.12, rot: 4 };
  const R0 = rigFig(new Card('x', { back: false }), 'alchemist', pose, Object.assign({ hide: ['flask'] }, o)), hand = R0.J('hand_n');
  C.smear([hand[0] - 200, hand[1] + 260], [hand[0] + 40, hand[1] - 40], -160, 90, { op: 0.6 });
  C.streaks({ from: [780, 200], dir: [1, -0.1], n: 10, len: 420, spread: 160, col: pal[3], op: 0.4 });
  rigFig(C, 'alchemist', pose, Object.assign({ hide: ['flask'], filter: 'url(#fig)' }, o));
  // the ale sheeting off in an arc, and the tankard tumbling away from the open hand
  C.smear([hand[0] + 40, hand[1]], [860, 150], 120, 60, { col: '#c88a20', core: '#ffe08a', op: 0.95 });
  C.drops([[900, 120, 1], [940, 180, 0.8], [880, 90, 0.7], [960, 120, 0.6], [820, 110, 0.7]], '#f0b030', { r: 12, dir: [1, -0.3] });
  P.at(C, 900, 190, 52, 1.25, C2 => {
    C2.cel(smooth([[-46, -60], [46, -60], [50, 70], [-50, 70]], true, 0.3), C2.lin('#c8ccd2', '#5a6068', 0), { w: 6, rim: [6, -4] });
    for (const y of [-40, 50]) C2.cel(poly([[-52, y - 8], [52, y - 8], [52, y + 8], [-52, y + 8]]), '#6a6e76', { w: 4 });
    C2.raw('<path d="M50,-30C100,-30 100,40 50,40" fill="none" stroke="#140a06" stroke-width="18"/><path d="M50,-30C100,-30 100,40 50,40" fill="none" stroke="#a8aeb6" stroke-width="9"/>');
    C2.cel(smooth([[-50, -66], [0, -86], [50, -66], [40, -56], [-40, -56]]), '#9aa0a8', { w: 5 });   // the lid flung open
    C2.raw('<ellipse cx="0" cy="-60" rx="46" ry="12" fill="#fff4d0" stroke="#140a06" stroke-width="3"/>');
  });
  P.at(C, 1040, 120, -30, 0.9, C2 => { C2.cel(poly([[-20, -30], [20, -30], [14, 24], [-14, 24]]), 'rgba(220,240,250,0.7)', { w: 4 }); C2.raw('<path d="M-17,-14L17,-14L14,22L-14,22Z" fill="#8a1a12" opacity="0.8"/>'); });
  return C.svg();
};
