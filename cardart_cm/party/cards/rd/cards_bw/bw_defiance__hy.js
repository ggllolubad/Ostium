'use strict';
// Drawn Sword (redrawn 2026-12-23 with a place of its own). First light in a watch-tower whose roof and one wall have fallen. Two foes climb in over the breach -> he has set his door against the wall behind him and drawn his sword: the empty scabbard is still in his other hand, the blade up between him and them, the sun on it -> cut about, bleeding from old and new wounds, he stands his ground.
// Anchor: his fist on the grip. Layers: sky, plain, tower -> foes in the breach -> door -> scabbard, him -> sword -> fist.
const K = require('../r2kit'), W = require('../parts_bw'), B = require('../parts_bw3'), B5 = require('../parts_bw5'), Q = require('../parts_or4'), G = require('../parts_dub'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_defiance', { land: [760, 190] }), T = G.brokenTower(C), lit = '#ffd8a0';
  for (const [x, z, y, arm] of [[3.08, 3.9, 0, 'axe'], [1.9, 3.5, 0, 'sword']]) { const p = T.P(x, y, z), H = T.s(z) * 1.8, k = H / 690, M = G.foe(C, p, H, -1, { L: T.sun, lit, eyes: 'wide', seed: 4, head: -4, w: [130, 104, 88, 82, 42] }), q = (a, b) => [p[0] + a * k, p[1] - b * k];
    if (arm === 'axe') Q.foeAxe(C, M, q(36, 470), q(140, 420), q(176, 540), k, -74, 120 * k, { W: 60 * k * 1.5, sd: -1, back: 120 * k, rim: lit }); else M.sword(q(-40, 440), q(-138, 372), q(-168, 470), -104, 270 * k, 12 * k); }
  T.stones([[2.05, 2.05, 0.5, 0.26, 0.34, 24], [1.72, 1.72, 0.46, 0.24, 0.32, -14], [1.98, 1.66, 0.3, 0.2, 0.26, 40, 0.0]]);
  B5.hisDoor(C, [[34, 214], [172, 226], [196, 604], [40, 622]], { edge: 'r', th: [18, -8], lx: 1, seed: 4 });
  const g = [596, 232], a = -39, R = W.him(C, { torso: -4, head: -2 }, { at: [330, 508], scale: 1.08, lit: { dx: -5, dy: 4, rim: lit } }, { n: { to: g, len: 1.45, bend: 1, grip: a }, f: { to: [520, 432], len: 1.4, bend: 1, grip: a } });
  G.scabbard(C, [580, 374], 139, 330); C.raw('<g filter="url(#fig)">'); B.longSword(C, [g[0] + 5, g[1] + 8], a, 272, { w: 17 }); C.raw('</g>');
  G.crisp(C, () => R.draw()); B.longSword(C, [g[0] + 5, g[1] + 8], a, 272, { w: 17 }); R.top('n', ['hand']);
  return C.svg();
};
