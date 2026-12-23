'use strict';
// Severed Thread (OC, 2026-12-23). A harbour quay. A great block hung from the crane by nothing but a red thread, thin as a hair, that ran over the sheave and right across to her -> her spring shears have just closed on it, both ends whip back -> and the block is coming down on the foe under it.
// Anchor: the two ends of the thread. Layers: harbour, quay -> crane -> foe, block, its fall -> thread -> her.
const T = require('../parts_ort'), K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), B = require('../parts_bm'), Q = require('../parts_or4'), V = require('../parts_or5'), G = require('../parts_or6'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T, { dir, add, mul, sub, frame } = G.T6;
module.exports = () => {
  const C = hy.card('or_the_severed_thread', { land: [440, 250] }), r = rng(5), lit = '#fff0cc', tip = [430, 58];
  G.harbour(C); G.craneTower(C, { tip });
  // the shadow of the block, the foe in it
  V.under(C, 450, 588, 170, 18, 0.7);
  Q.T.backArm(C, { col: '#0c0908' }, [478, 446], [558, 420], [556, 360], 0.62, 'open', '#f0dcb8');
  const M = G.foe(C, [440, 588], 254, 1, { k: 0.6, lean: [-6, -14, -8, 6, 14], w: [158, 132, 104, 86, 42], L: [700, 200], lit, eyes: 'wide', head: -30, seed: 5, glow: 0.2, shadow: false });
  M.arm(M.at(24.4, 0.1), [352, 430], [338, 366], 'open');
  // it is down on one knee: the boot of the kneeling leg behind the hem, the other thigh and shin pushing the robe forward, a boot under it
  { const RB = { col: '#141010', dark: '#000000', lite: '#f0dcb8', w: 4, r: 4 }; line(C, [[352, 600], [560, 604]], 5, '#000', 0.5, SOFT); body(C, S([[536, 574], [570, 572], [600, 584], [610, 598], [606, 605], [536, 605]], 0.5), RB); body(C, S([[372, 562], [334, 556], [312, 564], [300, 584], [304, 604], [320, 606], [330, 590], [374, 604]], 0.5), RB);
    const t = [[446, 484], [500, 474], [556, 480], [580, 496], [580, 520], [570, 552], [580, 590], [552, 596], [512, 592], [470, 600]]; path(C, S(t, 0.6), '#0c0908'); line(C, [[492, 476], [530, 474], [562, 481], [581, 498], [579, 524], [571, 552], [581, 590]], 4.6, '#f0dcb8'); line(C, [[581, 590], [552, 596], [512, 592]], 3, '#f0dcb8', 0.8); for (const q of [[[566, 504], [530, 540], [520, 584]], [[548, 496], [500, 536], [486, 586]], [[572, 520], [552, 560], [552, 588]]]) line(C, q, 2.4, '#8c7c68', 0.8); }
  require('../parts_bw').sword(C, [668, 590], [752, 572], { w: 7 });
  // the block, falling
  const bc = [440, 214]; for (const [x, l, o] of [[-94, 126, 0.8], [-70, 80, 0.6], [-40, 60, 0.45], [58, 80, 0.6], [84, 110, 0.6], [108, 150, 0.8], [130, 90, 0.6]]) { const y = bc[1] - 66 - x * 0.12; path(C, PL([[bc[0] + x - 4, y], [bc[0] + x + 4, y], [bc[0] + x + 1, y - l], [bc[0] + x - 1, y - l]]), '#fffbe8', `opacity="${o}"`); }
  const bl = G.ashlar(C, bc, 214, 118, { a: -8 });
  // the thread: from the block's ring over the sheave, and its broken end flying; the other end flying back to her
  const hd = [818, 252], ta = 210, cut = [hd[0] + Math.cos(ta / 57.3) * 80, hd[1] + Math.sin(ta / 57.3) * 80], lo = [812, 408];
  G.hair(C, [bl.ring, [416, 100], [418, 84], [398, 66], [408, 38], [430, 30], [458, 38], [496, 70], [536, 72], [570, 48], [606, 50], [632, 84], [664, 98], [696, 116], [cut[0] - 14, cut[1] - 26]], 3.6);
  G.hair(C, [[cut[0] - 6, cut[1] + 18], [728, 262], [722, 296], [748, 322], [752, 356], [774, 388], lo], 3.6);
  // her
  V.under(C, 944, 598, 124, 11, 0.55); const R0 = Q.seer(C, { at: [946, 340], scale: 0.86, mirror: true, torso: 0, head: -6, lit: { dx: 5, dy: 3, rim: lit } }, { n: { to: hd, hand: 'fist', abs: ta - 74, dir: [0.2, 1] }, f: { to: lo, hand: 'pinch', a: 0, dir: [0.4, 1] } }); R0.draw({ mid: () => T.snips(C, hd, ta, 0.95) });
  return C.svg();
};
