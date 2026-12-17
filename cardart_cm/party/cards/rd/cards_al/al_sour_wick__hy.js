'use strict';
// Sour Wick. Chain: the foe stands in a hanging green fume -> the alchemist lunges and puts the lit wick of his little
// clay lamp to it at the full length of his arm -> the fume takes fire from the wick: flame runs up through the fume and
// over the foe's front (Deal 1; Volatile Fire, more on a foe that carries Toxin).
// Anchors: the lamp's ring is in the rig's measured far fist; the wick's flame sits on the lamp's spout tip (the
// cut-out's own point); the foe is placed FROM the spout (its front a hand beyond the wick).
// Layers: foe -> fume round it -> the fire the fume has taken -> the alchemist -> lamp -> fist -> the wick's flame.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_sour_wick', { land: [760, 300] });
  P.inkDefs(C);
  const scale = 0.9, at = [236, 598 - 262 * scale], base = { torso: 14, head: -4, thigh_f: -30, shin_f: 24, thigh_n: 22, shin_n: 6, upperarm_n: 34, forearm_n: 10 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), sh = R0.J('upperarm_f'), L0 = Math.hypot(R0.J('forearm_f')[0] - sh[0], R0.J('forearm_f')[1] - sh[1]) + Math.hypot(R0.J('hand_f')[0] - R0.J('forearm_f')[0], R0.J('hand_f')[1] - R0.J('forearm_f')[1]);
  const best = A.reach(C, base, 'f', [sh[0] + L0 * 0.98, sh[1] + L0 * 0.12], Object.assign({ bend: [-40, 0] }, o), { ua: [-180, 180, 3], fa: [-150, 40, 3] });
  const R = A.hero(C, best.pose, o), fist = R.fist('f');
  const id = 'al_sour_wick', H = A.hold(C, id, [1150, 130], [20, 470], fist, 10, 184, { skip: true, flip: true }), tip = H.at([20, 470]);
  const F = hy.foeAt(C, 'recoil', 'front', [tip[0] + 64, tip[1] + 30], { h: 470, feet: 612 });
  // the fume hanging round the foe, and the fire it has taken from the wick: up through the fume and over its front
  C.raw(A.FXR.fume(C.r, [F.front[0] + 10, F.front[1] + 150], 70, { rise: 300, drift: 0.1, n: 6 }));
  C.raw(A.FXR.fume(C.r, [F.front[0] + 110, F.front[1] + 190], 56, { rise: 260, drift: 0.2, n: 5 }));
  A.fire(C, [tip[0] + 74, tip[1] + 96], 120, 210, { n: 5, smoke: 0.3, drift: 0.3, embers: 14 });
  A.fire(C, [tip[0] + 30, tip[1] + 20], 46, 80, { n: 2, smoke: 0, drift: 0.5, embers: 4, bare: true });
  A.foeEyes(C, F);
  P.ground(C, at[0] + 10, 150, 600, 0.45);
  R.put();
  A.pin(C, id, H.ip, H.cp, H.a, H.s, { flip: true });
  R.over(['hand_f']);
  // the wick's own flame on the spout tip, leaning into the fume
  C.raw(`<path d="M${f(tip[0] - 6)},${f(tip[1] + 2)}l8,-5" stroke="#e8dcc0" stroke-width="4" stroke-linecap="round"/>`);
  A.fire(C, [tip[0] + 4, tip[1] + 2], 18, 44, { n: 1, smoke: 0, drift: 0.6, embers: 2, bare: true });
  return C.svg();
};
