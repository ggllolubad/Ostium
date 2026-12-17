'use strict';
// Lacerate. Chain: three foes stand in a row -> the duelist draws his rapier's edge backhand across the whole line, his
// arm carried right through to the end of the stroke: the point has just come clear of the nearest foe (the stroke
// brushed in from its start, beyond the far foe, to his point) -> the edge opened a cut on each body it crossed,
// deepest (two cuts) in the middle one he aimed at (Bleed 3), shallower on the two beside it (Bleed 2), blood running.
// Anchor: the rapier's point (rig tip) and each foe's own outline. Each cut sits ON a body (D.onFoe) at chest height;
// the stroke is then drawn THROUGH the cuts to the point. Layers: far foes, near foe, stroke, cuts and blood, hero.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_bleed_the_line', { land: [760, 330] });
  const pose = { torso: 22, head: -10, upperarm_n: -50, forearm_n: 0, hand_n: 0, upperarm_f: -100, forearm_f: 0, thigh_n: -60, shin_n: 20, thigh_f: 36, shin_f: 30, cape: -50 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [226, 470], scale: 1.0, hide: ['dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  const tip = R.tip('rapier');
  // the row, set from his point: the nearest foe's front edge just beyond it
  const F3 = hy.foe(C, 'recoil', { at: [tip[0] + 316, 556], h: 350, back: true });
  const F1 = hy.foe(C, 'recoil', { at: [tip[0] + 66, 560], h: 380, back: true });
  const F2 = hy.foe(C, 'recoil', { at: [tip[0] + 196, 612], h: 460 });
  P.ground(C, 240, 200); P.ground(C, tip[0] + 200, 190);
  // where the edge crossed each body: a point on it at chest height, 4 tenths of the way in from its front
  // (the stroke is one clean rising line back from his point; yL is its height at x)
  const yL = x => tip[1] - 2 - 0.15 * (x - tip[0]);
  const hitOf = F => { const x0 = F.chest[0] + 8, y = yL(x0), sp = D.spanAt(D.foePoly(F), y); return { c: D.onFoe(F, y, 0.42), w: sp[1] - sp[0] }; };
  const H1 = hitOf(F1), H2 = hitOf(F2), H3 = hitOf(F3), s0 = [Math.min(1090, H3.c[0] + 96), yL(H3.c[0] + 96) - 6];
  const path = [s0, H3.c, H2.c, H1.c, [tip[0] + 4, tip[1] - 3]];
  P.dry(C, path, 22, C.pal[3], { dry: 0.9, op: 0.32, bristles: 6, body: false, profile: t => 0.3 + 0.7 * t });
  const cut = (Hh, u, k = 1) => { const { c, w } = Hh, h = w * 0.26 * k, a = [c[0] - u[0] * h, c[1] - u[1] * h], b = [c[0] + u[0] * h, c[1] + u[1] * h], lo = a[1] > b[1] ? a : b;
    D.gash(C, [a, [c[0], c[1] + 2], b], Math.max(7, w * 0.085), { well: false });
    D.bloodRun(C, [[lo[0], lo[1] + 3], [lo[0] + 1, lo[1] + 20], [lo[0], lo[1] + 26 + w * 0.2]], Math.max(4, w * 0.045), 3); };
  const dir = (p, q) => D.norm([q[0] - p[0], q[1] - p[1]]);
  cut(H3, dir(s0, H2.c)); cut(H2, dir(H3.c, H1.c));
  const H2b = { c: D.onFoe(F2, H2.c[1] + 40, 0.36), w: H2.w }; cut(H2b, dir(H3.c, H1.c), 0.85);
  cut(H1, dir(H2.c, tip));
  K.lit(C, () => R.draw());
  return C.svg();
};
