'use strict';
// Horseshoe (redo). Chain: an old iron horseshoe is nailed heels-up on a plank door (the luck held in, the fear kept
// out) -> a cord runs from its heel to the neck of a cowering foe -> the Hexweaver pulls a fear-knot tight in that cord
// with both fists: the company's nightmare is bound to the iron and handed to the foe (Unbind: the target suffers the
// affliction; every hero sheds stress).
// Anchor: the shoe (X.shoeU: drawn iron front-on, heels up; band with its thickness, fuller, nail holes, calkins,
// rust, a worn bright toe), centred on the door's middle board, two nails driven through its holes. The cord
// starts at the shoe's right calkin (returned by shoeU), runs to the knot held between her two fists, and on to the
// foe's Hex cord knot (X.hexCord, measured from the foe's outline). Her fists are solved onto the cord's line.
// Layers: door -> shoe -> nails -> foe (cowering) -> its Hex cord -> hero -> cord shoe-to-fists and fists-to-foe ->
// the fear-knot -> her fists redrawn over the cord.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
const CORD = { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' };
module.exports = () => {
  const C = hy.card('bind_the_fear', { land: [620, 220] }); P.inkDefs(C);
  // the door: three upright boards and a batten, standing beside the foe and off the bottom of the frame
  const px = 690, pTop = 28;
  X.lit(C, () => { X.planks(C, px - 100, px + 92, pTop, { n: 3, battens: [470] }); });
  // the shoe, heels up, nailed on the door high above the foe
  let sh; X.lit(C, () => { sh = X.shoeU(C, [px + 2, 262], 46, 178, { a: 3, w: 34, rust: 1, nails: [1, 4] }); });
  // the foe, cowering at the foot of the post, the Hex cord round its neck
  const F = hy.foe(C, 'cower', { at: [900, 608], h: 470 });
  const hc = X.hexCord(C, F, { w: 7 }), b = hc.knot;
  // the cord: from the right calkin down to the knot on the foe's neck (taut: the iron holds it)
  const a = [sh.tips[1][0] + 2, sh.tips[1][1] + 10];
  S.rope(C, [a, X.lerp(a, b, 0.5), b], 6, CORD);
  // her: at the left, leaning back on the cord's tail with both fists together, pulling the knot tight
  const kn = [560, 330], sc = 1.3, o = { at: [300, 482], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -8, head: -4, thigh_n: -16, shin_n: 10, thigh_f: 20, shin_f: -6, hand_n: -20, hand_f: -20 };
  const near = X.reach(base, o, 'n', [kn[0] - 18, kn[1] + 6], { sh: [-150, 60], el: [-60, 100], step: 3 });
  const far = X.reach(near.pose, o, 'f', [kn[0] + 22, kn[1] - 2], { sh: [-80, 220], el: [-80, 120], step: 3 }), pose = far.pose;
  X.draw(C, pose, o);
  // the tail: from the foe's knot back along to her fists (taut), its end hanging out of her near fist
  const fn = X.fist(X.probe(pose, o), 'n'), ff = X.fist(X.probe(pose, o), 'f');
  S.rope(C, [b, X.lerp(b, ff, 0.5), ff, fn], 6, CORD);
  S.rope(C, [fn, [fn[0] - 14, fn[1] + 30], [fn[0] - 8, fn[1] + 62]], 5, CORD); X.fray(C, [fn[0] - 8, fn[1] + 62], 95, 9);
  X.knot(C, b, 10, 10, CORD); X.knot(C, a, 9, 70, CORD);
  X.draw(C, pose, o, { only: ['hand_n', 'hand_f'] });
  if (process.env.HXDBG) console.warn('  HY bind_the_fear: ' + ['near', near.d.toFixed(1), 'far', far.d.toFixed(1), 'fn', fn.map(Math.round), 'ff', ff.map(Math.round), 'tips', sh.tips.map(q => q.map(Math.round)).join(' '), 'foe knot', b.map(Math.round)].join(' '));
  return C.svg();
};
