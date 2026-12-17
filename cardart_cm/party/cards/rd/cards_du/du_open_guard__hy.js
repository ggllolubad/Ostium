'use strict';
// Invitation. Chain: the duelist has drawn his own rapier's edge across his chest: a fresh cut, blood running from it,
// the lowered blade's point dripping red (Lose 2 HP) -> he stands open to the foe, chest out, his rapier
// lowered, and has thrown his glove (the card's own) down on the floor before it: the challenge -> the foe and every
// pair of eyes in the dark turn on him (Taunt), and his lowered point waits to answer (Riposte).
// Anchor: his chest (rig joints) for the cut, his rapier's point (rig tip) for the dripping blood; the glove lies on the
// floor line between him and the foe. Layers: eyes in the dark, foe, glove and its shadow, hero, cut, blood.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_open_guard', { land: [600, 330] });
  K.eyes(C, [[960, 120, 0.7, 0.6], [1050, 300, 0.9, 0.8], [700, 90, 0.55, 0.5], [80, 140, 0.6, 0.5]]);
  const F = hy.foe(C, 'stand', { at: [900, 612], h: 470 });
  const pose = { torso: -10, head: -14, upperarm_n: 18, forearm_n: 6, hand_n: 0, upperarm_f: -50, forearm_f: -20, thigh_n: -26, shin_n: 18, thigh_f: 26, shin_f: 8, cape: -10 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [330, 456], scale: 1.04, hide: ['dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  P.ground(C, 340, 190); P.ground(C, 910, 150);
  // the glove thrown down on the floor between them, lying on its back
  // (whole inside the frame, on the floor line, with its shadow under it)
  P.ground(C, 660, 90, 598, 0.5);
  K.lit(C, () => D.pin(C, 'du_open_guard', [375, 420], [660, 540], -78, 0.165, { filter: 'url(#fig)' }));
  K.lit(C, () => R.draw());
  // the cut across his chest, blood run from it; the dagger's point red
  const tor = R.J('torso'), hd = R.J('head'), c = [tor[0] * 0.3 + hd[0] * 0.7 + 22, tor[1] * 0.3 + hd[1] * 0.7 + 20];
  D.gash(C, [[c[0] - 30, c[1] - 18], c, [c[0] + 26, c[1] + 16]], 9);
  
  const rt = R.tip('rapier'); P.bloodDrop(C, [rt[0] - 4, rt[1] - 20], 5); P.blood(C, [rt[0] - 2, 598], 7, { runs: 0, fleck: 2 });
  return C.svg();
};
