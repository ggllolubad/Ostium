'use strict';
// Stutter (OA, 2026-12-23). A shuttered street at dusk. She swings a heavy hand-bell: it is seen at both ends of its swing, out of the one fist, the clapper striking each time -> the ring goes out again and again, the same ring -> and the foe it reaches is caught in the same jolt three times over, whole and solid each time, one hand flung up, its cleaver sunk.
// Anchor: the bell. Layers: street -> foes far to near -> rings -> far bell -> her body -> near bell -> her fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), HX = require('../parts_hx'), O = require('../parts_or2'), Q = require('../parts_or4'), { hy, f } = K, { line, S, SOFT } = Q.T;
module.exports = () => {
  const C = hy.card('or_stutter', { land: [560, 260] }), lit = '#f4ead8'; Q.lane(C, { vx: 640 });
  const g = [404, 306];
  for (const [R, o] of [[196, 0.95], [262, 0.7], [328, 0.5]]) O.ring(C, [470, 290], R, -40, 40, o);
  // the foe, three times
  for (const [x, k, col, h] of [[1046, 0.48, '#a48ce0', 10], [900, 0.56, '#c4b0ec', 0], [706, 0.66, lit, -10]]) { const z = (a, b) => [x + a * k, 586 - (0.66 - k) * 420 + b * k];
    const M = Y.foe(C, [z(0, 0), z(6, -110), z(4, -210), z(22, -300), z(44, -344)], k, -1, { L: [560, 200], lit: col, eyes: 'wide', seed: 5, head: h, rimW: 4, glow: 0.34, near: { sh: z(-36, -286), el: z(-116, -240), wr: z(-112, -344), hand: 'open', drop: 0 } });
    const w0 = z(116, -92), v = [Math.cos(100 * U.D2), Math.sin(100 * U.D2)], p = [w0[0] - v[0] * 34 * k, w0[1] - v[1] * 34 * k]; Q.T.noHalo(C, () => HX.steelCleaver(C, w0, v, -1, k * 0.86, {})); Q.T.backArm(C, M, z(70, -300), z(114, -216), p, k, null, col); PV.gripFist(C, p, v, k, { col: M.col, rim: col, op: 0.9 }); }
  O.handBell(C, g, [534, 146], 150, { clap: 28 });
  const o = { at: [212, 470], scale: 1.24, torso: 8, head: 4, lit: { dx: -5, dy: 4, rim: '#e0d4e8' } }, R = Q.seer(C, o, { n: { to: g, hand: 'fist', abs: -56, dir: [0, 1] }, f: { to: [330, 420], hand: 'open', dir: [0, 1] } });
  R.draw({ mid: () => O.handBell(C, g, [566, 416], 172, { clap: -26 }) }); O.knockLines(C, [540, 486], 10); O.knockLines(C, [598, 182], 10, 7);
  return C.svg();
};
