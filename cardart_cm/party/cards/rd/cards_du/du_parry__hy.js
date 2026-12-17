'use strict';
// Parry. Chain: a foe cuts in at the duelist's head with its sword -> he meets it with his rapier held upright before him,
// the foe's blade landing on the forte by the hilt -> steel rings on steel: sparks fly off the contact, falling as the cut is
// turned aside -> he leans back out from under it (Dodge), his point already on the foe's
// side of the blade for the answer (Riposte). The rapier is the card's own painted swept hilt, in his fist.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_parry', { land: [520, 200] });
  const pose = { torso: -4, head: -8, upperarm_n: -10, forearm_n: -40, hand_n: -45, upperarm_f: -20, forearm_f: -150, thigh_n: -30, shin_n: 34, thigh_f: 30, shin_f: 6, cape: -26 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [300, 462], scale: 1.02, hide: ['rapier'], hand: 'hand_n' });
  const G = D.grip(R), L = 320, gI = [693, 103], tI = [8, 750];
  const forte = [G.g[0] + G.u[0] * 110, G.g[1] + G.u[1] * 110];
  // its arm out at the duelist's head and its sword cut in level: its blade crosses the upright rapier at the forte
  const F = hy.foeAt(C, 'hack', 'blade', [forte[0] - 46, forte[1] + 4], { h: 500, feet: 612, fit: true, F: [[-90, -540], [-190, -548]], weapon: 'sword' });
  P.ground(C, 330, 190); P.ground(C, F.outline[0][0] + 80, 150);
  K.lit(C, () => { D.hold(C, R, 'n', 'du_parry', gI, tI, L); R.draw(); });
  // the ring of the blow: sparks off the contact, falling away as the cut is turned
  D.sparks(C, [forte[0] + 4, forte[1]], [0.2, 1], { n: 24, R: 140, spread: 1.0 });
  return C.svg();
};
