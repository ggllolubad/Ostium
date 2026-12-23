'use strict';
// Six Breaths (repair 2026-12-23). A hilltop at sunrise, wind: he blows into a mouth organ of six pipes held in both hands -> from the six pipes come six breaths, each its own stuff: frost, lightning, water, venom, smoke, flame -> the wind lays them out side by side.
// Anchor: his lips. Layers: hill -> the six -> him, far hand -> pipes, wind chest -> near hand.
const K = require('../r2kit'), PV = require('../parts_pv'), M2 = require('../parts_vs2'), M = require('../parts_ve4'), H = require('../parts_ve11'), Z = require('../parts_ve12'), { hy } = K;
module.exports = () => { const C = hy.card('ve_six_breaths', { land: [600, 240] }); M2.hilltop(C, { sun: [1010, 402] });
  const KS = 0.92, at = [236, 556], s = 1.2, probe = M.monk(new (require('../kit').Card)('x', { back: false }), { torso: 0, head: -4 }, { at, scale: s }), m = probe.mouth(), c = [m[0] - 9 + 92 * KS, m[1] + 34 * KS];
  // the breaths: from each pipe's mouth up a little, then with the wind
  const tops = [0, 1, 2, 3, 4, 5].map(i => [c[0] - 74 * KS + i * 38 * KS, c[1] - (246 - i * 26) * KS]), far = [[1130, 30], [1100, 92], [1150, 178], [1090, 268], [1110, 352], [970, 396]], cs = ['frost', 'lightning', 'water', 'toxin', 'void', 'fire'];
  for (const i of [0, 1, 2, 3, 4, 5]) { const a = tops[i], e = far[i], q = [a, [a[0] + 6, a[1] - 13], [a[0] + 34, a[1] - 22], [a[0] + 150, a[1] - 14 + (e[1] - a[1]) * 0.24], [(a[0] + e[0]) / 2 + 60, (a[1] + e[1]) / 2 + (i % 2 ? 10 : -12)], [e[0] - 120, e[1] - (i % 2 ? 14 : -4)], e]; Z.windStream(C, q, 8, [30, 26, 32, 30, 30, 21][i], cs[i], { seed: 4 + i * 3 }); }
  const lt = { dx: -5, rim: '#ffdca8' }, R = M.monk(C, { torso: 0, head: -4 }, { at, scale: s, lit: lt }, { n: { to: [c[0] - 34, c[1] + 22], open: true, view: 'back', point: -36, bend: 1, spread: 0.12, curls: [0.2, 0.22, 0.26, 0.3], drop: 44 }, f: { to: [c[0] + 34, c[1] + 48], flat: true, point: -30, cup: 0.4, bend: 1, drop: 40 } });
  H.crisp(C, () => R.draw(), { k: 1.12, tint: [1.05, 1, 0.94], w: 4 }); H.crisp(C, () => R.top('f', ['back']), { w: 3 }); M2.mouthOrgan(C, [m[0] - 9, m[1]], KS); H.crisp(C, () => { R.top('f', ['front']); R.top('n'); }, { k: 1.12, tint: [1.05, 1, 0.94], w: 3 }); PV.halo(C, R.throat(), 40, 0.6, '#ffd880');
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
