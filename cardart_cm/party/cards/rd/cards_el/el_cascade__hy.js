'use strict';
// Cascade. Standing tall, pouring from on high: the jug's handle in his raised far fist, its foot on his near palm.
// Chain: the kneeling foe already carries fire ink, brushed down the back of its hood and down its breast -> the
// elementalist pours water ink from the pewter jug held high -> the stream leaves the spout's tip, falls and breaks on
// the top of its hood -> it runs on down over the foe, behind its eyes and forward across its breast -> where the water
// crosses each stroke of fire it flares, once on the hood and again on the breast (Conjoin, then Conjoin again).
// Anchors: the jug is placed FROM his two hands; the stream falls from the spout's own tip (image point through the
// jug's placement); the foe is placed FROM the point the stream comes down on (its hood's top, hy.foeAt fit); the fire
// strokes and the water's run are set on the foe's measured body (EL.onFoe) and clipped to its cloak.
// Layers: foe; fire strokes (in the foe); hero; jug; his hands over it; the falling stream and its crown; the run down
// the foe (in the foe); the two flares and their steam.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_cascade', C = hy.card(id, { land: [640, 300], course: 'water' });
  P.inkDefs(C);
  const sc = 1.05, at = [210, 452], o = { hide: ['sign', 'book'], hand: 'hand_f' };
  let pose = { torso: 4, head: -12, thigh_n: -14, shin_n: 16, thigh_f: 12, hand_f: -10, hand_n: 20 };
  const rf = EL.reachPt(C, pose, at, sc, o, '_f', R0 => R0.grip(), [412, 176], { sh: [-150, -80], el: [0, 60] });
  const rn = EL.reachPt(C, rf.pose, at, sc, o, '_n', R0 => R0.palm(), [rf.q[0] + 2, rf.q[1] + 178], { sh: [-90, 10], el: [0, 120] });
  pose = rn.pose;
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), pm = R.palm();
  // the jug (mirrored, spout toward the foe) from his hands: the handle's top bend in the fist, the foot on the palm
  const Mw = K.meta(id).w, fl = q => [Mw - q[0], q[1]], hI = [840, 300], bI = [360, 1090];   // image points (unmirrored)
  const hF = fl(hI), bF = fl(bI), js = Math.hypot(pm[0] - g[0], pm[1] - g[1]) / Math.hypot(bF[0] - hF[0], bF[1] - hF[1]), ja = (Math.atan2(pm[1] - g[1], pm[0] - g[0]) - Math.atan2(bF[1] - hF[1], bF[0] - hF[0])) * 180 / Math.PI;
  const J = q => P.pinAt(hI, g, ja, js, q, true), tipS = J([6, 12]), s1 = J([150, 110]), sl = Math.hypot(tipS[0] - s1[0], tipS[1] - s1[1]), d0 = [(tipS[0] - s1[0]) / sl, (tipS[1] - s1[1]) / sl];
  // where the stream comes down: the top of the kneeling foe's hood
  const land = [tipS[0] + 34, tipS[1] + 112];
  const F = hy.foeAt(C, 'kneel', 'top', [land[0], land[1] - 2], { h: 400, feet: 606, fit: true });
  // the fire ink already on it: one stroke down the back of the hood, one down the breast
  const st1 = [EL.onFoe(F, 0.9, 0.82), EL.onFoe(F, 0.8, 0.78), EL.onFoe(F, 0.68, 0.74)], st2 = [EL.onFoe(F, 0.56, 0.36), EL.onFoe(F, 0.44, 0.4), EL.onFoe(F, 0.3, 0.36)];
  EL.inFoe(C, F, () => { EL.inkStroke(C, st1, 24, 'fire', { drips: 1 }); EL.inkStroke(C, st2, 26, 'fire', { drips: 1 }); });
  P.ground(C, 250, 150, 604);
  R.put();
  EL.pin(C, id, hI, g, ja, js, { flip: true, filter: 'url(#fig)' });
  R.over(['hand_f', 'hand_n']);
  // the stream: off the spout's tip, falling, breaking on the hood
  EL.pour(C, tipS, land, 11, 'water', { d0: [Math.max(0.3, d0[0]), Math.max(0.2, d0[1])], seed: 3, drops: 2, up: [0.2, -1] });
  // the run: over the crown, down behind the eyes across the first stroke, forward over the shoulder and down the breast
  // across the second
  const runP = [EL.onFoe(F, 0.985, 0.55), EL.onFoe(F, 0.92, 0.74), st1[1], EL.onFoe(F, 0.66, 0.66), EL.onFoe(F, 0.56, 0.5), st2[1], EL.onFoe(F, 0.3, 0.44), EL.onFoe(F, 0.18, 0.4)];
  EL.inFoe(C, F, () => EL.ribbon(C, runP, t => 9 * (1 - 0.55 * t) * (0.8 + 0.3 * Math.sin(t * 14)), 'water', { seed: 2, streaks: 3, twist: [], ends: 'none' }));
  EL.drop(C, EL.onFoe(F, 0.12, 0.4), 5, 'water', [0, 1]);
  // the two flares, one after the other down the run: a white-hot flash where water crosses fire, steam off each
  for (const [q, R2, hgt] of [[st1[1], 46, 110], [st2[1], 58, 130]]) { C.glow(q[0], q[1], R2, '#fff2d0', 0.95); EL.glow(C, q, R2 * 1.5, 'fire', 0.7);
    P.puffs(C, [q[0] + 4, q[1] - 10], hgt, { w: 26, n: 5, drift: 0.5, col: '#eef0ec', shade: '#7a8a96', op: 0.7, curls: 0 });
    for (let k = 0; k < 4; k++) { const a = -2.6 + k * 0.7 + C.r() * 0.3, L = R2 * (0.5 + C.r() * 0.5); C.raw(`<path d="M${f(q[0] + Math.cos(a) * 10)},${f(q[1] + Math.sin(a) * 10)}L${f(q[0] + Math.cos(a) * L)},${f(q[1] + Math.sin(a) * L)}" stroke="#ffe2a0" stroke-width="${f(2.6 - k * 0.3)}" stroke-linecap="round" opacity="0.9"/>`); } }
  return C.svg();
};
