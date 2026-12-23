'use strict';
// Stutter (OA, 2026-12-23). A shuttered street at dusk. She rings two heavy hand-bells, one in each fist, one after the other, both clappers striking -> the ring goes out again and again, the same ring -> and the foe it reaches is caught in the same jolt twice over, whole and solid both times, one hand flung up, its cleaver sunk.
// Anchor: the bell. Layers: street -> foes far to near -> rings -> far bell -> her body -> near bell -> her fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), HX = require('../parts_hx'), O = require('../parts_or2'), Q = require('../parts_or4'), { hy, f } = K, { line, S, SOFT } = Q.T;
module.exports = () => {
  const C = hy.card('or_stutter', { land: [560, 260] }), lit = '#f4ead8'; Q.lane(C, { vx: 640 });
  // a bell from its fist g along ax (deg), its mouth L away; side: the wall the clapper strikes, the marks at that same spot
  const bell = (g, ax, L, W, side) => { const t = ax * U.D2, m = [g[0] + Math.cos(t) * L, g[1] + Math.sin(t) * L], b = (ax - 90) * U.D2, k = W / 172, x = side * 80 * k, y = L * 0.99, h = [g[0] + Math.cos(b) * x - Math.sin(b) * y, g[1] + Math.sin(b) * x + Math.cos(b) * y]; return { m, h, draw: () => O.handBell(C, g, m, W, { clap: side * 34 }) }; }, g1 = [406, 388], g2 = [534, 196], B1 = bell(g1, 38, 172, 168, -1), B2 = bell(g2, -80, 148, 140, 1);
  for (const [R, o] of [[196, 0.95], [262, 0.7], [328, 0.5]]) O.ring(C, [470, 290], R, -40, 40, o);
  // the foe, twice
  for (const [x, k, col, h] of [[964, 0.68, '#b09ce8', -6], [722, 0.8, lit, -6]]) { const z = (a, b) => [x + a * k, 218 + 480 * k + b * k];
    const M = Y.foe(C, [z(0, 0), z(6, -110), z(4, -210), z(22, -300), z(44, -344)], k, -1, { L: [560, 200], lit: col, eyes: 'wide', seed: 5, head: h, rimW: 4, glow: 0.34, near: { sh: z(-36, -286), el: z(-116, -240), wr: z(-112, -344), hand: 'open', drop: 0 } });
    const w0 = z(116, -92), v = [Math.cos(100 * U.D2), Math.sin(100 * U.D2)], p = [w0[0] - v[0] * 34 * k, w0[1] - v[1] * 34 * k]; Q.T.noHalo(C, () => HX.steelCleaver(C, w0, v, -1, k * 0.86, {})); Q.T.backArm(C, M, z(70, -300), z(114, -216), p, k, null, col); PV.gripFist(C, p, v, k, { col: M.col, rim: col, op: 0.9 }); }
  const o = { at: [212, 470], scale: 1.24, torso: 8, head: 4, lit: { dx: -5, dy: 4, rim: '#e0d4e8' } }, R = Q.seer(C, o, { n: { to: g1, hand: 'fist', abs: -30, dir: [0, 1] }, f: { to: g2, hand: 'fist', abs: -20, dir: [0, 1] } });
  R.draw({ back: () => B2.draw(), mid: () => B1.draw() }); O.knockLines(C, B1.h, 10); O.knockLines(C, B2.h, 10, 7);
  return C.svg();
};
