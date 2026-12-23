'use strict';
// Holy Water. On the wet path from a lychgate at dusk he flicks his silver sprinkler, the little pail in his other fist; where the drops land on a foe's sleeve, shoulder and hood each stands up as a small flame.
// Anchor: the flames on the foe. Layers: dusk, gate, path -> foe -> flames -> him -> pail, near fist -> sprinkler, far fist -> drops.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), H = require('../parts_ve11'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_spit', { land: [820, 260] }), lit = '#ffc890'; F9.lychPath(C, {});
  const F = B.foe(C, [868, 690], 560, -1, { bend: [10, 6, -4, 10, 26], head: -8, L: [600, 200], lit, eyes: 'wide', seed: 5, far: null });
  V.axe(C, F, F.sh(-1), [1058, 356], [1078, 226], -80, 66, 80, -1, 78, 15); const sh = F.sh(1), el = [728, 428], wr = [704, 312]; V.foeArm(C, F, sh, el, wr, { open: -108, flip: true, curl: 0.12 }, 1.02);
  // where each drop came down: a small upright flame at the root of a wet bright spot
  const fl = [[882, 156, 84], [958, 150, 54], [838, 326, 74], [768, 398, 60], [716, 372, 70]];
  for (const [x, y, h] of fl) F9.standFlame(C, [x, y], h, { seed: Math.round(x) });
  const sc = 1.06, at = [296, 442], ph = [304, 480], lt = { dx: 4, rim: '#ffd4a0' }, fa = [500, 172], ga = -24, R = M.monk(C, { torso: 10, head: 2 }, { at, scale: sc, lit: lt }, { f: { to: fa, grip: ga, bend: 1, drop: 44, len: 1.06 }, n: { to: ph, grip: 0, bend: 1, drop: 34 } });
  H.crisp(C, () => R.draw(), { k: 1.16, tint: [1.04, 1, 0.94] }); F9.situla(C, ph, 0.82); const G = F9.sprinkler(C, fa, ga, 1.05); H.crisp(C, () => { R.top('f', ['hand']); R.top('n', ['hand']); }, { k: 1.16, tint: [1.04, 1, 0.94] });
  // the drops: thrown in a fan, each on its way to one of those places
  const o = G.c; fl.forEach(([x, y], i) => { const e = [x, y - 8], m = [lerp(o, e, 0.5)[0], lerp(o, e, 0.5)[1] - 44 - i * 4], pt = t => { const u = 1 - t; return [u * u * o[0] + 2 * u * t * m[0] + t * t * e[0], u * u * o[1] + 2 * u * t * m[1] + t * t * e[1]]; }; for (const [t, z] of [[0.26 + i * 0.03, 6], [0.46 + (i % 3) * 0.05, 9], [0.68 + (i % 2) * 0.07, 7.6], [0.87, 6]]) { const p = pt(t), q = pt(t + 0.02); F9.flungDrop(C, p, C6.dg(p, q), z); } });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
