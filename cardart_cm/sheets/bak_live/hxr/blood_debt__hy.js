'use strict';
// Grudge (blood_debt; hx-L 2026-12-22). The back wall of an alehouse by night. On its old door the scores are chalked: names, and strokes by fives; those already paid have a black thumb print on them. She sets her inked finger to the last one -> the same print, black with violet ridges, burns on the breast of the foe in the yard behind her, who looks down at it.
// Anchor: thumb and print. Layers: wall, door, chalk, old prints -> casks -> foe, its print -> her -> live print -> arm, thumb.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), E6 = require('../parts_el6'), J = require('../parts_hx4'), Z = require('../parts_hx6'), N = require('../parts_hxu'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('blood_debt', { land: [420, 320] }), lit = '#ffd49a'; Z.aleWall(C, { L: [640, 110] });
  Z.chalked(C, () => { N.scoreRow(C, [62, 124], 9, { seed: 3, k: 1.06 }); N.scoreRow(C, [58, 230], 4, { seed: 7, k: 1.06 }); N.scoreRow(C, [62, 340], 5, { seed: 16, k: 1.06 }); });
  Z.thumbSmudge(C, [326, 104], -76, 31, { seed: 4, drag: 24 }); Z.thumbSmudge(C, [264, 212], -104, 30, { seed: 8, drag: -12 });
  Z.hornLamp(C, [738, 62], 1, 0.86);
  const M = Y.foe(C, [[990, 640], [990, 526], [986, 420], [974, 330], [946, 274]], 0.88, -1, { L: [790, 130], lit, eyes: 'wide', head: 14, seed: 5, rimW: 3.8, alw: 3.4 });
  M.arm([952, 346], [916, 452], [882, 388], 'open', true); Z.thumbSmudge(C, [958, 382], -88, 35, { live: 1.15, seed: 6, drag: 200 }); M.arm([1016, 342], [1088, 452], [1012, 440], 'open', true);
  // her far arm hangs away from the other: down behind her breast, bent low, the hand flat on the door
  const o = { at: [676, 470], scale: 1.62, mirror: true, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] }, wr = [434, 322], fw = [352, 492], R = U.fit(C, 'hexweaver', { torso: 8, head: 0 }, o, { n: wr }), H = E6.hand6(C, fw, 190, 0.52, { sk: J.SK, light: 0, side: -1, spread: 0.7 });
  J.litClean(C, R, { dx: -7, dy: 4, rim: lit }); Z.shade(C, 306, 492, 60, 24, 0.5); Z.farArm(C, [604, 312], [490, 440], [fw[0] + 6, fw[1] - 1], 1.5); J.plain(C, () => H.draw()); Z.overArm(C, R, { dx: -7, dy: 4, rim: lit });
  Z.thumbSmudge(C, [312, 300], -80, 31, { live: 0.9, seed: 9, drag: 165 }); R.top(['forearm_n']); N.pointHand(C, wr, 182, 0.6, -1, { sk: J.SK, ink: true }); J.wristRag2(C, [wr[0] + 6, wr[1]], 184, 18);
  return C.svg();
};
