'use strict';
// Kindling (exhaust set, Vessel, Hearth). Chain: the Hearth Vessel carries a tied bundle of kindling hugged in the
// crook of her near arm -> two of its sticks have caught at their tips and burn with small flames, which she shelters
// with her open far hand -> for the two sticks alight, two bands are lit on the wrist that holds the bundle (free,
// holds 2 stacks; the kindling is what will burn: it exhausts).
// Anchor: her near forearm (rig), which lies over the bundle; the bundle's line is set from her chest, its burning
// tips come back from the bundle itself and the far hand is solved to stand behind them. Layers: her -> the bundle
// across her chest -> her near forearm and hand over it -> the two flames -> the lit bands.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), Y = require('../parts_ey'), { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ve_kindling', { land: [720, 200] }); P.inkDefs(C); Y.defs(C);
  const a = [296, 560], b = [664, 262], fg = { n: 13, W: 88, burn: 2, seed: 5 };
  const tips = Y.faggot(Y.blank(), a, b, fg).tips, tm = Y.lerp(tips[0], tips[1], 0.5);
  const hands = { n: { view: 'back', sq: 0.84, curls: [0.42, 0.46, 0.5, 0.56], spread: 0.02, thumb: [-0.5, 0.4] } };
  const o = { at: [470, 520], scale: 1.4, rot: 0, hide: ['nimbus', 'sleeve_f', 'sleeve_n', 'stack_water', 'stack_toxin', 'stack_fire', 'stack_frost', 'stack_lightning', 'stack_void'], hands };
  const bn = Y.reachAim({ torso: 0, head: 8 }, o, 'n', Y.lerp(a, b, 0.5), -78, { uv: [0.32, 0], sh: [-30, 30], el: [-150, 150] });
  const bf = Y.reachAim(bn.pose, o, 'f', [tm[0] + 114, tm[1] - 34], -86, { uv: [0.3, 0], sh: [-120, 20], el: [-150, 150] });
  const pose = bf.pose;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, dn: bn.d, df: bf.d, tips }));
  C.glow(tm[0], tm[1] - 30, 190, '#ffa040', 0.5);
  const R = Y.draw(C, pose, o);
  Y.faggot(C, a, b, fg);
  Y.draw(C, pose, o, { only: ['forearm_n', 'hand_n'] });
  for (const [i, t] of tips.entries()) Y.fire(C, [t[0] + 2, t[1] + 7], 25, 54, { n: 2, drift: 0.12, bare: i > 0 });
  Y.band(C, R, 'n', 'water'); Y.band(C, R, 'n', 'lightning');
  if (DBG) { const E = R.J('forearm_n'), W = R.J('hand_n'); for (let t = 0; t <= 1.001; t += 0.1) { const q = Y.lerp(E, W, t); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1] - 26)}" r="1.6" fill="${Math.round(t * 10) % 5 ? '#0f0' : '#f00'}"/>`); } }
  if (DBG) for (const q of tips.concat([R.Hd('n', [0.32, 0]), R.Hd('f', [0.3, 0])])) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="#0ff"/>`);
  return C.svg();
};
