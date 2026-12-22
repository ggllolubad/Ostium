'use strict';
// Ordeal by Water (urgent2 2026-12-22). A cloister garth at first light. The foe has come to the edge of the still pool, axe in hand -> its own reflection stands up out of the water, tall as itself, and points at it: it is accused by itself -> across the pool the Pursuivant writes the answer down in his book.
// Nobody touches anybody. Anchor: the pointing hand. Layers: sky, arcade, grass -> pool -> him, book -> water figure, rings -> foe.
const K = require('../r2kit'), A = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_ordeal_by_water', { land: [700, 270] }), L = [600, 40], lit = '#e8f4f0'; Y.garth(C); const P = Y.pool(C, [356, 850, 408, 160, 960, 640]);
  // him, on the far side
  const s = 0.66, o = { at: [150, 292], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, base = { torso: 6, head: 10, thigh_f: -8, thigh_n: 8 }, bk = [258, 232], Qf = A.reach(C, base, 'f', [252, 246], Object.assign({ bend: [-150, 0] }, o)), Qn = A.reach(C, Qf.pose, 'n', [230, 212], Object.assign({ bend: [-150, 0] }, o)), R = A.hero(C, Qn.pose, o); A.log('pv_ordeal_by_water', `f ${Qf.d.toFixed(1)} n ${Qn.d.toFixed(1)}`);
  C.raw(`<ellipse cx="160" cy="496" rx="90" ry="12" fill="#000" opacity="0.55" filter="url(#soft)"/>`); K.lit(C, () => R.put(), { dx: 5, dy: 4, rim: lit });
  Y.ledger(C, bk, -6, 46); Y.plume(C, [246, 208], -118, 74, 9, '#efe8d4', { seed: 5 }); X.line(C, [[262, 226], [246, 208]], 4, '#1a120c'); R.over(['hand_n']); R.over(['hand_f']);
  // the reflection, standing up out of the pool
  Y.rings(C, [520, 520], [[250, 3, 0.35], [196, 4, 0.5], [146, 5, 0.75]]); A.halo(C, [560, 300], 260, 0.45, '#c8f4f4');
  Y.waterFoe(C, [[516, 528], [508, 446], [514, 356], [538, 270], [562, 222]], 0.74, 1, { L, seed: 5, head: 4, arms: M => { A.sleeve(C, [486, 300], [430, 372], [452, 440], 0.74, { col: M.col, rim: M.rim, op: 0.95, hand: 'open', drop: 0, lw: 3.4 }); A.sleeve(C, [566, 294], [640, 318], [716, 276], 0.8, { col: M.col, rim: M.rim, op: 0.95, hand: 'point', drop: 18, lw: 3.6 }); } });
  // its foot is the pool
  { const top = [[408, 540], [428, 520], [440, 498], [456, 512], [474, 508], [486, 520], [508, 512], [522, 524], [548, 514], [570, 522], [590, 500], [606, 488], [612, 510], [634, 526], [648, 540]]; C.raw(`<path d="${smooth(top, false, 0.8)}Q530,572 408,540Z" fill="#4a868e"/><path d="${smooth([[408, 541], [460, 553], [530, 558], [600, 552], [648, 541]], false)}" fill="none" stroke="#5c9094" stroke-width="12" filter="url(#soft)"/>`); X.line(C, top, 6, '#0e2a30'); X.line(C, top.map(p => [p[0], p[1] + 4]), 3.6, '#ecfffe', 0.95); for (const q of [[[446, 520], [452, 538], [440, 546]], [[600, 510], [596, 532], [610, 544]], [[500, 530], [520, 540], [548, 532]]]) X.line(C, q, 3, '#d8f6f6', 0.6); } for (const [x, y, r] of [[418, 482, 6], [402, 506, 4], [640, 486, 6], [660, 512, 4], [462, 470, 4], [690, 330, 5], [664, 352, 6], [640, 372, 4], [604, 374, 5]]) X.holyDrop(C, [x, y], r, [0, 1], 1.3);
  // the foe on the near-right edge
  const M = Y.foe(C, [[976, 592], [980, 500], [986, 410], [998, 326], [1010, 280]], 0.76, -1, { L: [560, 200], lit, eyes: 'wide', seed: 6, head: -8 }); M.arm([968, 340], [900, 378], [886, 288], 'open', true); M.axe([1026, 348], [1080, 420], [1072, 494], 98, 74, 54, -1, 70);
  A.flipCard(C); return C.svg();
};
