'use strict';
// Witch's Ladder. Chain: the Hexweaver has knotted a long cord round the foe's neck, hanging down its front -> into it,
// knot by knot, she ties a feather for every course the foe bears: fire, frost, lightning, water, toxin -> kneeling back
// from it, holding the ladder's end taut, she knots in the last, a void-violet one ("A feather knotted in for every ill. Count them as you tie.").
// Anchor: the foe's Hex knot (X.hexCord, measured from its outline). The ladder runs from it, taut with a little sag,
// down to the point between her two fists (each solved onto the cord's end, one either side); its knots sit at even
// steps along it and each feather hangs straight down from its knot.
// Layers: foe -> its Hex cord -> the ladder cord -> feathers -> knots over their quills -> hero (kneeling) -> the last
// feather in her fists -> her fists redrawn over the cord.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
const CORD = { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' };
const COURSE = [['#d0662a', '#5a1a06'], ['#d8eaf4', '#4a6a84'], ['#e8cc48', '#6a5010'], ['#3a7ab8', '#0e2448'], ['#6aa83a', '#1e3a0c']], VOID = ['#8a5ac8', '#2a1046'];
module.exports = () => {
  const C = hy.card('witchs_ladder', { land: [760, 280] }); P.inkDefs(C);
  const F = hy.foe(C, 'stand', { at: [870, 612], h: 560 });
  const kn = X.hexCord(C, F, { w: 7 }).knot;
  // her: kneeling well back from it, both fists together in front of her chest, holding the ladder's end up taut
  const floor = 604, sc = 1.3, o = { at: [330, floor - 115 * sc], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { thigh_n: -6, shin_n: 80, thigh_f: -58, shin_f: 44, torso: 10, head: -6, hand_n: -10, hand_f: -10 };
  const end = [566, 346];
  const near = X.reach(base, o, 'n', [end[0] - 16, end[1] + 10], { sh: [-140, 60], el: [-60, 100], step: 3 });
  const far = X.reach(near.pose, o, 'f', [end[0] + 16, end[1] - 6], { sh: [-120, 160], el: [-80, 120], step: 3 }), pose = far.pose;
  const Rp = X.probe(pose, o), fn = X.fist(Rp, 'n'), ff = X.fist(Rp, 'f'), e2 = X.lerp(fn, ff, 0.5);
  // the ladder: from the knot on the foe's neck down to between her fists, taut with a slight sag
  const mid = X.lerp(kn, e2, 0.5); mid[1] += 14;
  const lad = [kn, X.lerp(kn, mid, 0.5), mid, X.lerp(mid, e2, 0.5), e2], at = t => { const P2 = t < 0.5 ? X.lerp(kn, mid, t * 2) : X.lerp(mid, e2, t * 2 - 1); return P2; };
  S.rope(C, lad, 6, CORD);
  // the feathers tied in so far, one per course, each hanging from its knot (straight down, a little swung)
  const tied = []; for (let i = 0; i < 5; i++) { const q = at(0.12 + i * 0.16); tied.push(q); X.feather(C, [q[0], q[1] + 4], 84 + (i % 2 ? 9 : -7), 84, COURSE[i][0], { dark: COURSE[i][1] }); }
  for (const q of tied) X.knot(C, q, 8, 30, CORD);
  X.knot(C, kn, 9, 0, CORD);
  X.draw(C, pose, o);
  // the last feather, void-violet, its quill between her fists, being knotted in
  X.feather(C, [e2[0] + 2, e2[1] + 6], 96, 82, VOID[0], { dark: VOID[1] });
  X.knot(C, e2, 9, 70, CORD);
  S.rope(C, [[e2[0] - 6, e2[1] + 4], [e2[0] - 18, e2[1] + 30], [e2[0] - 14, e2[1] + 56]], 5, CORD); X.fray(C, [e2[0] - 14, e2[1] + 56], 90, 8);
  X.draw(C, pose, o, { only: ['hand_n', 'hand_f'] });
  if (process.env.HXDBG) console.warn('  HY witchs_ladder: ' + ['near', near.d.toFixed(1), 'far', far.d.toFixed(1), 'kn', kn.map(Math.round), 'e2', e2.map(Math.round)].join(' '));
  return C.svg();
};
