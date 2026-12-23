'use strict';
// Witching Hour (hx-b3 2026-12-22). The foot of a farmhouse stair at midnight, the moon in the little window. From the second stair she brings her staff round against the tall clock's hood for the twelfth stroke -> its face blazes violet-white, both hands straight up -> the light catches three foes in the open doorway in the middle of a step: one shields its eyes, one stands with its cleaver up, one is already turning to run, and the hex stands on all of them in violet.
// Anchor: the clock's face. Layers: room, yard -> two foes in the door -> jamb -> front foe -> clock -> her -> staff -> stroke -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('witching_hour', { land: [560, 200] }), L = [560, 190], lit = '#dcb8ff', c = H.farmStair(C), at = (x, z) => [c.P(x, 0, z), c.s(z) * 1.74 / 330];
  const st = (x, z, o, arms, b = [0, 0, 0, 0, 0]) => { const [p, k] = at(x, z), q = (a, d) => [p[0] + a * k, p[1] + d * k]; H.shade(C, p[0], p[1], 90 * k); const M = Y.foe(C, [q(b[0], 0), q(b[1], -100), q(b[2], -190), q(b[3], -262), q(b[4], -300)], k, o.face || 1, Object.assign({ L, lit, eyes: 'wide', rimW: 3.2, alw: 3 }, o)); arms(M, q); };
  let M2; c.inDoor(() => { PV.halo(C, [300, 200], 170, 0.35, '#b468ff'); st(-0.78, 4.3, { seed: 7, head: -4, face: -1, rimW: 2.6 }, (M, q) => { M.arm(q(46, -250), q(96, -214), q(104, -300), 'open'); }, [-20, -14, 0, 14, 22]); st(-1.1, 3.3, { seed: 9, head: -10 }, (M, q) => { M2 = [M, q]; }, [6, 4, -2, -12, -22]); }); c.jamb(); { C.raw(`<path d="M${M2[1](40, -240).join()}L${M2[1](78, -132).join()}L410,318" stroke="#0d090c" stroke-width="40" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="442" cy="278" r="13" fill="#0d090c"/>`); M2[0].arm(M2[1](44, -236), M2[1](78, -132), [410, 318], 'open', true); }
  st(-1.68, 2.5, { seed: 5, head: 0, rimW: 4 }, (M, q) => { M.cleaver(q(46, -236), q(96, -150), q(126, -76), 38, 1, 1.0); }, [-26, -14, -2, 6, 8]);
  PV.halo(C, c.P(0.42, 1.95, 2.36), 360, 0.75, '#e0b8ff'); const cp = c.P(0.42, 0, 2.36), T = H.longClock(C, cp, 0.92);
  const o = { at: [886, 338], scale: 1.08, mirror: true, hide: ['pin', 'poppet'] }, gf = [738, 246], gn = [820, 284], hit = [684, 214], top = [1000, 368], R = U.fit(C, 'hexweaver', { torso: 6, head: 2, skirt: 22 }, o, { n: gn, f: gf, feet: { n: [852, 524], f: [956, 472] } }); H.shade(C, 850, 560, 60, 8); H.shade(C, 950, 508, 50, 7); K.lit(C, () => R.draw(), { dx: 8, dy: 3, rim: '#ecd4ff' });
  H.stroke(C, [644, 202], 62, { arc: [-100, 100], n: 8 }); H.thornStaff(C, top, hit, 9); H.clang(C, T.face, 180, 34, [98, 128], { w: 7, col: '#f0dcff' });
  R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
