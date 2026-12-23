'use strict';
// Hall of Mirrors (hx-N 2026-12-22). A panelled hall lit by one chandelier, tall gilt glasses all round it. Two foes hunt her in it and see hoods on every side -> each strikes what it takes for an enemy: its own reflection, and the glass stars under the blade -> only the glass in the middle holds the witch, and she is smiling.
// Anchor: her in the middle glass. Layers: hall, floor -> far glasses -> hers -> chandelier -> the two struck glasses -> foes, blades -> cracks, shards.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), N = require('../parts_hx8'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('hall_of_mirrors', { land: [560, 280] }), lit = '#ffe0a0'; N.glassHall(C);
  // a foe standing at (x, y), k, face; s mirrors its limbs
  const foe = (x, y, k, face, fn, o = {}) => { const s = -face, q = (u, v) => [x + u * k * s, y - v * k], l = o.lean || 0, M = Y.foe(C, [[x, y], [x + s, y - 122 * k], [x - l * 0.4 * k * s, y - 240 * k], [x - (8 + l) * k * s, y - 340 * k], [x - (28 + l * 1.3) * k * s, y - 408 * k]], k, face, { L: [560, 80], lit, eyes: 'wide', rimW: 3.6, alw: 3.3, shadow: false, ...o }); fn(M, q); return M; };
  const A = (x, y, k, face, o) => foe(x, y, k, face, (M, q) => { M.axe(q(-52, 316), q(-120, 262), q(-150, 352), face < 0 ? 214 : -34, 92 * k / 0.74, 60 * k / 0.74, face < 0 ? -1 : 1, 110 * k); const e = q(-60, 292); M.arm(q(2, 304), q(4, 206), e, null); M.grip(e, face < 0 ? 214 : -34); }, { seed: 5, head: 4, lean: 14, ...o });
  const B = (x, y, k, face, o) => foe(x, y, k, face, (M, q) => { M.arm(q(50, 314), q(118, 220), q(104, 112), 'open', face < 0); M.sword(q(-50, 312), q(-116, 226), q(-180, 262), face < 0 ? 172 : 8, 84 * k / 0.74, 9 * k / 0.74); }, { seed: 8, head: 2, lean: 8, ...o });
  // the far wall
  N.looking(C, [[258, 118], [350, 126], [346, 424], [254, 416]], () => N.silvered(C, () => { A(306, 440, 0.5, -1, { lean: 4 }); }), { bright: 0.55 });
  N.looking(C, [[392, 140], [462, 132], [466, 412], [396, 420]], () => N.silvered(C, () => { B(424, 424, 0.42, 1); }), { bright: 0.5, fr: 13 });
  N.looking(C, [[684, 134], [744, 142], [740, 420], [680, 412]], () => N.silvered(C, () => { A(712, 424, 0.42, -1); }), { bright: 0.5, fr: 13 });
  N.looking(C, [[772, 126], [864, 118], [868, 416], [776, 424]], () => N.silvered(C, () => { B(816, 440, 0.5, 1, { lean: 2 }); }), { bright: 0.55 });
  const hq = [[474, 100], [646, 100], [646, 450], [474, 450]]; N.looking(C, hq, () => { PV.halo(C, [560, 270], 210, 1, '#fff4d0'); N.silvered(C, () => { const s = 0.67, o = { at: [533, 314], scale: s, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] }, LT = { dx: -5, dy: 3, rim: lit }, R = U.fit(C, 'hexweaver', { torso: -2, head: -12 }, o, { n: [566, 290], feet: { n: [512, 430], f: [562, 430] } }); N.her(C, R, s, LT, { k: 1.4, far: false }); require('../parts_hxz').farHand(C, [566, 214], [612, 272], [628, 226], -80, s, 0.38); Z.overArm(C, R, LT, true); N.brightened(C, 1.4, () => Z.clean(C, () => R.top(['head']))); const m = J.headAt(R, -14, s, false, 58, -7); N.smileCrease(C, m, s); }, { k: 0.92, blur: 0.2 }); }, { fr: 20, bright: 0.85 });
  N.chandelier(C, [560, 52], 132, 7);
  // the two that are struck
  const g1 = [[42, 76], [206, 118], [206, 530], [42, 596]], g2 = [[914, 118], [1078, 76], [1078, 596], [914, 530]], p1 = [126, 328], p2 = [962, 404];
  N.looking(C, g1, () => N.silvered(C, () => foe(-26, 596, 0.74, 1, () => {}, { seed: 5, head: 4, lean: 14 })), { side: 14, bright: 0.8 });   // its hood only: a second axe behind the real one read as a broken blade
  N.looking(C, g2, () => N.silvered(C, () => B(1120, 596, 0.74, -1)), { side: -14, bright: 0.8 });
  N.starred(C, g1, p1, 150, { seed: 4 }); N.starred(C, g2, p2, 150, { seed: 7 });
  Z.shade(C, 352, 594, 110, 13); A(352, 590, 0.74, -1); Z.shade(C, 736, 596, 110, 13); B(738, 592, 0.74, 1);
  N.bits(C, [[232, 372, 13, 40], [214, 430, 9, -20], [250, 470, 11, 100], [232, 566, 14, 10], [900, 470, 12, -40], [884, 520, 9, 60], [902, 580, 14, 170], [878, 446, 7, 20]]);
  return C.svg();
};
