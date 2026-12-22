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
    T.arcs(C, [[[990, 402], [1086, 336]], [[1000, 410], [956, 520]], [[1006, 412], [1030, 532]], [[996, 404], [914, 404]]], { seed: 12, w: 4 }); PV.halo(C, [998, 406], 46, 0.9, '#d8c8ff'); }
  C.raw('</g>');
  // ---- the near foe, axe high, an arm up against the blaze
  sh(756, 614, 120); { const flat = { col: '#120d0b', rim: '#e8bc84', op: 0.9, drop: 0, lw: 3.2 }, W = require('../parts_bw'), sp = [[716, 660], [722, 566], [738, 476], [772, 392], [792, 344]];
    // the axe arm is behind the body, so the cape and the back keep their own outline
    PV.sleeve(C, [806, 402], [884, 420], [906, 330], 0.74, { ...flat, hand: null }); W.battleAxe(C, [908, 400], [900, 190], { sd: 1, W: 74 }); PV.gripFist(C, [905, 330], [-0.02, -1], 0.8, { col: '#120d0b', rim: '#e8bc84', op: 0.9 });
    const M = Y.foe(C, sp, 0.8, -1, { ...F, eyes: 'wide', seed: 7, head: -12, wind: 0.35 }); M.arm([746, 404], [692, 436], [662, 364], 'open');
    // frost: ice grown over the raised arm and shoulder ; toxin: slime poured over it and down the front. One on the other at the shoulder
    T.iceBand(C, [[784, 408], [748, 418], [712, 440], [688, 436], [674, 408], [665, 378]], [44, 25], { seed: 14, cols: 5, crown: 20, cracks: 4, op: 0.98 }); V.hang(C, [[696, 468, 40, 13], [718, 472, 74, 18], [738, 468, 30, 11]]);
    T.slimePatch(C, [780, 446], 62, { seed: 7, long: 1.5, v: -1 }); }
  // what flies over to them out of the fire
  T.arcs(C, [[[588, 196], [654, 322]]], { seed: 8, w: 4 }); T.chips(C, [[622, 214], [648, 254], [612, 292], [690, 262], [716, 306], [742, 214]], 5); T.beads(C, [[630, 320], [604, 246], [668, 226], [700, 342]], 6); for (const [x, y, r] of [[636, 180, 4], [600, 330, 4.5], [676, 292, 3.6], [720, 236, 3.4], [580, 150, 4], [652, 398, 4]]) PV.fleck(C, [x, y], r, [1, 0.5], 5);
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
