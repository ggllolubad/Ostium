'use strict';
// Bravado (batch du-F, 2026-12-22). A vaulted cellar of great oak tuns by one lantern. He is finishing his wine: head right back, goblet tipped -> a foe has come up on him from the side with a cleaver -> he has put his rapier up over his shoulder without lowering the cup, and the cleaver has stopped on it, edge to edge.
// Anchor: the crossing of the two blades under the lantern. Layers: cellar -> foe -> blade, cleaver -> him -> goblet.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), T3 = require('../parts_du3'), { hy } = K;
module.exports = () => { const C = hy.card('du_drink_and_dance', { land: [700, 190] }), L = [560, 66], lit = '#ffd08a'; T.tunCellar(C, { L });
  const M = Y.foe(C, [[1002, 690], [1000, 570], [992, 446], [976, 330], [964, 268]], 1.12, -1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4.4, glow: 0.2 });
  M.arm([1004, 390], [1072, 470], [1040, 560], 'fist');
  const o = { at: [392, 556], scale: 1.16, mirror: true, hide: ['rapier', 'dagger'] }, cup = [322, 236], g = [592, 232], a = -9;
  const R = U.fit(C, 'duelist', { torso: -14, head: -26, cape: 12, sash: 16 }, o, { n: cup, f: g, feet: { n: [330, 860], f: [480, 860] } }), bb = R.bbox('hand_f'), h = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2]; 
  M.cleaver([946, 372], [856, 322], [832, 176], 180, -1, 1.2); T.steel(C, h, a, 226, { w: 12, k: 1.5, part: 'blade' }); T.steel(C, h, a, 100, { k: 1.5, part: 'hilt' });
  K.lit(C, () => R.draw(), { dx: 5, dy: -4, rim: lit }); R.top(['hand_f']); T3.goblet(C, cup, 24, 0.66); R.top(['hand_n']); return C.svg(); };
