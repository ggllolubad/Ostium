'use strict';
// Torch the Rafters (urgent2 2026-12-22). Night, under an open market hall: posts and a great roof, no walls, the square all round it. He is in here with them, close to us at the left -> he has flung his torch up into the roof (it sticks in the tie-beam, still burning) -> the burning roof comes
// down between him and the three armed foes who were coming at him: beams first, a wall of fire. Anchor: the falling beams. Layers: square, hall -> foes -> roof fire -> beams -> sparks -> him.
const K = require('../r2kit'), A = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_torch_the_rafters', { land: [560, 200] }), L = [540, 230], lit = '#ffc070', H = Y.marketHall(C, { v: [600, 330] }), P = H.c.P;
  H.rafters(2.2, 7); for (const z of [6.4, 4.9]) { H.truss(z); H.post(-2.3, z); H.post(2.3, z); H.post(0, z); } A.halo(C, [560, 150], 420, 0.8, '#ff9a40');
  const F = (s, k, o) => Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'wide', rimW: 3.4 }, o));
  { const M = F([[1062, 484], [1062, 420], [1056, 358], [1040, 304], [1026, 274]], 0.46, { seed: 7, head: 4 }); M.axe([1070, 312], [1092, 352], [1072, 392], 108, 54, 42, 1, 46); M.arm([1036, 314], [1000, 342], [976, 372], 'open', true); }
  { const M = F([[908, 512], [906, 440], [896, 370], [876, 306], [858, 270]], 0.52, { seed: 4, head: 6 }); M.cleaver([914, 312], [950, 276], [930, 222], -104, -1, 1.1); M.arm([870, 316], [830, 356], [806, 316], 'open', true); }
  H.truss(3.5);
  { const M = F([[752, 580], [758, 488], [758, 400], [754, 320], [742, 276]], 0.64, { seed: 5, head: -14 }); M.sword([780, 332], [836, 376], [866, 440], 62, 128, 9); M.arm([734, 334], [684, 366], [676, 288], 'open', true); }
  // the roof going up
  A.blaze(C, [520, 120], 190, 190, 22, { seed: 6, char: false }); A.blaze(C, [330, 80], 130, 120, 12, { seed: 8, char: false }); A.blaze(C, [720, 90], 120, 110, 11, { seed: 3, char: false });
  Y.fireBeam(C, [600, -40], [640, 270], 40, { seed: 7, H: 80, n: 12 }); Y.fireBeam(C, [470, -20], [570, 420], 50, { seed: 4, H: 96, n: 15 }); Y.fireBeam(C, [420, 150], [500, 560], 46, { seed: 9, H: 90, n: 13 });
  A.blaze(C, [560, 590], 170, 110, 16, { seed: 5 }); Y.sparksUp(C, [380, 760, 40, 560], 46);
  C.g('translate(356,120) rotate(24)', C2 => A.torch(C2, [0, 0], 0.95));
  const s = 1.16, o = { at: [196, 520], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, base = { torso: -4, head: -6, thigh_f: -10, thigh_n: 10 }, Qf = A.reach(C, base, 'f', [404, 400], Object.assign({ bend: [-150, 0] }, o)), Qn = A.reach(C, Qf.pose, 'n', [110, 470], Object.assign({ bend: [-150, 0] }, o)), R = A.hero(C, Qn.pose, o); A.log('pv_torch_the_rafters', `f ${Qf.d.toFixed(1)} n ${Qn.d.toFixed(1)}`);
  K.lit(C, () => R.put(), { dx: 9, dy: 1, rim: '#ffb860' });
  return C.svg();
};
