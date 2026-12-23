'use strict';
// Nothing Regrows (WE, 2026-12-23). The hedge maze of the blighted garden, looked down on. The Pursuivant walks a ring in it with a salt sack open under his arm, a white line of salt running out behind him -> inside the ring the hedge has stopped: brown to a line, leaves down, eyes shut -> outside it goes on, green, with its eyes open.
// Anchor: the line where the hedge turns from green to brown. Layers: ground, grey ring -> hedges far to near -> him in the walk between.
const K = require('../r2kit'), PV = require('../parts_pv'), P4 = require('../parts_pv4'), U = require('../parts_du2'), G = require('../parts_wo1'), J = require('../parts_wo5'), { hy } = K;
module.exports = () => { const C = hy.card('w_garden_nothing_regrows', { land: [560, 330], course: 'toxin' }), lit = '#e8eca8';
  const c = J.mazeDown(C, { eyes: [[-2.95, 0.72, 6.7, 0.17, 0.6], [3.5, 0.75, 6.7, 0.17, -0.6], [-1.6, 0.72, 6.7, 0.15, 0], [1.7, 0.7, 6.7, 0.15, 0], [-3.9, 0.7, 8.3, 0.17, 0.5], [3.6, 0.7, 8.3, 0.17, -0.5], [-2.1, 0.75, 4.1, 0.15, 0.6], [2.95, 0.8, 4.1, 0.15, -0.5]] });
  // the line of salt: all the way round but for the last piece ahead of him
  const at = deg => { const t = deg * G.D2; return c.P(c.cx + Math.cos(t) * c.R, 0, c.cz + Math.sin(t) * c.R); }, q = []; for (let a = -52; a <= 272; a += 6) q.push(at(a)); J.saltRing(C, q.slice(0, 19), [15, 9], { seed: 3 }); J.saltRing(C, q.slice(18, 36), [9, 10], { seed: 5 }); J.saltRing(C, q.slice(35), [10, 15], { seed: 7 });
  c.back();
  // him, walking it shut
  const foot = [668, 536], s = 0.52, o = { at: [664, foot[1] - 282 * s], scale: s, glow: 0.5, lit: { dx: 5, dy: 3, rim: lit } }, fist = [o.at[0] + 36, o.at[1] - 78], nk = [o.at[0] - 22, o.at[1] - 112], bt = [o.at[0] - 88, o.at[1] - 12], R0 = P4.man(C, { torso: 7, head: 6, thigh_n: 20, shin_n: 12, thigh_f: -24, shin_f: 14 }, o, { n: { to: fist, hand: 'fist', grip: -140 }, f: { to: [o.at[0] + 66, o.at[1] - 14], hand: 'open' }, top: H => { H.card(() => J.saltSack(C, fist, nk, bt, 0.72, 'neck')); H.fore('n'); H.hand('n'); } });
  G.shade(C, foot[0], foot[1] + 4, 96, 13, 0.6); const e = J.saltSack(C, fist, nk, bt, 0.8, 'body'); void e;
  R0.put();
  J.ashFall(C, [e[0] - 2, e[1] + 2], [[e[0] - 12, 532], [e[0] - 4, 536], [e[0] + 6, 533]], 9, { n: 700 });
  c.front();
  return C.svg(); void PV; void P4; void U; void G; void lit; };
