'use strict';
// Lined Up (urgent2 2026-12-22). His own view, down his own great bow, up a steep village lane at evening. Four armed foes come charging down it straight at him, one behind another -> the first has caught its foot on the shafts of a tipped cart and pitches forward, arms out, right on the line of the bolt ->
// the bolt points through all of them. Anchor: the bolt. Layers: lane, houses -> foes far to near -> cart -> bow, his fist.
const K = require('../r2kit'), S = require('../parts_pvs'), G = S.G, PR = require('../parts_pvr'), V5 = require('../parts_pv5'), A = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_lined_up', { land: [560, 230] }), L = [560, 60], lit = '#ffdca8'; Y.steepLane(C, { v: [560, 116] });
  const F = (s, k, fc, o) => Y.foe(C, s, k, fc, Object.assign({ L, lit, eyes: 'wide' }, o));
  { const k = 0.2, x = 652, y = 150, M = F([[x, y], [x, y - 22], [x - 1, y - 44], [x - 3, y - 62], [x - 5, y - 72]], k, -1, { seed: 3, rimW: 2, alw: 1.6 }); M.sword([x + 5, y - 58], [x + 20, y - 66], [x + 20, y - 84], -78, 38, 3); }
  { const k = 0.3, x = 462, y = 204, M = F([[x, y], [x + 1, y - 34], [x + 2, y - 70], [x + 5, y - 98], [x + 8, y - 112]], k, 1, { seed: 7, rimW: 2.4, alw: 2 }); M.cleaver([x - 8, y - 92], [x - 30, y - 104], [x - 28, y - 132], -96, -1, 1.2); M.arm([x + 12, y - 90], [x + 32, y - 76], [x + 46, y - 92], 'open'); }
  { const k = 0.44, x = 782, y = 296, M = F([[x, y], [x - 2, y - 52], [x - 8, y - 102], [x - 18, y - 144], [x - 27, y - 164]], k, -1, { seed: 9, rimW: 2.8, alw: 2.4 }); M.axe([x, y - 134], [x + 40, y - 152], [x + 38, y - 196], -84, 56, 36, 1, 42); M.arm([x - 26, y - 134], [x - 54, y - 112], [x - 68, y - 140], 'open', true); }
  Y.tippedCart(C, [592, 392], 0.92, 1);
  { const k = 0.64, M = F([[486, 436], [504, 364], [522, 294], [540, 234], [556, 204]], k, 1, { seed: 5, head: 6, rimW: 3.6, wind: 0.4 }); M.arm([578, 246], [644, 278], [690, 240], 'open'); M.cleaver([510, 248], [440, 244], [404, 194], -124, -1, 1.15); }
  V5.withRaw(C, t => t, () => Y.ownBow(C, [540, 206], { fist: [1700, 900] }));
  // his right hand on the stock: it comes up from the lower right, the palm against the stock's side, three fingers lying over its top, the forefinger stretched along it to the lever
  { const GL = { col: '#5c4028', dark: '#150c07', lite: '#d0a478', w: 4.4, r: 8, sh: [3, 5] }, T = (q, w) => V5.taper(q, w); X.body(C, T([[960, 700], [820, 640], [704, 582]], [66, 54, 40]), { col: '#3a322d', dark: '#120c0a', lite: '#9a8a78', w: 5, r: 14, sh: [6, 8] }); X.body(C, T([[790, 626], [730, 598], [668, 570]], [48, 44, 34]), { ...GL, col: '#5a4230' }); for (const [a, b] of [[[754, 640], [778, 590]], [[716, 616], [740, 572]]]) X.line(C, [a, b], 3, '#150c07', 0.7);
    X.body(C, smooth([[596, 520], [626, 508], [668, 526], [698, 556], [690, 602], [650, 616], [608, 612], [590, 580]], true, 0.7), GL); X.body(C, T([[636, 524], [602, 500], [580, 466], [574, 436]], [15, 13.5, 11.5, 9]), GL); for (const [x0, y0, x1, y1] of [[628, 540, 528, 532], [626, 566, 520, 562], [624, 592, 524, 592]]) { X.body(C, T([[x0, y0], [(x0 * 2 + x1) / 3, y0 - 9], [(x0 + x1 * 2) / 3, y1 - 8], [x1, y1]], [15, 15.5, 14, 11]), GL); C.raw(`<ellipse cx="${x0 - 14}" cy="${y0 - 10}" rx="9" ry="6" fill="#d0a478" opacity="0.65" filter="url(#soft1)"/>`); X.line(C, [[(x0 * 2 + x1) / 3 - 6, y0 - 18], [(x0 * 2 + x1) / 3 - 9, y0]], 2.4, '#150c07', 0.75); } void PR; void G; }
  return C.svg();
};
