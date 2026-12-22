'use strict';
// Auto-da-fe (second picture, 2026-12-22; the crowd round a stake is gone). A great stone hall of judgement at dusk. On the dais he holds a foe's sealed confession over a tall iron fire-basket and lets its foot down into the
// fire -> the fire leaps out of the basket in every course's colour at once: fire, frost, lightning, poison -> out on the floor two armed foes stagger as the same colours catch on them, one on the other.
// Anchor: the basket and its many-coloured fire. The writ faces him, so we see it at a slant. Layers: hall, banners -> light -> foes, colours on them -> dais -> him -> basket back, fire, writ, basket front -> flying bits.
const K = require('../r2kit'), PV = require('../parts_pv'), Y = require('../parts_x2'), Z = require('../parts_pv3'), T = require('../parts_tu'), V = require('../parts_ve3'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_auto_da_fe', { land: [540, 300] }), c = T.judgementHall(C, { dais: [-6, -0.5, 0.3] }), B = [464, 372];
  T.standBanner(C, c, -1.42, 6.3, 3.4, { col: '#8a2c30', seed: 4 }); T.standBanner(C, c, 3.1, 5.0, 3.3, { col: '#8a2c30', seed: 7 });
  PV.halo(C, [500, 250], 520, 0.55, '#ff9a48'); PV.halo(C, [640, 160], 300, 0.35, '#7a90f0');
  // the floor takes the colours
  for (const [x, y, w, col] of [[700, 590, 150, '#ff9a40'], [850, 604, 130, '#58a8f0'], [960, 580, 120, '#8a62f0'], [760, 560, 110, '#70c040']]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.16}" fill="${col}" opacity="0.3" filter="url(#soft2)"/>`);
  const F = { L: [560, 280], lit: '#ffd8a0', glow: 0.14, rimW: 4.2 }, sh = (x, y, w) => C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.13}" fill="#000" opacity="0.65" filter="url(#soft)"/>`), mf = T.manyFire;
  // ---- the far foe, sword up, flung back on his heels
  C.raw('<g transform="translate(12,-2)">');
  sh(976, 572, 90); { const M = Y.foe(C, [[950, 576], [956, 506], [970, 438], [992, 374], [1006, 334]], 0.66, -1, { ...F, eyes: 'wide', seed: 5, head: -14 });
    const E = (o, ...t) => t.map(k => M.at(k, o)); M.sword([1016, 384], [1066, 392], [1080, 306], -86, 196, 10);
    T.burnEdge(C, [...E(0.96, 1, 5, 9, 13, 16)], 50, { seed: 5, lean: 6 }); T.burnEdge(C, [M.at(0.4, -0.9), M.at(0.6, -0.2), M.at(0.4, 0.6)], 44, { seed: 8 }); M.arm([970, 384], [922, 416], [896, 366], 'open');
    T.slimePatch(C, [984, 420], 56, { seed: 5, long: 1.2 }); T.arcs(C, [[[1010, 404], [1086, 340]], [[926, 398], [1018, 436]]], { seed: 12, w: 3.6 }); }
  C.raw('</g>');
  // ---- the near foe, axe high, an arm up against the blaze
  sh(756, 614, 120); { const M = Y.foe(C, [[726, 640], [736, 552], [754, 468], [782, 388], [798, 340]], 0.8, -1, { ...F, eyes: 'wide', seed: 7, head: -12 });
    const E = (o, ...t) => t.map(k => M.at(k, o)); M.axe([812, 398], [884, 402], [884, 292], -96, 86, 74, -1, 66); M.arm([752, 402], [694, 432], [664, 362], 'open');
    T.burnEdge(C, [...E(-0.97, 2.5, 6, 10, 14, 17)], 62, { seed: 5, lean: 10 }); T.burnEdge(C, [M.at(2.2, -0.9), M.at(2.6, -0.1), M.at(2.4, 0.8)], 56, { seed: 9 });
    // ice grown over his raised arm and shoulder, slime poured over it down his front, lightning crawling through both
    T.iceBand(C, [[800, 412], [756, 420], [716, 438], [690, 432], [676, 404], [667, 374]], [46, 25], { seed: 14, cols: 5, crown: 20, cracks: 4, op: 0.98 }); V.hang(C, [[700, 466, 40, 13], [722, 470, 74, 18], [742, 466, 30, 11]]);
    T.slimePatch(C, [792, 440], 66, { seed: 7, long: 1.35, v: -1 });
    T.arcs(C, [[[700, 404], [838, 424]], [[842, 408], [898, 330]], [[740, 520], [812, 566]], [[826, 430], [806, 566]]], { seed: 21, w: 4 }); }
  // what flies over to them out of the fire
  T.arcs(C, [[[588, 196], [654, 322]]], { seed: 8, w: 4 }); T.chips(C, [[622, 214], [648, 254], [612, 292], [690, 262], [716, 306], [742, 214]], 5); T.beads(C, [[630, 320], [604, 246], [668, 226], [700, 342], [932, 334], [898, 330]], 6); for (const [x, y, r] of [[636, 180, 4], [600, 330, 4.5], [676, 292, 3.6], [720, 236, 3.4], [580, 150, 4], [652, 398, 4]]) PV.fleck(C, [x, y], r, [1, 0.5], 5);
  c.dais(); for (const [x, y, w, col] of [[330, 520, 130, '#ff9a40'], [600, 500, 90, '#58a8f0'], [540, 560, 120, '#8a62f0'], [400, 590, 120, '#70c040']]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.2}" fill="${col}" opacity="0.24" filter="url(#soft2)"/>`);
  // ---- him, on the dais, leaning back from the heat
  const s = 0.74, g = [330, 190], o = { at: [172, 354], scale: s }, R = Z.him(C, { torso: 2, head: 4 }, o, { n: g, f: [228, 330], feet: { n: [144, 556], f: [226, 552] } }, { lit: '#ffd8a0', dx: 5 }); C.raw('<ellipse cx="180" cy="566" rx="120" ry="12" fill="#000" opacity="0.6" filter="url(#soft)"/>'); R.put();
  // ---- the basket and its fire
  T.fireBasket(C, B, 112, 104, 562, 'back'); const [x, y] = B;
  mf(C, [x, y + 2], 104, 356, { rows: 6, n: 8, lean: 70, seed: 12, tl: 0.42, foot: 16 });
  T.slantWrit(C, [[g[0] - 12, g[1] + 2], [g[0] + 34, g[1] - 16], [g[0] + 26, g[1] + 156], [g[0] + 82, g[1] + 196]], { rows: 9, seed: 5, seal: false, wax: [0.5, 0.6], head: true, w: 1.7, step: 0.06 }); R.over(['hand_n']);
  mf(C, [x - 58, y + 8], 44, 112, { rows: 1, n: 5, lean: 6, seed: 3, tl: 0.7, order: ['fire', 'toxin', 'fire'], crown: false }); mf(C, [x + 40, y + 16], 60, 96, { rows: 1, n: 5, lean: 12, seed: 6, order: ['bolt', 'fire', 'frost'], crown: false });
  T.fireBasket(C, B, 112, 104, 562, 'front');
  return C.svg();
};
