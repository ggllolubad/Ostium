'use strict';
// Repetition (OC, 2026-12-23). A temple terrace at sunset. She strikes the first of five bronze gongs -> each answers the one before it, the same note five times -> and each ring of sound throws one more foe over backward.
// Anchor: the row of gongs. Layers: sky, mountains, mist, pines -> balustrade, terrace -> beam and posts, gongs -> rings -> foes -> her, beater.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), B = require('../parts_bm'), Q = require('../parts_or4'), V = require('../parts_or5'), G = require('../parts_or6'), OF = require('../parts_orf'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T, { dir, add, mul, sub, frame } = G.T6;
module.exports = () => {
  const C = hy.card('or_repetition', { land: [620, 250] }), r = rng(5), lit = '#ffe0a0', xs = [196, 384, 572, 760, 948], gy = 214, R = 68, by = 106;
  path(C, 'M-10,-10H1130V500H-10Z', lg(C, [[0, '#3c7c94'], [0.45, '#a8c4a8'], [0.8, '#ffd890'], [1, '#ffb868']], 0, 0, 0, 440)); C.raw(`<circle cx="664" cy="356" r="58" fill="#fff4d0"/>`); PV.halo(C, [664, 356], 380, 0.8, '#ffe0a0');
  for (const [x, y, w] of [[200, 60, 190], [560, 40, 240], [900, 74, 210], [1060, 150, 150], [80, 170, 150]]) for (const k of [1, 0.6]) C.raw(`<ellipse cx="${x + (1 - k) * 80}" cy="${y - (1 - k) * 10}" rx="${w * k}" ry="${10 * k}" fill="${k < 1 ? '#fff0cc' : '#7ca0a0'}" opacity="0.6" ${SOFT}/>`);
  G.range(C, [[-20, 330], [60, 268], [130, 310], [230, 236], [320, 330], [420, 300], [520, 372], [640, 392], [800, 372], [900, 300], [980, 334], [1070, 254], [1140, 300]], 480, { col: '#84a4a4', lite: '#c8c4a4', haze: '#ffe4b0', seed: 6, lx: 1, w: 2 });
  G.range(C, [[-20, 392], [90, 356], [190, 398], [330, 380], [470, 430], [760, 436], [880, 388], [1000, 410], [1140, 366]], 490, { col: '#5c8488', lite: '#7c9c94', haze: '#ffdca0', seed: 8, lx: 1, w: 2 });
  for (let i = 0; i < 9; i++) C.raw(`<ellipse cx="${f(r() * 1120)}" cy="${f(430 + r() * 40)}" rx="${f(140 + r() * 120)}" ry="${f(12 + r() * 12)}" fill="#fff0cc" opacity="0.5" ${SOFT}/>`);
  G.boughPine(C, 40, 500, 330, { seed: 5, lean: 0.16 }); G.boughPine(C, 1084, 500, 300, { seed: 9, flip: -1, lean: 0.18 });
  // the terrace: low balustrade, pale slabs in perspective
  const P = V.cam(572, 372, 1.6, 640), st = { col: '#b8a888', dark: '#4c3c2c', lite: '#fff4d0', w: 4, r: 7 };
  for (let i = 0; i < 15; i++) body(C, PL([[i * 80 - 6, 452], [i * 80 + 14, 452], [i * 80 + 14, 496], [i * 80 - 6, 496]]), { ...st, w: 3, r: 4 }); body(C, 'M-20,440H1140V456H-20Z', { ...st, w: 3.4, r: 4 }); body(C, 'M-20,490H1140V506H-20Z', { ...st, w: 3.4, r: 4 });
  path(C, 'M-10,504H1130V640H-10Z', lg(C, [[0, '#c4ac84'], [1, '#8c7254']], 0, 504, 0, 612)); for (const y of [526, 556, 596]) line(C, [[-10, y], [1130, y]], 3, '#4c3824', 0.75); [[504, 526], [526, 556], [556, 596], [596, 640]].forEach(([a, b], j) => { for (let i = -10; i < 11; i++) { const X = i + (j % 2) / 2, k = y => (y - 372) * 1.02; line(C, [[572 + X * k(a), a], [572 + X * k(b), b]], 3, '#4c3824', 0.7); } }); path(C, 'M-10,498H1130V516H-10Z', '#2c1c10', `opacity="0.4" ${SOFT}`);
  // the frame: red posts, one long beam with a tiled ridge
  const red = { base: '#9c3424', dark: '#340c08', lite: '#e88c6c', edge: '#ffe0b0' }; for (const x of [102, 290, 478, 666, 854, 1042]) { V.under(C, x, 536, 40, 7, 0.6); PV.fbar(C, [[x, 530], [x, 320], [x, by]], [11, 11, 11], { pal: red, t: 5, grain: 5, seed: x }); body(C, PL([[x - 20, 520], [x + 20, 520], [x + 25, 540], [x - 25, 540]]), { ...st, w: 4 }); }
  PV.fbar(C, [[60, by + 18], [572, by + 18], [1084, by + 18]], [8, 8, 8], { pal: red, t: 4, grain: 14, seed: 3 }); PV.fbar(C, [[34, by - 10], [572, by - 4], [1110, by - 10]], [13, 13, 13], { pal: red, t: 5, grain: 14, seed: 6 });
  body(C, S([[2, by - 40], [60, by - 30], [572, by - 24], [1084, by - 30], [1118, by - 40], [1108, by - 20], [1060, by - 12], [572, by - 6], [84, by - 12], [12, by - 20]], 0.4), { col: '#4c6468', dark: '#142024', lite: '#c8e0d0', w: 5, r: 6, sh: [0, 5], inside: () => { for (let i = 0; i < 75; i++) line(C, [[i * 15, by - 44], [i * 15 + 3, by - 8]], 2.4, '#1c2c30', 0.8); } });
  xs.forEach((x, i) => { PV.halo(C, [x, gy], 120, 0.5, '#ffd070'); G.gong(C, [x, gy], R, by + 26, { seed: i + 3 }); });
  // the sound, the same every time
  xs.forEach((x, i) => { G.tolls(C, [x, gy], -30, 120, [[R + 13, 3, 1], [R + 25, 3.6, 1], [R + 39, 4.4, 0.95], [R + 55, 5.4, 0.9]]); });
  // the foes: hands clapped to their hoods against the noise, blades dropped; the last still has his
  const FO = [{ x: 396, lean: [-20, -12, 2, 20, 32], dy: [0, 0, 1, 6, 10], hd: -12, near: { el: [-20, -146], wr: [38, -190], a: -66 }, far: { el: [106, -172], wr: [82, -214], a: -140 } }, { x: 604, lean: [-22, -12, 4, 22, 34], dy: [0, 0, 0, 5, 9], hd: -10, near: { el: [-12, -138], wr: [44, -186], a: -78 }, open: [[90, -142], [98, -92]] }, { x: 830, lean: [16, 6, -4, -22, -38], dy: [0, 0, 2, 12, 22], hd: 16, near: { el: [-80, -112], wr: [-48, -176], a: -58 }, far: { el: [40, -138], wr: [-6, -204], a: -152 } }, { x: 1000, lean: [-10, -6, 2, 10, 16], dy: [0, 0, 0, 2, 3], hd: -8, far: { el: [90, -168], wr: [66, -218], a: -136 }, sword: [[-50, -140], [-72, -94]] }];
  FO.forEach((q, i) => { const y = 592, H = 276, k = 0.42, F = { k, lean: q.lean, dy: q.dy }, sp = G.spineOf([q.x, y], H, F), sh = L2(sp[3], sp[4], 0.45), T = p => [q.x + p[0], y + p[1]], rim = '#f0c890'; V.under(C, q.x - 6, y, 66, 7, 0.55);
    if (q.open) Q.T.backArm(C, { col: '#0c0908' }, add(sh, [14, 4]), T(q.open[0]), T(q.open[1]), k, 'open', rim);
    if (q.far) Q.T.backArm(C, { col: '#0c0908' }, add(sh, [14, 6]), T(q.far.el), T(q.far.wr), k, null, rim);
    const M = G.foe(C, [q.x, y], H, -1, { ...F, L: [500, 200], lit, eyes: 'wide', head: q.hd, seed: 4 + i, glow: 0.2, shadow: false, rimW: 2.8, w: [130, 104, 86, 80, 42] }), s1 = M.at(24.4, 0.1);
    if (q.far) OF.flatHand(C, M.col, T(q.far.wr), q.far.a, k * 0.98, { rim, m: -1 });
    if (q.near) OF.clapArm(C, M, s1, T(q.near.el), T(q.near.wr), q.near.a, { k, rim, m: -1 });
    if (q.sword) { const w = T(q.sword[1]), u = dir(102); Q.T.backArm(C, M, s1, T(q.sword[0]), w, k, null, rim); require('../parts_bw').sword(C, w, add(w, mul(u, 82)), { w: 6 }); PV.gripFist(C, w, u, k * 1.1, { col: M.col, rim, op: 0.95 }); } });
  { const W = require('../parts_bw'); W.sword(C, [286, 566], [214, 588], { w: 6 }); W.sword(C, [704, 580], [766, 590], { w: 5.4 }); const Z = frame([486, 582], 4); W.battleAxe(C, Z(-46, 0), Z(40, 0), { sd: -1, W: 36 }); }
  // her
  V.under(C, 92, 596, 90, 8, 0.55); const fx = [150, 322], ba = -64, R0 = Q.seer(C, { at: [84, 402], scale: 0.64, torso: -2, head: -8, lit: { dx: -4, dy: 3, rim: lit } }, { n: { to: fx, hand: 'fist', a: -40 }, f: { to: [180, 400], hand: 'open', a: 0, dir: [0, 1] } });
  for (const [a, l] of [[-20, 24], [12, 30], [44, 24], [-54, 22]]) { const u = dir(a), p = add([196, 252], mul(u, 26)); line(C, [p, add(p, mul(u, l))], 3.2, '#fff4c0', 0.95); }
  R0.draw({ mid: () => G.beater(C, fx, ba, 62, 0.9) });
  return C.svg();
};
