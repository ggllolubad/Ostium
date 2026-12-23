'use strict';
// Rebuke (OC, 2026-12-23). White salt flats at evening. Three foes have come at her with their swords up -> she has just slapped her open hand down on the air -> three stars come down with it, one on each blade -> all three burst at the hilt: one still swings, one reels with its arm over its eyes, one lets the hilt fall.
// Anchor: the three stars. Layers: sky, range, salt -> foes, their arms and hilts -> star tails, flying steel -> her, the ripple under her palm.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), Q = require('../parts_or4'), V = require('../parts_or5'), G = require('../parts_or6'), OF = require('../parts_orf'), { hy, f } = K, { body, line, rng, PL, S, SOFT, lg, rg, path, INK, mix, L2 } = Q.T, { dir, add, mul, frame } = G.T6;
module.exports = () => {
  const C = hy.card('or_rebuke_the_seen', { land: [380, 200] }), r = rng(4), lit = '#ffd0b0', hz = 330;
  path(C, 'M-10,-10H1130V400H-10Z', lg(C, [[0, '#2c2c58'], [0.35, '#6c5484'], [0.7, '#d48c8c'], [1, '#ffd0a0']], 0, 0, 0, hz)); PV.halo(C, [980, 316], 420, 0.8, '#ffd8a0');
  G.stars(C, [0, 0, 1120, 210], 90, { seed: 6 });
  for (const [x, y, w] of [[150, 236, 210], [520, 262, 260], [860, 214, 230], [1040, 252, 170], [330, 196, 130]]) for (const k of [1, 0.6]) C.raw(`<ellipse cx="${x + (1 - k) * 90}" cy="${y - (1 - k) * 9}" rx="${w * k}" ry="${9 * k}" fill="${k < 1 ? '#ffc8a8' : '#a86c8c'}" opacity="0.6" ${SOFT}/>`);
  G.range(C, [[-20, 292], [70, 246], [150, 284], [250, 230], [340, 288], [450, 268], [560, 300], [690, 280], [800, 308], [900, 286], [1010, 304], [1140, 270]], hz + 2, { col: '#5c4c74', lite: '#d48c8c', haze: '#f0b8a4', seed: 5 });
  G.saltFlat(C, hz, { eye: 1.45, F: 640, near: '#c4b8cc', far: '#f0c4b4', dark: '#4c4068' });
  // the three foes, weapons up
  const o = { L: [1000, 280], lit, eyes: 'wide', glow: 0.22, folds: 6 };
  const FO = [{ foot: [414, 508], H: 366, lean: [16, 14, 8, -2, -10], el: [478, 282], wr: [500, 214], a: -100, w: [128, 104, 86, 80, 42], fa: null },
    { foot: [98, 586], H: 462, lean: [-10, 14, 34, 52, 70], el: [256, 302], wr: [276, 224], a: -80, w: [132, 106, 86, 80, 42], fa: [[214, 360], [244, 424], 'fist'] },
    { foot: [586, 596], H: 470, lean: [-22, 0, 16, 22, 24], el: [694, 300], wr: [742, 236], a: 74, hilt: [784, 300], w: [134, 106, 86, 80, 42], fa: [[672, 378], [700, 430], 'fist'] }];
  FO.forEach((q, i) => { const sp = G.spineOf(q.foot, q.H, q), k = q.H / 690; const sh = L2(sp[3], sp[4], 0.5); if (q.fa) Q.T.backArm(C, { col: '#0c0908' }, add(sh, [26 * k, 26]), q.fa[0], q.fa[1], k, q.fa[2], '#d89c84'); else Q.T.backArm(C, { col: '#0c0908' }, add(sh, [20 * k, 30]), q.el, q.wr, k, null, '#d89c84'); const M = G.foe(C, q.foot, q.H, 1, { ...o, ...(q.fa ? {} : { eyes: 'none' }), seed: 5 + i, lean: q.lean, w: q.w, head: [-16, -8, -20][i] }); q.M = M; q.sh = M.at(24.4, 0.3); if (q.fa) M.arm(q.sh, q.el, q.wr, q.hilt ? 'open' : null); else M.arm(M.at(24.4, -0.1), [474, 304], [428, 214], 'open', true); q.k = q.H / 520; });
  FO.forEach((q, i) => { const PV2 = require('../parts_pv'), g0 = PV2.gripFist; if (q.hilt) PV2.gripFist = () => {}; q.p = OF.stump(C, q.M, q.hilt || q.wr, q.a, { k: q.k, seed: 4 + i, l: 46, rim: '#e8b8a0' }); PV2.gripFist = g0; });
  const PM = [838, 214]; FO.forEach((q, i) => { OF.streak(C, [[PM, [780, 96], [640, 46], [534, 92], add(q.p, [10, -8])], [PM, [752, 62], [580, 24], [400, 66], add(q.p, [12, -10])], [PM, [832, 262], [822, 304], [808, 336], add(q.p, [10, -6])]][i], [15, 17, 13][i], { seed: 5 + i, n: [34, 44, 12][i] }); });
  FO.forEach((q, i) => { const Z = frame(q.p, q.a, q.k); OF.flash(C, add(q.p, mul(dir(q.a), 4)), 36 * q.k, { a: [-40, -50, -20][i], seed: 3 + i });
    for (const [x, y, a, l, t] of [[[64, -44, -48, 46], [112, 26, 70, 40], [150, -62, -100, 56, 1]], [[70, -58, 62, 46], [120, 8, -34, 42], [168, -48, 118, 56, 1]], [[58, 40, 40, 46], [104, -34, -66, 44], [146, 24, 96, 56, 1]]][i]) G.bladeBit(C, Z(x, y), q.a + a, l * q.k, 11 * q.k, { seed: x, tip: !!t });
    const r2 = rng(9 + i); V.chips(C, Array.from({ length: 20 }, () => { const t = -2.6 + r2() * 3.8, d = 34 + r2() * 84; return [q.p[0] + Math.cos(t) * d, q.p[1] + Math.sin(t) * d * 0.9, 1.6 + r2() * 3.4]; }), { col: ['#ffffff', '#c8d0ff', '#98a0b0'], seed: i + 2 }); });
  // her: the open palm thrown up at them, a streak of light from it to each blade
  V.under(C, 984, 598, 126, 11, 0.5); const pm = [846, 236], R0 = Q.seer(C, { at: [986, 338], scale: 0.86, mirror: true, torso: 4, head: 0, lit: { dx: -5, dy: 3, rim: '#ffd8b0' } }, { n: { to: pm, hand: 'open', palm: true, a: -20, dir: [0.2, 1] }, f: { to: [866, 446], hand: 'open', a: 0, dir: [1, 0.4] } });
  PV.halo(C, PM, 74, 0.8, '#8c78ff');
  R0.draw(); OF.flash(C, PM, 20, { a: 190, seed: 8 });
  return C.svg();
};
