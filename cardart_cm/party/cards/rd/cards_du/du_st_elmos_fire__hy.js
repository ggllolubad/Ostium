'use strict';
// Saint Elmo's Fire (batch du-F, 2026-12-22). High on the mast of a heeled ship in a night storm. Cold blue fire stands on both ends of the yard and on the masthead -> and on the point of the blade he holds up to it -> below him two foes are climbing the shrouds, their hoods lit blue, and have stopped.
// Anchor: the four fires, his the nearest. Layers: storm, sea, rigging -> foes on the shrouds -> him on the yard -> fires -> rain.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), { hy } = K;
module.exports = () => { const C = hy.card('du_st_elmos_fire', { land: [880, 60] }), lit = '#b8c4ff', G = T.yardAloft(C);
  const F = (s, k, fc, o) => Y.foe(C, s, k, fc, Object.assign({ L: [840, 60], lit, eyes: 'wide', glow: 0.22, rimW: 3.6, shadow: false }, o));
  // each climbs one shroud, a hand closed on it above and one below
  { const p = G.sh(-1, 3, 0.7), q = G.sh(-1, 3, 0.9), M1 = F([[142, 780], [146, 710], [150, 640], [156, 572], [162, 530]], 0.58, 1, { seed: 5, head: -14 }); M1.arm([176, 582], [232, 596], p, null); M1.grip(p, U.ang(p, q)); M1.sword([134, 586], [84, 606], [72, 540], -98, 92, 8); }
  { const p = G.sh(1, 1, 0.74), q = G.sh(1, 1, 0.94), M2 = F([[664, 800], [660, 740], [654, 680], [650, 628], [652, 594]], 0.52, 1, { seed: 9, head: -14 }); M2.arm([636, 640], [592, 622], p, null, true); M2.grip(p, U.ang(p, q)); M2.sword([672, 642], [724, 648], [736, 588], -82, 88, 8); }
  const y = x => G.Y((x + 30) / 1180)[1] - 13, o = { at: [858, 272], scale: 0.66, hide: ['rapier', 'dagger'], mirror: true }, g = [776, 176], a = -126, Lb = 100, tip = [g[0] + Math.cos(a * U.D2) * Lb, g[1] + Math.sin(a * U.D2) * Lb];
  const R = U.fit(C, 'duelist', { torso: 0, head: -14, cape: 58, sash: 52 }, o, { n: g, f: [950, 232], feet: { n: [812, y(812) - 19], f: [914, y(914) - 19] } }), bb = R.bbox('hand_f'), h = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2];
  T.dag(C, h, 20, 80, { k: 0.9 }); PV.halo(C, [g[0] - 20, g[1] - 50], 150, 0.6, '#7c84ff'); K.lit(C, () => R.draw(), { dx: -5, dy: -4, rim: lit }); T.steel(C, g, a, Lb + 24, { w: 9, k: 0.95 }); R.top(['hand_n', 'hand_f']);
  C.raw(`<path d="M${U.L2(g, tip, 0.4)}L${tip}" stroke="#a8b4ff" stroke-width="20" stroke-linecap="round" opacity="0.55" filter="url(#soft)"/>`); for (const [d, s] of [[0.62, 0.2], [0.86, 0.28]]) T.elmo(C, U.L2(g, tip, d), -100, s, { seed: 5 + d * 10, n: 5 });
  const t2 = [g[0] + Math.cos(a * U.D2) * (Lb + 20), g[1] + Math.sin(a * U.D2) * (Lb + 20)]; T.elmo(C, t2, -98, 0.86, { seed: 4 }); T.elmo(C, G.Y(0.055), -96, 1.05, { seed: 7 }); T.elmo(C, G.Y(0.95), -84, 1.05, { seed: 9 }); T.elmo(C, G.M(-0.01), -90, 0.9, { seed: 12 }); T.rain(C); return C.svg(); };
