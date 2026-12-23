'use strict';
// Lined Up (urgent2 2026-12-22). His own view, down his own great bow, up a steep village lane at evening. Four armed foes come charging down it straight at him, one behind another -> the first has caught its foot on the shafts of a tipped cart and pitches forward, arms out, right on the line of the bolt ->
// the bolt points through all of them. Anchor: the bolt. Layers: lane, houses -> foes far to near -> cart -> bow, his fist.
const K = require('../r2kit'), A = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_lined_up', { land: [560, 230] }), L = [560, 60], lit = '#ffdca8'; Y.steepLane(C, { v: [560, 116] });
  const F = (s, k, fc, o) => Y.foe(C, s, k, fc, Object.assign({ L, lit, eyes: 'wide' }, o));
  { const k = 0.2, x = 618, y = 152, M = F([[x, y], [x, y - 22], [x - 1, y - 44], [x - 3, y - 62], [x - 5, y - 72]], k, -1, { seed: 3, rimW: 2, alw: 1.6 }); M.sword([x + 5, y - 58], [x + 20, y - 66], [x + 20, y - 84], -78, 38, 3); }
  { const k = 0.3, x = 462, y = 204, M = F([[x, y], [x + 1, y - 34], [x + 2, y - 70], [x + 5, y - 98], [x + 8, y - 112]], k, 1, { seed: 7, rimW: 2.4, alw: 2 }); M.cleaver([x - 8, y - 92], [x - 30, y - 104], [x - 28, y - 132], -96, -1, 1.2); M.arm([x + 12, y - 90], [x + 32, y - 76], [x + 46, y - 92], 'open'); }
  { const k = 0.44, x = 736, y = 296, M = F([[x, y], [x - 2, y - 52], [x - 8, y - 102], [x - 18, y - 144], [x - 27, y - 164]], k, -1, { seed: 9, rimW: 2.8, alw: 2.4 }); M.axe([x, y - 134], [x + 40, y - 152], [x + 38, y - 196], -84, 56, 36, 1, 42); M.arm([x - 26, y - 134], [x - 54, y - 112], [x - 68, y - 140], 'open', true); }
  Y.tippedCart(C, [592, 392], 0.92, 1);
  { const k = 0.64, M = F([[486, 436], [504, 364], [522, 294], [540, 234], [556, 204]], k, 1, { seed: 5, head: 6, rimW: 3.6, wind: 0.4 }); M.arm([578, 246], [644, 278], [690, 240], 'open'); M.cleaver([510, 248], [440, 244], [404, 194], -124, -1, 1.15); }
  Y.ownBow(C, [540, 206], { fist: [622, 580] });
  return C.svg();
};
