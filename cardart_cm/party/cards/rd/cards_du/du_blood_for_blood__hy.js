'use strict';
// Turned Edge (helper G, 2026-12-22). A tanner's yard, the low sun behind the hides. The foe has cut down at him -> his dagger has caught the sword from outside and turned it in -> the foe's own edge has gone into the foe's own other forearm.
// Anchor: where the foe's blade crosses its own arm. Layers: yard, hides, pits -> foe -> lower arm, wound -> foe's sword, upper fist -> his rapier low -> him -> dagger -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T3 = require('../parts_du3'), T5 = require('../parts_du5'), T = require('../parts_du7'), W = require('../parts_bw'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_blood_for_blood', { land: [650, 440] }), L = [604, 300], lit = '#ffd894'; T.tanGlow(C);
  T.glowHide(C, 668, 452, 150, 206, { a: -2, seed: 6, glow: 0.7 }); T.glowHide(C, 964, 560, 330, 520, { a: 2, seed: 4 }); T.glowHide(C, 130, 556, 300, 470, { a: -3, seed: 9 });
  const M = Y.foe(C, [[1012, 900], [1000, 720], [976, 540], [944, 400], [914, 292]], 1.22, -1, { L, lit, eyes: 'wide', seed: 5, head: 6, rimW: 5, glow: 0.14 });
  const A1 = [692, 200], c = [670, 326], a = U.ang(A1, [650, 530]), D = (d, o = 0) => [A1[0] + Math.cos(a * U.D2) * d - Math.sin(a * U.D2) * o, A1[1] + Math.sin(a * U.D2) * d + Math.cos(a * U.D2) * o], tip = D(440), h = D(-50), t1 = 0.745, b = D(440 * t1);
  M.arm([878, 450], [872, 576], [590, 512], 'open', true);
  M.arm([866, 392], [742, 352], h, null);
  T.flat(C, A1, tip, 11, { guard: true, hl: 8.6, t1 }); M.grip(h, a, 1.05);
  T5.slashOn(C, [b[0] - 34, b[1] - 9], [b[0] + 40, b[1] + 12], 13, [], { bow: 0 }); T.inside(C, T.PL([[560, 400], [800, 400], [800, 612], [560, 612]]), () => T.flat(C, A1, tip, 11, { t1 }));
  for (const [x, y, L0, w, s] of [[-20, 4, 44, 7, 3], [0, 8, 76, 11, 5], [24, 12, 56, 7, 9]]) T3.drip(C, [b[0] + x, b[1] + y], L0, w, s);
  const g = [486, 404], o = { at: [262, 676], scale: 1.42, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 6, head: -4, cape: 22, sash: 10 }, o, { n: g, f: [120, 402] }); T.rimArm(C, R, ['upperarm_f', 'forearm_f', 'hand_f'], '#ffd894', 3.4); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim: '#ffd894' });
  U.rapier(C, [120, 402], -62, 330, { k: 1.6, up: 1 }); T.rimArm(C, R, ['hand_f'], '#ffd894', 2.4); T.nearRim(C, R);
  T5.dag(C, g, U.ang(g, c), 1.35, { L: 204, q: 54 }); R.top(['hand_n']);
  return C.svg();
};
