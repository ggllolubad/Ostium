'use strict';
// Seen (SC, 2026-12-23). A broken marble causeway over the storm, from high up. The sky has torn open and what looks out of it has found the Pursuivant -> its look lies round him on the stones as a round of cold light, he stands in it alone, hat tipped back, a hand up against it -> every stump of a column round about throws its shadow away from that light; he has none.
// From above. Anchor: the round of light. Layers: storm, isles -> causeway -> eye -> columns, their shadows -> light -> him.
const K = require('../r2kit'), P4 = require('../parts_pv4'), U = require('../parts_du2'), J = require('../parts_wo5'), X = require('../parts_sh3'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_sky', { land: [560, 330], course: 'void' }), c = X.causeway(C), z = 4.4, k = c.s(z);
  const cols = [[-1.2, 5.5, 0.62, 5], [1.05, 5.75, 0.95, 7], [1.4, 4.3, 0.6, 9], [-1.42, 4.1, 0.55, 11]]; for (const [x, zz, h] of cols) { const d = [x, zz - z], l = Math.hypot(...d), u = [d[0] / l, d[1] / l], n = [-u[1], u[0]], q = [[-0.13, 0], [0.13, 0], [0.2, h * 1.7], [-0.2, h * 1.7]].map(([a, b]) => c.P(x + n[0] * a + u[0] * b, 0, Math.max(2.72, zz + n[1] * a + u[1] * b))); X.clip(C, c.floor, () => G.path(C, X.PL(q), '#06030e', `opacity="0.85" ${X.blur(C, 2)}`)); }
  X.roundLight(C, c, [0, z], 1.16, [560, 50], { col: '#b8d8ff' }); X.skyEye(C, [560, 54], 216, 44, [0, 0.3]);
  for (const [x, zz, h, sd] of cols.sort((a, b) => b[1] - a[1])) { const p = c.P(x, 0, zz); J.column5(C, p, h * c.s(zz), 0.27 * c.s(zz), { brk: true, dim: 0.12, seed: sd }); }
  const zf = 4.12, s = c.s(zf) * 1.68 / 640, f = c.P(0, 0, zf), at = [f[0] - 6, f[1] - 300 * s], F = U.fit(C, 'pursuivant', { torso: -7, head: -24 }, { at, scale: s }, { feet: { n: [f[0] - 34, f[1] - 34 * s + 4], f: [f[0] + 30, f[1] - 34 * s - 4] } });
  X.dimmed(C, 1.3, () => P4.man(C, F.pose, { at, scale: s, lit: { dx: -1.8, dy: 2.6, rim: '#a8bcd4', solid: 1 }, glow: 0 }, { n: { to: [f[0] + 62, at[1] - 236 * s], hand: 'open' }, f: { to: [f[0] + 74, at[1] - 60 * s], hand: 'open' } }).put());
  return C.svg(); };
