'use strict';
// Headsman. Chain: the foe is down on its knees before the duelist, its head bowed -> he lays the edge of the
// headsman's sword (the card's own) across the back of its neck to take his measure, the long blade level from his
// fist -> where the edge rests, a thin line of blood is drawn across its nape: the place is marked (Mark) -> from now
// on every head he takes pays him for the next (Rite).
// Anchor: the sword in his fist (the pin's own blade line). The foe is placed FROM the blade (its nape under the
// blade's far part); the blood lies on the blade's under edge across the foe's own outline.
// Layers: foe, sword, hero (fist over the grip), blood line and runs.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_the_headsmans_round', { land: [700, 330] });
  const pose = { torso: 8, head: 20, upperarm_n: -30, forearm_n: 4, hand_n: -20, upperarm_f: -100, forearm_f: 0, thigh_n: -24, shin_n: 18, thigh_f: 20, shin_f: 6, cape: -12 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [300, 450], scale: 1.08, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  const G = D.grip(R), id = 'du_the_headsmans_round', gI = [779, 146], tI = [24, 900], L = 420, tip = [G.g[0] + G.u[0] * L, G.g[1] + G.u[1] * L];
  // the kneeling foe, head bowed, the back of its neck under the blade near its point
  const rest = [G.g[0] + G.u[0] * L * 0.78, G.g[1] + G.u[1] * L * 0.78];
  const F = D.foeTo(C, 'kneel', m => m.outline[m.outline.length - 4], [rest[0] + 6, rest[1] + 10]);
  P.ground(C, 310, 190); P.ground(C, F.outline[0][0] + 100, 150);
  K.lit(C, () => { D.hold(C, R, 'n', id, gI, tI, L); R.draw(); });
  // the line of blood where the edge lies: along the blade's under edge, as wide as the foe's own neck there (its
  // outline's span), drawn after the blade so it shows under it; two short runs go down the cloak from it
  const sI = L / Math.hypot(tI[0] - gI[0], tI[1] - gI[1]), half = 30 * sI, n = G.u[0] < 0 ? [G.u[1], -G.u[0]] : [-G.u[1], G.u[0]], dn = n[1] > 0 ? n : [-n[0], -n[1]];
  const ey = rest[1] + dn[1] * half + 2, sp = D.spanAt(D.foePoly(F), ey), x0 = sp[0] + 8, x1 = sp[1] - 10, yOn = x => ey + (x - rest[0]) * (G.u[1] / G.u[0]);
  D.bloodRun(C, [[x0, yOn(x0)], [(x0 + x1) / 2, yOn((x0 + x1) / 2) + 1.5], [x1, yOn(x1)]], 4.5, 4, { bead: false });
  for (const [t, len] of [[0.28, 34], [0.62, 52], [0.86, 22]]) { const x = x0 + (x1 - x0) * t; D.bloodRun(C, [[x, yOn(x) + 1], [x + 1, yOn(x) + len * 0.5], [x, yOn(x) + len]], 5.5, 3.6); }
  return C.svg();
};
