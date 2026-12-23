'use strict';
// Deja Vu (OB, 2026-12-23). The end of a two-lane covered bridge. She stands before the pier between its twin arches, a hand out to each -> through both, in the same instant, the very same foe takes the very same red bolt: same stagger, same cleaver leaving its hand, same gold hood pin in the air.
// Anchor: the pair. Layers: front of the bridge -> in each arch the lane, the foe, the bolt (one function, drawn twice) -> road -> her, from behind.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), Y = require('../parts_x2'), B = require('../parts_bm'), U = require('../parts_du2'), Q = require('../parts_or4'), V = require('../parts_or5'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T;
module.exports = () => {
  const C = hy.card('or_deja_vu', { land: [560, 300] }), r = rng(4), lit = '#ffeab0';
  A2.sky(C, 420, '#7ca4b4', '#f0e4c0'); path(C, 'M-10,380H1130V640H-10Z', '#64784c');
  for (const [x, y, R] of [[-6, 330, 40], [14, 366, 34], [1112, 340, 40], [1126, 372, 40]]) body(C, S(V.ell([x, y], R, R * 0.9, 12)), { col: '#5c7044', dark: '#1c2814', lite: '#c8d088', w: 3, r: 8 });
  // one foe, one bolt: the same drawing for both lanes
  const foe = c => { const q = 0.92, Z = (x, y) => [c - 22 + x * q, 502 + (y - 502) * q], G = (p, d) => [p[0] + d[0], p[1] + d[1]]; V.under(C, c - 6, 504, 90, 9, 0.6);
    B.foeLeg(C, { rim: '#e8c888' }, Z(-2, 420), Z(-30, 456), Z(-40, 484), 192, 0.56);
    { const w = [c + 62, 168], a = -158 * V.D2; require('../parts_hx').steelCleaver(C, w, [Math.cos(a), Math.sin(a)], -1, 0.8, {}); }
    const M = Y.foe(C, [Z(6, 496), Z(14, 424), Z(22, 352), Z(42, 288), Z(62, 254)], 0.59, -1, { L: [c - 160, 260], lit, eyes: 'wide', seed: 5, head: -12, rimW: 3.4, glow: 0.42, shadow: false, far: { sh: Z(58, 300), el: Z(110, 330), wr: Z(136, 282), hand: 'open', drop: 0 }, near: { sh: Z(30, 306), el: Z(-20, 382), wr: Z(-62, 402), hand: 'open', drop: 0 } });
    const hit = Z(2, 312); C.raw(`<ellipse cx="${f(hit[0] - 6)}" cy="${f(hit[1])}" rx="38" ry="32" fill="#ff5c30" opacity="0.5" ${SOFT}/>`); V.redBolt(C, [c - 150, hit[1] - 22], [hit[0] + 4, hit[1]], { L: 84, w: 5 }); V.entry(C, [hit[0] + 4, hit[1]], 9, 1, { run: 50, tuck: 0 });
    for (const [x, y, k] of [[-26, 14, 3.4], [-40, 26, 2.6], [-18, 30, 2.8], [-34, -18, 2.4]]) C.raw(`<circle cx="${f(hit[0] + x)}" cy="${f(hit[1] + y)}" r="${k}" fill="#b81c10" stroke="#3a0605" stroke-width="1.2"/>`);
    // the hood pin, in the air: a gold disc brooch with a garnet, its pin sprung open
    { const p = Z(-50, 214); PV.halo(C, p, 34, 0.85, '#ffd870'); C.g(`translate(${f(p[0])},${f(p[1])}) rotate(-28)`, C2 => { for (const [w, k] of [[6.4, INK], [3, '#e8c060']]) line(C2, [[4, 6], [16, 14], [26, 18]], w, k); body(C2, S(V.ell([0, 0], 13, 13, 16)), { col: '#d8a23c', dark: '#6c3c0c', lite: '#fff4c0', w: 3.4, r: 3 }); C2.raw(`<circle r="5.4" fill="#b01c18" stroke="${INK}" stroke-width="2"/><circle cx="-1.6" cy="-1.8" r="1.6" fill="#ffe0d0"/>`); }); } };
  V.twinPortal(C, { lane: (i, c) => foe(c), lit });
  // the road before it: stone sill, setts
  path(C, 'M-10,504H1130V640H-10Z', lg(C, [[0, '#8c8068'], [1, '#5c5040']], 0, 504, 0, 612)); body(C, PL([[8, 500], [1112, 500], [1120, 522], [0, 522]]), { col: '#a89c84', dark: '#3c3428', lite: '#fff4d0', w: 4, r: 6, inside: () => { for (let i = 1; i < 12; i++) line(C, [[i * 94, 500], [i * 94 - 4 + i * 0.7, 522]], 3, '#2c2418', 0.8); } });
  { let y = 526, h = 13, k = 0; while (y < 640) { for (let x = -30 - (k % 2) * h; x < 1130; x += h * 2.3) { const w = h * (2 + r() * 0.4); path(C, S([[x + 3, y + 2], [x + w - 2, y + 3], [x + w, y + h - 2], [x + 2, y + h - 1]], 0.5), ['#8c8270', '#7a705e', '#9c927c', '#6c6252'][Math.floor(r() * 4)], 'stroke="#2c2418" stroke-width="2.6"'); } y += h; h *= 1.2; k++; } } path(C, 'M-10,518H1130V540H-10Z', '#1c140c', `opacity="0.5" ${SOFT}`);
  for (const c of [286, 834]) path(C, PL([[c - 120, 522], [c + 120, 522], [c + 170, 620], [c - 170, 620]]), '#fff0c0', `opacity="0.2" ${SOFT}`);
  // her
  V.under(C, 560, 598, 112, 10); const R0 = Q.seerBack(C, { at: [560, 376], scale: 0.74, turn: 0.8, lit: { dx: -4, dy: 3, rim: lit } }, { l: { to: [446, 462], hand: 'open', a: 16, dir: [-0.3, 1], behind: 1 }, r: { to: [674, 462], hand: 'open', side: -1, a: -16, dir: [0.3, 1], behind: 1 } }); R0.draw();
  return C.svg();
};
