'use strict';
// Smelling Salts, fl_salts (B+ pass 2026-12-22). A tilt-yard by day. The bulwark has slumped on the bench by the barrier. He stands at the bulwark's side and holds a wide green bottle of white salts under the lifted
// visor -> a clear sharp vapour goes up into the helm -> the head comes up. Layers: yard, bench -> bulwark -> him -> bottle -> vapour -> fist.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_salts', { land: [560, 260] }), lit = '#fff4d8'; A3.tiltBench(C, { bench: [90, 560, 452] });
  const ob = { cls: 'bulwark', at: [300, 412], scale: 1.0, hide: ['mace', 'door', 'upperarm_f', 'forearm_f', 'hand_f'] }, B = A.fig(C, { torso: 11, head: -10, thigh_n: -78, shin_n: 74, thigh_f: -70, shin_f: 56 }, ob, { n: [356, 446] }), h = B.bbox('head'); PV.log('fl_salts', `B head ${h.map(Math.round)}`); K.lit(C, () => B.draw(), { dx: 6, dy: 4, rim: lit }); require('../parts_alz').cuisse(C, [[394, 370], [452, 374], [452, 416], [394, 428]]);
  const k = 0.84, a = -20, m = [h[2] + 16, h[3] - 10], bt = [m[0] + Math.sin(20 / 57.3) * 141 * k, m[1] + Math.cos(20 / 57.3) * 141 * k], o = { at: [770, 330], scale: 0.9, mirror: true, lit: { dx: 6, dy: 4, rim: lit } }, nk = [bt[0] - Math.sin(20 / 57.3) * 112 * k, bt[1] - Math.cos(20 / 57.3) * 112 * k]; let b; A2.shadow(C, 770, 594, 140, 12);
  M4.man(C, { torso: 14, head: 10, thigh_n: 4, thigh_f: -6 }, o, { f: { to: [nk[0] - 12, nk[1] + 6], hand: 'clasp', span: 1.1, front: true, held: C2 => { b = A3.saltBottle(C2, bt, a, k); } }, n: {} }).put();
  const v = b.mouth; for (const [q, w, sd] of [[[v, [v[0] + 8, v[1] - 34], [v[0] - 22, v[1] - 66], [v[0] - 40, v[1] - 96]], 13, 3], [[v, [v[0] + 22, v[1] - 40], [v[0] + 6, v[1] - 92], [v[0] + 26, v[1] - 140]], 15, 7]]) A3.gasMass(C, [A.ribD(q, [6, w, w * 0.8, 2], 30, 0.25, sd)], { body: '#f0f8f0', shade: '#8aa498', lite: '#ffffff', seed: sd, tear: 13, thin: 0.42, deep: 6, fx: 0.018, fy: 0.02, op: 0.85 });
  return C.svg();
};
