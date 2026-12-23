'use strict';
// Saint Elmo's Fire (batch du-F, 2026-12-22). High on the mast of a heeled ship in a night storm. Cold blue fire stands on both ends of the yard and on the masthead -> and on the point of the blade he holds up to it -> below him two foes are climbing the shrouds, their hoods lit blue, and have stopped.
// Anchor: the four fires, his the nearest. Layers: storm, sea, rigging -> foes on the shrouds -> him on the yard -> fires -> rain.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), { hy } = K;
module.exports = () => { const C = hy.card('du_st_elmos_fire', { land: [880, 60] }), lit = '#b8c4ff', G = T.yardAloft(C);
  const F = (s, k, fc, o) => Y.foe(C, s, k, fc, Object.assign({ L: [840, 60], lit, eyes: 'wide', glow: 0.22, rimW: 3.6, shadow: false }, o));
  // each climbs one shroud, a hand closed on it above and one below
  { const p = G.sh(-1, 2, 0.66), q = G.sh(-1, 2, 0.94), M1 = F([[96, 760], [100, 690], [104, 620], [108, 552], [112, 512]], 0.6, 1, { seed: 5, head: -14 }); M1.arm([120, 566], [190, 560], p, null); M1.grip(p, U.ang(p, q)); M1.sword([84, 570], [22, 556], [18, 486], -80, 96, 8); }
  { const p = G.sh(1, 1, 0.76), q = G.sh(1, 1, 1.0), M2 = F([[560, 800], [560, 740], [562, 680], [566, 622], [570, 588]], 0.52, 1, { seed: 9, head: -16 }); M2.arm([576, 634], [646, 634], p, null); M2.grip(p, U.ang(p, q)); }
  const y = x => G.Y((x + 30) / 1180)[1] - 13, o = { at: [858, 272], scale: 0.66, hide: ['rapier', 'dagger'], mirror: true }, g = [776, 176], a = -116, Lb = 112, tip = [g[0] + Math.cos(a * U.D2) * Lb, g[1] + Math.sin(a * U.D2) * Lb];
  const R = U.fit(C, 'duelist', { torso: 0, head: -14, cape: 58, sash: 52 }, o, { n: g, f: [950, 232], feet: { n: [812, y(812) - 19], f: [914, y(914) - 19] } }), bb = R.bbox('hand_f'), h = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2];
  T.dag(C, h, 20, 80, { k: 0.9 }); PV.halo(C, [g[0] - 20, g[1] - 50], 150, 0.6, '#7c84ff'); K.lit(C, () => R.draw(), { dx: -5, dy: -4, rim: lit }); T.steel(C, g, a, Lb + 24, { w: 9, k: 0.95 }); R.top(['hand_n', 'hand_f']);
  const t2 = [g[0] + Math.cos(a * U.D2) * (Lb + 20), g[1] + Math.sin(a * U.D2) * (Lb + 20)]; void tip; T.elmo(C, t2, -96, 1.05, { seed: 4 }); T.elmo(C, G.Y(0.055), -96, 1.05, { seed: 7 }); T.elmo(C, G.Y(0.95), -84, 1.05, { seed: 9 }); T.elmo(C, G.M(-0.01), -90, 1.0, { seed: 12 }); T.rain(C); return C.svg(); };
