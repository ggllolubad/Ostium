'use strict';
// Spark. Close on the hand and the pan. Chain: the elementalist holds the ember pan out by its handle, its coals glowing -> one spark jumps from the
// coals and flies in a falling arc (its hot trail behind it) -> it lands on the fire ink already wet on the foe's breast
// -> the ink catches and flares where the spark touched it (Volatile: a stack ready to go off).
// Anchors: the pan's handle lies in his far fist along the fist's axis; the spark leaves a coal (the pan's image point) and
// lands on the ink, which is on the foe's measured breast. Layers: foe; ink; hero; pan; coals; his fist; spark; flare.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_spark', C = hy.card(id, { land: [860, 330], course: 'fire' });
  P.inkDefs(C);
  // close on the hand and the pan: the fist set at a chosen point, the body out of the frame to the left
  const o = { hide: ['sign', 'book'], hand: 'hand_f', hmax: 130 }, sc = 2.3, base = Object.assign({ torso: 4, head: 6, upperarm_f: -58, forearm_f: 16, thigh_n: 6, shin_n: 8, thigh_f: 26, shin_f: 6 }, EL.HANG);
  const g0 = EL.hero(C, base, [0, 0], sc, o).grip(), at = [170 - g0[0], 250 - g0[1]], pose = EL.aimFar(C, base, at, sc, 17.6, o);
  const R = EL.hero(C, pose, at, sc, o), ax = R.gripAxis(25);
  const g = R.grip(), gI = [1200, 66], bI = [460, 300], s = 0.36, a = Math.atan2(ax[1], ax[0]) * 180 / Math.PI - Math.atan2(bI[1] - gI[1], -(bI[0] - gI[0])) * 180 / Math.PI;
  const T = q => P.pinAt(gI, g, a, s, q, true);
  const F = hy.foe(C, 'stand', { at: [960, 606], h: 500 });
  // the fire ink already on its breast
  const ink = EL.onFoe(F, 0.56, 0.42);   // on its measured breast, clipped to its cloak
  EL.inFoe(C, F, () => EL.inkBlot(C, ink, 30, 'fire', { runs: 2 }));
    R.put();
  EL.pin(C, id, gI, g, a, s, { flip: true, filter: 'url(#fig)' });
  // live coals in the ash: glowing lumps under a skin of ash
  EL.glow(C, T([560, 170]), 110, 'fire', 0.7);
  for (const [q, r] of [[[400, 170], 26], [[520, 150], 30], [[640, 185], 28], [[750, 160], 24], [[470, 215], 22], [[590, 225], 24], [[830, 195], 20]]) EL.ember(C, T(q), r * s * 2.7);
  R.over(['hand_f']);
  // the spark: off the coals, up and over in a falling arc, onto the ink
  const s0 = T([600, 160]), apex = [(s0[0] + ink[0]) / 2, Math.min(s0[1], ink[1]) - 120], pts = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([(1 - t) * (1 - t) * s0[0] + 2 * t * (1 - t) * apex[0] + t * t * (ink[0] - 6), (1 - t) * (1 - t) * s0[1] + 2 * t * (1 - t) * apex[1] + t * t * (ink[1] - 8)]); }
  EL.spark(C, pts, { w: 10 });
  // the ink catching where it landed
  C.raw(FX.impact(C.r, 'fire', [ink[0] + 4, ink[1] - 30], 42, { dir: [1, -0.4] }));
  return C.svg();
};
