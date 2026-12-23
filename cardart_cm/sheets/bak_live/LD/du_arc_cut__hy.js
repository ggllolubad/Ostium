'use strict';
// Arc Cut (helper G, 2026-12-22). A churchyard in night rain. He has cut one wide arc through the air, touching nothing -> all along the way the blade went a sheet of lightning hangs -> it leaps over the iron railing into the foe on the other side.
// Anchor: the bright arc, and where its leap lands. Layers: church, stones -> foe, sword -> railing -> arc, leaps -> him -> blade -> rain.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), W3 = require('../parts_bw3'), A = require('../parts_al'), T = require('../parts_du7'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_arc_cut', { land: [250, 330] }), L = [560, 260], lit = '#c8d4ff'; T.rainYard(C);
  T.headstone(C, [62, 470], 34, 78, -7, { top: 1 }); T.headstone(C, [980, 460], 32, 74, 6, {}); T.headstone(C, [1078, 512], 42, 96, -5, { top: 1 }); T.headstone(C, [560, 446], 22, 50, 5, {});
  const M = Y.foe(C, [[214, 596], [212, 490], [214, 380], [232, 296], [252, 244]], 0.84, 1, { L, lit, eyes: 'wide', seed: 5, head: -16, rimW: 4.4, glow: 0.2 });
  M.sword([188, 312], [104, 292], [70, 214], -112, 120, 9); M.arm([256, 318], [326, 398], [338, 478], 'open', true);
  T.railing(C, [470, 640, 470], [402, 432, 372], 9);
  const c0 = [792, 292], R0 = 270, q0 = d => [c0[0] + Math.cos(d * U.D2) * (R0 - 3), c0[1] + Math.sin(d * U.D2) * (R0 - 3)];
  H.strike(C, [q0(-176), [430, 262], [340, 316], [256, 332]], 18, { seed: 4, side: [[0.35, 150, 60], [0.6, 200, 50]] });
  H.strike(C, [q0(-142), [440, 66], [250, 70], [84, 196]], 9, { seed: 8, side: [[0.3, 70, 44]] });
  H.strike(C, [q0(-202), [450, 372], [360, 412], [272, 430]], 11, { seed: 12, side: [[0.4, 60, 46]] });
  const Q = T.arcSheet(C, c0, R0, -46, -218, 84, {});
  PV.halo(C, [254, 332], 90, 0.7, '#e8ecff'); H.crackle(C, [254, 336], [[0, 0, 70, 90], [-6, 6, 128, 74], [4, -6, -70, 58], [8, 60, 96, 80]], 6);
  U.feetShadow(C, [742, 912], 598, 0.9);
  const g = [698, 258], tip = Q(1, 4), a = U.ang(g, tip), o = { at: [812, 356], scale: 0.94, mirror: true, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 8, head: 4, cape: 52, sash: 40 }, o, { n: g, f: [930, 262], feet: { n: [730, 578], f: [908, 584] } }); K.lit(C, () => R.draw(), { dx: -7, dy: 5, rim: '#d4dcff' }); T.nearRim(C, R);
  const B = U.rapier(C, g, a, Math.hypot(tip[0] - g[0], tip[1] - g[1]), { k: 1.6 }); R.top(['hand_n']); H.crackle(C, B.at(0.5), [[0, 0, a, 60], [-20, 10, a - 30, 44]], 4, 9);
  W3.rain(C, 120, -30, { op: 0.32, col: '#c8d4f0' });
  return C.svg();
};
