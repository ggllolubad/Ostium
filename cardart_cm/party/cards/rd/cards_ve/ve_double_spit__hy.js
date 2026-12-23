'use strict';
// Cruet. Close, in a sacristy: from a tiny glass cruet he lets one drop of fire fall on the small flame on a foe's sleeve; it stands up twice, two great flames side by side.
// Anchor: the drop between lip and sleeve. Layers: cupboards -> foe -> its armed sleeve, flames -> him, cruet, drop.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), P9 = require('../parts_pvz'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_double_spit', { land: [760, 260] }); B.sacristy(C, {}); const lit = '#ffb868';
  PV.halo(C, [800, 300], 420, 0.8, '#ff9434');
  const F = B.foe(C, [1040, 960], 850, -1, { bend: [0, 0, 6, 4, 0], head: -10, L: [760, 260], lit, eyes: 'wide', seed: 5, far: null });
  F.arm(F.sh(-1), [1120, 520], [1090, 600], 'fist');
  // its sword arm, level: folds at the elbow and a cuff; the sword with guard and pommel clear of the fist
  { const w = [664, 488], q = -160 * Math.PI / 180, u = [Math.cos(q), Math.sin(q)], n = [-u[1], u[0]], Q = (x, y) => [w[0] + u[0] * x + n[0] * y, w[1] + u[1] * x + n[1] * y], T = (a, b, wd, c0) => C.raw(`<path d="M${a.map(f)}L${b.map(f)}" stroke="${INK}" stroke-width="${wd + 8}" stroke-linecap="round"/><path d="M${a.map(f)}L${b.map(f)}" stroke="${c0}" stroke-width="${wd}" stroke-linecap="round"/>`);
    F.arm(F.sh(1), [908, 552], w, null);
    for (const [x0, y0, x1, y1, x2, y2] of [[884, 588, 868, 560, 872, 532], [858, 582, 838, 560, 838, 534], [908, 580, 902, 556, 912, 530]]) C.raw(`<path d="M${x0},${y0}Q${x1},${y1} ${x2},${y2}" stroke="#000" stroke-width="8" fill="none" opacity="0.7"/><path d="M${x0},${y0}Q${x1},${y1} ${x2},${y2}" stroke="#c08850" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>`);
    C.raw(`<path d="${V.pl([Q(52, 14), Q(216, 12), Q(246, 0), Q(216, -12), Q(52, -14)])}" fill="#8e979e" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="${V.pl([Q(52, 11), Q(216, 9), Q(242, 0), Q(52, 0)])}" fill="#f4f8fa"/><path d="M${Q(56, 0).map(f)}L${Q(190, 0).map(f)}" stroke="#4a5258" stroke-width="3"/>`);
    T(Q(-14, 0), Q(50, 0), 11, '#6a4a30'); T(Q(54, -44), Q(54, 44), 11, '#b8a070'); C.raw(`<path d="M${Q(57, -42).map(f)}L${Q(57, 42).map(f)}" stroke="#fff0c0" stroke-width="3" stroke-linecap="round"/>`);   // the pommel lies behind his wrist
    F.grip(w, -160); }
  const sl = 0.17, fy = x => 474 + (x - 730) * sl; P9.bigFire(C, [{ p: [758, fy(758) + 4], w: 54, h: 318, l: -0.07, seed: 5, sw: -1 }, { p: [886, fy(886) + 4], w: 47, h: 232, l: 0.1, seed: 11, sw: 1 }, { p: [690, fy(690) + 4], w: 17, h: 82, l: -0.42, seed: 8, sw: -1 }], { bright: 1.1 });
  // the cloth's edge again over their roots, glowing where they bite
  { const q = [682, 730, 790, 850, 910, 950].map((x, i) => [x, fy(x) + 11 + (i % 2 ? 2 : -1)]); C.raw(`<path d="${A.ribD(q, [3, 9, 8, 9, 8, 2], 40, 0.3, 4)}" fill="#0c0705"/><path d="${B.S(q.map((p, i) => [p[0], p[1] - 8 + (i % 2) * 2]), false)}" stroke="#ff9a3c" stroke-width="3" fill="none" stroke-dasharray="26 7 12 5" opacity="0.9"/>`); }
  const o = { at: [236, 730], scale: 1.46, lit: { rim: '#ffd090' } }, g = [552, 306], a = 50, k = 1.4, u = a * Math.PI / 180, hd = [g[0] + (-63 * Math.cos(u) + 20 * Math.sin(u)) * k, g[1] + (-63 * Math.sin(u) - 20 * Math.cos(u)) * k];
  const R = M.monk(C, { torso: 10, head: 0 }, o, { f: { to: hd, grip: a - 90, bend: -1, drop: 30, hand: 72, view: 'palm' }, n: { to: [396, 660], grip: 0, bend: 1, drop: 40 } });
  V.bright(C, 1.15, () => R.draw());
  const c = B.cruet(C, g, a, k, { lev: 26 }); V.bright(C, 1.15, () => { R.top('f', ['hand']); });
  C.raw(`<path d="${A.ribD([[c.lip[0] + 3, c.lip[1] + 2], [c.lip[0] + 5, c.lip[1] + 30], [c.lip[0] + 6, c.lip[1] + 62]], [4, 1.6, 2.4], 20, 0, 3)}" fill="#f8a030" opacity="0.85"/>`);
  B.dreg(C, [c.lip[0] + 6, c.lip[1] + 74], 14, 'fire');
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
