'use strict';
// Overdraw (pv-b1, 2026-12-22). The butts by day, a round straw target at the end of the strip. Close at the left he has the crossbow up at his shoulder and hauls the string by hand far past its nut, back under his chin -> the lath is bent round beyond what it can bear -> its upper limb is breaking at the bend, white splinters standing out of it and flying.
// The bow is at shoulder height. Anchor: the breaking limb. Layers: field, butts -> him -> bow, bolt, string -> fists -> splinters.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), B3 = require('../parts_bw3'), G = require('../parts_pvs').G, V = require('../parts_pv5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_overdraw', { land: [640, 220] }), lit = '#fff4d0'; V.withRaw(C, t => t.replace(/fill="#6c7c40" stroke="#2a3418" stroke-width="3"/, `fill="${G.lg(C, [[0, '#8a9a54'], [0.45, '#76864a'], [1, '#76864a', 0]])}"`), () => Z.butts(C));
  G.soft(C, 210, 304, 430, 11, 0.95, '#66763f'); 
  const b = [196, 350], u = [0.997, -0.08], F0 = (x, y) => [b[0] + u[0] * x - u[1] * y, b[1] + u[1] * x + u[0] * y], h = 176, sk = x => ({ at: F0(x, 4), dir: u, down: [-u[1], u[0]], top: F0(x, -17), low: F0(x, 17) }), o = { at: [140, 604], scale: 1.32, lit: { dx: -5, dy: 4, rim: lit } }, pose = { torso: -4, head: 6 }, ar = { f: { hand: 'cradle', stock: sk(316) }, n: { to: F0(h - 6, 2), hand: 'fist', grip: -98 } };
  G.man(C, pose, o, { ...ar, mid: H => { H.back('f'); H.card(() => Z.overBow(C, b, u, 520, 236, 176, h)); H.hand('f'); H.arm('n'); }, top: H => { H.fore('n'); H.back('n'); H.hand('n'); } }).put();
  for (const [x, y, a, l] of [[640, 70, -60, 54], [700, 120, -20, 44], [560, 44, -110, 38], [730, 200, 10, 34], [600, 30, -80, 28], [760, 70, -40, 30]]) B3.splinter(C, [x, y], a, l, 12, x);
  return C.svg();
};
