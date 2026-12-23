'use strict';
// Close the Measure (batch du-F, 2026-12-22). A timber gallery over a town gate. Two of them hold it with long pikes -> he has gone in past both points: they stick out behind him into nothing, the one he has shoved up overhead, the other running by his back -> breast to breast with the first, its arm still up on the shaft, his dagger goes home in the open armpit.
// Anchor: the dagger under the arm; second: the two long shafts, points at the far left. Layers: gallery -> second foe, its pike -> first foe, high pike -> him -> dagger, blood.
const K = require('../r2kit'), LV = require('../parts_lvd'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), T3 = require('../parts_du3'), T4 = require('../parts_du4'), X = require('../parts_x1'), D9 = require('../parts_du9'), VZ = require('../parts_vez'), { hy } = K;
module.exports = () => { const C = hy.card('du_close_the_measure', { land: [600, 330] }), L = [420, 120], lit = '#fff0cc'; T.timberGallery(C);
  const F = (s, k, o) => Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'wide', glow: 0.14, rimW: 4 }, o));
  const M2 = F([[1052, 660], [1048, 560], [1042, 456], [1028, 356], [1018, 306]], 0.92, { seed: 9, head: 2 }); M2.arm([1060, 392], [1100, 474], [1046, 526], null);
  T.pike(C, [1130, 552], [44, 380], 14); M2.grip([1046, 538], 189); M2.arm([1018, 398], [930, 440], [896, 514], null); M2.grip([896, 515], 189);
  // the front one's far arm comes up behind its hood to the shaft; the near arm from its shoulder to the shaft's end
  PV.sleeve(C, [716, 372], [806, 296], [776, 172], 1.0, { col: '#0c0807', rim: '#e8d0a0', op: 0.9, hand: null, drop: 0, lw: 3 });
  const M1 = F([[742, 680], [738, 576], [728, 462], [702, 340], [682, 272]], 1.12, { seed: 5, head: -6 });
  T.pike(C, [956, 172], [36, 124], 15); M1.grip([775, 163], 183); M1.arm([752, 384], [868, 344], [886, 176], null); M1.grip([886, 169], 183);
  const o = { at: [402, 520], scale: 1.16, rot: 2, hide: ['rapier', 'dagger'] }, g = [548, 412], a = -20, h = [520, 146];
  const R = U.fit(C, 'duelist', { torso: 20, head: 6, cape: 16, sash: 20 }, o, { n: g, f: h, feet: { n: [520, 760], f: [280, 760] } });
  T4.scabbardAt(C, [352, 560], 118, 210); { const R1 = U.fit(C, 'duelist', { torso: 20, head: 6, cape: 16, sash: 20 }, { ...o, hide: [...o.hide, 'upperarm_f', 'forearm_f', 'hand_f'] }, { n: g, feet: { n: [520, 760], f: [280, 760] } }), sh = 0; void sh; K.lit(C, () => R1.draw(), { dx: 5, dy: 5, rim: lit }); D9.under(C, R1, ['cape', 'torso', 'head', 'hair_queue', 'upperarm_n'], () => K.lit(C, () => R.top(['upperarm_f', 'forearm_f']), { dx: 5, dy: 5, rim: lit })); R.top(['hand_f']); }
  const u = Math.cos(a * U.D2), v = Math.sin(a * U.D2), e = [g[0] + u * 122, g[1] + v * 122]; T.dag(C, g, a, 130, { k: 1.5, wet: [0.7, 0.98], pm: -13 });
  // the hole in the armpit: the torn cloth closes over the point, and two thin runs
  { const Q = (x, y) => [e[0] + u * x - v * y, e[1] + v * x + u * y], d = K.smooth([Q(-14, -14), Q(-10, -4), Q(-11, 6), Q(-6, 16), Q(8, 14), Q(18, 4), Q(14, -10), Q(0, -17)], true, 0.6); C.raw(`<path d="${d}" fill="#120807" stroke="#0c0504" stroke-width="4"/><path d="${K.smooth([Q(-13, -13), Q(-9, -4), Q(-10, 6), Q(-5, 15)], false, 0.95)}" fill="none" stroke="#a81a14" stroke-width="5" stroke-linecap="round"/>`); }
  VZ.wetRun(C, [[e[0] - 6, e[1] + 14], [e[0] - 3, e[1] + 50], [e[0] - 7, e[1] + 90], [e[0] - 4, e[1] + 122]], 3.6); VZ.wetRun(C, [[e[0] + 7, e[1] + 12], [e[0] + 9, e[1] + 32], [e[0] + 6, e[1] + 52]], 3); R.top(['hand_n']); return C.svg(); };
