'use strict';
// Blood Offering. Chain: the Hexweaver kneels on the floor before the silver chalice, head bowed -> she has opened her
// near forearm with her iron pin (it is still in her far fist, its point red, the fist braced on her raised knee) -> she
// holds the cut arm out straight and down over the cup -> her blood runs down the forearm, over the fist, and falls in
// one thin stream -> into the chalice, already
// brimming with what she has given before: the offering (Lose 3 HP; next round, +1 vigour; Exhaust).
// Anchor: the chalice's traced blood surface (trace/hx__blood_offering.json: bloodE). The chalice stands on the floor (its
// traced foot on the floor line); her near fist is solved to hang straight over the surface's middle (of the bends that
// reach it, the straightest arm); the far fist is solved onto her raised knee (the rig's knee
// joint); the cut runs along
// the forearm's measured lower edge (X.forearm); the stream falls from the fist's underside to the surface.
// Layers: floor shadow -> hero -> chalice (in front of her far shin; the near fist is clear above its rim) -> cut, runs -> stream ->
// ripple and splash on the surface.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('blood_offering', { land: [560, 420] }); P.inkDefs(C);
  const floor = 594, sc = 1.52, o = { at: [370, floor - 115 * sc], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { thigh_n: -6, shin_n: 80, thigh_f: -58, shin_f: 44, torso: 18, head: 2 };
  // the chalice: on the floor, its blood surface the anchor
  const id = 'blood_offering', T = X.feats(id), cs = 0.19, Fx = o.at[0] + 200 * sc;
  const footC = [(T.points.footL[0] + T.points.footR[0]) / 2, (T.points.footL[1] + T.points.footR[1]) / 2];
  const ch = X.pinPlan(id, footC, [Fx, floor], 0, cs), surf = X.region(ch, 'bloodE'), sc0 = X.centroid(surf);
  // her near fist straight over the surface; her far fist on the middle of the near upper arm
  const straight = R => { const s0 = R.J('upperarm_n'), e = R.J('forearm_n'), w = R.J('hand_n'); return Math.abs(Math.atan2(e[1] - s0[1], e[0] - s0[0]) - Math.atan2(w[1] - e[1], w[0] - e[0])); };   // the arm held out straight
  const near = X.reachPick(base, o, 'n', [sc0[0] + 2, sc0[1] - 50], straight, { tol: 4 });
  // her far fist braced on her raised knee
  const knee = X.probe(near.pose, o).J('shin_f');
  const far = X.reachPick(near.pose, o, 'f', [knee[0] - 2, knee[1] + 8], R => R.J('forearm_f')[0], { tol: 4 }), pose = far.pose;   // the elbow kept back, by her side
  const R0 = X.probe(pose, o), Fn = X.fist(R0, 'n'), Ff = X.fist(R0, 'f');
  // the floor: a soft shadow under her knee, foot and the chalice
  P.ground(C, o.at[0], 160 * sc, floor + 4, 0.5); P.ground(C, Fx, 84, floor + 2, 0.45);
  X.draw(C, pose, o);
  ch.put(C);
  X.draw(C, pose, o, { only: ['hand_f'] });
  // the cut along the forearm's lower edge, and the blood from it running down to the fist
  const A = X.forearm(R0, 'n');
  // (the joint line runs near the limb's lower edge, so the middle of the forearm is taken between its two real edges)
  const mid = (t, k = 0.5) => X.lerp(A.bot(t, 1), A.top(t, 1), k);
  X.gash(C, [mid(0.2, 0.5), mid(0.4, 0.46), mid(0.62, 0.48)], 6 * sc);
  X.bloodRun(C, [mid(0.48, 0.4), mid(0.56, 0.15), A.bot(0.72, 0.95), A.bot(0.92, 0.95)], 7, 5, { bead: false });
  X.bloodRun(C, [mid(0.3, 0.42), mid(0.33, 0.1), A.bot(0.36, 1.1)], 5, 3.6, { bead: true });
  // the stream: off the underside of the fist, thinning, into the middle of the surface
  const s0 = [Fn[0] + 2, Fn[1] + 16 * sc], s1 = [sc0[0] + 3, sc0[1] - 2];
  X.bloodRun(C, [s0, X.lerp(s0, s1, 0.45), X.lerp(s0, s1, 0.8), s1], 5.5, 2.6, { bead: false });
  // where it lands: rings in the surface (its own ellipse, drawn small) and a crown of drops
  const ring = k => surf.map(q => [s1[0] + (q[0] - sc0[0]) * k, s1[1] + (q[1] - sc0[1]) * k]);
  C.raw(`<path d="${X.D(ring(0.42), true)}" fill="none" stroke="#b8382a" stroke-width="2" opacity="0.7"/><path d="${X.D(ring(0.22), true)}" fill="none" stroke="#e07060" stroke-width="1.6" opacity="0.8"/>`);
  for (const [dx, dy, r] of [[-14, -10, 2.6], [12, -12, 2.2], [3, -19, 1.7]]) C.raw(`<circle cx="${f(s1[0] + dx)}" cy="${f(s1[1] + dy)}" r="${r}" fill="#7a0e08" stroke="#240302" stroke-width="0.9"/><circle cx="${f(s1[0] + dx - r * 0.3)}" cy="${f(s1[1] + dy - r * 0.3)}" r="${f(r * 0.3)}" fill="#f4d8d0" opacity="0.8"/>`);
  if (process.env.HXDBG) console.warn('  HY blood_offering: ' + ['near', near.a, near.b, near.d.toFixed(1), 'far', far.a, far.b, far.d.toFixed(1), 'Fn', Fn.map(Math.round), 'Ff', Ff.map(Math.round), 'surf', sc0.map(Math.round), 'knee', knee.map(Math.round)].join(' '));
  return C.svg();
};
