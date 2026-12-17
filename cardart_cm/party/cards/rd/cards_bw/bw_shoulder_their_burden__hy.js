'use strict';
// Yoke. Chain: the bulwark takes the yoke across his shoulders -> from each end of it hang, on ropes tied fast, the
// company's packs, every one different, every one theirs (he takes their stress onto himself) -> he stands bowed under
// the weight, but standing.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_shoulder_their_burden', { land: [560, 240] });
  const R = P.bulwark(C, { upperarm_n: -150, forearm_n: -60, upperarm_f: -40, forearm_f: -40, torso: 8, head: 14, thigh_n: -16, shin_n: 18, thigh_f: 14, shin_f: 4 }, [560, 500], 0.84, { hide: ['mace', 'door'] });
  const neck = R.J('head'), yk = [neck[0] - 10, neck[1] + 24];
  const A = P.pinAlong(C, 'bw_shoulder_their_burden', [816, 340], [1557, 275], yk, -3, 230);
  R.put();
  // the packs: four different ones, two from each end, each on its own rope tied to the yoke's end
  const packs = [['bear_the_burden', -1, 0, 150], ['al_quicklime', -1, 1, 120], ['al_herb_bag', 1, 0, 140], ['or_the_bone_pouch', 1, 1, 110]];
  for (const [pid, sd, k, hh] of packs) { const end = A.at([sd < 0 ? 140 : 1490, 300]), bag = [end[0] + sd * (20 + k * 70), 600 - hh / 2 - 6], neckB = P.objFr(pid, bag, hh, 0, [0.5, 0.08]);
    C.line(`M${f(end[0])},${f(end[1])}Q${f((end[0] + neckB[0]) / 2 + sd * 6)},${f((end[1] + neckB[1]) / 2)} ${f(neckB[0])},${f(neckB[1])}`, { w: 7, col: '#140a06' });
    C.line(`M${f(end[0])},${f(end[1])}Q${f((end[0] + neckB[0]) / 2 + sd * 6)},${f((end[1] + neckB[1]) / 2)} ${f(neckB[0])},${f(neckB[1])}`, { w: 3.5, col: '#b89a6a' });
    K.obj(C, pid, { at: bag, h: hh, halo: false });
    P.at(C, end, 0, 1, C2 => C2.cel('M-9,-6L9,-6L11,8L-11,8Z', '#b89a6a', { w: 2.5, tone: 0, rough: false })); }
  P.ground(C, 560, 420);
  return C.svg();
};
