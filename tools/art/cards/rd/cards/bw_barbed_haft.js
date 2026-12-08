'use strict';
// Barbed Haft: "He wrapped the mace haft in barbed wire. His palms remember." The bulwark at the top of the
// back-swing, the wire coiled down the haft biting into his grip; blood runs down the gauntlet and drips.
const { Card, DK, f } = require('../kit');
const { rigFig } = require('../rig');
module.exports = () => {
  const pal = DK.PAL.attack, C = new Card('bh', { seed: 41, pal, focus: [560, 110], rays: 20, core: 1.2 });
  const pose = { torso: 6, head: 6, upperarm_n: -40, forearm_n: -80, hand_n: 60, thigh_n: -26, shin_n: 30, thigh_f: 24 };
  const o = { at: [430, 720], scale: 1.6, rot: 14 };
  const R0 = rigFig(new Card('x', { back: false }), 'bulwark', pose, o), head = R0.tip('mace'), hand = R0.P('hand_n', R0.h.J.mace.pivot);
  rigFig(C, 'bulwark', pose, Object.assign({ filter: 'url(#fig)' }, o));
  // the wire: a coil wound down the haft from the head to the fist, barbs standing off it, bright where it catches
  const a = hand, b = head, d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], nr = [-u[1], u[0]];
  let coil = '';
  for (let t = -0.05; t < 0.82; t += 0.01) { const p = [a[0] + d[0] * t, a[1] + d[1] * t], w = Math.sin(t * 150) * 13; coil += (coil ? 'L' : 'M') + f(p[0] + nr[0] * w) + ',' + f(p[1] + nr[1] * w); }
  C.line(coil, { w: 6 }); C.line(coil, { w: 2.4, col: '#c8ccd4' });
  for (let t = 0; t < 0.8; t += 0.07) { const p = [a[0] + d[0] * t, a[1] + d[1] * t], s = Math.round(t * 100 / 7) % 2 ? 1 : -1, q = [p[0] + nr[0] * 19 * s, p[1] + nr[1] * 19 * s];
    C.raw(`<path d="M${f(q[0] - u[0] * 9)},${f(q[1] - u[1] * 9)}L${f(q[0] + nr[0] * 16 * s + u[0] * 7)},${f(q[1] + nr[1] * 16 * s + u[1] * 7)}M${f(q[0] + u[0] * 9)},${f(q[1] + u[1] * 9)}L${f(q[0] + nr[0] * 14 * s - u[0] * 9)},${f(q[1] + nr[1] * 14 * s - u[1] * 9)}" stroke="#140a06" stroke-width="4.5"/>`); }
  // blood from the grip, down the vambrace and off it
  C.fill(`M${f(hand[0] - 8)},${f(hand[1] + 10)}q-6,40 4,70q10,-30 6,-70z`, '#b01e14', 0.95);
  C.drops([[hand[0] + 4, hand[1] + 120, 1.1], [hand[0] - 14, hand[1] + 190, 0.8], [hand[0] + 16, hand[1] + 250, 0.6]], '#c41e14', { r: 10, dir: [0, 1] });
  return C.svg();
};
