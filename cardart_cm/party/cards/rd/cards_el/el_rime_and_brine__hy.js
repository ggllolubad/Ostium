'use strict';
// Rime and Brine. Standing tall at the end of a downward shake: the sprinkler arm forward and down, the other arm back.
// Chain: the elementalist shakes his brine sprinkler down at the foe -> brine leaves the holes of its head as a fan of
// drops -> in the cold they turn to ice as they fly -> they land along the fallen foe's upper side as snow and rime (Water, then Volatile Frost).
// Anchors: the sprinkler's shaft lies along his far fist's own axis; every drop starts on the head (the sprinkler's image
// points through its placement); the snow and rime lie on the fallen foe's own measured upper outline.
// Layers: foe; snow and rime on it; hero; sprinkler; his fist over the shaft; the fan of drops.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_rime_and_brine', C = hy.card(id, { land: [720, 300], course: 'frost' });
  P.inkDefs(C);
  const F = hy.foe(C, 'fallen', { at: [884, 604], h: 430 });
  // the frost where the brine has landed: lying along the fallen foe's upper side (its own outline, measured), small
  // icicles hanging where the cloak overhangs, its hood capped
  const fp = EL.foePoly(F), x0 = Math.min(...fp.map(q => q[0])), x1 = Math.max(...fp.map(q => q[0])), upper = [];
  for (let k = 0; k <= 12; k++) { const x = x0 + (x1 - x0) * (0.3 + 0.6 * k / 12), ys = []; for (let i = 0; i < fp.length; i++) { const p0 = fp[i], p1 = fp[(i + 1) % fp.length]; if ((p0[0] - x) * (p1[0] - x) <= 0 && p0[0] !== p1[0]) ys.push(p0[1] + (p1[1] - p0[1]) * (x - p0[0]) / (p1[0] - p0[0])); } if (ys.length) upper.push([x, Math.min(...ys) + 2]); }
  S.snowLedge(C, upper.slice(0, 8), 13); P.rime(C, upper.slice(7), 10);
  const tg = upper[4];
  const sc = 1.06, at = [214, 470], o = { hide: ['sign', 'book'], hand: 'hand_f', hmin: -170, hmax: 170 };
  const pose = EL.aimFar(C, { torso: -4, head: -6, upperarm_f: -44, forearm_f: 74, upperarm_n: 50, forearm_n: 50, hand_n: 20, thigh_n: -26, shin_n: 28, thigh_f: 22 }, at, sc, -156, o, 0);
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), ax = R.gripAxis(0), d = [-ax[0], -ax[1]];
  // the sprinkler: grip at its lower collar, its head out along the fist's axis
  const gI = [640, 536], hI = [150, 150], s = 0.36, a = Math.atan2(d[1], d[0]) * 180 / Math.PI - Math.atan2(hI[1] - gI[1], hI[0] - gI[0]) * 180 / Math.PI, T = q => P.pinAt(gI, g, a, s, q), head = T(hI);
  P.ground(C, 280, 150, 604);
  for (const k of [0, 1]) P.dry(C, [[head[0] - 70 + k * 16, head[1] - 96 - k * 10], [head[0] - 30 + k * 12, head[1] - 60 - k * 12], [head[0] - 4, head[1] - 30]], 6 - k * 2, C.pal[3], { dry: 1, op: 0.45, bristles: 3, body: false });   // the shake
  R.put();
  EL.pin(C, id, gI, g, a, s, { filter: 'url(#fig)' });
  R.over(['hand_f']);
  // the fan of drops off the head: brine near it (water), ice by the time they reach the foe; sizes all different
  const ICE = { body: '#dcecf4', lit: '#ffffff', dark: '#3f5a6c' };
  [[0.16, -18, 6.5], [0.24, 14, 4], [0.34, -30, 3], [0.4, 4, 7.5], [0.5, 30, 3.4], [0.58, -22, 5], [0.68, 10, 6], [0.76, -8, 3.2], [0.84, 26, 4.4], [0.92, -4, 5.4]].forEach(([t, off, rr], i) => { const q = [head[0] + (tg[0] - head[0]) * t, head[1] + (tg[1] - head[1]) * t - Math.sin(Math.PI * t) * 46 + off];
    EL.drop(C, q, rr * 1.5, t < 0.48 ? 'water' : ICE, [tg[0] - head[0], tg[1] - head[1] + (t - 0.4) * 160]); });
  return C.svg();
};
