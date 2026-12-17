'use strict';
// Coal Pan. Standing easy, the pan carried low at his side by its handle, arm straight down; the other hand at his belt.
// Chain: the elementalist carries his pan of live coals low at his side -> he gives it a shake -> a shower of sparks
// lifts off the coals and blows across -> the sparks that reach the foe settle on the ink on its breast, which flares
// (kept from round to round; Volatile of the attuned course).
// Anchors: the pan's handle lies in his far fist along the fist's own axis; the coals are set in the pan's own bed and
// every spark starts on them (image points through the pan's placement); the ink is on the foe's measured breast.
// Layers: foe; ink; hero; pan; coals; his fist over the handle; the shower; the flare.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_spark_shower', C = hy.card(id, { land: [680, 320], course: 'fire' });
  P.inkDefs(C);
  const F = hy.foe(C, 'stand', { at: [940, 606], h: 500 }), ink = EL.onFoe(F, 0.5, 0.4);
  EL.inFoe(C, F, () => EL.inkBlot(C, ink, 28, 'fire', { runs: 2 }));
  const sc = 1.1, at = [250, 440], o = { hide: ['sign', 'book'], hand: 'hand_f', hmin: -170, hmax: 170 };
  const pose = EL.aimFar(C, { torso: 2, head: -2, upperarm_f: 6, forearm_f: 64, upperarm_n: 14, forearm_n: 112, hand_n: 20, thigh_n: -12, shin_n: 14, thigh_f: 12 }, at, sc, 172, o, 0);
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), ax = R.gripAxis(0), d = [-ax[0], -ax[1]];
  // the pan (mirrored: bowl toward the foe): its handle's end in the fist, the bowl out along the fist's axis
  const Mw = K.meta(id).w, gI = [1760, 122], cIm = [430, 300], s = 0.21, a = Math.atan2(d[1], d[0]) * 180 / Math.PI - Math.atan2(cIm[1] - gI[1], -(cIm[0] - gI[0])) * 180 / Math.PI, T = q => P.pinAt(gI, g, a, s, q, true);
  P.ground(C, 270, 150, 604);
  R.put();
  EL.pin(C, id, gI, g, a, s, { flip: true, filter: 'url(#fig)' });
  // live coals in the pan's bed, each its own size
  const bed = T([500, 190]);
  EL.glow(C, bed, 120, 'fire', 0.7);
  for (const [q, r] of [[[330, 170], 24], [[450, 150], 30], [[560, 200], 26], [[680, 160], 22], [[410, 230], 20], [[620, 250], 24]]) EL.ember(C, T(q), r * s * 2.6);
  R.over(['hand_f']);
  // the shake: two short strokes under the bowl; the shower: sparks lifting off the coals, blown toward the foe, a few
  // reaching its ink, the rest dying in the air at different heights
  for (const k of [0, 1]) P.dry(C, [[bed[0] - 60 + k * 50, bed[1] + 92 + k * 6], [bed[0] - 40 + k * 50, bed[1] + 112 + k * 6]], 5, C.pal[3], { dry: 1, op: 0.5, bristles: 3, body: false });
  const arcTo = (p0, p1, lift, n = 8) => { const o2 = [], ap = [(p0[0] + p1[0]) / 2, Math.min(p0[1], p1[1]) - lift]; for (let k = 0; k <= n; k++) { const t = k / n; o2.push([(1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * ap[0] + t * t * p1[0], (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * ap[1] + t * t * p1[1]]); } return o2; };
  EL.spark(C, arcTo(T([520, 160]), [ink[0] - 4, ink[1] - 8], 150).slice(3), { w: 7 });
  EL.spark(C, arcTo(T([420, 170]), [ink[0] + 10, ink[1] + 12], 90).slice(4), { w: 5 });
  [[[620, 150], [150, -190], 60, 5], [[380, 150], [60, -230], 40, 4], [[560, 190], [230, -120], 70, 3.4], [[470, 150], [110, -120], 30, 3], [[660, 170], [280, -210], 50, 4.4], [[330, 170], [-10, -150], 30, 2.6]].forEach(([q, dv, lift, w]) => { const p0 = T(q); EL.spark(C, arcTo(p0, [p0[0] + dv[0], p0[1] + dv[1]], lift, 6).slice(3), { w }); });
  C.raw(FX.impact(C.r, 'fire', [ink[0] + 4, ink[1] - 30], 40, { dir: [1, -0.4] }));
  return C.svg();
};
