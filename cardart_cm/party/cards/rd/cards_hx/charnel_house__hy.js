'use strict';
// Charnel House (hx-N 2026-12-22). A churchyard at dusk. The bone house stands open, and by its one lamp the skulls are seen stacked in courses from the floor to the roof -> a green breath creeps out of the door over the sill -> three armed foes stand before it, one with a boot already over the sill, and the sickness has come out on them in green sores.
// Anchor: the wall of skulls. Layers: sky, yews -> bone house, skulls, lamp -> foe on the sill -> graves -> two foes -> green breath.
const K = require('../r2kit'), PV = require('../parts_pv'), Y = require('../parts_x2'), J = require('../parts_hx4'), Z = require('../parts_hx6'), A3 = require('../parts_al3'), A = require('../parts_al'), N = require('../parts_hx9'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('charnel_house', { land: [560, 330] }); N.boneYard(C); require('../parts_hxu').skullWall(C, [392, 728, 236, 500], [560, 210]);
  const o = { L: [560, 200], lit: '#c4e868', eyes: 'wide', rimW: 4, alw: 3.6 }, foe = (x, y, k, face, seed, head, lean, fn) => { const s = -face, q = (u, v) => [x + u * k * s, y - v * k], M = Y.foe(C, [[x, y], [x + 1, y - 122 * k], [x - lean * 0.4 * s, y - 240 * k], [x - (8 + lean) * s, y - 340 * k], [x - (28 + lean) * s, y - 408 * k]], k, face, { ...o, seed, head }); fn(M, q); return M; };
  foe(622, 516, 0.62, -1, 7, 4, 6, (M, q) => { M.arm(q(50, 314), q(124, 236), q(120, 128), 'open', true); N.sickEdge(C, M, [[21, 0.3, 13], [14, -0.35, 16], [7, 0.4, 12]], 3); M.sword(q(-50, 312), q(-126, 236), q(-186, 262), 150, 88, 8); });
  for (const [x, y, w, h, l, s] of [[330, 560, 62, 96, -7, 3], [806, 574, 58, 84, 9, 5]]) PV.headstone(C, [x, y], w, h, { lean: l, mark: false, seed: s, col: [92, 100, 98] });
  foe(170, 588, 0.78, 1, 5, 2, 8, (M, q) => { M.arm(q(50, 312), q(118, 214), q(96, 112), 'open'); N.sickEdge(C, M, [[22, 0.5, 15], [15, 0.1, 20], [8, 0.55, 15], [19, -0.6, 11]], 5); M.cleaver(q(-54, 316), q(-138, 250), q(-176, 350), -64, 1, 1); });
  foe(958, 592, 0.8, -1, 9, 6, -2, (M, q) => { M.axe(q(48, 312), q(122, 232), q(128, 126), 98, 72, 58, 1, 86); N.sickEdge(C, M, [[21, 0.5, 16], [13, -0.2, 19], [7, 0.4, 14]], 8); J.up(C, M, q(-54, 312), q(-158, 250), q(-182, 352), true); });
  A3.gasMass(C, [A.ribD([[640, 500], [520, 516], [390, 548], [300, 566]], [4, 12, 15, 3], 40, 0.3, 4), A.ribD([[500, 504], [640, 530], [760, 556], [860, 566]], [4, 10, 13, 3], 40, 0.3, 6)], { body: '#a0c45c', shade: '#64803c', lite: '#e8ffa0', tear: 26, thin: 0.42, op: 0.55, seed: 5 });
  return C.svg();
};
