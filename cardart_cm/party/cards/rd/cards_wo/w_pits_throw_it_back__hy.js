'use strict';
// Throw It Back (WA, 2026-12-23). The foot of the ladder shaft, day far up. A foe has breathed the yellow breath of the pits at the Elementalist -> he swings his cloak at it with both arms, wide as a bellows -> the breath rears up before the cloth like a wave, curls over and rolls back into the foe's own hood; it reels, choking.
// Anchor: the curl of gas between cloak and hood. Layers: shaft, ladder -> him -> cloak -> fists, near arm -> foe -> wave, its end in the hood -> its eyes.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), V = require('../parts_pv5'), M2 = require('../parts_el2'), E3 = require('../parts_el3'), G = require('../parts_wo1'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('w_pits_throw_it_back', { land: [420, 230], course: 'fire' }), S = q => smooth(q, true, 0.9);
  G.shaft(C, { mouth: [560, 20, 210, 70], one: [1072, 470, 1044, -14, 30, 21, 15] });
  const gas = { body: '#ccaa22', shade: '#6a5210', lite: '#fff09a' }, L = [470, 120], lit = '#ffd870';
  // both arms flung wide: one fist high, one low, a corner of the cloak in each
  const a = [742, 132], b = [748, 388], m = M2.mage(C, { torso: 12, head: 2 }, { at: [916, 334], scale: 0.86, mirror: true, legs: { n: { a: [1004, 554] }, f: { a: [826, 556] } }, lit: { dx: 5, dy: 4, rim: '#ffe4a0' } }, { n: { to: b, grip: 70, len: 1.35, bend: 1 }, f: { to: a, grip: -70, len: 1.35, bend: 1 } });
  G.shade(C, 912, 592, 180, 14); m.draw({ near: false });
  // the cloak, dull undyed wool: long folds run out of the two fists to a loose, uneven far edge, thrown out toward the gas
  const A0 = [a[0] - 2, a[1] + 2], B0 = [b[0] - 2, b[1] - 2], edge = PV.curve([[566, 74], [512, 128], [530, 196], [500, 262], [526, 326], [484, 386], [446, 446], [474, 496], [560, 506]], 80), at = v => { const x = Math.max(0, Math.min(79.999, v * 80)), k = Math.floor(x); return G.lerp(edge[k], edge[k + 1], x - k); }, sm = x => x * x * (3 - 2 * x);
  G.drape(C, (u, v) => { const e = 0.02 + 0.98 * sm(Math.min(1, u / 0.8)), up = v < 0.5, w = Math.min(0.5, (up ? v : 1 - v) / e), h = [A0[0] + (B0[0] - A0[0]) * v + 34 * Math.sin(Math.PI * v), A0[1] + (B0[1] - A0[1]) * v], q = at(v), t = Math.pow(u, 0.92), f0 = Math.sin(w * Math.PI * 2 * (up ? 4.3 : 3.7) + (up ? 0.6 : 2) + Math.sin(u * 3 + (up ? 0 : 2)) * 0.7), fd = 1 - sm(Math.max(0, Math.min(1, (w - 0.34) / 0.16))), z = (5 + 20 * e) * f0 * fd + 13 * (1 - fd) * Math.sin(v * 26 + u * 2.4) * Math.min(1, u * 2) + 26 * Math.sin(u * 5.6 + v * 1.6) + 7 * e * Math.sin(v * 31 + u * 4) * fd;
      return [h[0] + (q[0] - h[0]) * t + z * 0.16, h[1] + (q[1] - h[1]) * t - 16 * Math.sin(Math.PI * u) * (1 - 2 * v) - z * 0.12 + 14 * Math.sin(u * 5 + 0.6) * u, z]; },
    { nu: 110, nv: 130, cols: ['#1a140e', '#3c3022', '#5c4b36', '#776348', '#96805f'], back: ['#120e0b', '#2a231c', '#463c31', '#625647', '#84765f'], tint: (u, v) => (u > 0.955 && u < 0.975 ? ['#0c0907', '#1c1712', '#2c251d', '#3c332a', '#4a4034'] : null), L: [-0.6, -0.5, 0.58], ink: 4.4, weave: 0.16 });
  m.top('f', ['hand']); m.top('n'); m.eye();
  const mk = () => A5.foeTall(C, [216, 598], 470, { k: 0.84, face: 1, bend: [30, 24, 6, -18, -30], head: -10, L, lit, glow: 0.2, eyes: 'wide', seed: 7, armF: [[104, 330], [66, 228], { hand: 'open', flip: true }], far: -0.7, armN: [[300, 424], [326, 334], { hand: 'open', r: [34, 26, 18] }] });
  // the breath, beaten back: the bank is hollowed by the blow, stands up in one thick front and breaks over him
  const bank = [[430, 60], [404, 120], [384, 190], [372, 260], [380, 340], [408, 420], [440, 500], [360, 520], [300, 440], [250, 330], [200, 250], [90, 250], [20, 170], [40, 70], [150, 10], [300, -10]], gc = { body: '#ccaa22', shade: '#6a5210', lite: '#fff09a' };
  G.gasDrift(C, [bank], [], { seed: 5, op: 1, thin: 0.36 }); A3.gasMass(C, [S(bank)], { ...gc, seed: 8, tear: 70, thin: 0.45, deep: 26, blur: 2.4, op: 0.92, lx: 0.8, ly: -0.4, fx: 0.007, fy: 0.013 });
  const M = mk(); G.sign(C, M, 'brim', { sd: -1 }); void M;
  G.gasDrift(C, [], [[[[456, 60], [420, 130], [404, 210], [400, 290], [410, 370], [432, 440], [462, 506]], [5, 16, 21, 22, 21, 17, 3]], [[[430, 470], [370, 478], [310, 500], [246, 494]], [5, 22, 17, 2]], [[[330, 66], [262, 92], [190, 84], [110, 104]], [7, 18, 14, 2]]], { seed: 12, op: 1, thin: 0.4 });
  return C.svg(); };
