'use strict';
// Sour Milk (hx-b3 2026-12-22). A cool stone dairy by morning. From the right she heaves a whole pail of milk gone sour, one hand on its ear, one under its foot -> it leaves the lip as one broad torn sheet full of curds and breaks over the middle foe's hood, hanging off it in ropes and lumps -> what flies on spatters the one on either side, both cringing.
// Anchor: the sheet. Layers: dairy -> side foes -> middle foe -> coat on it -> her -> pail -> sheet, curds -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), A3 = require('../parts_al3'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
const MILK = { body: '#f4f0da', low: '#d8d8a4', lite: '#ffffff', deep: '#54582c' };
module.exports = () => {
  const C = hy.card('sour_milk', { land: [380, 250] }), L = [500, 130], lit = '#f0f8e0'; H.dairy(C);
  { H.shade(C, 104, 596, 100); const M = Y.foe(C, [[92, 612], [92, 520], [88, 430], [70, 354], [52, 312]], 0.86, 1, { L, lit, eyes: 'wide', seed: 9, head: -12 }); M.arm([94, 366], [160, 400], [176, 316], 'open'); }
  { H.shade(C, 560, 600, 90); const M = Y.foe(C, [[560, 640], [560, 570], [554, 500], [544, 446], [548, 408]], 0.72, 1, { L, lit, eyes: 'wide', seed: 7, head: 16 }); M.arm([572, 462], [640, 500], [640, 424], 'open'); M.arm([530, 462], [474, 498], [462, 440], 'open', true); }
  H.shade(C, 330, 606, 130); const M = Y.foe(C, [[330, 660], [330, 560], [326, 460], [316, 370], [322, 312]], 1.06, 1, { L, lit, eyes: 'wide', seed: 5, head: 6, rimW: 4 }); M.arm([360, 398], [452, 446], [452, 340], 'open'); M.arm([282, 400], [200, 456], [168, 372], 'open', true);
  const o = { at: [916, 412], scale: 1.14, mirror: true, hide: ['pin', 'poppet'] }, gf = [672, 270], gn = [800, 390]; H.shade(C, 920, 606, 180); const R = U.fit(C, 'hexweaver', { torso: 10, head: 2, skirt: 22 }, o, { n: gn, f: gf, feet: { n: [830, 596], f: [1040, 590] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  const P = H.pail(C, [788, 356], 197, 132, 72);
  // on the hood: threads; one uneven splash over its near shoulder and down that arm. In the air: a thin cloudy sheet, torn through, drawn out into strings and drops, a few small lumps in it
  const MR = { ink: '#54582c', col: '#f0ecd2', lite: '#ffffff', dot: '#ffffff' }, run = (q, w, k) => H.bloodRun(C, q, w, k, MR);
  for (const [q, w, k] of [[[[288, 160], [272, 204], [266, 262], [270, 300]], 7, 1], [[[304, 138], [294, 184], [292, 226]], 5, 2], [[[318, 126], [312, 196], [316, 270], [312, 330]], 8, 3], [[[332, 124], [334, 156], [336, 184]], 5, 4], [[[366, 148], [388, 188], [406, 232], [408, 276]], 6, 6], [[[392, 408], [388, 446], [392, 474]], 5, 9], [[[418, 424], [420, 476], [414, 540]], 8, 10], [[[452, 446], [454, 470], [450, 492]], 5, 15], [[[530, 314], [520, 348], [524, 384]], 6, 11], [[[70, 216], [66, 240], [70, 266]], 5, 13]]) run(q, w, k);
  const m = P.mouth, sh = (q, w, k) => A.ribD(q, w, 60, 0.5, k), W2 = Object.assign({ tear: 10, freq: 0.03, r: 5, edge: 2.2 }, MILK);
  // the thin film, half clear
  A3.wetMass(C, [sh([[m[0] + 2, m[1] - 6], [606, 232], [536, 168], [456, 138], [372, 134]], [44, 46, 40, 26, 10], 21)], { ...W2, clear: 0.72, tear: 15, seed: 9, op: 0.95 });
  // the strings in it
  A3.wetMass(C, [sh([[m[0] + 3, m[1] - 34], [612, 206], [540, 142], [452, 116], [350, 126]], [15, 17, 11, 13, 14], 3), sh([[m[0] + 2, m[1] - 4], [612, 256], [560, 206], [500, 176]], [17, 12, 9, 2], 5), sh([[540, 190], [480, 160], [420, 150]], [2, 9, 2], 25), sh([[m[0] + 2, m[1] + 30], [614, 322], [580, 300], [548, 300]], [14, 12, 7, 2], 7),
    smooth([[284, 170], [276, 156], [290, 134], [308, 126], [314, 108], [326, 118], [342, 100], [354, 114], [372, 112], [382, 134], [390, 160], [366, 146], [330, 134], [302, 148]], true, 0.6),
    smooth([[356, 372], [378, 366], [402, 376], [430, 400], [462, 424], [478, 444], [458, 452], [430, 440], [404, 424], [378, 408], [362, 392]], true, 0.7), smooth([[520, 312], [532, 296], [556, 292], [574, 304], [566, 316], [544, 310], [530, 322]], true, 0.8), smooth([[56, 216], [70, 206], [86, 218], [78, 230], [62, 228]], true, 0.8)], { ...W2, seed: 4 });
  for (const [x, y, r, a] of [[262, 92, 9, -150], [228, 78, 6, -155], [300, 70, 7, -120], [336, 50, 6, -100], [378, 66, 7, -70], [236, 128, 8, -175], [196, 114, 5, -170], [214, 172, 7, 150], [164, 158, 6, 160], [430, 78, 6, -60], [488, 84, 5, -40], [470, 214, 8, 140], [440, 246, 6, 130], [510, 226, 6, 125], [524, 256, 9, 130], [490, 276, 5, 120], [566, 262, 7, 135], [508, 316, 6, 160], [482, 334, 4.5, 140], [404, 186, 5, 150], [576, 350, 5, 120], [130, 196, 5, 150]]) H.flung(C, [x, y], r, a);
  for (const [x, y, r, k] of [[618, 214, 9, 1], [574, 176, 14, 2], [506, 136, 7, 3], [470, 122, 12, 4], [404, 120, 8, 5], [342, 122, 12, 6], [596, 250, 7, 7], [540, 204, 9, 8], [610, 318, 11, 9], [398, 388, 11, 10], [440, 424, 7, 11], [304, 262, 7, 12]]) H.curd(C, [x, y], r, k);
  R.top(['hand_f']); R.top(['hand_n']);
  return C.svg();
};
