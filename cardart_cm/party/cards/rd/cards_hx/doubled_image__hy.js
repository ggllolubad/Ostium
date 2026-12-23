'use strict';
// Twin Panels (doubled_image; hx-M 2026-12-22). A dressing room in the morning, a folding mirror of two tall panels open on its boards. She holds the panels apart -> in each glass stands a cold bright image of the duelist, one left, one right -> the foe's cleaver goes into the left one and the pane breaks -> he himself stands between them, rapier up, untouched.
// Anchor: the cleaver in the breaking image. Layers: room -> her -> panels, ripples -> right image -> him -> left image -> foe, cleaver -> cracks, splinters.
const K = require('../r2kit'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), HU = require('../parts_hxu'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), J = require('../parts_hx4'), Z5 = require('../parts_hx5'), Z6 = require('../parts_hx6'), Z = require('../parts_hx7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('doubled_image', { land: [320, 330] }), lit = '#fff0d0'; Z.dressRoom(C);
  const oh = { at: [1034, 402], scale: 0.84, mirror: true, hide: ['pin', 'poppet', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] }, H = U.fit(C, 'hexweaver', { torso: 6, head: 0, skirt: 22 }, oh, { n: [902, 322], feet: { n: [996, 548], f: [1076, 550] } }); Z6.shade(C, 1034, 566, 100, 11, 0.6); J.litClean(C, H, { dx: 7, dy: 4, rim: lit }); require('../parts_hxz').farArm(C, [986, 270], [952, 424], [900, 404], 0.84); Z6.overArm(C, H); const hN = H.J('hand_n'), aN = U.ang(H.J('forearm_n'), hN);
  const s = 0.76, img = (x, m, gn, a, wrap = fn => fn()) => { const o = { at: [x, 366], scale: s, mirror: m < 0, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 4, head: 2, cape: 20 }, o, { n: gn, f: [x - m * 14, 336], feet: { n: [x + m * 60, 570], f: [x - m * 66, 540] } }); Z.asImage(C, () => wrap(() => { R.draw(); U.rapier(C, gn, a, 150, { k: 0.95 }); R.top(['hand_n']); })); return R; };
  // two reflections of him, each whole inside its glass; the struck pane has broken across, its halves no longer meet
  const hit = [312, 288], cut = [[190, 312], [236, 304], [262, 300], [288, 292], [312, 288], [340, 276], [362, 282], [392, 262], [430, 270], [540, 246]];
  Z.mirrorLeaf(C, [[545, 76], [236, 44], [236, 572], [545, 520]], () => { img(376, -1, [290, 214], -90, fn => { Z6.clip(C, Z6.PL([...cut.map(p => [p[0], p[1] + 5]), [560, 640], [150, 640]]), fn); C.raw('<g transform="translate(-12,-8) rotate(-2.4 300 298)">'); Z6.clip(C, Z6.PL([...cut.map(p => [p[0], p[1] - 4]), [560, -20], [150, -20]]), fn); C.raw('</g>'); }); Z.breakLines(C, hit, [[-14, 240], [168, 60], [-60, 190], [-96, 130], [28, 170], [58, 200], [96, 230], [128, 120]]); });
  Z.mirrorLeaf(C, [[545, 76], [854, 44], [854, 572], [545, 520]], () => img(728, 1, [812, 208], -88));
    HS.edgeHold(C, [900, 404], [869, 404], 180, 0.56); HS.edgeHold(C, hN, [869, hN[1] - 4], 180, 0.56, aN, () => {}, { h: 13 });
  { const g = [452, 296], o = { at: [538, 352], scale: 0.8, mirror: true, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 0, head: 4, cape: 6 }, o, { n: g, f: [466, 318], feet: { n: [496, 570], f: [580, 570] } }); Z6.shade(C, 540, 596, 100, 10, 0.75); K.lit(C, () => R.draw(), { dx: 5, dy: 4, rim: lit }); U.rapier(C, g, -84, 236, { k: 1.05 }); R.top(['hand_f']); R.top(['hand_n']); }
  Z6.shade(C, 88, 596, 124, 12, 0.7); const M = Y.foe(C, [[82, 594], [82, 500], [86, 404], [98, 324], [114, 280]], 0.88, 1, { L: [40, 100], lit, eyes: 'wide', seed: 5, rimW: 3.8, alw: 3.4, head: 4 });
  M.arm([74, 356], [30, 432], [52, 506], 'fist');
  M.arm([122, 346], [196, 410], [240, 334], null); { const w = [240, 330], u = [0.34, -0.94]; HR.darkSteel(C, () => require('../parts_hx').steelCleaver(C, w, u, -1, 1.0)); M.grip([w[0] - u[0] * 12, w[1] - u[1] * 12], -70); }
  for (const [x, y, an, l, w] of [[356, 250, -34, 54, 9], [384, 290, -6, 62, 11], [372, 330, 26, 50, 9], [342, 210, -62, 44, 8], [404, 366, 44, 36, 7], [336, 362, 76, 46, 8], [300, 384, 100, 36, 7]]) Z5.splinter(C, [x, y], an, l, w, { seed: x % 17, lw: 3 });
  HS.knock(C, hit, -70, 80, { n: 5, R: 10, l: 34, w: 5 });
  return C.svg();
};
