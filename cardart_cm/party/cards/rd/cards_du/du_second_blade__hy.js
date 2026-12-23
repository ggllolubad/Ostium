'use strict';
// Main-Gauche (helper E, 2026-12-22). A cloister garden by full moon, close. The foe's sword came down at him -> the left-hand dagger has caught it in the angle of its blade and long quillon and wrenches it down until the steel bows -> back over his shoulder the rapier waits for the opening.
// Anchor: the angle of dagger and quillon. Sides: he faces left, so the near hand is his left: dagger; the far hand holds the rapier. Layers: garden -> foe -> rapier, him -> dagger's hilt -> bowed sword -> dagger's blade -> fist, shell.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_second_blade', { land: [600, 366] }), L = [470, 40], lit = '#dce8ff'; T.moonCloister(C); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#c4d6ff" opacity="0.2"/>');
  const M = Y.foe(C, [[70, 880], [82, 700], [104, 540], [132, 410], [166, 316]], 1.28, 1, { L, lit, eyes: 'wide', seed: 5, head: 6, rimW: 4.6, glow: 0.14 });
  const g = [664, 372], a = 222, k = 1.5, X0 = [606, 372];
  const o = { at: [886, 612], scale: 1.5, mirror: true, hide: ['rapier', 'dagger'] };
  U.rapier(C, [1016, 176], 196, 410, { k: 1.8, up: 1 });
  const R = U.fit(C, 'duelist', { torso: 2, head: 4, cape: 10, sash: 8 }, o, { n: g, f: [1016, 176] }); BM.litUp(C, () => R.draw(), { k: 1.25, dx: 7, dy: 6, rim: '#dce8ff' });
  const G = T.dag(C, g, a, k, { part: 'hilt', q: 66 });
  M.arm([196, 392], [274, 452], [340, 262], null); T.bentSword(C, [[384, 268], [486, 316], [588, 372], [634, 406], [676, 464]], 13); M.grip([346, 252], 23);
  T.dag(C, g, a, k, { part: 'blade', L: 196 }); R.top(['hand_n']); T.shell(C, (x, y) => G.P(x * 0.8 + 5, y * 0.8), k * 0.86);
  T.grind(C, X0, 118, 1.0, { n: 5 });
  return C.svg();
};
