'use strict';
// Two Blades. Chain: the duelist swears on his two blades: he raises them both, points to the sky, the rapier upright before his heart in his sword hand and the dagger upright in his other hand behind his
// shoulder, a catch-light on each point -> two blades, one heart: from now on every finishing blow he gives cuts the
// front of their line twice over and he slips the answer (Rite: Momentum now; Finishers strike the front two ranks
// and Dodge).
// Anchor: his two fists (rig). Each hand is turned, measured from the rig's own weapon axis, until its blade stands
// upright (both are the rig's own weapons, so each is gripped as the game draws it); the catch-lights sit on the
// measured points. Layers: hero with both blades, the catch-lights.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), S = require('../surf'), { hy, f } = K;
const { rigFig } = require('../rig'), Kit = require('../kit');
module.exports = () => {
  const C = hy.card('du_two_blades_one_heart', { land: [560, 260] });
  const O = { at: [540, 466], scale: 1.04, rot: 0, hide: [] };
  let pose = { torso: -6, head: -16, upperarm_n: 0, forearm_n: -104, hand_n: 20, upperarm_f: -40, forearm_f: -40, hand_f: 160, thigh_n: -14, shin_n: 10, thigh_f: 14, shin_f: 4, cape: -10 };
  const probe = p => rigFig(new Kit.Card('x', { back: false }), 'duelist', p, Object.assign({}, O, { hide: [] }));
  const aim = (p, key, bone, want) => { let best = null; for (let a = -180; a < 180; a += 3) { const q = Object.assign({}, p, { [key]: a }), R2 = probe(q), g = R2.J(bone), t = R2.tip(bone), got = Math.atan2(t[1] - g[1], t[0] - g[0]) * 180 / Math.PI, d = Math.abs((got - want + 540) % 360 - 180); if (!best || d < best.d) best = { d, q }; } return best.q; };
  pose = aim(pose, 'hand_n', 'rapier', -84); pose = aim(pose, 'hand_f', 'dagger', -98);
  const R = hy.heroProbe(C, 'duelist', pose, Object.assign({ hand: 'hand_n' }, O)), G = D.grip(R);
  P.ground(C, 540, 220);
  K.lit(C, () => R.draw());
  const rt = R.tip('rapier'), dt = R.tip('dagger');
  D.glint(C, rt, 16, -20); D.glint(C, dt, 12, 20);
  return C.svg();
};
