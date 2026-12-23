'use strict';
// Bravado (batch du-F, 2026-12-22). A vaulted cellar of great oak tuns by one lantern. He is finishing his wine: head right back, goblet tipped -> a foe has come up on him from the side with a cleaver -> he has put his rapier up over his shoulder without lowering the cup, and the cleaver has stopped on it, edge to edge.
// Anchor: the crossing of the two blades under the lantern. Layers: cellar -> foe -> blade, cleaver -> him -> goblet.
const K = require('../r2kit'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), T3 = require('../parts_du3'), D9 = require('../parts_du9'), { hy } = K;
module.exports = () => { const C = hy.card('du_drink_and_dance', { land: [700, 190] }), L = [560, 66], lit = '#ffd08a'; T.tunCellar(C, { L });
  const M = Y.foe(C, [[1040, 690], [1040, 570], [1036, 446], [1026, 330], [1016, 268]], 1.12, -1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4.4, glow: 0.2 });
  M.arm([1050, 390], [1096, 470], [1070, 560], 'fist');
  const o = { at: [392, 556], scale: 1.16, mirror: true, hide: ['rapier', 'dagger', 'head'] }, pose = () => ({ torso: -14, head: -26, cape: 12, sash: 16 }), feet = { n: [330, 860], f: [480, 860] }, g = [622, 336], a = -37, nk = U.fit(C, 'duelist', pose(), o, { feet }).J('head'), hp = [nk[0] - 4, nk[1] + 2];
  // head back at 45 degrees, the cup's lower rim on his lip, his nose in it; the fist is solved to the cup's stem
  const tilt = 44, hk = 1.22, at = T.headAt(hp, hk, tilt), lip = at(-46, -35), ca = 50, u = [Math.cos(ca * U.D2), Math.sin(ca * U.D2)], n = [-u[1], u[0]], k = 0.62, mid = [lip[0] - n[0] * 45 * k - u[0] * 4, lip[1] - n[1] * 45 * k - u[1] * 4], cg = [mid[0] - u[0] * 128 * k, mid[1] - u[1] * 128 * k];
  const R = U.fit(C, 'duelist', pose(), o, { n: cg, f: g, feet, flip: 'f' }), R1 = U.fit(C, 'duelist', pose(), { ...o, hide: [...o.hide, 'upperarm_f', 'forearm_f', 'hand_f'] }, { n: cg, feet }), bb = R.bbox('hand_f'), h = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2];
  T.steel(C, h, a, 214, { w: 12, k: 1.5, part: 'blade' }); M.cleaver([1000, 396], [896, 384], [812, 236], 180, -1, 1.0); T.steel(C, h, a, 100, { k: 1.5, part: 'hilt' });
  K.lit(C, () => R1.draw(), { dx: 5, dy: -4, rim: lit }); T3.goblet(C, cg, ca, k); B2.rigged(C, () => D9.profileHead9(C, hp, hk, tilt, { lit, tipQ: [566, 370] }), { lit, k: 1.1, wob: 2 }); { const sh = R.J('upperarm_f'), el = R.J('forearm_f'), wr = R.J('hand_f'); D9.under(C, R1, ['torso', 'pelvis', 'upperarm_n'], () => D9.coatSleeve(C, sh, el, U.L2(wr, h, 0.15), { k: 1.12, lit })); R.top(['hand_f']); } T.clipIn(C, 'M300,250H640V446H300Z', () => R.top(['torso']));
  U.blood(C, at(-43, -31), 58, 3.4, 5, { col: '#6a1424', drift: 4 }); U.blood(C, at(-36, -22), 34, 2.6, 8, { col: '#6a1424', drift: 2 });
 T.rimArm(C, R, ['upperarm_n', 'forearm_n', 'hand_n'], { col: '#ffd08a' }); return C.svg(); };
