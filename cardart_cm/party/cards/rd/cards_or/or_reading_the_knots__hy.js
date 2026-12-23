'use strict';
// Knotwork (or_reading_the_knots; OT, 2026-12-23). A net loft over a harbour. The Augur ties one knot small, in a short length of twine between her fingers -> the same knot, huge, has worked itself shut round the foe's great sword -> it stares at a blade it can no longer use. No cord touches the foe and none leads to it.
// Anchor: the knot on the sword. Layers: loft, nets -> foe -> knot's under runs, sword, its over runs -> fists -> her -> twine -> finger and thumb.
const { K, PV, Q, Q6, N, hy, f, foe, bladeKnot, overArm, box, tangle, brushEnd, INK, D2, SOFT, NIP, NIPAT } = require('../parts_orz'), W3 = require('../parts_bw3');
module.exports = () => {
  const C = hy.card('or_reading_the_knots', { land: [420, 210] }), lit = '#e8ecdc'; N.netLoft(C); N.netSwag(C, [-30, 60], [330, 96], 150, { seed: 4 }); N.netSwag(C, [760, 96], [1150, 40], 170, { seed: 6 });
  const F = foe(C, [176, 742], 1.16, 1, { L: [570, 180], lit, head: -4, bend: [-4, 0, 4, 10, 20], near: { sh: [44, -290], el: [116, -190], wr: [124, -258], hand: 'fist' }, far: { sh: [30, -270], el: [66, -176], wr: [100, -236], hand: 'fist' } }), a = -58, u = [Math.cos(a * D2), Math.sin(a * D2)], g = [322, 420], g2 = [g[0] - u[0] * 52, g[1] - u[1] * 52], kp = [g[0] + u[0] * 272, g[1] + u[1] * 272];
  PV.halo(C, kp, 150, 0.45, '#d8b0ff');
  const e = bladeKnot(C, kp, a - 90, 80, 27, { ends: [0.8, 0.8], blade: { a, hw: 26, draw: () => W3.longSword(C, g, a, 430, { w: 26, lit: '#f8faf4', grip: 96 }) } }); e.forEach(([p, d], i) => brushEnd(C, p, d, 25, 30, { seed: 3 + i }));
  F.M.grip(g2, a, 1.05); F.M.grip([g[0] - u[0] * 4, g[1] - u[1] * 4], a, 1.1);
  const m = [668, 372], hn = [742, 384], hf = [596, 380]; PV.halo(C, m, 100, 0.6, '#d8b0ff'); const twine = () => tangle(C, m, 4, 26, 9.5, { endTo: [[hn[0] + 4, hn[1] + 2], [hf[0] - 4, hf[1] + 2]] });
  const lt = { dx: -5, dy: 5, rim: lit }, R = Q.seer(C, { cls: 'oracle_augur', at: [870, 548], scale: 1.36, mirror: true, torso: 8, head: 10, lit: lt }, { n: { to: hn, hand: 'pinch', abs: 214, dir: [0.1, 1] }, f: { to: hf, hand: 'pinch', abs: 262, dir: [0, 1] } });
  R.draw({ back: twine });
  // the far hand's finger ends once more, without the pale edge of her light
  overArm(C, R, 'f', box(528, 340, 626, 440), lt);
  return C.svg();
};
