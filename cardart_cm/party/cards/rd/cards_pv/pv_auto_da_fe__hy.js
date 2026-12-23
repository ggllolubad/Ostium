'use strict';
// Auto-da-fe (second picture, 2026-12-22; the crowd round a stake is gone). A great stone hall of judgement at dusk. On the dais he holds a foe's sealed confession over a tall iron fire-basket and lets its foot down into the
// fire -> the fire leaps out of the basket in every course's colour at once: fire, frost, lightning, poison -> out on the floor two armed foes stagger as the same colours catch on them, one on the other.
// Anchor: the basket and its many-coloured fire. The writ faces him, so we see it at a slant. Layers: hall, banners -> light -> foes, colours on them -> dais -> him -> basket back, fire, writ, basket front -> flying bits.
const K = require('../r2kit'), PV = require('../parts_pv'), Y = require('../parts_x2'), Z = require('../parts_pv3'), T = require('../parts_tu'), V = require('../parts_ve3'), S = require('../parts_pvs'), G = S.G, V5 = require('../parts_pv5'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_auto_da_fe', { land: [540, 300] }), c = T.judgementHall(C, { dais: [-6, -0.5, 0.3] }), B = [464, 372];
  T.standBanner(C, c, -1.42, 6.3, 3.4, { col: '#8a2c30', seed: 4 }); T.standBanner(C, c, 3.1, 5.0, 3.3, { col: '#8a2c30', seed: 7 });
  PV.halo(C, [500, 250], 520, 0.55, '#ff9a48');
  // the floor takes the colours
  for (const [x, y, w, col] of [[700, 590, 170, '#ff9a40'], [880, 600, 150, '#ff9a40']]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.16}" fill="${col}" opacity="0.3" filter="url(#soft2)"/>`);
  const F = { L: [560, 280], lit: '#ffd8a0', glow: 0.14, rimW: 4.2 }, sh = (x, y, w) => C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.13}" fill="#000" opacity="0.65" filter="url(#soft)"/>`), mf = T.manyFire;
  // ---- the far foe, sword up, flung back on his heels
  C.raw('<g transform="translate(-18,-2)">');
  sh(976, 572, 90); { const M = Y.foe(C, [[950, 576], [956, 506], [970, 438], [992, 374], [1006, 334]], 0.66, -1, { ...F, eyes: 'wide', seed: 5, head: -14 });
    const E = (o, ...t) => t.map(k => M.at(k, o)); M.sword([1016, 384], [1066, 392], [1080, 306], -86, 196, 10);
    T.burnEdge(C, [...E(0.96, 1, 5, 9, 13, 16)], 50, { seed: 5, lean: 6 }); T.burnEdge(C, [M.at(0.4, -0.9), M.at(0.6, -0.2), M.at(0.4, 0.6)], 44, { seed: 8 }); M.arm([972, 384], [934, 462], [986, 500], 'open');
    T.arcs(C, [[[990, 402], [1086, 336]], [[1000, 410], [956, 520]], [[1006, 412], [1030, 532]], [[996, 404], [914, 404]]], { seed: 12, w: 4 }); PV.halo(C, [998, 406], 46, 0.9, '#d8c8ff'); }
  C.raw('</g>');
  // ---- the near foe, axe high, an arm up against the blaze
  sh(756, 614, 120); { const flat = { col: '#120d0b', rim: '#e8bc84', op: 0.9, drop: 0, lw: 3.2 }, W = require('../parts_bw'), sp = [[716, 660], [722, 566], [738, 476], [772, 392], [792, 344]];
    // the axe arm is behind the body, so the cape and the back keep their own outline
    PV.sleeve(C, [806, 402], [884, 420], [906, 330], 0.74, { ...flat, hand: null }); void W; V5.axe(C, [908, 400], [900, 190], 15, 74, -1); PV.gripFist(C, [905, 330], [-0.02, -1], 0.8, { col: '#120d0b', rim: '#e8bc84', op: 0.9 });
    const M = Y.foe(C, sp, 0.8, -1, { ...F, eyes: 'wide', seed: 7, head: -12, wind: 0.35 }); M.arm([746, 404], [692, 436], [662, 364], 'open');
    // frost: ice grown over the raised arm and shoulder ; toxin: slime poured over it and down the front. One on the other at the shoulder
    T.iceBand(C, [[784, 408], [748, 418], [712, 440], [688, 436], [674, 408], [665, 378]], [44, 25], { seed: 14, cols: 5, crown: 20, cracks: 4, op: 0.98 }); V.hang(C, [[696, 468, 40, 13], [718, 472, 74, 18], [738, 468, 30, 11]]);
    T.slimePatch(C, [780, 446], 62, { seed: 7, long: 1.5, v: -1 }); }
  // what flies over to them out of the fire
  for (const [x, y, r] of [[636, 180, 4], [600, 330, 4.5], [676, 292, 3.6], [720, 236, 3.4], [580, 150, 4], [652, 398, 4]]) PV.fleck(C, [x, y], r, [1, 0.5], 5);
  c.dais(); for (const [x, y, w, col] of [[400, 540, 190, '#ff9a40']]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.2}" fill="${col}" opacity="0.24" filter="url(#soft2)"/>`);
  // ---- him, on the dais, leaning back from the heat
  const s = 0.74, g = [330, 190], o = { at: [172, 354], scale: s }, U = require('../parts_du2'), pose = U.fit(C, 'pursuivant', { torso: -3, head: 4 }, { ...o, rot: 0 }, { feet: { n: [140, 552], f: [232, 550] } }).pose; C.raw('<ellipse cx="180" cy="566" rx="120" ry="12" fill="#000" opacity="0.6" filter="url(#soft)"/>'); const HM = (only) => G.man(C, pose, { ...o, lit: { dx: -5, dy: 4, rim: '#ffd8a0' }, ...(only || {}) }, { n: { to: g, hand: 'fist', grip: -70 }, f: { to: [250, 336], hand: 'open', turn: -30 }, ...(only ? { f: null, mid: H => { H.back('n'); H.hand('n'); } } : {}) }).put(); HM();
  // ---- the basket and its fire
  T.fireBasket(C, B, 112, 104, 562, 'back'); const [x, y] = B;
  V5.oneFire(C, [x - 98, y + 6], [x + 98, y + 6], 340, { seed: 12, lean: 0.2, n: 4 });
  T.slantWrit(C, [[g[0] - 12, g[1] + 2], [g[0] + 34, g[1] - 16], [g[0] + 26, g[1] + 156], [g[0] + 82, g[1] + 196]], { rows: 9, seed: 5, seal: false, wax: [0.5, 0.6], head: true, w: 1.7, step: 0.06 }); HM({ only: 'arms', glow: 0 });
  V5.oneFire(C, [x - 100, y + 14], [x + 90, y + 14], 120, { seed: 3, lean: 0.14, n: 5, glow: 0 });
  T.fireBasket(C, B, 112, 104, 562, 'front');
  return C.svg();
};
