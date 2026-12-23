'use strict';
// Rotting Word (hx-J 2026-12-22). An orchard in fruit, wet morning. From the left she breathes one word out over her open palm -> it goes across as a green-black breath, and everything it passes rots: the low boughs of the old tree hang with brown mouldy apples and curled leaves while the crown over them stays green and red -> where it ends the foe's cloak falls to mould and holes at the shoulder.
// Anchor: the breath from her lips. Layers: orchard -> tree -> rotten bough -> foe, mould -> her -> breath -> apples in front -> hand -> windfalls.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), E6 = require('../parts_el6'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), B2 = require('../parts_bm2'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('rotting_word', { land: [560, 280] }), lit = '#f4f0cc'; J.wetOrchard(C); J.bigTree(C, [560, 546]);
  for (const [x, y, a] of [[330, 60, 0], [410, 30, 10], [480, 92, -8], [600, 40, 5], [668, 98, 12], [748, 46, -10], [806, 84, 6], [540, 20, 0]]) B2.apple(C, [x, y], 19, a, { col: '#b83424' });
  J.rotBough(C, [560, 546]);
  H.shade(C, 930, 592, 130); const M = Y.foe(C, [[940, 592], [944, 500], [946, 410], [958, 326], [968, 280]], 0.94, -1, { L: [500, 40], lit, eyes: 'wide', seed: 5, rimW: 4, head: -14 });
  J.up(C, M, [916, 372], [872, 462], [832, 424], true); J.mouldFall(C, M, [930, 388], 58); J.up(C, M, [1000, 366], [1060, 420], [1060, 340]);
  const s = 0.94, o = { at: [150, 426], scale: s, hide: ['pin', 'poppet', 'hand_n'] }; let R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 12, head: -10, skirt: 20 }, o, { n: [270, 340], f: [230, 420] }), m = J.headAt(R, 2, s, false, 70, -4), w = [m[0] - 26, m[1] + 74];
  R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 12, head: -10, skirt: 20 }, o, { n: w, f: [318, 430], feet: { n: [206, 592], f: [104, 586] } }, { back: 22 }); H.shade(C, 150, 598, 130); J.litClean(C, R, { dx: 7, dy: 4, rim: lit });
  J.palmUp(C, w, -14, 0.33); J.wristRag2(C, [w[0] - 4, w[1] + 1], -4, 15); J.rotApple(C, [334, 404], 22, 10, { k: 1, seed: 21 }); R.top(['hand_f']);
  J.rotBreath(C, [m, [m[0] + 90, m[1] + 4], [480, 300], [630, 300], [770, 306], [884, 344]], 3, 54);
  for (const [x, y, R1, a, k, sd] of [[352, 306, 21, 8, 1, 3], [430, 330, 24, -10, 1, 4], [664, 330, 24, 12, 1, 5], [744, 318, 21, -6, 1, 6], [802, 306, 18, 10, 0.9, 7]]) { H.line(C, [[x + 2, y - R1 * 1.2], [x + 5, y - R1 * 1.2 - 24], [x, y - R1 * 1.2 - 52]], 3.4, '#1c1008'); J.rotApple(C, [x, y], R1, a, { k, seed: sd }); }
  for (const [x, y, z, a] of [[392, 420, 24, 40], [610, 400, 20, -30], [700, 452, 26, 70], [470, 470, 22, 10], [772, 410, 18, 120]]) J.curled(C, [x, y], z, a);
  for (const [x, y, R1, a] of [[420, 560, 22, 70], [476, 578, 20, -40], [690, 566, 23, 110], [752, 584, 19, 30]]) { H.shade(C, x, y + R1 * 0.8, R1 * 1.3, 5); J.rotApple(C, [x, y], R1, a, { seed: x }); }
  J.flakes(C, [[846, 480, 11, 20], [842, 508, 9, 70], [828, 540, 8, 130], [866, 562, 10, 40]]);
  return C.svg();
};
