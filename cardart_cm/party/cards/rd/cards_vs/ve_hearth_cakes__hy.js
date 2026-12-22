'use strict';
// Hearth Cakes (redraw 2026-12-22). A night camp in a wood. Across the front an iron griddle over a good fire, brown scored cakes on it -> from behind it he hands one to the duelist, who already has a hand on it, and reaches for the next -> the bulwark has his, up before his helm.
// Anchor: the handed cake. Layers: wood, tents -> bulwark -> duelist -> him -> cakes in hands -> flames at the back rim -> griddle, cakes -> fire under it.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_vs2'), W = require('../parts_bw'), U = require('../parts_du2'), V = require('../parts_ve3'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_hearth_cakes', { land: [560, 420] }), rim = '#ffb060', r = PV.rng11(5); V.woodCamp(C, {});
  const c1 = [470, 256], c2 = [842, 312];
  const B = W.him(C, { torso: 4, head: 6 }, { at: [984, 590], scale: 1.24, mirror: true }, { n: { to: [878, 334], grip: 200, bend: 1, len: 1.35 }, f: { to: [800, 420], grip: 180, bend: 1, len: 1.35 } }); B.draw(); V.hearthCake(C, c2, 52, { e: 0.62, a: -16, seed: 9 }); B.top('n', ['fore', 'hand']);
  const D = U.fit(C, 'duelist', { torso: 8, head: 2, cape: 6 }, { at: [222, 570], scale: 1.36, hide: ['rapier', 'dagger'] }, { n: [394, 296], f: [330, 410], feet: { n: [260, 990], f: [150, 990] } }); K.lit(C, () => D.draw(), { dx: 7, dy: 5, rim });
  const R = M.monk(C, { torso: 12, head: 4 }, { at: [716, 552], scale: 1.36, mirror: true, legs: null, lit: { dx: 7, rim } }, { n: { to: [548, 304], open: true, bend: 1, len: 1.2, wrist: 14, curl: 0.12, spread: 0.12 }, f: { to: [600, 400], open: true, bend: 1, len: 1.4, wrist: -10, curl: 0.4, spread: 0.3 } }); R.draw({ near: false });
  V.hearthCake(C, c1, 76, { e: 0.42, a: 3, seed: 4 }); R.top('n', ['mouth', 'fore', 'sleeve', 'hand']); D.top(['hand_n']); R.heart('gold', 50, 0.7);
  const g = [560, 424]; PV.halo(C, [g[0], g[1] - 20], 300, 0.45, '#ffb050'); const T = (l, z = {}) => PV.flames(C, l.map(([x, y, a, L, w], i) => ({ b: [x, y], a, L, w, s: i % 2 ? 8 : -8, ph: i })), z);
  T([[250, 450, -98, 82, 24], [296, 430, -84, 100, 26], [344, 408, -98, 54, 18], [786, 408, -84, 58, 18], [830, 430, -96, 92, 26], [874, 450, -82, 74, 22]]);
  PV.coalBed(C, [560, 604], 660, 70, { seed: 6, size: 27 });
  T([[270, 590, -100, 104, 34], [316, 584, -84, 66, 28], [372, 572, -98, 112, 38], [404, 574, -84, 70, 28], [500, 566, -88, 58, 26], [536, 566, -96, 104, 38], [572, 568, -82, 80, 30], [676, 570, -98, 66, 28], [712, 572, -90, 116, 40], [748, 578, -80, 72, 30], [838, 590, -78, 108, 34]]); V.griddle(C, g, 310, 616);
  for (const [x, y, R0, s] of [[420, 392, 64, 11], [702, 390, 64, 12], [562, 386, 58, 15], [490, 432, 74, 13], [650, 434, 74, 14]]) V.hearthCake(C, [x, y - 6], R0, { e: 0.34, a: (s % 3 - 1) * 3, seed: s });
  T([[236, 520, -100, 78, 24], [884, 520, -80, 82, 24], [330, 606, -92, 48, 24], [450, 612, -86, 66, 30], [486, 614, -94, 44, 22], [640, 612, -84, 62, 28], [806, 606, -96, 50, 24]]);
  const far = p => [[290, 230], [640, 220], [890, 250]].every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 95); for (let i = 0; i < 40; i++) { const p = [250 + r() * 620, 540 - r() * 440]; if (far(p)) PV.fleck(C, p, 1.4 + r() * 2.4, [(r() - 0.5) * 0.6, -1]); }
  return C.svg();
};
