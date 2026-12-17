'use strict';
// Twofold Curse. Chain: the Hexweaver holds up the foe's poppet, one knotted cord already round its neck -> she loops a
// second cord over the first and hauls it tight with her other fist ("Tie the knot. Tie it again. Now it is two
// knots.") -> the foe at the right chokes on two cords round its own neck, the second one just pulled tight (the
// target's Hex doubles).
// Anchor: the poppet's neck, measured from the rig (the poppet drawn alone and cropped: its neck is 0.29 of the way
// down its box, on its centre line, with the poppet held upright); the first cord wraps it, the second loop leaves it and runs up to her far
// fist, which is solved to a point straight above it (the rig's rest silhouette: near fist forward, far fist arched
// over it). The foe's two cords are X.hexCord at its measured collar, the second dropped below the first.
// Layers: foe -> its two cords -> hero -> the poppet's first cord and knot -> the second loop up to her far fist ->
// her far fist redrawn over the loop.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
const CORD = { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' }, RED = { col: '#a8382a', dark: '#4a120c', lite: '#e88a70' };
module.exports = () => {
  const C = hy.card('twofold_curse', { land: [760, 260] }); P.inkDefs(C);
  // the foe, bust at the right, head thrown back, choking on two cords
  const F = hy.foe(C, 'recoil', { at: [905, 690], h: 580 });
  X.hexCord(C, F, { w: 8 });
  const c2 = X.hexCord(C, F, { w: 8, drop: 22 });
  C.glow(c2.knot[0], c2.knot[1], 70, '#c8a0ff', 0.6);
  // her: close crop at the waist; near fist forward with the poppet held upright, far fist arched above it
  const sc = 2.0, o = { at: [250, 600], scale: sc, rot: 0, hide: ['pin'] }, k = sc / 1.3;
  const base = { torso: 4, head: 6, thigh_n: -6, shin_n: 4, thigh_f: 8, shin_f: -2 };
  const nt = [540, 470], near = X.reach(base, o, 'n', nt, { sh: [-120, 40], el: [-60, 90], step: 3 });
  // keep the poppet upright: turn the hand so the poppet's axis (joint -> its box centre) points straight up
  let best = null; for (let h = -60; h <= 60; h += 3) { const R = X.probe(Object.assign({}, near.pose, { hand_n: h }), o), j = R.J('poppet'), b = R.bbox('poppet'), c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], d = Math.abs(Math.atan2(c[0] - j[0], j[1] - c[1])); if (!best || d < best.d) best = { d, h }; }
  const p1 = Object.assign({}, near.pose, { hand_n: best.h }), Rp = X.probe(p1, o), pj = Rp.J('poppet'), pb = Rp.bbox('poppet'), neck = [(pb[0] + pb[2]) / 2 + 1, pb[1] + (pb[3] - pb[1]) * 0.29];
  const ft = [neck[0] + 70, neck[1] - 112], far = X.reach(p1, o, 'f', ft, { sh: [-200, 60], el: [-100, 100], step: 3 }), pose = far.pose;
  X.draw(C, pose, o);
  // the first cord (tied): a band round the poppet's neck with its knot and tails
  const nw = 9 * k;
  S.rope(C, [[neck[0] - nw - 2, neck[1] + 2], [neck[0], neck[1] + 5], [neck[0] + nw + 2, neck[1] + 2]], 5, CORD);
  X.knot(C, [neck[0] - nw * 0.4, neck[1] + 5], 6, 20, CORD);
  S.rope(C, [[neck[0] - nw * 0.4, neck[1] + 8], [neck[0] - nw * 0.9, neck[1] + 24], [neck[0] - nw * 0.6, neck[1] + 38]], 4, CORD);
  // the second loop: over the first, its two strands drawn up taut to her far fist
  const fp = X.fist(X.probe(pose, o), 'f');
  S.rope(C, [[neck[0] - nw - 1, neck[1] - 4], [neck[0], neck[1] - 1], [neck[0] + nw + 1, neck[1] - 4]], 5, CORD);
  S.rope(C, [[neck[0] - nw, neck[1] - 4], X.lerp([neck[0] - nw, neck[1] - 4], [fp[0] - 6, fp[1] + 10], 0.5), [fp[0] - 6, fp[1] + 10]], 5, CORD);
  S.rope(C, [[neck[0] + nw, neck[1] - 4], X.lerp([neck[0] + nw, neck[1] - 4], [fp[0] + 6, fp[1] + 10], 0.5), [fp[0] + 6, fp[1] + 10]], 5, CORD);
  X.knot(C, [neck[0] + nw * 0.3, neck[1] - 3], 7, -20, CORD);
  X.draw(C, pose, o, { only: ['hand_f'] });
  if (process.env.HXDBG) console.warn('  HY twofold_curse: ' + ['near', near.d.toFixed(1), 'hand', best.h, 'far', far.d.toFixed(1), 'neck', neck.map(Math.round), 'fist_f', fp.map(Math.round)].join(' '));
  return C.svg();
};
