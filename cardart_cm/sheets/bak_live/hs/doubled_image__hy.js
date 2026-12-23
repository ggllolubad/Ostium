'use strict';
// Twin Panels (doubled_image; hx-M 2026-12-22). A dressing room in the morning, a folding mirror of two tall panels open on its boards. She holds the panels apart -> out of each glass steps a cold bright image of the duelist, one left, one right, a foot still in the glass -> the foe's cleaver goes clean through the left one and it breaks like a pane -> he himself stands between them, rapier up, untouched.
// Anchor: the cleaver in the breaking image. Layers: room -> her -> panels, ripples -> right image -> him -> left image -> foe, cleaver -> cracks, splinters.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), J = require('../parts_hx4'), Z5 = require('../parts_hx5'), Z6 = require('../parts_hx6'), Z = require('../parts_hx7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('doubled_image', { land: [320, 330] }), lit = '#fff0d0'; Z.dressRoom(C);
  const oh = { at: [1034, 402], scale: 0.84, mirror: true, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] }, H = U.fit(C, 'hexweaver', { torso: 6, head: 0, skirt: 22 }, oh, { n: [880, 330], feet: { n: [996, 548], f: [1076, 550] } }); Z6.shade(C, 1034, 566, 100, 11, 0.6); J.litClean(C, H, { dx: 7, dy: 4, rim: lit }); Z6.farArm(C, [986, 270], [952, 424], [900, 404], 0.84); Z6.overArm(C, H);
  Z.mirrorLeaf(C, [[545, 76], [236, 44], [236, 572], [545, 520]], P => Z.ripple(C, P(0.62, 0.52), [150, 190, 226])); Z.mirrorLeaf(C, [[545, 76], [854, 44], [854, 572], [545, 520]], P => Z.ripple(C, P(0.6, 0.52), [150, 190, 226]));
  Z.edgeGrip(C, [900, 404], [867, 404], 180, 0.6); Z6.clean(C, () => H.top(['hand_n']));
  const s = 0.76, img = (x, m, gn, a, wrap = fn => fn()) => { const o = { at: [x, 366], scale: s, mirror: m < 0, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 4, head: 2, cape: 20 }, o, { n: gn, f: [x - m * 14, 336], feet: { n: [x + m * 74, 570], f: [x - m * 66, 494] } }); Z6.shade(C, x + m * 66, 592, 60, 9, 0.5); Z.asImage(C, () => wrap(() => { R.draw(); U.rapier(C, gn, a, 168, { k: 0.95 }); R.top(['hand_n']); })); return R; };
  img(742, 1, [842, 200], -86);
  // the struck one, in two pieces: the break runs across it where the cleaver went through
  const cut = [[190, 300], [236, 294], [262, 304], [288, 290], [312, 300], [340, 284], [362, 294], [392, 276], [430, 286], [520, 270]];
  img(318, -1, [218, 200], -94, fn => { Z6.clip(C, Z6.PL([...cut.map(p => [p[0], p[1] + 9]), [520, 640], [150, 640]]), fn); C.raw('<g transform="translate(-9,-9) rotate(-2.4 300 298)">'); Z6.clip(C, Z6.PL([...cut.map(p => [p[0], p[1] - 6]), [520, -20], [150, -20]]), fn); C.raw('</g>'); });
  { const g = [452, 296], o = { at: [538, 352], scale: 0.8, mirror: true, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 0, head: 4, cape: 6 }, o, { n: g, f: [466, 318], feet: { n: [496, 570], f: [580, 570] } }); Z6.shade(C, 540, 596, 100, 10, 0.75); K.lit(C, () => R.draw(), { dx: 5, dy: 4, rim: lit }); U.rapier(C, g, -84, 236, { k: 1.05 }); R.top(['hand_f']); R.top(['hand_n']); }
  Z6.shade(C, 88, 596, 124, 12, 0.7); const M = Y.foe(C, [[82, 594], [82, 500], [86, 404], [98, 324], [114, 280]], 0.88, 1, { L: [40, 100], lit, eyes: 'wide', seed: 5, rimW: 3.8, alw: 3.4, head: 4 });
  M.arm([74, 356], [30, 432], [52, 506], 'fist');
  Z.breakLines(C, [306, 298], [[-60, 92], [-28, 70], [24, 84], [58, 110], [112, 96], [150, 74], [206, 60]]);
  M.cleaver([122, 346], [196, 400], [252, 316], -9, 1, 1.12);
  for (const [x, y, an, l, w] of [[392, 262, -24, 58, 9], [420, 296, 4, 70, 11], [404, 338, 28, 52, 9], [372, 222, -52, 44, 8], [446, 352, 40, 40, 7], [360, 376, 66, 46, 8], [272, 244, -118, 40, 7], [254, 372, 112, 38, 7]]) Z5.splinter(C, [x, y], an, l, w, { seed: x % 17, lw: 3 });
  return C.svg();
};
