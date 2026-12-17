'use strict';
// Overfill (Vessel, Cracked Seal). Chain: she has drawn more of one course than its band can carry -> the indigo band
// on her near forearm blazes far brighter than the other two -> a hairline split opens across it -> she clamps her far
// fist round her own near wrist, below the split, holding it shut.
// Anchor: her near forearm held upright before her chest, the hand open and straining (solved); the far fist solved onto the near wrist.
// Layers: her -> the dim band -> the blaze's light -> her near forearm again -> the blazing band and its split ->
// her far hand again over the forearm.
const K = require('../r2kit'), V = require('../parts_vs'), Y = require('../parts_ey'), CV = require('../parts_cv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_overfill', { land: [700, 220] }); V.defs(C); Y.defs(C);
  const hands = { f: V.FIST, n: { view: 'palm', sq: 0.85, curls: [0.12, 0.1, 0.14, 0.2], spread: 0.16, thumb: [-0.7, 0.2], cdir: -1 } };
  const o = { at: [450, 722], scale: 2.3, rot: 0, hide: ['nimbus', 'sleeve_n', 'sleeve_f'].concat(V.HIDE_STACKS), hands };
  const base = { torso: 0, head: 26 };   // she looks down at the band
  const bn = { pose: Object.assign({}, base, { upperarm_n: -62, forearm_n: 118, hand_n: -6 }) };   // the forearm stands upright from the frame's foot
  const R1 = V.probe(bn.pose, o), Ej = R1.J('forearm_n'), Wn = R1.J('hand_n');
  const grip = CV.lerp(Ej, Wn, 0.36);   // on the olive band, below the two others
  const bf = V.reachNat(bn.pose, o, 'f', grip, -4, { uv: [0.42, 0.02], sh: [-10, 70], el: [-90, 10], maxBend: 50 });
  const pose = bf.pose;
  const R = V.draw(C, pose, o);
  Y.band(C, R, 'n', 'toxin', { op: 0.35, glow: 0.3 });
  Y.band(C, R, 'n', 'lightning', { op: 0.35, glow: 0.3 });
  const Bd = Y.band(C, R, 'n', 'water', { op: 0, glow: 1.3 });
  const Hb = Math.hypot(Wn[0] - Ej[0], Wn[1] - Ej[1]) * 0.24;
  V.light(C, Bd.c, 150, '#4a90ff', 0.75); V.light(C, Bd.c, 60, '#cfe6ff', 0.6);
  CV.rays(C, Bd.c, Bd.w * 0.62, 12, { L: 70, col: '#bfe0ff' });
  V.draw(C, pose, o, { only: ['forearm_n'] });   // the forearm again over the glow, so the band wraps a limb
  const Bz = CV.blaze(C, Bd, Hb, { col: '#4a8cf6' });
  const mid = Bz.M[3], a = [mid[0] - Bd.u[0] * Hb * 0.75, mid[1] - Bd.u[1] * Hb * 0.75], b = [mid[0] + Bd.u[0] * Hb * 0.75, mid[1] + Bd.u[1] * Hb * 0.75];
  
  CV.split(C, a, b, { n: 6, amp: 3, glow: '#bfe0ff' });
  CV.leak(C, a, b, Bd.n, { n: 6, L: 22, col: '#d8ecff' });
  V.draw(C, pose, o, { only: ['hand_f'] });
  CV.dbg(C, [grip, Bd.c, Wn, Ej]);
  return C.svg();
};
