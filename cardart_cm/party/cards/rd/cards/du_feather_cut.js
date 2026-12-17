'use strict';
// Flourish: "Held back for the beat when it matters. Then light as a feather." The duelist turns the point in a
// looping flourish; the blade's path hangs in the air as a ribbon of light, a cut feather drifting through it.
const { Card, DK, f } = require('../kit');
const { rigFig } = require('../rig');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.attack, C = new Card('fl', { seed: 311, pal, focus: [760, 230], rays: 18 });
  const pose = { torso: 14, head: -12, upperarm_n: -96, forearm_n: -10, hand_n: -16, upperarm_f: 70, forearm_f: 40, thigh_n: -28, shin_n: 30, thigh_f: 24, cape: -26 };
  const o = { at: [360, 480], scale: 1.08, rot: -3 };
  const R0 = rigFig(new Card('x', { back: false }), 'duelist', pose, o), tip = R0.tip('rapier');
  // the flourish: a looping path traced by the point, light at its newest end
  let d = ''; for (let t = 0; t <= 1.0001; t += 0.01) { const a = t * Math.PI * 3.4 + 2, rr = 50 + t * 140, x = tip[0] + 260 + Math.cos(a) * rr * 1.4 - (1 - t) * 120, y = tip[1] + 140 + Math.sin(a) * rr * 0.7; d += (d ? 'L' : 'M') + f(x) + ',' + f(y); }
  C.line(d, { w: 16, col: pal[2], op: 0.35 }); C.line(d, { w: 6, col: pal[3], op: 0.7 }); C.line(d, { w: 2, col: '#fff6e0', op: 0.9 });
  rigFig(C, 'duelist', pose, Object.assign({ filter: 'url(#fig)' }, o));
  // the feather, cut clean in two, drifting
  for (const [x, y, a, s] of [[880, 360, 30, 1.6], [960, 430, -40, 1.2]]) P.at(C, x, y, a, s, C2 => { C2.cel('M0,-50C20,-30 22,20 0,50C-22,20 -20,-30 0,-50Z', '#d8d0c0', { w: 3 }); C2.line('M0,-50L0,60', { w: 2.5 }); for (let i = -4; i <= 4; i++) C2.line(`M0,${i * 10}l${i % 2 ? 16 : -16},${-8}`, { w: 1.2, op: 0.6 }); });
  return C.svg();
};
