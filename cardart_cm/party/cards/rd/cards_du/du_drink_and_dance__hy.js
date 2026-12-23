'use strict';
// Bravado (batch du-F, 2026-12-22). A vaulted cellar of great oak tuns by one lantern. He is finishing his wine: head right back, goblet tipped -> a foe has come up on him from the side with a cleaver -> he has put his rapier up over his shoulder without lowering the cup, and the cleaver has stopped on it, edge to edge.
// Anchor: the crossing of the two blades under the lantern. Layers: cellar -> foe -> blade, cleaver -> him -> goblet.
const K = require('../r2kit'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), T3 = require('../parts_du3'), D9 = require('../parts_du9'), B4 = require('../parts_bm4'), H8 = require('../parts_du8'), LV = require('../parts_lvd'), { hy } = K;
module.exports = () => { const C = hy.card('du_drink_and_dance', { land: [700, 190] }), L = [560, 66], lit = '#ffd08a'; T.tunCellar(C, { L });
  const M = Y.foe(C, [[1040, 690], [1040, 570], [1036, 446], [1026, 330], [1016, 268]], 1.12, -1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4.4, glow: 0.2 });
  M.arm([1050, 390], [1096, 470], [1070, 560], 'fist');
  const o = { at: [392, 556], scale: 1.16, mirror: true, hide: ['rapier', 'dagger'] }, pose = () => ({ torso: -14, head: -34, hair_queue: 44, cape: 12, sash: 16 }), feet = { n: [330, 860], f: [480, 860] }, g = [622, 336], a = -37, R0 = U.fit(C, 'duelist', pose(), o, { feet });
  // head back at 45 degrees, the cup's lower rim on his lip, his nose in it; the fist is solved to the cup's stem
  const lip = LV.headP(R0, 0.35, 0.24), ca = 50, u = [Math.cos(ca * U.D2), Math.sin(ca * U.D2)], n = [-u[1], u[0]], k = 0.62, mid = [lip[0] - n[0] * 45 * k - u[0] * 4, lip[1] - n[1] * 45 * k - u[1] * 4], cg = [mid[0] - u[0] * 128 * k, mid[1] - u[1] * 128 * k];
  const R = U.fit(C, 'duelist', pose(), o, { n: cg, f: g, aimF: a, feet, flip: 'f' }), R1 = U.fit(C, 'duelist', pose(), { ...o, hide: [...o.hide, 'upperarm_f', 'forearm_f', 'hand_f'] }, { n: cg, feet }), bb = R.bbox('hand_f'), h = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2];

  K.lit(C, () => R1.draw(), { dx: -4, dy: 5, rim: lit }); T3.goblet(C, cg, ca, k); { const m = [cg[0] + u[0] * 127 * k, cg[1] + u[1] * 127 * k], P = (x, y) => [m[0] + u[0] * x + n[0] * y, m[1] + u[1] * x + n[1] * y].join(','); B4.inside(C, `M${P(0, -90)}L${P(200, -90)}L${P(200, 90)}L${P(0, 90)}Z`, () => K.lit(C, () => H8.foreLight(C, R1, 'n', ['head']), { dx: 0, dy: 0 })); } D9.under(C, R1, ['torso', 'pelvis', 'upperarm_n', 'head'], () => K.lit(C, () => R.top(['upperarm_f', 'forearm_f', 'hand_f']), { dx: -3, dy: 4, rim: lit }));
  T.steel(C, h, a, 214, { w: 12, k: 1.3 }); M.cleaver([1000, 396], [896, 384], [812, 236], 180, -1, 1.0); K.lit(C, () => require('../parts_du8').foreLight(C, R, 'f', ['hand_f']), { dx: 0, dy: 0 });
  { const p = LV.headP(R0, 0.37, 0.33), q = LV.headP(R0, 0.31, 0.4); U.blood(C, p, 54, 3.4, 5, { col: '#6a1424', drift: 4 }); U.blood(C, q, 32, 2.6, 8, { col: '#6a1424', drift: 2 }); }
 T.rimArm(C, R, ['upperarm_n', 'forearm_n', 'hand_n'], { col: '#ffd08a' }); return C.svg(); };
