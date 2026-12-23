'use strict';
// Severed Thread (OC, 2026-12-23). A harbour quay. A great block hung from the crane by nothing but a red thread, thin as a hair, that ran over the sheave and right across to her -> it has just snapped in the middle, both ends whip back -> and the block is coming down on the foe under it.
// Anchor: the two ends of the thread. Layers: harbour, quay -> crane -> foe, block, its fall -> thread -> her.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), B = require('../parts_bm'), Q = require('../parts_or4'), V = require('../parts_or5'), G = require('../parts_or6'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T, { dir, add, mul, sub, frame } = G.T6;
module.exports = () => {
  const C = hy.card('or_the_severed_thread', { land: [440, 250] }), r = rng(5), lit = '#fff0cc', tip = [430, 58];
  G.harbour(C); G.craneTower(C, { tip });
  // the shadow of the block, the foe in it
  V.under(C, 450, 588, 170, 18, 0.7);
  Q.T.backArm(C, { col: '#0c0908' }, [478, 446], [558, 420], [556, 360], 0.62, 'open', '#f0dcb8');
  const M = G.foe(C, [440, 588], 254, 1, { k: 0.6, lean: [-6, -14, -8, 6, 14], w: [158, 132, 104, 86, 42], L: [700, 200], lit, eyes: 'wide', head: -30, seed: 5, glow: 0.2, shadow: false });
  M.arm(M.at(24.4, 0.1), [352, 430], [338, 366], 'open'); require('../parts_bw').sword(C, [296, 566], [214, 586], { w: 7 });
  // the block, falling
  const bc = [440, 214]; for (const [x, l, o] of [[-94, 126, 0.8], [-70, 80, 0.6], [-40, 60, 0.45], [58, 80, 0.6], [84, 110, 0.6], [108, 150, 0.8], [130, 90, 0.6]]) { const y = bc[1] - 66 - x * 0.12; path(C, PL([[bc[0] + x - 4, y], [bc[0] + x + 4, y], [bc[0] + x + 1, y - l], [bc[0] + x - 1, y - l]]), '#fffbe8', `opacity="${o}"`); }
  const bl = G.ashlar(C, bc, 214, 118, { a: -8 });
  // the thread: from the block's ring over the sheave, and its broken end flying; the other end flying back to her
  const hd = [806, 316];
  G.hair(C, [bl.ring, [416, 100], [418, 84], [398, 66], [408, 38], [430, 30], [462, 36], [520, 66], [572, 92], [616, 74], [622, 40], [592, 34], [586, 62], [622, 92], [664, 104]], 3.6);
  G.hair(C, [hd, [780, 280], [752, 232], [764, 188], [800, 180], [806, 214], [772, 220], [738, 180], [716, 138]], 3.6);
  { const p = [690, 120]; for (const [a, l] of [[-150, 20], [-100, 26], [-52, 18], [10, 24], [70, 20], [128, 24]]) { const u = dir(a); line(C, [add(p, mul(u, 9)), add(p, mul(u, 9 + l))], 3, '#fff0e0', 0.95); } for (const [e, a] of [[[664, 104], 20], [[716, 138], -120]]) for (const d of [-34, -8, 22]) { const u = dir(a + d); line(C, [e, add(e, mul(u, 13))], 2, '#e0281c'); } }
  // her
  V.under(C, 944, 598, 124, 11, 0.55); const R0 = Q.seer(C, { at: [946, 340], scale: 0.86, mirror: true, torso: 0, head: -6, lit: { dx: 5, dy: 3, rim: lit } }, { n: { to: hd, hand: 'pinch', a: 6 }, f: { to: [824, 420], hand: 'open', a: -10, dir: [0.4, 1] } }); R0.draw();
  return C.svg();
};
