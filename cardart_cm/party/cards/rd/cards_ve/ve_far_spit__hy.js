'use strict';
// Long Spoon. Across a table four yards long he reaches a wooden spoon as long as a spear and tips its load of fire into the hood of a foe at the far end.
// Anchor: the spoon's bowl at the hood. Layers: parlour -> foe -> table, candles, food -> spoon, fire -> him, fists.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), E3 = require('../parts_el3'), A3 = require('../parts_al3'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_far_spit', { land: [900, 200] }), c = B.paintedParlour(C, {}), lit = '#ffc070', z = 2.12, fy = c.P(0, 0, z)[1], H = c.s(z) * 1.84;
  const F = B.foe(C, [980, fy], H, -1, { bend: [6, 10, 22, 26, 22], head: -16, L: [760, 200], lit, eyes: 'none', seed: 6, far: null });
  F.sword(F.sh(-1), [1088, 360], [1084, 272], -78, 124, 9);
  const [ty] = B.longTable(C, c, -1.72, 1.38, 1.92, 2.72, {});
  B.candle(C, [404, ty - 32], 0.95); B.candle(C, [678, ty - 32], 0.95);
  B.dish(C, [540, ty - 30], 58, { fill: ([x, y]) => { for (const [dx, dy] of [[-26, -8], [24, -8], [0, -5], [-12, -24], [14, -25]]) B.fruit(C, [x + dx, y + dy], 14, dx % 4 ? '#b8442c' : '#c88a34', '#ffd0a0'); } });
  A3.loaf(C, [300, ty - 14], 34); V.flagon(C, [764, ty - 12], 0.6, 1);
  F.arm(F.sh(1), [914, 362], [868, ty - 38], 'open');
  const bt = [66, 306], sk = [782, 112], S = t => lerp(bt, sk, t), a = W.ang(bt, sk);
  const R = M.monk(C, { torso: 14, head: 0 }, { at: [118, fy - 316 * H / 626], scale: H / 626, lit: { rim: '#ffd89a' } }, { n: { to: S(0.15), grip: a, bend: 1, drop: 36 }, f: { to: S(0.32), grip: a, bend: 1, len: 1.12 } });
  R.shadow(118, fy, 90); V.bright(C, 1.2, () => R.draw());
  const o = { k: 1, tip: 26, roll: 0.62 }, s = B.bigSpoon(C, bt, sk, 112, o), q = (u, v) => s.at(u, v);
  { const e = Array.from({ length: 18 }, (_, i) => { const t = i / 18 * 6.283; return q(0.1 + Math.cos(t) * 0.76, 0.12 + Math.sin(t) * 0.74); }); PV.halo(C, q(0.1, 0), 90, 0.7, '#ff8a30'); C.raw(`<path d="${B.S(e)}" fill="#ffa030" stroke="#7a2c0c" stroke-width="3"/>`); }
  B.coals(C, [[-0.56, 0.06, 13], [-0.34, -0.36, 14], [-0.3, 0.42, 14], [-0.06, 0.0, 17], [-0.02, -0.5, 13], [0.02, 0.56, 14], [0.26, -0.3, 16], [0.3, 0.3, 16], [0.56, -0.1, 14], [0.62, 0.4, 13]].map(([u, v, z2]) => [...q(u, v), z2]));
  B.bigSpoon(C, bt, sk, 112, { ...o, part: 'lip' });
  const mth = F.H(42, -18);
  E3.faceClip(C, F, () => B.fireRun(C, [q(-0.12, -0.05), q(0.6, 0.05), q(1.05, 0.2), [lerp(q(1.05, 0.2), mth, 0.62)[0] + 8, lerp(q(1.05, 0.2), mth, 0.62)[1] - 4], mth, [mth[0] + 8, mth[1] + 26]], [1, 15, 19, 17, 18, 10], { up: 58, n: 14, drops: 0 }));
  E3.faceClip(C, F, () => { const m = lerp(F.eyesAt[0], F.eyesAt[1], 0.5); C.raw(`<ellipse cx="${f(m[0])}" cy="${f(m[1] - 9)}" rx="30" ry="15" fill="#0a0504" filter="url(#soft)"/><ellipse cx="${f(m[0])}" cy="${f(m[1] - 9)}" rx="26" ry="12" fill="#0a0504" filter="url(#soft)"/>`); });
  E3.eyes(C, { eyesAt: F.eyesAt.map(p => [p[0], p[1] - 8]) }, F.k * 1.1);
  V.bright(C, 1.2, () => { R.top('f', ['hand']); R.top('n'); });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
