'use strict';
// Cut Palm. Chain: the Hexweaver closes her far fist round the bare blade of her knife and, with the hilt in her near
// fist at her breast, draws the blade back through it -> her blood comes out of the closed fist, runs down the blade's
// lower edge to the point and drips off it -> onto the poppet sitting on the stool below, its head tipped back, which
// drinks first (Lose 2 HP; then the poppets work: Might).
// Anchor: her near fist (the knife's traced grip, trace/hx__tithe_of_blood.json, is pinned ON it; the knife slopes
// down and away). The far fist is solved onto the blade's traced centre line two fifths of the way along it; the blood
// follows the blade's traced lower edge from that fist to the traced point; the poppet's head is put straight under
// the point, and the stool's seat under the poppet.
// Layers: stool -> poppet -> hero -> knife -> near fist over the hilt, far fist over the blade -> blood.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K, { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('tithe_of_blood', { land: [700, 300] }); P.inkDefs(C);
  const sc = 1.5, o = { at: [270, 490], scale: sc, rot: 0, hide: ['pin', 'poppet'] };
  const base = { torso: 0, head: -4 };
  const near = X.reach(base, o, 'n', [505, 346], { sh: [-90, 20], el: [-90, 60] }), Fn = near.c;
  const id = 'tithe_of_blood', T = X.feats(id), ks = 0.42, slope = 6, kn = X.pinPlan(id, T.points.grip, Fn, slope - 58.9, ks);
  const cl = T.lines.centre, grab = kn.at(cl[Math.round(cl.length * 0.3)]), tip = kn.at(T.points.tip);
  // the far arm comes down onto the blade from above (the bend with the highest elbow), so the arm is seen, not hidden behind the knife
  const far = X.reachPick(near.pose, o, 'f', grab, R => R.J('forearm_f')[1]), pose = far.pose, Ff = far.c;
  // the poppet under the point, on the stool
  const ps = 1.45, R0 = X.probe({}, { at: [0, 0], scale: 1 }), pv = R0.h.J.poppet.pivot, pel = R0.h.J.pelvis.pivot, seat = [tip[0] + 10, tip[1] + 34 + 76 * ps];
  P.ground(C, seat[0], 84, seat[1] + 70, 0.45);
  X.stool(C, [seat[0], seat[1] + 4], 66, { h: 64 });
  X.lit(C, () => rigFig(C, X.CLS, { poppet: 10 }, { at: [seat[0] - (pv[0] - pel[0]) * ps, seat[1] - (pv[1] - pel[1]) * ps], scale: ps, only: ['poppet'] }));
  X.draw(C, pose, o);
  kn.put(C);
  X.draw(C, pose, o, { only: ['hand_n', 'hand_f'] });
  // blood: out of the closed fist, along the blade's lower edge to the point, and off the knuckles
  const eA = X.line(kn, 'edgeA'), eB = X.line(kn, 'edgeB'), low = eA[Math.floor(eA.length / 2)][1] > eB[Math.floor(eB.length / 2)][1] ? eA : eB, i0 = Math.round(low.length * 0.36);
  const run = low.slice(i0).filter((q, i) => i % 6 === 0).map(q => [q[0], q[1] + 2]); run.push([tip[0] - 1, tip[1] + 1]);
  X.bloodRun(C, run, 7, 4.2, { bead: true });
  X.bloodRun(C, [[Ff[0] + 4, Ff[1] + 10], [Ff[0] + 7, Ff[1] + 26], [Ff[0] + 4, Ff[1] + 44]], 6, 4);
  X.bloodRun(C, [[Ff[0] - 12, Ff[1] + 12], [Ff[0] - 13, Ff[1] + 22], [Ff[0] - 11, Ff[1] + 32]], 4.5, 3.2);
  P.bloodDrop(C, [tip[0], tip[1] + 32], 5.4); P.bloodDrop(C, [Ff[0] + 5, Ff[1] + 84], 4.4);
  if (process.env.HXDBG) console.warn('  HY tithe_of_blood: ' + ['near', near.a, near.b, near.d.toFixed(1), 'far', far.a, far.b, far.d.toFixed(1), 'Fn', Fn.map(Math.round), 'grab', grab.map(Math.round), 'tip', tip.map(Math.round), 'seat', seat.map(Math.round)].join(' '));
  return C.svg();
};
