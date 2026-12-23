'use strict';
// Ordeal by Water (urgent2 2026-12-22). A cloister garth at first light. The foe has come to the edge of the still pool, axe in hand -> its own reflection stands up out of the water, tall as itself, and points at it: it is accused by itself -> across the pool the Pursuivant writes the answer down in his book.
// Nobody touches anybody. Anchor: the pointing hand. Layers: sky, arcade, grass -> pool -> him, book -> water figure, rings -> foe.
const K = require('../r2kit'), A = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), G = require('../parts_pv4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_ordeal_by_water', { land: [700, 270] }), L = [600, 40], lit = '#e8f4f0'; Y.garth(C); const P = Y.pool(C, [356, 850, 408, 160, 960, 640]);
  // him, on the far side
  // the book lies open on his far palm, turned to him; the quill is between finger and thumb of the near hand, its nib on the page
  { const s = 0.66, o = { at: [150, 292], scale: s, lit: { dx: 5, dy: 4, rim: lit } }; C.raw(`<ellipse cx="160" cy="496" rx="90" ry="12" fill="#000" opacity="0.55" filter="url(#soft)"/>`); let nib;
    const book = () => { const B = Z.book3(C, [206, 268], [12, 30], [84, -12], [-3, -14], { bow: 0.7, th: 0.6, cover: '#4a2418' }); Z.script(C, (u, v) => B(-1, 1 - u, v), { rows: 9, u0: 0.12, u1: 0.92, v0: 0.06, v1: 0.94, h: 0.03, step: 0.06, w: 1.6, ragged: 0.12, seed: 4 }); Z.script(C, (u, v) => B(1, u, v), { rows: 5, u0: 0.1, u1: 0.5, v0: 0.06, v1: 0.94, h: 0.03, step: 0.06, w: 1.6, ragged: 0.12, seed: 6 }); nib = B(1, 0.56, 0.52); };
    G.man(C, { torso: 6, head: 12, thigh_f: -8, thigh_n: 8 }, o, { f: { to: [262, 280], hand: 'under' }, n: { to: [238, 242], hand: 'pinch', grip: 175 }, mid: H => { H.arm('f'); H.back('f'); H.hand('f'); H.card(book); H.arm('n'); H.back('n'); H.card(() => Z.quillPen(C, nib, [243, 240], 50, 9, { sw: 5 })); H.hand('n'); } }).put(); }
  // the reflection, standing up out of the pool
  Y.rings(C, [520, 520], [[250, 3, 0.35], [196, 4, 0.5], [146, 5, 0.75]]); A.halo(C, [560, 300], 260, 0.45, '#c8f4f4');
  Y.waterFoe(C, [[516, 528], [508, 446], [514, 356], [538, 270], [562, 222]], 0.74, 1, { L, seed: 5, head: 4, arms: M => { A.sleeve(C, [486, 300], [430, 372], [452, 440], 0.74, { col: M.col, rim: M.rim, op: 0.95, hand: 'open', drop: 0, lw: 3.4 }); A.sleeve(C, [566, 294], [640, 318], [716, 276], 0.8, { col: M.col, rim: M.rim, op: 0.95, hand: 'point', drop: 18, lw: 3.6 }); } });
  // its foot is the pool
  { const top = [[408, 540], [428, 520], [440, 498], [456, 512], [474, 508], [486, 520], [508, 512], [522, 524], [548, 514], [570, 522], [590, 500], [606, 488], [612, 510], [634, 526], [648, 540]]; C.raw(`<path d="${smooth(top, false, 0.8)}Q530,572 408,540Z" fill="#4a868e"/><path d="${smooth([[408, 541], [460, 553], [530, 558], [600, 552], [648, 541]], false)}" fill="none" stroke="#5c9094" stroke-width="12" filter="url(#soft)"/>`); X.line(C, top, 6, '#0e2a30'); X.line(C, top.map(p => [p[0], p[1] + 4]), 3.6, '#ecfffe', 0.95); for (const q of [[[446, 520], [452, 538], [440, 546]], [[600, 510], [596, 532], [610, 544]], [[500, 530], [520, 540], [548, 532]]]) X.line(C, q, 3, '#d8f6f6', 0.6); } for (const [x, y, r] of [[418, 482, 6], [402, 506, 4], [640, 486, 6], [660, 512, 4], [462, 470, 4], [690, 330, 5], [664, 352, 6], [640, 372, 4], [604, 374, 5]]) X.holyDrop(C, [x, y], r, [0, 1], 1.3);
  // the foe on the near-right edge
  const M = Y.foe(C, [[976, 592], [980, 500], [986, 410], [998, 326], [1010, 280]], 0.76, -1, { L: [560, 200], lit, eyes: 'wide', seed: 6, head: -8 }); M.arm([968, 340], [900, 378], [886, 288], 'open', true); M.axe([1026, 348], [1066, 420], [1046, 486], 96, 76, 54, -1, 66);
  A.flipCard(C); return C.svg();
};
