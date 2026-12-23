'use strict';
// Red Letter (OR, 2026-12-23). A scriptorium by candle. She writes one great red letter on the parchment before her, the page turned to her, quill between finger and thumb -> as the strokes are made, the same letter lifts off the page and stands in the air, wet and red, before the foe beyond the desk, who stops with its axe up.
// Anchor: the letter on the sheet, copied in the air. Layers: room -> foe -> desk, parchment, letter -> her far hand, her -> quill, near hand.
const { K, A, PV, W, O, Q, N, hy, f, foe, line, S, PL, body, path, clip, L2, INK, SOFT, rng, D2 } = require('../parts_orr');
module.exports = () => {
  const C = hy.card('or_red_letter', { land: [640, 330] }), lit = '#ffd494'; O.scriptorium(C, { L: [980, 320] }); PV.halo(C, [800, 260], 300, 0.4, '#ffc880');
  const F = foe(C, [934, 640], 1.08, -1, { L: [1000, 330], lit, head: -10, bend: [0, 0, 2, -8, -18], seed: 6, glow: 0.3, w: [102, 96, 96, 92, 42], near: { sh: [10, -290], el: [96, -316], wr: [122, -400], hand: 'fist' } }); F.faxe(-96, 88, -1, 74, 70); F.back([-104, -244], [-124, -330], 'open');
  C.raw(`<path d="M1030,262L1045,256L1046,282L1030,280Z" fill="${F.M.col}"/>`);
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
  // the same letter lifted off the page: the wet strokes stand in the air between her and the foe, drops of the ink still rising to it
  { const P = (x, y) => [708 + x * 112, 300 + y * 150]; PV.halo(C, P(0.5, 0.5), 130, 0.55, '#ff5038'); const SK = []; const up = (q, w, pass) => { const p = q.map(e => P(...e)); if (!pass) { SK.push([q, w]); C.raw(`<path d="${A.ribD(p, w.map(v => v + 4), 48, 0, 3)}" fill="#2c0403"/>`); return; } C.raw(`<path d="${A.ribD(p, w, 48, 0.03, 3)}" fill="#c8241a"/>`); const c = PV.curve(p, 30); line(C, c.slice(6, 23).map(e => [e[0] - 1.5, e[1] - 1]), 2.2, '#ffb09c', 0.8); };
    up([[0.47, 0.06], [0.39, 0.34], [0.24, 0.7], [0.02, 1]], [1.6, 5, 6, 2]); up([[0.45, 0], [0.56, 0.24], [0.74, 0.64], [1, 1]], [2, 11, 12.6, 2.4]); up([[0.2, 0.66], [0.46, 0.58], [0.78, 0.66]], [1.6, 5.4, 1.6]);
    for (const [q, w] of SK.slice()) up(q, w, 1);
    const r = rng(7); for (const [x, y, k] of [[720, 474, 5], [742, 500, 4], [764, 470, 6], [788, 492, 4.4], [812, 476, 5], [752, 524, 3.4], [700, 498, 3.6], [828, 508, 3.2]]) C.raw(`<path d="M${x},${y - k * 1.5}q${f(k * 1.1)},${f(k * 1.5)} 0,${f(k * 2.6)}q${f(-k * 1.1)},${f(-k * 1.1)} 0,${f(-k * 2.6)}" fill="#c8241a" stroke="#2c0403" stroke-width="2.2"/>`); void r; }
  W.taper(C, [1076, 540], 70, 13);
  const tip = H(0.68, 0.6), pn = [tip[0] - 6, tip[1] - 52], e = [tip[0] - 26, tip[1] - 258], R = Q.seer(C, { at: [330, 640], scale: 1.7, torso: 20, head: 6, lit: { dx: 6, dy: 5, rim: lit } }, { n: { to: pn, hand: 'pinch', abs: 26, dir: [0, 1] }, f: { to: [534, 520], hand: 'flat', abs: 16, dir: [0.2, 1] } });
  R.draw(); O.quillPen(C, tip, e); K.lit(C, () => R.over('n', ['index', 'thumb']), { dx: 2, dy: 2, rim: lit, solid: 1 });
  return C.svg();
};
