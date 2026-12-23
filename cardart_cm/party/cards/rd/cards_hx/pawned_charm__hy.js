'use strict';
// Pawned Charm (hx-N 2026-12-22). A scrubbed table under a cottage window, early. The Bulwark's gauntlet has just taken up a small bird cut from bone, its paper ticket still on it by a thread -> and from the other side a bandaged hand draws the notched tally stick back to itself: it is not given, it is owed.
// Anchor: gauntlet and charm. Layers: wall, window -> table, jug, loaf -> tally, its track -> ticket -> her arm, hand -> his thumb -> charm -> his hand, forearm.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), F2 = require('../parts_fix2'), J = require('../parts_hx4'), Z = require('../parts_hx6'), Z7 = require('../parts_hx7'), N = require('../parts_hx9'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pawned_charm', { land: [500, 400] }); require('../parts_pvr').patched('./parts_hx9', [["line(C, [[x, 150], [x, 150 - h * 0.5]], 6, '#5c4430'); X.leaves(C, [[x - 24, 128], [x - 20, 128 - h], [x, 112 - h], [x + 22, 128 - h], [x + 26, 128]], { L: [540, 60], R: 300, cols: ['#4c7038', '#6c9048', '#9cb85c'], lit: '#f4f8b0', n: 60, size: 8, seed: x });", "require('./parts_hxw').roundTree(C, [x + (x < 400 ? 12 : -22), 152], x < 400 ? 38 : 44, x < 400 ? 40 : 48, { seed: x, sd: x < 400 ? 1 : -1 });"],
    ['[[886, ty - 62], [914, ty - 66], [922, ty - 34], [894, ty - 14]]', '[[856, ty - 66], [884, ty - 72], [918, ty - 66], [924, ty - 34], [890, ty - 8], [880, ty - 4]]']]).morningTable(C);
  // the tally and the clean track it has left across the board
  C.raw(`<path d="M470,552L622,542L628,590L482,598Z" fill="#fff4d0" opacity="0.4" filter="url(#soft)"/>`); for (const y of [0, 14, 30]) Z.line(C, [[476, 556 + y], [550, 552 + y], [622, 547 + y]], 2.4, '#7c5428', 0.6);
  Z.shade(C, 820, 588, 200, 14, 0.5); X.tallyStick(C, [628, 566], [1010, 536], 50);
  const wr = [214, 392], P = [212, 18]; void P; Z.shade(C, 330, 470, 190, 26, 0.45); const pt = N.plateTake(C, wr, 6, 1.32, 'back');
  const h = N.boneBird(C, [pt[0] + 66, pt[1] - 2], -8, 1.75); N.ticket(C, h, [678, 424], 9, 66, 37); F2.bigFore(C, [-120, 356], [wr[0] - 66, wr[1] - 8], 74); N.plateTake(C, wr, 6, 1.32, 'front');
  const w = [1046, 446]; Z.shade(C, 930, 530, 120, 14, 0.4); J.wrapArm(C, [1290, 310], w, 56, 37); Z7.flatHand(C, w, 154, 1.05, -1); J.wristRag(C, [w[0] + 14, w[1] - 9], 148, 40);
  return C.svg();
};
