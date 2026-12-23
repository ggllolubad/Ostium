'use strict';
// Cellar Bread (SB, 2026-12-23). A baker's cellar, racks of round loaves, daylight falling down the stair. The Elementalist has sat down on the third step -> he breaks a dark round loaf in two over his knees: it is still warm, steam goes up from the tear and crumbs fall -> a mouse has sat up on the flags to wait for them.
// Medium, whole figure seated. Anchor: the step (cam). Layers: cellar, racks -> stair -> him -> light -> loaf -> his hands on its two halves -> crumbs, mouse -> steam.
const K = require('../r2kit'), M2 = require('../parts_el2'), PV = require('../parts_pv'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('cellar_bread', { land: [560, 330] }), c = H.breadCellar(C), z = 2.7, k = c.s(z) * 1.8 / 606 * 1.04, st = c.step(3), S = c.P(st[0] + 0.12, st[1], z), gy = c.P(0, 0, z)[1];
  const at = [S[0], S[1] - 34], t1 = c.P(0, 0.18, z)[1], kn = [at[0] - 112, at[1] + 4], kf = [at[0] - 96, at[1] - 6], n = { k: kn, a: [kn[0] - 6, t1 - 28 * k] }, ff = { k: kf, a: [kf[0] - 66, t1 - 28 * k - 5] };
  c.shaft(0.42); H.shade(C, S[0], S[1] + 2, 80, 10, 0.7); H.shade(C, kn[0] - 10, t1 + 1, 70, 9, 0.7);
  const lf = [kn[0] - 10, kn[1] - 56], R = 64, g = [[lf[0] - 11 - R * 0.86, lf[1] + 4], [lf[0] + 11 + R * 0.86, lf[1] + 4]];
  const m = M2.mage(C, { torso: 15, head: 14 }, { at, scale: k, mirror: true, bag: false, legs: null, lit: { dx: 5, dy: 4, rim: '#fff0c0' } }, { n: { to: g[1], grip: 100 }, f: { to: [g[0][0] + 16, g[0][1] - 26], grip: 60, bend: -1, len: 1.12 } });
  H.dimmed(C, 1.16, () => { H.clip(C, `M-20,-20H1140V${at[1] + 6}H-20Z`, () => m.draw()); H.seatedRobe(C, [at[0] + 6, at[1] + 4], n, ff, k); });
  H.brokenLoaf(C, lf, R, {}); H.dimmed(C, 1.16, () => { H.clip(C, `M-10,-10H${lf[0] + 2}V640H-10Z`, () => m.top('f')); m.top('n'); });
  H.crumbs(C, [lf[0] - 50, lf[1] + 60], 60, gy + 14, 46);
  H.mouse(C, [c.P(0, 0, z)[0] - 20, gy + 30], 58, 1);
  PV.steamJet(C, [[lf[0] - 34, lf[1] - 36], [lf[0] - 60, lf[1] - 90], [lf[0] - 48, lf[1] - 150], [lf[0] - 70, lf[1] - 220]], 8, 28, { op: 0.42, seed: 5 });
  return C.svg(); };
