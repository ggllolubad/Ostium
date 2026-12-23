'use strict';
// Red Letter (OR, 2026-12-23). A scriptorium by candle. She writes one great red letter on the parchment before her, the page turned to her, quill between finger and thumb -> as the strokes are made, the same letter opens as cuts across the breast of the foe standing beyond the desk, axe in hand.
// Anchor: the letter on the sheet, copied on the foe. Layers: room -> foe, its letter -> desk, parchment, letter -> her far hand, her -> quill, near hand.
const { K, A, PV, W, O, Q, N, hy, f, foe, line, S, PL, body, path, clip, L2, INK, SOFT, rng, D2 } = require('../parts_orr'), T3 = require('../parts_du3');
module.exports = () => {
  const C = hy.card('or_red_letter', { land: [640, 330] }), lit = '#ffd494'; O.scriptorium(C, { L: [980, 320] }); PV.halo(C, [800, 260], 300, 0.4, '#ffc880');
  const F = foe(C, [872, 640], 1.08, -1, { L: [1000, 330], lit, head: -10, bend: [0, 0, 2, -8, -18], seed: 6, glow: 0.3, w: [102, 96, 96, 92, 42], near: { sh: [10, -290], el: [96, -316], wr: [122, -400], hand: 'fist' } }); F.faxe(-96, 88, -1, 74, 70); F.back([-142, -258], [-164, -334], 'open');
  // the letter cut into cloth and what is under it: each stroke a ragged cut with wet red inside, its lips lit; it bends with the breast
  { const c = [884, 408], P = (x, y) => [c[0] + (x - 0.5) * 112 * Math.cos((x - 0.5) * 0.9), c[1] + (y - 0.5) * 112 + Math.abs(x - 0.5) * 8], cut = (q, w) => { const p = q.map(e => P(...e)); C.raw(`<path d="${A.ribD(p, w.map(v => v + 7), 40, 0, 3)}" fill="#4c0806" opacity="0.75" ${SOFT}/><path d="${A.ribD(p, w.map(v => v * 1.05), 40, 0.05, 5)}" fill="#7c0f0a"/><path d="${A.ribD(p.map(e => [e[0] - 1, e[1] - 0.6]), w.map(v => v * 0.62), 40, 0.06, 7)}" fill="#a81a12"/>`); const m = p.map(e => [e[0] - 1.8, e[1] - 1]); line(C, [L2(m[0], m[1], 0.5), m[1], L2(m[1], m[m.length - 1], 0.5)], 1.6, '#ff9078', 0.65); };
    cut([[0.52, -0.02], [0.42, 0.34], [0.26, 0.7], [0.04, 0.98]], [0.8, 4.4, 4.8, 0.6]); cut([[0.46, 0.0], [0.6, 0.3], [0.74, 0.66], [0.98, 1.02]], [1.2, 7, 7.6, 0.8]); cut([[0.26, 0.66], [0.48, 0.58], [0.76, 0.64]], [0.8, 4, 0.8]);
    for (const [x, y, l, w, k] of [[0.76, 0.76, 62, 5, 2], [0.24, 0.76, 30, 3.4, 1]]) { const p = P(x, y); T3.thinRun(C, [p, [p[0] + 2, p[1] + l * 0.5], [p[0] - 1, p[1] + l]], w, k); } }
  // desk and the sheet on it, laid in perspective, its head away from her
  O.desk(C, { x0: 400, x1: 1090, y0: 546, y1: 640 });
  const pq = [[520, 484], [944, 484], [1012, 640], [462, 640]], sh = (u, v) => { const t = v * (0.8 + 0.2 * v); return L2(L2(pq[0], pq[1], u), L2(pq[3], pq[2], u), t); }, edge = [...Array.from({ length: 9 }, (_, i) => sh(i / 8, 0)), ...Array.from({ length: 6 }, (_, i) => sh(1, i / 5)), ...Array.from({ length: 9 }, (_, i) => sh(1 - i / 8, 1)), sh(0, 0.5)];
  C.raw(`<path d="${PL(edge)}" fill="#0c0604" opacity="0.6" transform="translate(6,8)" ${SOFT}/>`); path(C, PL(edge), '#ecdcb4', `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`); clip(C, PL(edge), () => { path(C, PL(edge), '#a87c44', `opacity="0.35" transform="translate(-60,40)" ${SOFT}`); });
  body(C, S([sh(0.965, 0), sh(1.02, 0.02), sh(1.03, 0.5), sh(1.03, 1), sh(0.97, 1), sh(0.955, 0.5)], 0.5), { col: '#f6ead0', dark: '#8c6a3c', lite: '#fff', w: 4, r: 6 });
  // her frame on the sheet: s left to right as she reads (away from us to us), t from the head of the page (right) to its foot (left)
  const H = (s, t) => sh(0.94 - t * 0.9, 0.04 + s * 0.9);
  for (let i = 0; i < 4; i++) { const n = 9; for (let j = 0; j < n; j++) { if (j % 4 === 3) continue; const a = H(0.76 + j * 0.026, 0.08 + i * 0.1), b = H(0.76 + (j + 0.7) * 0.026, 0.08 + i * 0.1); line(C, [a, b], 3, '#5c3c24', 0.75); } }
  // the letter in wet red ink: a broad pen's strokes, thin to thick to thin, no line round them, the ink darker where it pooled, a little soaked into the skin
  const st = (q, w) => { const p = q.map(e => H(...e)); C.raw(`<path d="${A.ribD(p, w.map(v => v + 2.4), 48, 0, 3)}" fill="#a8402c" opacity="0.4" ${SOFT}/><path d="${A.ribD(p, w, 48, 0.03, 3)}" fill="#a81812"/><path d="${A.ribD(p.map(e => [e[0] + 1.5, e[1] + 2]), w.map(v => v * 0.5), 48, 0.04, 6)}" fill="#7c0c0a" opacity="0.7"/>`); const c = PV.curve(p, 30); line(C, c.slice(9, 20).map(e => [e[0] - 1, e[1] - Math.max(...w) * 0.42]), 1.8, '#ffb09c', 0.6); };
  st([[0.02, 0.6], [0.05, 0.5], [0.2, 0.32], [0.4, 0.04]], [1, 3.4, 4.6, 1.6]); st([[0.33, 0.1], [0.36, 0.03], [0.5, 0.26], [0.63, 0.52], [0.73, 0.6]], [1, 7.6, 11, 11.6, 1.6]); st([[0.13, 0.44], [0.24, 0.37], [0.4, 0.41], [0.58, 0.4]], [1, 5.6, 4, 1]);
  W.taper(C, [1076, 540], 70, 13);
  const tip = H(0.68, 0.6), pn = [tip[0] - 6, tip[1] - 52], e = [tip[0] - 26, tip[1] - 258], R = Q.seer(C, { at: [330, 640], scale: 1.7, torso: 20, head: 6, lit: { dx: 6, dy: 5, rim: lit } }, { n: { to: pn, hand: 'pinch', abs: 26, dir: [0, 1] }, f: { to: [534, 520], hand: 'flat', abs: 16, dir: [0.2, 1] } });
  R.draw(); O.quillPen(C, tip, e); K.lit(C, () => R.over('n', ['index', 'thumb']), { dx: 2, dy: 2, rim: lit, solid: 1 });
  return C.svg();
};
