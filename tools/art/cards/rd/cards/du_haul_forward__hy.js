'use strict';
// Haul Forward: "No one hides at the back of a queue for the block." The duelist leans back hard on a chain; its
// hook has a foe by the collar and drags it, stumbling, out of the line.
const { Card, smooth, DK, f } = require('../kit');
const { rigFig } = require('../rig');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.attack, C = new Card('hf', { seed: 151, pal, focus: [880, 260], rays: 18, core: 1.1 });
  C.img('/home/claude/ostium/assets/art/rigs/thrall/full.png', { at: [930, 360], h: 620, rot: -24, dark: 0.3 });
  const pose = { torso: -24, head: 10, upperarm_n: -84, forearm_n: -6, upperarm_f: -74, forearm_f: -10, thigh_n: -50, shin_n: 20, thigh_f: 40, shin_f: 10, cape: -20 };
  const o = { at: [330, 470], scale: 1.12, rot: -6 };
  const R0 = rigFig(new Card('x', { back: false }), 'duelist', pose, Object.assign({ hide: ['rapier', 'dagger'] }, o)), a = R0.J('hand_n'), b = [880, 250];
  C.streaks({ from: [820, 300], dir: [-1, 0.2], n: 10, len: 300, spread: 160, col: pal[3], op: 0.35 });
  for (let i = 0; i < 15; i++) { const t = i / 14, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    P.at(C, p[0], p[1], ang + (i % 2 ? 90 : 0), 1, C2 => C2.raw(`<ellipse cx="0" cy="0" rx="20" ry="10" fill="none" stroke="#140a06" stroke-width="10"/><ellipse cx="0" cy="0" rx="20" ry="10" fill="none" stroke="#9a9ea6" stroke-width="5"/>`)); }
  P.at(C, b[0] + 10, b[1] - 4, -20, 1.3, C2 => { C2.raw('<path d="M0,0C40,-10 60,30 40,60C20,80 -10,70 -12,48" fill="none" stroke="#140a06" stroke-width="16" stroke-linecap="round"/><path d="M0,0C40,-10 60,30 40,60C20,80 -10,70 -12,48" fill="none" stroke="#a8acb4" stroke-width="8" stroke-linecap="round"/>'); });
  rigFig(C, 'duelist', pose, Object.assign({ hide: ['rapier', 'dagger'], filter: 'url(#fig)' }, o));
  return C.svg();
};
