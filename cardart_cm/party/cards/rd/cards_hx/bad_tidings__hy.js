'use strict';
// Bad Tidings (redo). Chain: the Hexweaver stands like a herald and holds the letter up in her near fist, its face
// shown to the foe -> it is a death notice: a folded sheet with a black mourning border, her script on it, and the black seal
// that closed it broken and hanging on its ribbon -> the foe reads its own end and reels back from it (Apply Doom; more
// if Marked). "I don't make it happen. I only say it first."
// Anchor: her near fist. The arm is solved (the lowest-elbow solution) so the fist stands before her at shoulder
// height, well out in front of her face, elbow down, showing the sheet to the foe; the far arm hangs behind her. The letter (X.letter: drawn paper, folded in thirds, its top edge pinched in the fist) hangs from the measured wrist
// joint, swung a little by its own weight; the fist is drawn again over the pinched top. The foe is placed from the
// letter: a sheet-width and a half beyond it, cowering with its arms over its hood.
// Layers: foe (cowering) -> hero (pin and poppet hidden) -> the letter and its seal -> her near fist again over the letter's top.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bad_tidings', { land: [760, 260] }); P.inkDefs(C);
  const sc = 1.5, o = { at: [320, 522], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -8, head: -16, hand_n: -20, thigh_n: -10, shin_n: 8, thigh_f: 16, shin_f: -4 };
  // the fist held up before her at shoulder height, well out in front of her face, the elbow down: showing the letter
  const sh0 = X.probe(base, o).J('upperarm_n');
  const near = X.reachPick(base, o, 'n', [sh0[0] + 190, sh0[1] - 30], R2 => R2.J('forearm_n')[1] * -1, { sh: [-140, 10], el: [-150, 0], step: 5, tol: 6 });
  // the far arm low at her side and a little back
  const shf = X.probe(near.pose, o).J('upperarm_f');
  const far = X.reach(near.pose, o, 'f', [shf[0] - 70, shf[1] + 260], { sh: [-40, 220], el: [-100, 60], step: 4 }), pose = far.pose;
  const R = X.probe(pose, o), g = R.J('hand_n'), W = 172, H = 222;
  // the foe, from the letter: a sheet-width and a half beyond it, cowering from what it reads
  const F = hy.foe(C, 'cower', { at: [g[0] + W * 0.5 + 300, 600], h: 500 });
  X.draw(C, pose, o);
  let L; X.lit(C, () => { L = X.letter(C, [g[0] + 2, g[1] + 8], W, H, -4); });
  X.draw(C, pose, o, { only: ['hand_n'] });
  if (process.env.HXDBG) console.warn('  HY bad_tidings: ' + ['near', near.a, near.b, 'far', far.a, far.b, far.d.toFixed(1), 'grip', g.map(Math.round)].join(' '));
  return C.svg();
};
