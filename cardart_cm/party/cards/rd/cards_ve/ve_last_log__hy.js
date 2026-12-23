'use strict';
// Last Log (repair 2026-12-23). A hut deep in snow, its hearth dead, its basket empty: he brings the last log, still burning, down from above his shoulder with both fists -> it breaks across the foe's shoulder -> bark and coals fly; the foe goes down under it, its axe low.
// Anchor: the log. Layers: hut, hearth, basket -> foe, axe -> him -> log -> fists -> fire, coals, bark.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), EL = require('../parts_el2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve11'), Z = require('../parts_ve12'), X = require('../parts_fxb'), { hy } = K;
module.exports = () => { const C = hy.card('ve_last_log', { land: [780, 240] }), lit = '#ffb868', r = PV.rng11(7); X.before(C, 'cx="236" cy="576"', () => X.hearthWall(C, -12, 236, 34, 156, 316, 520, {}), () => Z.snowHutAt(C, 606, { L: [740, 210] }));
  V.shade(C, 900, 604, 150, 13, 0.6);
  const F = B.foe(C, [912, 740], 556, -1, { bend: [-22, -10, 14, 24, 16], head: 6, L: [640, 200], lit, eyes: 'wide', seed: 6, far: null });
  V.foeArm(C, F, F.sh(-1), [1032, 430], [1056, 346], { open: -80 }, 0.84);
  V.axe(C, Z.armed(C, F, 0.84), F.sh(1), [812, 480], [748, 548], 160, 84, 72, 1, 70, 15);
  const a = [476, 46], b = [826, 306], P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ga = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, T = { k: 1.12, tint: [1.06, 1, 0.91], w: 3.4 };
  const R = M.monk(C, { torso: 16, head: 4 }, { at: [392, 372], scale: 0.94, lit: { dx: 5, rim: '#ffc890' }, legs: { n: { a: [286, 566] }, f: { a: [496, 566] } } }, { n: { to: P(0.2), grip: ga, bend: 1, len: 1.05, drop: 44 }, f: { to: P(0.41), grip: ga, view: 'palm', bend: 1, len: 1.1, drop: 34 } });
  R.shadow(288, 596, 90); R.shadow(498, 596, 90); H.crisp(C, () => R.draw(), T); R.heart('fire', 40, 0.5);
  PV.halo(C, b, 170, 0.6, '#ff9a3a'); PV.flames(C, [[0.7, 50, 18], [0.78, 84, 24], [0.86, 96, 26], [0.94, 80, 22]].map(([t, l, w], i) => ({ b: [P(t)[0] + 6, P(t)[1] - 12], a: -104 + i * 5, L: l, w, s: i % 2 ? 6 : -6, ph: i * 2 })), {}); Z.charLog(C, a, b, 23, { t0: 0.6 }); H.crisp(C, () => { R.top('f', ['hand']); R.top('n', ['hand']); }, T); R.veins('n', 'fire', 0.8);
  const h = [828, 322]; B.noWash(C, () => EL.hit(C, 'fire', h, 60, { dir: [0.3, -1], avoid: F.eyesAt, seed: 5 })); X.barkChips(C, [806, 300], -140, 10, { spread: 124, r0: 70, R: 168, seed: 8 }); void W;
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
