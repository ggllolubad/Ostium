'use strict';
// Armlet. In a treasury of shrines, light from one small window: a broad bronze armlet with five set stones sits on his forearm, another course awake in each; he turns the arm and the last one takes light.
// Anchor: the armlet. Layers: room -> armlet's far edge -> him, bare forearm -> armlet, stones -> the last stone's light on him.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_six_bands', { land: [600, 380] }); F9.reliquaryRoom(C, {});
  const lt = { dx: -4, rim: '#f0d8a4' }, R = M.monk(C, { torso: 6, head: 14 }, { at: [196, 800], scale: 2.4, lit: lt }, { n: { to: [700, 262], grip: 70, bend: 1, roll: 0.06, drop: 60, len: 1.12 }, f: { to: [560, 760], grip: 0, bend: 1 } });
  C6.inked(C, () => R.draw(), { k: 1.14, w: 5 });
  const e = R.el_n, w = R.wr_n, a = lerp(e, w, 0.24), b = lerp(e, w, 0.96); F9.armlet(C, a, b, 82, 64, 'back'); C6.inked(C, () => R.top('n', ['fore', 'hand']), { k: 1.14, w: 5 });
  const G = F9.armlet(C, a, b, 82, 64, 'front'), an = C6.dg(a, b);
  for (const [c, u, v, r, k] of [['fire', 0.24, -0.42, 25, 0.8], ['water', 0.25, 0.36, 25, 0.8], ['frost', 0.5, -0.03, 27, 0.8], ['lightning', 0.76, -0.45, 24, 0.8], ['toxin', 0.77, 0.36, 25, 1.5]]) F9.gem(C, G.at(u, v), r, c, { sx: Math.max(0.62, Math.cos(v * 1.3)), a: an, k });
  // the last one takes light: short bright rays off its setting, a few sparks of it
  { const p = G.at(0.77, 0.36); for (const [d, l0, l1, w1] of [[20, 44, 82, 5], [48, 44, 70, 3.4], [76, 46, 92, 5], [104, 46, 68, 3.4], [-8, 44, 64, 3.4], [130, 48, 78, 4.4]]) { const q = C6.FR(p, d); V.P(C, V.pl([q(l0, -w1 * 0.6), q(l1, 0), q(l0, w1 * 0.6)]), '#f0ffc0', 'opacity="0.9"'); } }
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
