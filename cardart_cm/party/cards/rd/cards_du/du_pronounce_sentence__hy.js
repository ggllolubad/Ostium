'use strict';
// Verdict. Chain: the duelist holds the sentence up at arm's length toward the foe, its roller in his fist and the
// sheet unrolled at the foe, its red seal set on it -> the sentence is pronounced: the foe shrinks from it, cowering
// under the judgement (Mark). His rapier is not yet drawn: the blow is still to come (Prime). The sentence is the
// card's own painted scroll.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_pronounce_sentence', { land: [640, 250] });
  const pose = { torso: -4, head: -14, upperarm_n: -34, forearm_n: -20, hand_n: -48, upperarm_f: -100, forearm_f: 0, thigh_n: -20, shin_n: 20, thigh_f: -15, shin_f: 40, cape: -12 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [250, 452], scale: 1.06, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  const F = hy.foe(C, 'cower', { at: [950, 612], h: 440 });
  P.ground(C, 280, 180); P.ground(C, 950, 140);
  // the scroll: its left roller through his fist, gripped round its middle, the sheet unrolled toward the foe
  const id = 'du_pronounce_sentence', mid = [217, 700], top = [75, 345];
  K.lit(C, () => { D.hold(C, R, 'n', id, mid, top, 112); R.draw(); });
  return C.svg();
};
