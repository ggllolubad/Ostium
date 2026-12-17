'use strict';
// Buckler. Chain: a foe cuts at the duelist -> he gives ground, stepping back with his weight on his rear leg (Retreat
// 1), and punches the buckler (the card's own: a round iron shield, its boss in the middle) up into the cut, its face
// to the blow -> the cleaver glances off the boss in a spray of sparks (Dodge) -> behind him the bulwark steps up into
// the place he left (the hero in front gains Thrift).
// Anchor: his fist (rig grip): the buckler's boss sits over it. The foe is placed FROM the buckler (hy.foeAt: the
// corner of its cleaver lands on the boss). Layers: foe, bulwark, hero, buckler, sparks at the contact.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_fall_back_in_guard', { land: [560, 240] });
  const pose = { torso: -12, head: -4, upperarm_n: -22, forearm_n: -40, hand_n: 0, upperarm_f: -100, forearm_f: 0, thigh_n: -40, shin_n: 30, thigh_f: 10, shin_f: 70, cape: -10 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [380, 456], scale: 1.0, hide: ['rapier'], hand: 'hand_n' });
  const fist = R.J('rapier');
  // the buckler: its face turned to the foe, so seen nearly edge on, the fist behind its boss
  const id = 'du_fall_back_in_guard', M = K.meta(id), bd = 190, s = bd / M.w, c = [fist[0] + 16, fist[1] - 2];
  // (the foe is placed FROM the buckler: the corner of its cleaver lands on the boss; its height is fixed, its feet fall
  // where they fall, below the frame)
  const F = hy.foeAt(C, 'hack', 'blade', [c[0] + 24, c[1] - 22], { h: 540 });
  P.ground(C, 380, 190); P.ground(C, F.outline[0][0] + 90, 150);
  // the bulwark behind, stepping up
  const B = P.bulwark(C, { torso: 6, head: 0, thigh_n: -30, shin_n: 30, thigh_f: 20 }, [150, 440], 0.74); B.put();
  K.lit(C, () => { R.draw(); D.pin(C, id, [0, 0], [-999, -999], 0, 0.01); C.raw(`<g transform="translate(${f(c[0])},${f(c[1])}) rotate(-8) scale(${(s * 0.42).toFixed(4)},${s.toFixed(4)}) translate(${-M.w / 2},${-M.h / 2})" filter="url(#fig)"><use href="#pin_${id}"/></g>`); });
  D.sparks(C, [c[0] + 24, c[1] - 22], [-0.5, -0.8], { n: 18, R: 100, spread: 1.0 });
  C.streaks({ from: [300, 330], dir: [-1, 0], n: 5, len: 120, spread: 120, col: C.pal[3], op: 0.4 });
  return C.svg();
};
