'use strict';
// Close the Measure (batch du-F, 2026-12-22). A timber gallery over a town gate. Two of them hold it with long pikes -> he has gone in past both points: they stick out behind him into nothing, the one he has shoved up overhead, the other running by his back -> breast to breast with the first, its arm still up on the shaft, his dagger goes home in the open armpit.
// Anchor: the dagger under the arm; second: the two long shafts, points at the far left. Layers: gallery -> second foe, its pike -> first foe, high pike -> him -> dagger, blood.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), T3 = require('../parts_du3'), T4 = require('../parts_du4'), X = require('../parts_x1'), { hy } = K;
module.exports = () => { const C = hy.card('du_close_the_measure', { land: [600, 330] }), L = [420, 120], lit = '#fff0cc'; T.timberGallery(C);
  const F = (s, k, o) => Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'wide', glow: 0.14, rimW: 4 }, o));
  const M2 = F([[1012, 660], [1008, 560], [1000, 456], [984, 356], [972, 300]], 0.98, { seed: 9, head: 2 }); M2.arm([1016, 392], [1068, 474], [1010, 520], null);
  T.pike(C, [1130, 552], [44, 380], 14); M2.grip([1010, 533], 189); M2.arm([974, 398], [886, 440], [856, 508], null); M2.grip([856, 509], 189);
  const M1 = F([[742, 680], [738, 576], [728, 462], [702, 340], [682, 272]], 1.12, { seed: 5, head: -6 });
  T.pike(C, [902, 170], [36, 104], 15); M1.arm([742, 372], [838, 300], [812, 166], null); M1.grip([812, 163], 184);
  const o = { at: [402, 520], scale: 1.16, hide: ['rapier', 'dagger'] }, g = [548, 412], a = -20, h = [520, 146];
  const R = U.fit(C, 'duelist', { torso: 20, head: 6, cape: 16, sash: 20 }, o, { n: g, f: h, feet: { n: [520, 760], f: [280, 760] } });
  T4.scabbardAt(C, [352, 560], 118, 210); K.lit(C, () => R.draw(), { dx: 5, dy: 5, rim: lit }); R.top(['forearm_f', 'hand_f']);
  const u = Math.cos(a * U.D2), v = Math.sin(a * U.D2), e = [g[0] + u * 122, g[1] + v * 122]; T.dag(C, g, a, 130, { k: 1.5, wet: [0.6, 1] }); for (const [dx, dy, l, w, sd] of [[-4, 4, 142, 5.5, 4], [14, 12, 60, 6, 7]]) T3.thinRun(C, [[e[0] + dx, e[1] + dy], [e[0] + dx + 5, e[1] + dy + l * 0.5], [e[0] + dx + 1, e[1] + dy + l]], w, sd); T3.slit(C, [[e[0] - 8, e[1] - 19], [e[0] + 3, e[1]], [e[0] + 9, e[1] + 17]], 7); R.top(['hand_n']); return C.svg(); };
