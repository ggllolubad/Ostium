'use strict';
// Torch the Rafters (urgent2 2026-12-22). Night, under an open market hall: posts and a great roof, no walls, the square all round it. He is in here with them, close to us at the left -> he has flung his torch up into the roof (it sticks in the tie-beam, still burning) -> the burning roof comes
// down between him and the three armed foes who were coming at him: beams first, a wall of fire. Anchor: the falling beams. Layers: square, hall -> foes -> roof fire -> beams -> sparks -> him.
const K = require('../r2kit'), T9 = require('../parts_pvt'), A = require('../parts_pv'), S = require('../parts_pvs'), G = S.G, YB = S.crackBeam(), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_torch_the_rafters', { land: [560, 200] }), L = [540, 230], lit = '#ffc070', H = Y.marketHall(C, { v: [600, 330] }), P = H.c.P;
  H.rafters(2.2, 7); for (const x of [-3.4, 3.4]) H.c.rod([x, 2.8, 1.5], [x, 2.8, 7.4], 0.16, '#7a5238'); H.c.rod([0, 4.6, 1.5], [0, 4.6, 7.4], 0.15, '#7a5238'); for (const z of [6.4, 4.9]) { H.truss(z); H.post(-2.3, z); H.post(2.3, z); H.post(0, z); } A.halo(C, [560, 150], 420, 0.8, '#ff9a40');
  const F = (s, k, o) => Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'wide', rimW: 3.4 }, o));
  { const M = F([[1066, 484], [1066, 420], [1062, 358], [1048, 304], [1036, 274]], 0.46, { seed: 7, head: 4 }); M.axe([1070, 312], [1092, 352], [1072, 392], 108, 54, 42, 1, 46); M.arm([1044, 316], [1018, 356], [1003, 390], 'open', true); }
  { const M = F([[926, 512], [926, 440], [920, 370], [904, 306], [890, 270]], 0.52, { seed: 4, head: 6 }); M.cleaver([934, 314], [976, 280], [956, 216], -92, 1, 1.05); M.arm([898, 326], [872, 392], [916, 398], 'fist'); }
  H.truss(3.5);
  { const M = F([[750, 580], [756, 488], [756, 400], [752, 320], [742, 276]], 0.64, { seed: 5, head: -14 }); M.sword([778, 332], [822, 384], [826, 446], 76, 128, 9); M.arm([736, 334], [698, 396], [740, 440], 'open', true); }
  // the roof going up
  A.blaze(C, [520, 120], 190, 190, 22, { seed: 6, char: false }); A.blaze(C, [330, 80], 130, 120, 12, { seed: 8, char: false }); A.blaze(C, [720, 90], 120, 110, 11, { seed: 3, char: false });
  YB.fireBeam(C, [636, -40], [652, 186], 38, { seed: 7, H: 80, n: 12 }); YB.fireBeam(C, [560, -20], [630, 420], 50, { seed: 4, H: 96, n: 15 }); YB.fireBeam(C, [500, 210], [556, 570], 46, { seed: 9, H: 90, n: 13 });
  A.blaze(C, [560, 590], 170, 110, 16, { seed: 5 }); Y.sparksUp(C, [380, 760, 40, 560], 46);
  // the torch, end over end on its way up to the roof: the way it has come from his open hand is a thin bright line
  A.arcStreak(C, [[404, 352], [402, 326], [403, 302]], 3, 12, { col: '#ffd9a0', op: 0.6 }); require('../parts_fxe').stickTorch(C, [404, 292], [454, 172], 19, { dark: 0.85, fire: 92, lean: -0.1 });
  const s = 1.16, o = { at: [190, 520], scale: s, lit: { dx: 7, dy: 2, rim: '#ffb860' } }; G.man(C, { torso: -4, head: -10, thigh_f: -10, thigh_n: 10 }, o, { f: { to: [388, 372], hand: 'open', turn: 6 }, n: { to: [112, 484], hand: 'fist', grip: 20, elbow: 1 } }).put();
  return C.svg();
};
