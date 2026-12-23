'use strict';
// Bar the Door (batch bw-b1, 2026-12-22; drawn facing right, then flipped). A gate hall by torchlight, fire outside showing down the crack of the great double door. The far end of the bar, a squared oak beam, already sits in its iron bracket -> he has got his shoulder under the rest of it, one fist round its lower edge and one palm flat on it, and is heaving it up over the near bracket ->
// two boards above it have been stove in from outside, and a hooded thing has got its arm and a cleaver through: the blade has bitten deep into the bar and stuck, chips flying. Anchor: the bar. Layers: wall, foe in the gap, door -> brackets' backs -> him -> bar -> brackets' fronts -> cleaver, fist, cut -> near arm -> chips, dust.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), HX = require('../parts_hx'), X = require('../parts_x1'), Y = require('../parts_x2'), B = require('../parts_bw3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_k_bar_the_door', { land: [760, 270] }), lit = '#ffc47c'; let F; const g = [724, 176], a = 140, t = a * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], n = [-u[1], u[0]], Q = (x, y) => [g[0] + u[0] * x - n[0] * y, g[1] + u[1] * x - n[1] * y];
  B.gateHall(C, { gapAt: { i: [6, 7, 8], y: [[96, 330], [84, 330], [112, 326]] }, behind: () => { F = Y.foe(C, [[850, 560], [850, 460], [848, 370], [838, 292], [826, 244]], 0.72, -1, { L: [700, 60], lit: '#ffd898', eyes: 'wide', seed: 6, head: 6, rimW: 4, shadow: false }); F.arm([826, 330], [752, 300], g, null); } });
  const l = [452, 334], q = [902, 334], b0 = [176, 190], b1 = [964, 306], bar = () => X.oakBeam(C, b0, b1, 62, { t: 18, seed: 5 }); for (const e of ['back', 'front']) B.barBracket(C, l, e); B.barBracket(C, q, 'back');
  // knees bent deep, his shoulder under the bar: near fist round its lower edge from below, far palm flat on its face, fingers up
  const o = { at: [262, 432], scale: 0.86, feet: { n: [118, 560], f: [404, 556] } }, R = W.him(C, { torso: 12, head: 4 }, o, { n: { to: [446, 276], len: 1.15, bend: 1, grip: 8, maxBend: 110 }, f: { to: [540, 262], len: 1.62, bend: 1, open: true, spread: 0.3, curl: 0.05, wrist: -58 } });
  R.shadow(604); R.farArm(); R.draw({ far: false }); bar(); B.barBracket(C, q, 'front'); R.only(['torso', 'head']); R.top('f', ['fore', 'hand']); R.top('n');
  HX.steelCleaver(C, g, u, 1, 1.3, {}); F.grip([g[0] - u[0] * 14, g[1] - u[1] * 14], a, 1.35);
  B.clip(C, B.poly([Q(34, 40), Q(170, 40), Q(170, 190), Q(-20, 190)]), bar);
  C.raw(`<path d="${B.poly([Q(46, 40), Q(66, 31), Q(92, 37), Q(120, 30), Q(152, 36), Q(160, 45), Q(140, 60), Q(116, 50), Q(88, 64), Q(64, 52), Q(48, 56)])}" fill="#f4d4a0" stroke="#2a160a" stroke-width="3.4" stroke-linejoin="round"/>`); for (const [x, y, l] of [[60, 52, 60], [92, 60, 84], [128, 52, 52]]) { const e = Q(x, y); X.line(C, [e, [e[0] - 10, e[1] + l * 0.12], [e[0] - l, e[1] + 2 - l * 0.02]], 3.4, '#1c0f08', 0.85); }
  for (const [x, y, d, l, w] of [[596, 190, -150, 74, 15], [622, 138, -112, 60, 13], [574, 246, 170, 52, 11], [662, 330, 104, 58, 12], [560, 150, -140, 40, 9], [712, 352, 70, 46, 10]]) B.splinter(C, [x, y], d, l, w, x); W.chips(C, Q(100, 44), -150, 22, { spread: 200, R: 170, seed: 7, cols: ['#f4d4a0', '#c8925c', '#7a5030'] });
  // splinters of the boards, thrown inward, and the dust shaken out of the arch
  for (const [x, y, d, l, w] of [[690, 96, -160, 64, 13], [868, 150, -20, 70, 14], [880, 236, 24, 54, 12]]) B.splinter(C, [x, y], d, l, w, x);
  PV.flipCard(C); return C.svg();
};
