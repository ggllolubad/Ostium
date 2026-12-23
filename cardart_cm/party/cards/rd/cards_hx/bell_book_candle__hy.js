'use strict';
// Anathema (hx-b1 2026-12-22). A side chapel, close. On the altar rail stand bell, open book and a tall candle -> leaning on the book, she brings her iron snuffer down over the flame, which is squeezed out sideways under it -> behind the rail the light goes out of the foe's
// eyes: one is dark already, the other guttering. Anchor: the snuffer on the flame. Layers: chapel -> foe -> her -> rail, bell, book, candle -> flame -> snuffer -> her fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), E4 = require('../parts_el4'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bell_book_candle', { land: [600, 240] }), L = [600, 220], lit = '#ffd8a0', cx = 600; X.sideChapel(C, { L });
  const M = PV.cloak(C, { spine: [[930, 760], [928, 650], [922, 530], [916, 420], [890, 346]], k: 1.16, face: -1, head: 14, L, lit, eyes: 'none', seed: 5, glow: 0.16 }), e = [M.H(19, -66), M.H(46, -66)]; M.k = 1.0; M.arm = (sh, el, wr, hand) => PV.sleeve(C, sh, el, wr, 1.0, { col: M.col, rim: M.rim, op: 0.9, hand, drop: 0, lw: 3 }); require('../parts_fix3').handUp(C, M, [962, 446], [1052, 448], [1046, 352], { k: 1.0, flip: true });
  C.raw(`<ellipse cx="${f(e[0][0])}" cy="${f(e[0][1])}" rx="9" ry="8" fill="#1c1416" stroke="#6a5a58" stroke-width="2"/>`); PV.halo(C, e[1], 26, 0.5, '#ffb060'); C.raw(`<ellipse cx="${f(e[1][0])}" cy="${f(e[1][1] + 1)}" rx="7" ry="4.4" fill="#ff9a48"/><ellipse cx="${f(e[1][0])}" cy="${f(e[1][1] + 1)}" rx="3" ry="2" fill="#ffe8b0"/>`); PV.steamJet(C, [e[0], [e[0][0] - 8, e[0][1] - 40], [e[0][0] + 10, e[0][1] - 90]], 5, 16, { op: 0.5, seed: 4 });
  const gF = [410, 150], gN = [318, 128], o = { at: [160, 560], scale: 1.5, hide: ['pin', 'poppet', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 14, head: 10 }, o, { n: [300, 496], f: [503, 256] }); K.lit(C, () => R.draw(), { dx: 8, dy: 3, rim: '#ffd8a0', solid: 1 });
  X.tableTop(C, 488, 566, { col: ['#5a5248', '#c8b898', '#5e564c'] });
  C.raw('<rect x="-10" y="598" width="1140" height="30" fill="#2c2620"/>');
  // bell
  C.raw('<ellipse cx="776" cy="530" rx="84" ry="13" fill="#000" opacity="0.5" filter="url(#soft)"/>'); X.greatBell(C, [776, 424], 100, 62, 0, { e: 0.16, lx: -1 }); A.tube(C, [[776, 412], [776, 384], [776, 352]], 20, 26, { col: '#6a4228', dark: '#1c0e06', lite: '#d89a68', w: 4 });
  // book
  require('../parts_hxu').bookFlat(C, 236, 478, 498, 552, { seed: 4 });
  // candle, tall and thick, wax run down it
  C.raw(`<ellipse cx="${cx}" cy="534" rx="86" ry="15" fill="#000" opacity="0.55" filter="url(#soft)"/>`); A.lathe(C, [cx, 534], [[0, 72], [8, 76], [16, 66], [22, 50]], { e: 0.24, col: '#8a6c34', dark: '#241806', lite: '#fff0b0', w: 4.5, lx: 1 }); A.lathe(C, [cx, 514], [[0, 45], [40, 44], [110, 43], [124, 41]], { e: 0.24, col: '#d8c8a0', dark: '#5a4628', lite: '#fffbe8', w: 5, lx: 1, top: 'open', inside: '#ffe8b0' }); for (const [x, y, l, w] of [[-34, 396, 60, 9], [-12, 402, 40, 8], [24, 398, 84, 10], [38, 398, 44, 7]]) A.runTo(C, [[cx + x, y], [cx + x + 1, y + l * 0.5], [cx + x, y + l]], w, w * 0.7, { col: '#ecdcb4', rim: '#6a5430', lite: '#ffffff', bead: 1.3, lw: 2.6, seed: Math.round(x + 40) });
  // the flame, squeezed out under the iron
  PV.halo(C, [cx, 380], 240, 0.75, '#ffb850'); const top = [cx - 2, 250]; PV.flames(C, [{ b: [cx - 18, 386], a: -158, L: 66, w: 24, s: 7, ph: 1 }, { b: [cx + 18, 386], a: -26, L: 78, w: 26, s: -8, ph: 2 }, { b: [cx, 390], a: -92, L: 40, w: 34, s: 3, ph: 3 }], { glow: 0.7 });
  PV.steamJet(C, [[cx + 44, 340], [cx + 70, 270], [cx + 52, 190], [cx + 84, 100]], 8, 26, { op: 0.5, seed: 6 }); X.snuffer(C, [436, 194], top, 62, 108); require('../parts_hxu').farFist(C, R, 1.5, {}); require('../parts_hxr').wraps(C, R.J('hand_f'), U.ang(R.J('forearm_f'), R.J('hand_f')), 19); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
