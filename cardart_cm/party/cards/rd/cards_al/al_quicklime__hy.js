'use strict';
// Quicklime (repair 2026-12-21). A limestone quarry with a kiln. From a ledge above it he shakes a big burlap sack out, mouth down, both fists on
// its bottom corners -> the lime comes down in a heavy white sift over a foe already soaked and dripping -> where it lies on the wet cloth it
// hisses, throws up steam and glows orange underneath. The foe ducks under its arms.
// Layers: quarry, kiln -> ledge, him -> foe, its wet -> glow, lime on it -> falling lime, steam -> sack -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_quicklime', { land: [440, 200] }), L = [420, 80], r = PV.rng11(5), lit = '#fff0d0';
  const q = A.quarry(C, {}); q.face(560, 1160, 498, 670, 0.98);
  const cF = [420, 128], cN = [518, 142], o = { at: [848, 214], scale: 0.74, mirror: true, hide: ['flask', 'apron'] }, R0 = A.fig(C, {}, o, {}), dy = 500 - R0.J('foot_n')[1] - 10, oo = Object.assign({}, o, { at: [688, 214 + dy] }), R = A.fig(C, { torso: 24, head: -2, thigh_f: -34, shin_f: 26, thigh_n: 12 }, oo, { n: cN, f: cF }); PV.log('al_quicklime', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)}`); for (const j of ['foot_n', 'foot_f']) { const e = R.J(j); C.raw(`<ellipse cx="${f(e[0] - 8)}" cy="${f(e[1] + 12)}" rx="46" ry="7" fill="#000" opacity="0.5" filter="url(#soft)"/>`); } K.lit(C, () => R.draw());
  const F = { spine: [[360, 740], [364, 640], [356, 540], [336, 462], [320, 424]], k: 1.16, face: -1, head: 16, L, lit, eyes: 'wide', seed: 6, glow: 0.24, near: { el: [216, 500], wr: [196, 388], hand: 'open', sh: [312, 506] }, far: { el: [478, 470], wr: [500, 360], hand: 'open', sh: [386, 488] } }, M = PV.cloakAt(C, F); PV.halo(C, [340, 420], 300, 0.4, '#fff4dc'); PV.cloak(C, F);
  // wet: runs down the robe, drops off the hem and sleeves
  PV.wetRuns(C, [352, 560], [[-46, 90, 8], [-14, 120, 9], [24, 100, 8], [52, 80, 7]], 5); for (const [x, y, z] of [[214, 556, 5], [206, 590, 4], [490, 530, 5], [500, 566, 4]]) PV.bead(C, [x, y], z, [0, 1]); C.raw('<ellipse cx="360" cy="616" rx="140" ry="9" fill="#8ab0bc" opacity="0.5"/><path d="M290,614q50,-6 110,0" stroke="#f4fbfd" stroke-width="3" fill="none" opacity="0.7"/>');
  // the lime where it has settled: on crown, shoulders, sleeves, down the folds; orange working through under it
  { const H = M.H, a = Math.atan2(M.neck[1] - M.headC[1], M.neck[0] - M.headC[0]) * 57.3 - 90, P1 = (x, y, R, t) => [...H(x, y), R, t]; A.limeOn(C, [P1(-44, -122, 32, -40), P1(-34, -152, 26, -24), P1(-50, -76, 26, -58), [410, 508, 38, 14], [446, 486, 24, 28], [378, 552, 20, 60], [352, 602, 26, 8], [300, 494, 17, -14], [276, 540, 13, -40], [420, 588, 16, 70]], { seed: 5 }); }
  for (const [x, y, h, s] of [[330, 270, 200, 3], [470, 460, 300, 7], [240, 470, 330, 11]]) PV.steamJet(C, [[x, y], [x - 24, y - h * 0.3], [x + 16, y - h * 0.65], [x - 14, y - h]], 18, 50, { op: 0.26, seed: s });
  // it falls: heavy at the sack's mouth, breaking up on the way
  const mo = [(cF[0] + cN[0]) / 2 - 4, 286]; A.siftFan(C, [[mo[0], mo[1] - 6], [mo[0] - 14, 320], [430, 380], [400, 470]], 40, 74, { seed: 5, n: 1300, op: 0.7, puff: '#f0ece0', cols: ['#ffffff', '#ece8dc', '#c8c2b2', '#a09a8a'], big: 1.1, clump: 0.4 }); A.siftFan(C, [[mo[0], mo[1]], [400, 420], [360, 590]], 44, 150, { seed: 8, n: 420, op: 0.12, puff: '#f0ece0', cols: ['#ffffff', '#ece8dc'], big: 0.8 });
  A.sackDown(C, cN, cF, 146, { lean: -0.0 }); R.top(['hand_f', 'hand_n']);
  return C.svg();
};
