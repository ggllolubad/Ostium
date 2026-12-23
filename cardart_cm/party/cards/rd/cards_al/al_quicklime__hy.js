'use strict';
// Quicklime (repair 2026-12-21). A limestone quarry with a kiln. From a ledge above it he shakes a big burlap sack out, mouth down, both fists on
// its bottom corners -> the lime comes down in a heavy white sift over a foe already soaked and dripping -> where it lies on the wet cloth it
// hisses, throws up steam and glows orange underneath. The foe ducks under its arms.
// Layers: quarry, kiln -> ledge, him -> foe, its wet -> glow, lime on it -> falling lime, steam -> sack -> fists.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), PV = require('../parts_pv'), F9 = require('../parts_fix9'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_quicklime', { land: [440, 200] }), L = [420, 80], r = PV.rng11(5), lit = '#fff0d0';
  const raw0 = C.raw; C.raw = function (s) { return String(s).includes('stroke="#1c1812" stroke-width="3" fill="none"') ? undefined : raw0.call(C, s); };   // no zigzag cracks in the rock
  const q = A.quarry(C, {}); q.face(498, 1160, 512, 670, 0.98); C.raw = raw0; for (const [x, y, l, b] of [[640, 520, 74, 9], [812, 516, 60, -8], [1002, 522, 80, 7]]) A5.line(C, [[x, y], [x + b, y + l * 0.35], [x + b * 0.4, y + l * 0.7], [x + b * 1.3, y + l]], 3, '#1c1812', 0.6);
  const cF = [398, 184], cN = [500, 196], o = { at: [650, 258], scale: 0.8, fore: [1, 1.3], mirror: true, hide: ['flask', 'apron'], lit: { dx: -6, dy: 4, rim: lit } }, pose = { torso: 20, head: -2, thigh_f: -30, shin_f: 26, thigh_n: 10, shin_n: 4, foot_n: -12 }, dy = 492 - 22 * 0.8 - Math.max(M4.man(C, pose, o, {}).J('foot_n')[1], M4.man(C, pose, o, {}).J('foot_f')[1]); o.at[1] += dy;
  const R = M4.man(C, pose, o, { n: { to: cN, grip: -74, held: C2 => 0 }, f: { to: cF, grip: -106, front: true, elbow: -1 }, both: C2 => F9.sackUp(C2, cF, cN, 128) }); for (const j of ['foot_n', 'foot_f']) { const e = R.J(j); C.raw(`<ellipse cx="${f(e[0] - 8)}" cy="${f(e[1] + 12)}" rx="46" ry="7" fill="#000" opacity="0.5" filter="url(#soft)"/>`); } R.put();
  const F = { spine: [[360, 740], [364, 640], [356, 540], [336, 462], [320, 424]], k: 1.16, face: -1, head: 16, L, lit, eyes: 'wide', seed: 6, glow: 0.24 }, M = PV.cloakAt(C, F); PV.halo(C, [340, 420], 300, 0.4, '#fff4dc');
  for (const [x, y, h, s] of [[330, 270, 200, 3], [470, 460, 300, 7], [240, 470, 330, 11]]) PV.steamJet(C, [[x, y], [x - 24, y - h * 0.3], [x + 16, y - h * 0.65], [x - 14, y - h]], 18, 50, { op: 0.26, seed: s });
  // both arms from the shoulders, right under the hood: the far one flung up, hand open; the near one thrown across over his brow, between his face and the sack
  const M0 = PV.cloak(C, F); F9.shoulderArm(C, M0, [300, 462], [204, 450], [142, 346], 1.1, { flip: true }); const MM = PV.cloak(C, F), nearArm = () => A5.foeArm(C, MM, [388, 470], [470, 396], [342, 304], 1.1, { flip: true, r: [44, 32, 20] });
  // wet: runs down the robe, drops off the hem and sleeves
  PV.wetRuns(C, [352, 560], [[-46, 90, 8], [-14, 120, 9], [24, 100, 8], [52, 80, 7]], 5); for (const [x, y, z] of [[214, 556, 5], [206, 590, 4], [490, 530, 5], [500, 566, 4]]) PV.bead(C, [x, y], z, [0, 1]); C.raw('<ellipse cx="360" cy="616" rx="140" ry="9" fill="#8ab0bc" opacity="0.5"/><path d="M290,614q50,-6 110,0" stroke="#f4fbfd" stroke-width="3" fill="none" opacity="0.7"/>');
  // the lime where it has settled: on crown, shoulders, sleeves, down the folds; orange working through under it
  { const H = M.H, a = Math.atan2(M.neck[1] - M.headC[1], M.neck[0] - M.headC[0]) * 57.3 - 90, P1 = (x, y, R, t) => [...H(x, y), R, t]; A.limeOn(C, [P1(-44, -152, 26, -30), P1(-60, -110, 24, -48), [378, 552, 20, 60], [352, 602, 26, 8], [300, 494, 17, -14], [276, 540, 13, -40], [420, 588, 16, 70]], { seed: 5 }); }
  // it falls: heavy at the sack's mouth, breaking up on the way
  const mo = [(cF[0] + cN[0]) / 2, 326]; A.siftFan(C, [[mo[0], mo[1] - 6], [mo[0] - 10, 350], [438, 372], [430, 420]], 40, 60, { seed: 5, n: 1000, op: 0.5, puff: '#f0ece0', cols: ['#ffffff', '#ece8dc', '#c8c2b2', '#a09a8a'], big: 1.1, clump: 0.4 }); A.siftFan(C, [[mo[0], mo[1]], [400, 420], [360, 590]], 44, 150, { seed: 8, n: 420, op: 0, puff: '#f0ece0', cols: ['#ffffff', '#ece8dc'], big: 0.8 });
  C.raw(`<path d="${smooth([[352, 452], [410, 444], [444, 470], [440, 530], [392, 552], [346, 516]], true, 0.8)}" fill="#0d0907" filter="url(#soft)"/>`); nearArm(); A.limeOn(C, [[446, 372, 34, 38], [404, 338, 28, 38], [368, 314, 15, 40], [440, 432, 16, -40]], { seed: 9 }); A.siftFan(C, [[mo[0] + 6, mo[1] - 4], [444, 346], [438, 364]], 34, 44, { seed: 12, n: 420, op: 0.3, puff: '#f0ece0', cols: ['#ffffff', '#ece8dc', '#c8c2b2'], big: 1.1, clump: 0.4 }); for (const [x, y, h, s] of [[452, 354, 90, 5]]) PV.steamJet(C, [[x, y], [x - 20, y - h * 0.3], [x - 34, y - h * 0.65], [x - 60, y - h]], 10, 34, { op: 0.3, seed: s });
  R.put({ arms: true });
  return C.svg();
};
