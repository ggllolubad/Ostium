'use strict';
// The Fire Unending (WE, 2026-12-23). The crossing of the burning cathedral, looked down on from the gallery. The Elementalist, down on one knee at its edge, sets a taper to one joint of the paving -> the black flame runs on along the joints by itself, splits at every corner, goes under each foe on the crossing and on out of the picture.
// Anchor: the taper's end on the floor. Layers: paving -> piers -> flame lines far to near with the foes between -> Elementalist -> taper.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), A5 = require('../parts_al5'), M2 = require('../parts_el2'), H = require('../parts_wo2'), G = require('../parts_wo1'), J = require('../parts_wo5'), { hy } = K;
module.exports = () => { const C = hy.card('w_pyre_fire_unending', { land: [330, 540], course: 'void' }), lit = '#dcc4ff';
  const c = J.crossingDown(C, { v: [600, -110], F: 600, u: 1.25, x0: -8, nx: 16, z0: 2.39, nz: 6, far: true }), P = (x, z) => c.P(x, 0, z), z1 = 3.64, z2 = 4.89, z3 = 6.14, z4 = 7.39, z5 = 8.64, h = z => 0.4 * c.s(z), S = [388, P(0, z1)[1]];
  // a man's height at each depth; he stands ON the joint
  const foe = (x, z, o, arm) => { const p = P(x, z), Hh = c.s(z) * 1.8, k = Hh / 640; PV.halo(C, [p[0], p[1] - Hh * 0.2], Hh * 0.8, 0.5, '#9a60ff'); if (arm) arm(p, k, Hh); return A5.foeTall(C, p, Hh, { k, lit, glow: 0.12, L: [p[0], p[1] + 40], eyes: 'wide', rimW: 3, lw: 2.6, ...o(p, k, Hh) }); };
  const seg = (a, b, za, zb) => [a, b, h(za), h(zb)];
  J.jointFire(C, [seg(P(-1.25, z3), P(-1.25, z5), z3, z5), seg(P(-1.25, z3), P(-8, z3), z3, z3), seg(P(1.25, z2), P(1.25, z5), z2, z5)], { seed: 3 });
  foe(-1.25, z3, (p, k, H1) => ({ face: 1, bend: [0, 0, -4, -8, -12], armN: [[p[0] + 34 * k * 1.6, p[1] - H1 * 0.5], [p[0] + 74 * k * 1.6, p[1] - H1 * 0.66], { hand: 'open' }] }), (p, k, H1) => H.armed(C, { rim: lit }, [p[0] - 30 * k, p[1] - H1 * 0.7], [p[0] - 110 * k, p[1] - H1 * 0.72], [p[0] - 130 * k, p[1] - H1 * 0.92], k, -84, { kind: 'axe', L: 100, side: -1, lw: 2.4 }));
  J.jointFire(C, [seg(P(-1.25, z2), P(-1.25, z3), z2, z3), seg(P(-1.25, z2), P(4.2, z2), z2, z2), [[P(-1.25, z3)[0] - 26, P(0, z3)[1] + 3], [P(-1.25, z3)[0] + 26, P(0, z3)[1] + 3], 62, 62]], { seed: 8 });
  foe(-0.1, z2, (p, k, H1) => ({ face: -1, bend: [0, 6, 12, 16, 18], head: -6, armN: [[p[0] - 60 * k, p[1] - H1 * 0.52], [p[0] - 118 * k, p[1] - H1 * 0.62], { hand: 'open' }] }), (p, k, H1) => H.armed(C, { rim: lit }, [p[0] + 40 * k, p[1] - H1 * 0.7], [p[0] + 130 * k, p[1] - H1 * 0.74], [p[0] + 150 * k, p[1] - H1 * 0.95], k, -70, { kind: 'sword', L: 170, lw: 2.6 }));
  foe(3.35, z2, (p, k, H1) => ({ face: -1, bend: [0, 0, 8, 16, 24], armN: [[p[0] - 70 * k, p[1] - H1 * 0.56], [p[0] - 104 * k, p[1] - H1 * 0.78], { hand: 'open' }] }), (p, k, H1) => H.armed(C, { rim: lit }, [p[0] + 50 * k, p[1] - H1 * 0.7], [p[0] + 140 * k, p[1] - H1 * 0.66], [p[0] + 176 * k, p[1] - H1 * 0.86], k, -76, { kind: 'axe', L: 100, side: -1, lw: 2.6 }));
  const q1 = P(-1.25, z1), hm = (x, z, w, hh) => [[P(x, z)[0] - w, P(x, z)[1] + 4], [P(x, z)[0] + w, P(x, z)[1] + 4], hh, hh];
  J.jointFire(C, [seg(q1, P(-1.25, z2), z1, z2), hm(-0.1, z2, 36, 92), hm(3.35, z2, 36, 92), seg(P(1.25, z1), P(1.25, z2), z1, z2)], { seed: 14 });
  foe(1.35, z1, (p, k, H1) => ({ face: -1, bend: [0, 4, 10, 16, 20], head: -8, armN: [[p[0] - 80 * k, p[1] - H1 * 0.55], [p[0] - 138 * k, p[1] - H1 * 0.7], { hand: 'open' }] }), (p, k, H1) => H.armed(C, { rim: lit }, [p[0] + 50 * k, p[1] - H1 * 0.7], [p[0] + 146 * k, p[1] - H1 * 0.7], [p[0] + 172 * k, p[1] - H1 * 0.9], k, -78, { kind: 'axe', L: 106, side: -1, lw: 2.8 }));
  J.jointFire(C, [[S, P(4, z1), 34, h(z1)], hm(1.35, z1, 50, 130)], { seed: 22 });
  // him, on one knee, the taper's end on the joint
  const m = M2.mage(C, { torso: 34, head: 2 }, { at: [184, 478], scale: 0.62, course: 'void', legs: { n: { a: [104, 582], k: [180, 580] }, f: { a: [272, 574] } }, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [322, 462], grip: 32, len: 1.25, bend: 1 }, f: { to: [330, 560], open: true, wrist: -30, len: 1.4, bend: 1 } });
  G.shade(C, 180, 602, 130, 12, 0.6); m.draw({ near: false }); A.tube(C, [[290, 442], [330, 467], [S[0] - 6, S[1] - 6]], 14, 13, { col: '#d8c8a8', dark: '#4c3c30', lite: '#fff6e0', w: 3 }); m.top('n'); m.eye();
  J.blackFire(C, [[S[0] - 8, S[1] + 2], [S[0] + 14, S[1] + 2]], 58, { n: 3, seed: 5, glow: 0.9, lean: 14 });
  return C.svg(); };
