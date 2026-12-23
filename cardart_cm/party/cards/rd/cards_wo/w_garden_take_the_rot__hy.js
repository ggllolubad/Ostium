'use strict';
// Uproot (WE, 2026-12-23). The yard at the foot of the garden, the door of the root cellar, the steps up. The rot had rooted in the Billman's back -> the Alchemist has torn the whole root net off him, the last threads still hang on his coat -> and flings it on over a foe's raised axe arm -> it closes round forearm, haft and axe and goes on growing, green at its tips.
// Anchor: the roots round arm and axe. Layers: yard -> Billman -> roots from his back -> foe, axe -> Alchemist -> roots from his fists to the arm -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), Z = require('../parts_al6'), A5 = require('../parts_al5'), G = require('../parts_wo1'), H = require('../parts_wo2'), J = require('../parts_wo5'), { hy } = K;
module.exports = () => { const C = hy.card('w_garden_take_the_rot', { land: [800, 230], course: 'toxin' }), lit = '#e8eca8';
  const c = J.cellarYard(C, { v: [560, 236], door: -0.7, st: [1.5, 4.5], eyes: [[-3.4, 2.5, 5.4, 0.16, 0.4], [0.7, 2.55, 5.4, 0.16, 0.2]] });
  J.turnipBasket(C, c.P(-2.6, 0, 4.7), 40); J.turnipBasket(C, c.P(0.75, 0, 4.8), 38, { seed: 7 });
  // the Billman, upright on his bill, his back to us and to the pull
  const b = BM.bill(C, [96, 600], [122, 62], { side: -1, k: 0.86, hk: 1.3 }), P = BM.man(C, { at: [222, 366], scale: 0.86, mirror: true, pose: { torso: 2, head: -4 }, feet: { n: [262, 568], f: [150, 568] }, bill: b, n: 0.5, f: 0.64, lit, dx: 5 }); G.shade(C, 210, 596, 150, 12, 0.6); P.putWith(b);
  // the foe, axe up
  const el = [806, 268], wr = [786, 172]; const M = A5.foeTall(C, [934, 602], 490, { k: 0.8, face: -1, bend: [0, 2, 8, 16, 24], head: 2, L: [640, 240], lit, glow: 0.18, eyes: 'wide', seed: 6, armF: [[1030, 330], [1074, 262], { hand: 'open' }] });
  H.armed(C, M, M.at(24.6, 0.3), el, wr, 0.84, -92, { kind: 'axe', L: 100, back: 66, W: 76, side: -1 });
  // the roots, from his back to the Alchemist's hands
  const g1 = [612, 236], g2 = [640, 292], back = [[286, 214], [300, 250], [304, 290], [300, 330], [292, 366]];
  back.forEach((p, i) => { const e = i % 2 ? g1 : g2; J.root5(C, [p, [p[0] + 70, p[1] + 26 + i * 8], [430, 300 + i * 13], [540, 292 + i * 4 - (i % 2) * 30], e], 15, 12, { seed: i + 3, n: 9, l: 34 }); for (let k = 0; k < 4; k++) { const a = (150 + k * 32 + i * 9) * G.D2, l = 26 + (k * 7 + i * 5) % 18; J.root5(C, [p, [p[0] + Math.cos(a) * l * 0.5, p[1] + Math.sin(a) * l * 0.5 + 3], [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]], 6.4, 2, { seed: i * 5 + k, n: 1, l: 10, ink: 2.4 }); } });
  J.root5(C, [[372, 262], [420, 330], [470, 352], [560, 300]], 8, 7, { seed: 31, n: 6, l: 26 }); J.root5(C, [[380, 380], [440, 340], [500, 260], [590, 250]], 8, 7, { seed: 37, n: 6, l: 26 });
  // the Alchemist, flinging
  const R = Z.al(C, { torso: 14, head: 0, thigh_n: 26, shin_n: 10, thigh_f: -26, shin_f: 16 }, { foot: [470, 598], scale: 0.86, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: g2, hand: 'fist', grip: -20 }, f: { to: g1, hand: 'fist', grip: -30, front: true } });
  R.put();
  return C.svg(); void PV; void c; };
