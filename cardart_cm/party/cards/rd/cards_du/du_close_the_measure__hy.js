'use strict';
// Close the Measure (batch du-F, 2026-12-22). A timber gallery over a town gate. Two of them hold it with long pikes -> he has gone in past both points: they stick out behind him into nothing, the one he has shoved up overhead, the other running by his back -> breast to breast with the first, its arm still up on the shaft, his dagger goes home in the open armpit.
// Anchor: the dagger under the arm; second: the two long shafts, points at the far left. Layers: gallery -> second foe, its pike -> first foe, high pike -> him -> dagger, blood.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), T3 = require('../parts_du3'), T4 = require('../parts_du4'), X = require('../parts_x1'), D9 = require('../parts_du9'), { hy } = K;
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
  T4.scabbardAt(C, [352, 560], 118, 210); { const R1 = U.fit(C, 'duelist', { torso: 20, head: 6, cape: 16, sash: 20 }, { ...o, hide: [...o.hide, 'upperarm_f', 'forearm_f', 'hand_f'] }, { n: g, feet: { n: [520, 760], f: [280, 760] } }), sh = R.J('upperarm_f'), hb = R.bbox('hand_f'), hc = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2]; K.lit(C, () => R1.draw(), { dx: 5, dy: 5, rim: lit }); D9.under(C, R1, ['cape', 'torso', 'head', 'upperarm_n'], () => D9.coatSleeve(C, sh, [sh[0] - 30, sh[1] - 94], [hc[0] - 22, hc[1] + 14], { k: 1.12, lit })); R.top(['hand_f']); }
  const u = Math.cos(a * U.D2), v = Math.sin(a * U.D2), e = [g[0] + u * 122, g[1] + v * 122]; T.dag(C, g, a, 130, { k: 1.5, wet: [0.6, 1] }); for (const [dx, dy, l, w, sd] of [[-4, 4, 142, 5.5, 4], [14, 12, 60, 6, 7]]) T3.thinRun(C, [[e[0] + dx, e[1] + dy], [e[0] + dx + 5, e[1] + dy + l * 0.5], [e[0] + dx + 1, e[1] + dy + l]], w, sd); R.top(['hand_n']); return C.svg(); };
