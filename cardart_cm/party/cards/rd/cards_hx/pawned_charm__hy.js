'use strict';
// Pawned Charm (hx-N 2026-12-22). A scrubbed table under a cottage window, early. The Bulwark's gauntlet has just taken up a small bird cut from bone, its paper ticket still on it by a thread -> and from the other side a bandaged hand draws the notched tally stick back to itself: it is not given, it is owed.
// Anchor: gauntlet and charm. Layers: wall, window -> table, jug, loaf -> tally, its track -> ticket -> her arm, hand -> his thumb -> charm -> his hand, forearm.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), F2 = require('../parts_fix2'), J = require('../parts_hx4'), Z = require('../parts_hx6'), Z7 = require('../parts_hx7'), N = require('../parts_hx9'), W = require('../parts_hxw'), ZZ = require('../parts_hxz'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pawned_charm', { land: [500, 400] }); require('../parts_pvr').patched('./parts_hx9', [["line(C, [[x, 150], [x, 150 - h * 0.5]], 6, '#5c4430'); X.leaves(C, [[x - 24, 128], [x - 20, 128 - h], [x, 112 - h], [x + 22, 128 - h], [x + 26, 128]], { L: [540, 60], R: 300, cols: ['#4c7038', '#6c9048', '#9cb85c'], lit: '#f4f8b0', n: 60, size: 8, seed: x });", "require('./parts_hxw').roundTree(C, [x + (x < 400 ? 12 : -22), 152], x < 400 ? 38 : 44, x < 400 ? 40 : 48, { seed: x, sd: x < 400 ? 1 : -1 });"],
    ['[[886, ty - 62], [914, ty - 66], [922, ty - 34], [894, ty - 14]]', '[[856, ty - 66], [884, ty - 72], [918, ty - 66], [924, ty - 34], [890, ty - 8], [880, ty - 4]]']]).morningTable(C);
  const wr = [84, 400], P = [212, 18]; void P; Z.shade(C, 200, 478, 190, 26, 0.45); W.charmCloth(C); const pt = ZZ.plateTake(C, wr, 6, 1.32, 'back');
  const h = N.boneBird(C, [596, 452], -7, 2.7), pin = [pt[0] - 14, pt[1] + 6], cd = PV.curve([h, [h[0] - 40, h[1] - 74], [470, 396], [410, 402], pin], 24);
  Z.line(C, cd.map(p => [p[0] + 3, p[1] + 6]), 6, '#0c0a10', 0.4, 'filter="url(#soft)"'); Z.line(C, cd, 8, INK); Z.line(C, cd, 4.4, '#b04038'); N.ticket(C, h, [816, 448], 7, 70, 42); F2.bigFore(C, [-250, 364], [wr[0] - 66, wr[1] - 8], 74); ZZ.plateTake(C, wr, 6, 1.32, 'front');
  const w = [1062, 398]; Z.shade(C, 950, 484, 120, 14, 0.4); J.wrapArm(C, [1300, 262], w, 56, 37); Z7.flatHand(C, w, 156, 0.98, -1); J.wristRag(C, [w[0] + 14, w[1] - 9], 150, 40);
  return C.svg();
};
