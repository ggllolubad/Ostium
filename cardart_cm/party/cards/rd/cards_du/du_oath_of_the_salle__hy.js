'use strict';
// Salute. Chain: before the killing the duelist makes the salle's oath: he bows deep from the waist, sweeping his
// plumed hat (the card's own) off and low by its brim in his fist, crown up, the plume trailing, his other arm laid back along his side -> the bow is
// the oath; the speed he has gathered goes into it and comes back as strength (Finisher: Might).
// Anchor: his fist (rig hand box): the brim's end lies in it. Layers: floor shadow, hat, hero (fist over the brim).
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_oath_of_the_salle', { land: [560, 300] });
  const pose = { torso: 62, head: 20, thigh_n: -50, shin_n: 40, thigh_f: 30, shin_f: 10, upperarm_n: -86, forearm_n: 0, hand_n: 10, upperarm_f: -140, forearm_f: 0, cape: -20 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [420, 420], scale: 1.12, hide: ['rapier', 'dagger'], hand: 'hand_n' });
  const fist = R.J('rapier'), G = D.grip(R);
  P.ground(C, 430, 240);
  // the hat swept low: its brim's edge in his fist, the crown turned out, the plume trailing up from the sweep
  // (the brim's end lies in the middle of his fist, so the fingers close over it)
  const hb = R.bbox('hand_n'), fc = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2];
  K.lit(C, () => { D.pinAlong(C, 'du_oath_of_the_salle', [150, 566], [1233, 513], fc, 8, 226); R.draw(); });
  // the sweep: brushed in behind the hat, a long low arc from his chest down and round
  return C.svg();
};
