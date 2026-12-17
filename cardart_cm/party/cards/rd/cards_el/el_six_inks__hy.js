'use strict';
// Stained Fingers. Waist up at the left, turned a little from the foe, head bowed to his hands: both hands together at
// his belly, the far fist holding a rag, the near hand's stained fingers drawn through it.
// Chain: his fingertips are stained with the inks (each finger its own colour) -> he has just dragged four of them down
// the foe's breast: four fresh streaks side by side, fire, frost, lightning and water, the four colours it lacked, beside
// the two old marks it already wore (toxin, void) -> now he wipes his fingers on a rag, which takes the same four
// colours in smears (apply 1 of each course the target lacks).
// Anchors: the foe stands on the floor; the streaks are laid on its measured body (onFoe, clipped to it) at the spacing
// of fingers; his near palm and far fist are solved together at his belly; the rag hangs from his measured fist and its
// smears sit where his fingertips (R.tipOf) have just been drawn through it.
// Layers: foe; old marks; the four streaks; hero; rag; his fist over the rag's gathered top; the stained tips.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_six_inks', C = hy.card(id, { land: [700, 260], course: 'lightning' });
  P.inkDefs(C);
  const F = hy.foe(C, 'stand', { at: [880, 600], h: 540 });
  const NEW = ['fire', 'frost', 'lightning', 'water'];
  EL.inFoe(C, F, () => {
    // the old marks: a toxin blot high, a void stroke low, toward its back
    let q = EL.onFoe(F, 0.68, 0.66); EL.glow(C, q, 40, 'toxin', 0.4); EL.inkBlot(C, q, 18, 'toxin', { runs: 1, a: 30 });
    q = EL.onFoe(F, 0.34, 0.7); EL.glow(C, q, 40, 'void', 0.5); EL.inkStroke(C, [[q[0] - 20, q[1] - 8], [q[0], q[1] + 4], [q[0] + 22, q[1] - 2]], 14, 'void', { drips: 1 });
    // the four streaks: four fingers dragged down together, a little apart and fanning, each heavier where the finger
    // first pressed and thinning to a dry tail; fresh, so they run
    NEW.forEach((k, i) => { const u = 0.1 + i * 0.13, a = EL.onFoe(F, 0.76 - i * 0.015, u), b = EL.onFoe(F, 0.36 + i * 0.03, u + 0.08 + i * 0.02), m = [(a[0] + b[0]) / 2 - 14 + i * 3, (a[1] + b[1]) / 2 - 10], m2 = [a[0] + (b[0] - a[0]) * 0.78 + 8, a[1] + (b[1] - a[1]) * 0.78];
      EL.glow(C, m, 46, k, 0.5); EL.inkStroke(C, [a, m, m2, b], 19 - i * 1.2, k, { drips: i % 2 ? 1 : 2, pool: true, tail: true }); });
  });
  // the elementalist: both hands at his belly, the rag in the far fist, the near fingers drawn through it
  const o = { hide: ['sign', 'book'] }, sc = 1.34, at = [350, 570];
  let pose = { torso: 10, head: 30, thigh_n: -4, shin_n: 4, thigh_f: 6, hand_n: 10 };
  const R0 = EL.hero(C, pose, at, sc, o), pv = R0.J('pelvis'), palmT = [pv[0] + 225, pv[1] - 140];   // the far shoulder sits forward on this rig: the fist must be well out from it
  // the far fist first, holding the rag in front of his belly; then the near hand brought to it, its fingertips at the
  // rag's top just under the fist (drawn through the cloth)
  pose = EL.reachFine(C, pose, at, sc, o, '_f', R1 => R1.grip(), palmT, { sh: [-120, 40], el: [0, 72] }).pose;
  const g0 = EL.hero(C, pose, at, sc, o).grip(), tipT = [g0[0] - 10, g0[1] + 26];
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R1 => { const t = ['index', 'little'].map(k => R1.tipOf(k)); return [(t[0][0] + t[1][0]) / 2, (t[0][1] + t[1][1]) / 2]; }, tipT, { sh: [-100, 40], el: [0, 140] }).pose;
  { let best = null; for (let h = -80; h <= 120; h += 4) { const p = Object.assign({}, pose, { hand_n: h }), R1 = EL.hero(C, p, at, sc, o), t = ['index', 'little'].map(k => R1.tipOf(k)), q = [(t[0][0] + t[1][0]) / 2, (t[0][1] + t[1][1]) / 2], d = Math.hypot(q[0] - tipT[0], q[1] - tipT[1]) + Math.abs(R1.palm()[1] - q[1] + 10) * 0.5; if (!best || d < best.d) best = { d, h }; } pose.hand_n = best.h; }
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R1 => { const t = ['index', 'little'].map(k => R1.tipOf(k)); return [(t[0][0] + t[1][0]) / 2, (t[0][1] + t[1][1]) / 2]; }, tipT, { sh: [-100, 40], el: [0, 140] }).pose;
  const Rn = EL.hero(C, pose, at, sc, o), tt = ['index', 'little'].map(k => Rn.tipOf(k)), mid = [(tt[0][0] + tt[1][0]) / 2, (tt[0][1] + tt[1][1]) / 2];
  const R = EL.hero(C, pose, at, sc, o), g = R.grip();
  console.warn('fist ' + g.map(Math.round) + ' tips mid ' + mid.map(Math.round) + ' target ' + tipT.map(Math.round));
  R.put();
  // the rag: a square of coarse linen gathered in his fist, hanging in folds below it, its near flap drawn round his
  // fingers; the four colours smeared across it where they were wiped
  const top = [g[0] - 4, g[1] + 6], rag = [[top[0] - 14, top[1]], [top[0] + 14, top[1] - 2], [top[0] + 40, top[1] + 46], [top[0] + 30, top[1] + 92], [top[0] + 8, top[1] + 112], [top[0] - 14, top[1] + 96], [top[0] - 30, top[1] + 104], [top[0] - 38, top[1] + 60]];
  const rid = 'rg' + C.id_(); C.def(`<clipPath id="${rid}"><path d="${smooth(rag, true, 0.3)}"/></clipPath>`);
  C.cel(smooth(rag, true, 0.3), '#cfc2a0', { w: 3, tone: 0.3, hatch: 0, shadow: poly([[top[0], top[1] - 10], [top[0] + 60, top[1] - 10], [top[0] + 60, top[1] + 130], [top[0], top[1] + 130]]), sh: 'rgba(40,30,10,0.35)' });
  C.raw(`<g clip-path="url(#${rid})">`);
  // folds running down from the fist
  for (const [dx, k] of [[-18, 0], [-2, 1], [16, 2]]) C.raw(`<path d="${CK.pathD([[top[0] + dx * 0.3, top[1] + 4], [top[0] + dx * 0.9, top[1] + 50], [top[0] + dx * 1.2 + 4, top[1] + 110]], false)}" stroke="${k === 1 ? '#8a7a58' : '#fff8e0'}" stroke-width="${k === 1 ? 3.5 : 2}" fill="none" opacity="0.7"/>`);
  // the smears: four short dragged streaks, side by side, each a colour of a finger
  NEW.forEach((k, i) => { const a = [top[0] - 24 + i * 13, top[1] + 40 + i * 3], b = [a[0] + 6, a[1] + 44 + (i % 2) * 10]; EL.inkStroke(C, [a, [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2], b], 8, k, { op: 0.85, drips: 0, pool: false, tail: true }); });
  // the weave
  for (let k = 0; k < 14; k++) C.raw(`<path d="M${f(top[0] - 40 + k * 6)},${f(top[1])}l6,120" stroke="#8a7a58" stroke-width="0.7" opacity="0.25"/>`);
  C.raw('</g>');
  R.over(['hand_f']);
  // the near hand over the rag's face, its stained fingertips pressed into the cloth just above the fresh smears
  R.over(['upperarm_n', 'forearm_n', 'hand_n']);
  return C.svg();
};
