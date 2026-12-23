'use strict';
// Burning Quarrel (redrawn 2026-12-23). A ruined church by moonlight. A burning bolt has gone clean through the first foe, at the left, leaving a hole with a glowing edge in its breast -> a line of fire hangs in the air behind it -> it is deep in the second foe, nearer to us at the right, and that one is catching fire; its axe flies up.
// 3D: the line runs from the left, further off, to the right, nearer. Layers: nave -> foe one, hole -> trail -> foe two -> bolt, fire.
const K = require('../r2kit'), A = require('../parts_pv'), X1 = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), G = S.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_burning_quarrel', { land: [640, 330] }), lit = '#ffb468', r = A.rng11(9); A.nave(C, { win: [[60, 150], [420, 150], [640, 150]], moon: [466, 140], seed: 7 });
  A.halo(C, [600, 330], 420, 0.75, '#ff8a30'); G.soft(C, 262, 566, 120, 11, 0.7); G.soft(C, 880, 610, 190, 13, 0.7);
  const M = Y.foe(C, [[270, 566], [262, 474], [246, 384], [214, 306], [196, 262]], 0.76, 1, { L: [420, 330], lit, eyes: 'wide', seed: 5, head: -16, rimW: 3.6, alw: 3.6, glow: 0.12 }); M.arm([200, 312], [116, 316], [88, 226], 'open', true); M.arm([262, 332], [330, 392], [386, 350], 'open');
  const h = [262, 366], T = [828, 410], l = Math.hypot(T[0] - h[0], T[1] - h[1]), u = [(T[0] - h[0]) / l, (T[1] - h[1]) / l], P = a => [h[0] + u[0] * a, h[1] + u[1] * a]; S.holeBurnt(C, h, 0.92, { seed: 6 });
  // foe two: thrown back, near
  const N = Y.foe(C, [[900, 740], [896, 600], [890, 462], [918, 344], [950, 284]], 1.06, -1, { L: [620, 400], lit, eyes: 'wide', seed: 12, head: 16, rimW: 4.6, alw: 4.4, glow: 0.12 }); N.sword([958, 356], [1056, 372], [1074, 256], -80, 190, 12);
  N.arm([876, 372], [806, 324], [768, 236], 'open', true);
  // the trail: one torn ribbon of fire that widens toward the bolt
  { const n = [-u[1], u[0]], up = [], dn = []; for (const [k, c, o] of [[1, '#a8481a', 0.9], [0.66, '#ee8c2c', 0.95], [0.34, '#ffd070', 0.95]]) { const q = [], e = [], g = A.rng11(4); for (let i = 0; i <= 26; i++) { const t = i / 26, a = 26 + (l - 214) * t, w = (3 + 25 * Math.sin(Math.PI * Math.min(1, t * 0.92))) * k; q.push([P(a)[0] + n[0] * -w * (0.5 + g() * 1.1) - u[0] * 26 * g() * k, P(a)[1] + n[1] * -w * (0.5 + g() * 1.1)]); e.unshift([P(a)[0] + n[0] * w * (0.4 + g() * 0.6), P(a)[1] + n[1] * w * (0.4 + g() * 0.6)]); } C.raw(`<path d="${smooth([P(18), ...q, ...e], true, 0.6)}" fill="${c}" opacity="${o}"/>`); } void up; void dn; }
  S.onFire(C, [T[0] + 34, T[1] + 24], 140, 190, { n: 3, seed: 9, lean: 0.12, glow: 0.35 });
  S.shot(C, [T[0], T[1]], u, { L: 262, out: 196, w: 20, k: 1.05, runs: [[4, 86, 3.4]], vane: ['#fff0cc', '#d8b888'], seed: 7 });
  S.onFire(C, [P(l - 52)[0], P(l - 52)[1] + 2], 92, 92, { n: 3, seed: 14, lean: -0.5, glow: 0.3, char: false });
 for (let i = 0; i < 40; i++) A.fleck(C, [300 + r() * 700, 90 + r() * 330], 1.2 + r() * 2.2, [-0.3, -1], 3 + r() * 3);
  return C.svg();
};
