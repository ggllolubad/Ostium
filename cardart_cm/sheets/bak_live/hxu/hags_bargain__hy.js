'use strict';
// Hag's Bargain (hx-N 2026-12-22). A hut of cut peat on the bog at sundown, a turf fire in it. The hand of a barrow hag stands open in it, a giantess's, all peat and moss with fern grown up the arm; nothing more of her is seen. The Hexweaver sets one palm on a holed stone and lays the other, small and bandaged, in that hand -> the low sun comes in at the door behind her -> and the shadows of three foes standing in it, armed, lie across the great palm: they are what is given.
// Anchor: small hand in great hand. Layers: wall, door, fire, floor -> stone -> great hand, shadows in it -> her far arm -> her -> near arm, hand.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), J = require('../parts_hx4'), Z = require('../parts_hx6'), N8 = require('../parts_hx8'), N = require('../parts_hx9'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('hags_bargain', { land: [720, 440] }), lit = '#ffc080', T = N.peatHut(C, { door: [14, 214, 96, 410], fire: [1010, 392] }); T.out(); T.after();
  C.raw(`<path d="M20,130L208,120L960,330L960,560L20,410Z" fill="${Z.lg(C, [[0, '#ffc070', 0.5], [1, '#ffc070', 0.1]], [0, 0, 1, 0])}" filter="url(#soft)"/>`);
  Z.shade(C, 742, 614, 320, 20, 0.7); Y.hagStone(C, [742, 570], 300, 62, 0, { hx: 0.5, hy: -0.1, R: 0.17, seed: 5 });
  N.bogHand(C, [736, 570], -80, 2.2, [720, 810], P => { void P; for (const [x, y, h, w, s] of [[706, 536, 178, 25, -1], [776, 528, 200, 28, -1], [846, 516, 182, 25, 1]]) N.shadeFoe(C, [x, y], [x + 6, y - h], w, s, 0.88); }, { side: -1 });
  Z.shade(C, 590, 536, 70, 13, 0.55);
  const s = 1.24, g = { at: [396, 474], scale: s, hide: ['pin', 'poppet', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] }, w = [640, 440], LT = { dx: 6, dy: 4, rim: lit }, R = U.fit(C, 'hexweaver', { torso: 14, head: -12 }, g, { n: w });
  N8.her(C, R, s, LT, { k: 1.14, far: false }); const sh = R.J('upperarm_f'); N8.farHand(C, [sh[0] - 6, sh[1] + 6], [612, 398], [574, 496], 50, s * 0.92, 0.44); Z.overArm(C, R, LT, true); Z.clean(C, () => N8.brightened(C, 1.14, () => R.top(['head']))); R.top(['upperarm_n', 'forearm_n']);
  const e = R.J('forearm_n'), a = Math.atan2(w[1] - e[1], w[0] - e[0]) * 180 / Math.PI; J.openHand(C, R, w, 0.5, { turn: 12 - a }); J.wristRag2(C, [w[0] - 5, w[1] - 1], a, 22); { const Q = Z.frame(w, 12, 0.5 / 0.54); for (const x of [34, 50]) { Z.line(C, [Q(x, -25), Q(x + 5, 0), Q(x, 26)], 12, INK); Z.line(C, [Q(x, -25), Q(x + 5, 0), Q(x, 26)], 8.6, '#d8ccac'); } }
  return C.svg();
};
