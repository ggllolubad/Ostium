'use strict';
// Clarion. On the gate tower at evening he sounds a long straight brass trumpet down over the road: three armed foes who were after a carter's cart all turn their backs on it and look up at him; the cart gets away toward the sunset.
// Anchor: the trumpet and its call. Layers: plain, road, cart -> foes -> rings of sound -> him -> battlements -> trumpet, fists.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_come_to_me', { land: [560, 260] }); V.gateRoad(C, 'back'); const lit = '#ffc078';
  V.awayCart(C, [104, 434], 0.66);
  const foes = [[[272, 548], 262, 4], [[428, 578], 282, 7], [[596, 602], 300, 9]].map(([p, H, seed], i) => { const F = V.foe(C, p, H, 1, { bend: [-14, -10, -4, 0, 4], L: [60, 250], lit, eyes: 'open', seed, head: -20, far: null }); return [F, p, H / 510, i]; });
  { const [F, p, k] = foes[0]; F.axe(F.sh(-1), [p[0] - 78 * k, p[1] - 236 * k], [p[0] - 108 * k, p[1] - 330 * k], -106, 66 * k, 46 * k, 1, 80 * k); F.arm(F.sh(1), [p[0] + 74 * k, p[1] - 214 * k], [p[0] + 88 * k, p[1] - 130 * k], 'open'); }
  { const [F, p, k] = foes[1]; V.dagger(C, F, F.sh(-1), [p[0] - 100 * k, p[1] - 246 * k], [p[0] - 128 * k, p[1] - 338 * k], -100, 92, 0.6); F.arm(F.sh(1), [p[0] + 82 * k, p[1] - 226 * k], [p[0] + 96 * k, p[1] - 138 * k], 'open'); }
  { const [F, p, k] = foes[2]; F.arm(F.sh(-1), [p[0] - 88 * k, p[1] - 226 * k], [p[0] - 104 * k, p[1] - 138 * k], 'open', true); V.cleaver(C, F, F.sh(1), [p[0] + 104 * k, p[1] - 262 * k], [p[0] + 118 * k, p[1] - 352 * k], -78, -1, 0.52); }
  PV.halo(C, [900, 180], 260, 0.45, '#ffc890');
  const at = [930, 334], sc = 0.86, pose = { torso: 2, head: 0 }, m0 = M.monk(C, pose, { at, scale: sc, mirror: true, legs: null }, {}).mouth(), mth = [m0[0] - 2, m0[1] + 1], bell = [534, 168], T = t => M.lerp(mth, bell, t), g = Math.atan2(bell[1] - mth[1], bell[0] - mth[0]) * 180 / Math.PI;
  const R = M.monk(C, pose, { at, scale: sc, mirror: true, lit: { dx: 7, rim: '#ffc890' } }, { n: { to: T(0.2), grip: g, bend: 1 }, f: { to: T(0.4), grip: g, bend: 1, len: 1.05 } });
  V.bright(C, 1.14, () => R.draw()); V.gateRoad(C, 'tower');
  for (const [r0, o] of [[70, 1], [120, 0.85], [176, 0.65], [238, 0.45]]) { const c = [bell[0] + 20, bell[1]]; const arc = (a0, a1) => K.smooth(Array.from({ length: 9 }, (_, i) => { const t = (g + a0 + (a1 - a0) * i / 8) * Math.PI / 180; return [c[0] + Math.cos(t) * r0, c[1] + Math.sin(t) * r0]; }), false); for (const [a, b] of [[-30, -9], [-4, 15], [20, 42]]) C.raw(`<path d="${arc(a, b)}" stroke="#ffd890" stroke-width="13" fill="none" opacity="${0.35 * o}" filter="url(#soft)"/><path d="${arc(a, b)}" stroke="#fff4cc" stroke-width="${f(5.4 * o)}" fill="none" stroke-linecap="round" opacity="${0.95 * o}"/>`); }
  V.clarion(C, mth, bell); V.bright(C, 1.14, () => { R.top('f', ['hand']); R.top('n', ['hand']); });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
