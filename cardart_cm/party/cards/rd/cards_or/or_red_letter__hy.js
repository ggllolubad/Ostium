'use strict';
// Red Letter (OR, 2026-12-23). A scriptorium by candle. She writes one great red letter on the parchment before her, the page turned to her, quill between finger and thumb -> as the strokes are made, the same letter opens as cuts across the breast of the foe standing beyond the desk, axe in hand.
// Anchor: the letter on the sheet, copied on the foe. Layers: room -> foe, its letter -> desk, parchment, letter -> her far hand, her -> quill, near hand.
const { K, A, PV, W, O, Q, N, hy, f, foe, line, S, PL, body, path, clip, L2, INK, SOFT, rng, D2 } = require('../parts_orr'), T3 = require('../parts_du3');
module.exports = () => {
  const C = hy.card('or_red_letter', { land: [640, 330] }), lit = '#ffd494'; O.scriptorium(C, { L: [980, 320] }); PV.halo(C, [800, 260], 300, 0.4, '#ffc880');
  const F = foe(C, [872, 640], 1.08, -1, { L: [1000, 330], lit, head: -10, bend: [0, 0, 2, -8, -18], seed: 6, glow: 0.3, w: [102, 96, 96, 92, 42], near: { sh: [10, -290], el: [96, -316], wr: [122, -400], hand: 'fist' } }); F.faxe(-96, 88, -1, 74, 70); F.back([-112, -300], [-124, -396], 'open');
  // the letter cut into cloth and what is under it: each stroke a ragged cut with wet red inside, its lips lit; it bends with the breast
  { const c = [884, 408], P = (x, y) => [c[0] + (x - 0.5) * 112 * Math.cos((x - 0.5) * 0.9), c[1] + (y - 0.5) * 112 + Math.abs(x - 0.5) * 8], cut = (q, w) => { const p = q.map(e => P(...e)); C.raw(`<path d="${A.ribD(p, w.map(v => v + 4), 40, 0.22, 3)}" fill="#050202"/><path d="${A.ribD(p, w, 40, 0.26, 5)}" fill="#8c120c"/><path d="${A.ribD(p.map(e => [e[0] - 1.4, e[1] - 1]), w.map(v => v * 0.32), 40, 0.4, 7)}" fill="#c83020"/>`); };
    cut([[0.5, 0.02], [0.36, 0.4], [0.2, 0.74], [0.06, 1.0]], [1.5, 5.5, 6.5, 1.5]); cut([[0.5, 0.0], [0.62, 0.36], [0.78, 0.72], [0.94, 1.02]], [1.5, 7, 7, 1.5]); cut([[0.24, 0.66], [0.48, 0.6], [0.78, 0.66]], [1, 4.5, 1.5]);
    for (const [x, y, l, w, k] of [[0.2, 0.76, 40, 5, 1], [0.78, 0.74, 58, 6, 2], [0.5, 0.62, 34, 4, 4]]) { const p = P(x, y); T3.thinRun(C, [p, [p[0] + 2, p[1] + l * 0.5], [p[0] - 1, p[1] + l]], w, k); } }
  // desk and the sheet on it, laid in perspective, its head away from her
  O.desk(C, { x0: 400, x1: 1090, y0: 546, y1: 640 });
  const pq = [[520, 484], [944, 484], [1012, 640], [462, 640]], sh = (u, v) => { const t = v * (0.8 + 0.2 * v); return L2(L2(pq[0], pq[1], u), L2(pq[3], pq[2], u), t); }, edge = [...Array.from({ length: 9 }, (_, i) => sh(i / 8, 0)), ...Array.from({ length: 6 }, (_, i) => sh(1, i / 5)), ...Array.from({ length: 9 }, (_, i) => sh(1 - i / 8, 1)), sh(0, 0.5)];
  C.raw(`<path d="${PL(edge)}" fill="#0c0604" opacity="0.6" transform="translate(6,8)" ${SOFT}/>`); path(C, PL(edge), '#ecdcb4', `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`); clip(C, PL(edge), () => { path(C, PL(edge), '#a87c44', `opacity="0.35" transform="translate(-60,40)" ${SOFT}`); });
  body(C, S([sh(0.965, 0), sh(1.02, 0.02), sh(1.03, 0.5), sh(1.03, 1), sh(0.97, 1), sh(0.955, 0.5)], 0.5), { col: '#f6ead0', dark: '#8c6a3c', lite: '#fff', w: 4, r: 6 });
  // her frame on the sheet: s left to right as she reads (away from us to us), t from the head of the page (right) to its foot (left)
  const H = (s, t) => sh(0.94 - t * 0.9, 0.04 + s * 0.9);
  for (let i = 0; i < 4; i++) { const n = 9; for (let j = 0; j < n; j++) { if (j % 4 === 3) continue; const a = H(0.76 + j * 0.026, 0.08 + i * 0.1), b = H(0.76 + (j + 0.7) * 0.026, 0.08 + i * 0.1); line(C, [a, b], 3, '#5c3c24', 0.75); } }
  const st = (q, w) => { const p = q.map(e => H(...e)); C.raw(`<path d="${A.ribD(p, w, 40, 0.06, 3)}" fill="#b01a14" stroke="#5a0806" stroke-width="2.4" stroke-linejoin="round"/>`); line(C, p.map(e => [e[0] + 1, e[1] - 2]), 2, '#ff8a70', 0.6); };
  st([[0.05, 0.56], [0.2, 0.34], [0.37, 0.07]], [3, 6, 8]); st([[0.36, 0.05], [0.52, 0.32], [0.68, 0.58]], [6, 10, 10]); st([[0.15, 0.4], [0.32, 0.38], [0.57, 0.4]], [4, 6, 5]); for (const [a, b] of [[[0.0, 0.57], [0.12, 0.55]], [[0.61, 0.6], [0.75, 0.57]]]) st([a, L2(a, b, 0.5), b], [2, 4, 2]);
  W.taper(C, [1076, 540], 70, 13);
  const tip = H(0.68, 0.6), pn = [tip[0] - 6, tip[1] - 52], e = [tip[0] - 26, tip[1] - 258], R = Q.seer(C, { at: [330, 640], scale: 1.7, torso: 20, head: 6, lit: { dx: 6, dy: 5, rim: lit } }, { n: { to: pn, hand: 'pinch', abs: 26, dir: [0, 1] }, f: { to: [534, 520], hand: 'flat', abs: 16, dir: [0.2, 1] } });
  R.draw(); O.quillPen(C, tip, e); K.lit(C, () => R.over('n', ['index', 'thumb']), { dx: 2, dy: 2, rim: lit, solid: 1 });
  return C.svg();
};
