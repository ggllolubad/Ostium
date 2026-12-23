'use strict';
// Mirrored Cowl (mirror_skin; hx-M 2026-12-22). The tiled court of an old bath house, sun from the left. Bulwark and duelist stand back to back, each under a cowl of small mirrors laid like roof tiles -> the foe's axe comes down on the bulwark's shoulder and skids off in sparks, and in the plates where it struck the foe meets its own eyes -> at the right she draws the cowl shut round the duelist's shoulder, both fists on its hem.
// Anchor: the two mirrored cowls. Layers: court -> duelist, his cowl -> bulwark, his cowl -> foe, axe -> her, the last plate.
const K = require('../r2kit'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), HU = require('../parts_hxu'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), Z6 = require('../parts_hx6'), Y = require('../parts_x2'), O = require('../parts_or2'), J = require('../parts_hx4'), Z = require('../parts_hx7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('mirror_skin', { land: [360, 250] }), lit = '#f4fff0'; Z.bathCourt(C);
  const R = U.fit(C, 'hexweaver', { torso: 8, head: 0, skirt: 29 }, { at: [992, 452], scale: 1.06, mirror: true, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f', 'hand_n'] }, { n: [806, 330], f: [800, 262] }); J.litClean(C, R, { dx: 7, dy: 4, rim: lit }); Z6.farArm(C, [932, 290], [876, 380], [806, 270], 1.06); Z6.overArm(C, R);
  const hl = [756, 392];
  const D = U.fit(C, 'duelist', { torso: 2, head: 2, cape: 0 }, { at: [646, 440], scale: 1.0, hide: ['rapier', 'dagger'] }, { n: hl, f: [hl[0] + 6, hl[1] - 26] }); K.lit(C, () => D.draw(), { dx: -5, dy: 4, rim: lit });
  U.rapier(C, hl, 86, 300, { k: 1.25 }); D.top(['hand_f']); D.top(['hand_n']);
  Z.mirrorCape(C, [[774, 236], [722, 234], [676, 240], [634, 226], [606, 196]], [[810, 340], [716, 348], [640, 354], [584, 330], [556, 284]], 4, 7, { seed: 4 });
  Z.mirrorCape(C, [[700, 116], [672, 136], [654, 168], [656, 204], [690, 232]], [[668, 100], [622, 112], [592, 150], [588, 200], [612, 246]], 3, 5, { seed: 9 });
  const g1 = [350, 356], g2 = [344, 396];
  const B = W.him(C, { torso: 0, head: 2 }, { at: [452, 440], scale: 0.96, mirror: true, hide: ['bedroll'], lit: { dx: -6, dy: 5, rim: lit } }, { n: { to: g1, len: 1.3, bend: -1, grip: 98, mace: true }, f: { to: g2, len: 1.35, bend: -1, grip: 98 } }); B.draw();
  const hit = [340, 296], see = {}; for (const k of ['0,0', '1,-1', '1,0', '2,0', '1,1', '2,1', '0,1']) see[k] = (c, w) => Z.smallFoe(C, [c[0], c[1] - w * 0.1], w * 0.5, 1);
  Z.mirrorCape(C, [[350, 232], [392, 250], [438, 248], [478, 228]], [[316, 312], [362, 364], [440, 380], [522, 356], [562, 262]], 3, 5, { seed: 6, see });
  const M = Y.foe(C, [[78, 660], [82, 540], [90, 430], [104, 340], [122, 292]], 0.98, 1, { L: [380, -100], lit, eyes: 'wide', seed: 5, head: 2, rimW: 4, alw: 3.4 });
  // both sleeves, then the axe, then both fists over its haft
  M.arm([164, 372], [214, 462], [222, 384], null); M.arm([80, 384], [112, 500], [172, 446], null); { const u = [Math.cos(-52 * U.D2), Math.sin(-52 * U.D2)], g = [222, 384], q = t => [g[0] + u[0] * t, g[1] + u[1] * t]; W.battleAxe(C, q(-118), q(146), { sd: 1, W: 62 }); M.grip(q(0), -52); M.grip(q(-66), -52); }
  PV.halo(C, hit, 40, 0.8, '#ffffff'); Z.glassChips(C, hit, [-70, 120], 13, 92);
  Z6.clean(C, () => R.top(['forearm_n'])); C.raw(`<path d="M112,388L156,380L166,452L128,452Z" fill="#0c0807"/>`); const hN = R.J('hand_n'), wF = [806, 266]; HR.gripBack(C, hN, [787, 322], 184, 0.6); HR.gripBack(C, wF, [787, 272], 176, 0.6);
  Z.mirrorCape(C, [[774, 236], [722, 234], [676, 240], [634, 226], [606, 196]], [[810, 340], [716, 348], [640, 354], [584, 330], [556, 284]], 4, 7, { seed: 4 }); HR.fingersOver(C, [787, 322], 184, 0.6, { len: [30, 36, 35, 28] }); HR.fingersOver(C, [787, 272], 176, 0.6, { len: [30, 36, 35, 28] }); HR.wraps(C, hN, U.ang(R.J('forearm_n'), hN), 16); HR.wraps(C, wF, U.ang([876, 380], wF), 16);
  Z.glint(C, [492, 262], 48); Z.glint(C, [622, 130], 40, 20); Z.glint(C, [740, 284], 36, 8);
  PV.flipCard(C);
  return C.svg();
};
