'use strict';
// Sighting Cut (helper E, 2026-12-22). A windmill hill at sunrise, very close to him. He has one eye shut and looks with the other along the flat of his raised blade -> past its tip, farther off, stands the foe -> the fresh cut slantwise over its breast lies exactly on that line.
// Anchor: the line eye, blade, cut. Layers: hill, mill -> foe, cut -> him -> blade -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), W = require('../parts_bw'), T = require('../parts_du5'), LV = require('../parts_lvd'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_sighting_cut', { land: [905, 331] }), L = [900, 120], lit = '#ffe8b4'; T.millHill(C, { mill: [694, 118], mk: 0.5, sun: [1050, 170], crest: 452, dy: 36 });
  C.raw('<ellipse cx="930" cy="524" rx="120" ry="13" fill="#12100a" opacity="0.75" filter="url(#soft)"/>');
  const M = Y.foe(C, [[916, 520], [914, 452], [910, 378], [906, 316], [898, 270]], 0.66, -1, { L: [760, 120], lit, eyes: 'wide', seed: 5, head: 4, rimW: 3.6, glow: 0.14 });
  T.limb5(C, M, [934, 334], [1020, 402], [1026, 318], 0.66); W.battleAxe(C, [1024, 366], [1032, 206], { sd: -1, W: 58 }); M.grip([1026, 318], -87); T.limb5(C, M, [888, 338], [846, 404], [858, 458], 0.66); M.grip([861, 471], -10);
  const cut = [905, 331]; LV.raggedCut(C, [874, 300], [936, 356], 7, { seed: 5, run: 46, drops: 2 });
  Y.grass(C, [[826, 1006, 520, 526, 90, 24], [840, 990, 530, 534, 50, 20]], { lit: '#ffe08c', mid: '#8c8840', dark: '#1c200e' });
  const g = [534, 250], a = Math.atan2(cut[1] - g[1], cut[0] - g[0]) / U.D2, o = { at: [186, 846], scale: 2.5, rot: 2, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 4, head: 4, cape: 8 }, o, { n: g, f: [40, 760] }); K.lit(C, () => LV.noRing(C, () => R.draw()), { dx: 8, dy: 5, rim: '#ffe8b4' });
  LV.wink(C, R); LV.ring(C, R);
  U.rapier(C, g, a, 268, { k: 2.4 }); T.smear(C, g, a, 268, 2.4, 0.62); R.top(['hand_n']);
  return C.svg();
};
