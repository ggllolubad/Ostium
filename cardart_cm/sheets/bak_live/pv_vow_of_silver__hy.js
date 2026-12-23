'use strict';
// Vow of Silver (pv-b2, 2026-12-22). STILL. An altar in a small apse by one thick candle at the right. The book of the vow lies open on the linen -> across both its pages somebody has laid down a bolt cast whole in silver; the leaves dip under its weight and its shadow lies on the writing away from the flame.
// Nobody reads, so the book is free to face us. Anchor: the silver bolt. Layers: apse, linen -> book, writing -> shadow -> bolt -> candle.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Z = require('../parts_pv3'), G = require('../parts_pv4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_vow_of_silver', { land: [560, 420] }); Z.candleAltar(C);
  // the niche again, clean, and the cup in it: bowl, knop, stem, foot, one closed outline
  { const x = 330, y = 326; C.raw(`<path d="M238,331V150Q238,76 ${x},44Q422,76 422,150V331Z" fill="${G.lg(C, [[0, '#0f0c10'], [1, '#4a3828']])}" stroke="${INK}" stroke-width="5"/>`); G.soft(C, x - 8, y, 58, 7, 0.6);
    const h = [[44, 0], [42, 8], [16, 16], [10, 34], [10, 48], [18, 54], [18, 62], [10, 68], [14, 80], [34, 94], [46, 122], [50, 160]], d = smooth([...h.map(([w, z]) => [x + w, y - z]), ...h.slice().reverse().map(([w, z]) => [x - w, y - z])], true, 0.4), id = 'cp' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a260c"/><stop offset="0.4" stop-color="#8a6a30"/><stop offset="0.76" stop-color="#ffe8a8"/><stop offset="1" stop-color="#7a5824"/></linearGradient>`);
    C.raw(`<path d="${d}" fill="url(#${id})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y - 160}" rx="50" ry="9" fill="#2a1a0a" stroke="${INK}" stroke-width="4"/><path d="M${x - 46},${y - 157}Q${x},${y - 146} ${x + 46},${y - 157}" stroke="#ffe8a8" stroke-width="2.6" fill="none" opacity="0.8"/>`); for (const [w, z] of [[40, 108], [17, 58], [42, 7]]) C.raw(`<path d="M${x - w},${y - z}Q${x},${y - z + 7} ${x + w},${y - z}" stroke="#3a260c" stroke-width="2.4" fill="none" opacity="0.7"/>`); }
  C.raw('<path d="M150,536L800,556L820,576L170,570Z" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const B = Z.book3(C, [486, 536], [316, 12], [26, -208], [0, -36], { bow: 0.75, th: 0.6, cover: '#33404c' }), Lp = (u, v) => B(-1, 1 - u, v), Rp = (u, v) => B(1, u, v);
  Z.nameRow(C, Lp, 0.12, 0.17, { h: 0.045, n: 9, w: 4, seed: 7, step: 0.05 }); Z.script(C, Lp, { rows: 6, u0: 0.12, u1: 0.9, v0: 0.22, v1: 0.96, h: 0.034, step: 0.0125, w: 2.1, seed: 6 }); Z.script(C, Rp, { rows: 7, u0: 0.1, u1: 0.9, v0: 0.06, v1: 0.96, h: 0.034, step: 0.0125, w: 2.1, seed: 15 });
  const a = [226, 510], b = [772, 354];
  C.raw(`<path d="M${a[0] - 14},${a[1] + 26}L${b[0] - 60},${b[1] + 40}L${b[0] - 26},${b[1] + 34}L${b[0] - 50},${b[1] + 66}L${a[0] + 10},${a[1] + 48}Z" fill="#140a04" opacity="0.9" filter="url(#soft)"/>`);
  Z.silverBolt(C, a, b, 25);
  Z.taperLit(C, [918, 470], 150, 66, { glow: 420, op: 0.9 });
  return C.svg();
};
