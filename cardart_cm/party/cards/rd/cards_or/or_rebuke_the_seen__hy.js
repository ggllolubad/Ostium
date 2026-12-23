'use strict';
// Rebuke (OC, 2026-12-23). White salt flats at evening. Three foes have raised their weapons at her -> she has just slapped her open hand down on the air -> three stars come down with it, one on each blade -> all three burst at the hilt.
// Anchor: the three stars. Layers: sky, range, salt -> foes, their arms and hilts -> star tails, flying steel -> her, the ripple under her palm.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), Q = require('../parts_or4'), V = require('../parts_or5'), G = require('../parts_or6'), { hy, f } = K, { body, line, rng, PL, S, SOFT, lg, rg, path, INK, mix, L2 } = Q.T, { dir, add, mul, frame } = G.T6;
module.exports = () => {
  const C = hy.card('or_rebuke_the_seen', { land: [380, 200] }), r = rng(4), lit = '#ffd0b0', hz = 330;
  path(C, 'M-10,-10H1130V400H-10Z', lg(C, [[0, '#2c2c58'], [0.35, '#6c5484'], [0.7, '#d48c8c'], [1, '#ffd0a0']], 0, 0, 0, hz)); PV.halo(C, [980, 316], 420, 0.8, '#ffd8a0');
  G.stars(C, [0, 0, 1120, 210], 90, { seed: 6 });
  for (const [x, y, w] of [[150, 236, 210], [520, 262, 260], [860, 214, 230], [1040, 252, 170], [330, 196, 130]]) for (const k of [1, 0.6]) C.raw(`<ellipse cx="${x + (1 - k) * 90}" cy="${y - (1 - k) * 9}" rx="${w * k}" ry="${9 * k}" fill="${k < 1 ? '#ffc8a8' : '#a86c8c'}" opacity="0.6" ${SOFT}/>`);
  G.range(C, [[-20, 292], [70, 246], [150, 284], [250, 230], [340, 288], [450, 268], [560, 300], [690, 280], [800, 308], [900, 286], [1010, 304], [1140, 270]], hz + 2, { col: '#5c4c74', lite: '#d48c8c', haze: '#f0b8a4', seed: 5 });
  G.saltFlat(C, hz, { eye: 1.45, F: 640, near: '#c4b8cc', far: '#f0c4b4', dark: '#4c4068' });
  // the three foes, weapons up
  const o = { L: [1000, 280], lit, eyes: 'wide', glow: 0.22, folds: 6 };
  const FO = [{ foot: [384, 508], H: 366, lean: [-14, 6, 18, 26, 34], el: [478, 282], wr: [500, 214], a: -100, w: [128, 104, 86, 80, 42], fa: [[456, 310], [474, 356], 'fist'] },
    { foot: [116, 586], H: 462, lean: [-10, 14, 34, 52, 70], el: [284, 300], wr: [306, 220], a: -80, w: [132, 106, 86, 80, 42], fa: [[232, 360], [262, 424], 'fist'] },
    { foot: [586, 596], H: 470, lean: [-22, 0, 16, 22, 24], el: [716, 304], wr: [750, 226], a: -62, w: [134, 106, 86, 80, 42], fa: [[672, 378], [700, 430], 'fist'] }];
  FO.forEach((q, i) => { const sp = G.spineOf(q.foot, q.H, q), k = q.H / 690; const sh = L2(sp[3], sp[4], 0.5); Q.T.backArm(C, { col: '#0c0908' }, add(sh, [26 * k, 26]), q.fa[0], q.fa[1], k, q.fa[2], '#d89c84'); const M = G.foe(C, q.foot, q.H, 1, { ...o, seed: 5 + i, lean: q.lean, w: q.w, head: [-16, -8, -20][i] }); q.M = M; q.sh = M.at(24.4, 0.3); M.arm(q.sh, q.el, q.wr, null); q.k = q.H / 520; });
    FO.forEach((q, i) => { q.p = G.brokenSword(C, q.M, q.wr, q.a, { k: q.k, seed: 4 + i, stub: 22 }); });
  FO.forEach((q, i) => { const Z = frame(q.p, q.a, q.k); G.strikeStar(C, add(q.p, dir(q.a)), 17 * q.k + 4, add(q.p, [[56, -134], [84, -128], [84, -112]][i]), { seed: 3 + i, bare: i ? null : 180 });
    for (const [x, y, a, l, t] of [[[44, -16, -10, 50], [98, -32, 8, 46], [152, -44, -12, 58, 1], [-4, 44, 60, 22]], [[46, -14, 8, 50], [98, -26, -10, 46], [152, -34, 8, 58, 1], [0, 46, -50, 22]], [[46, -18, -10, 50], [98, -38, 10, 50], [154, -62, -10, 60, 1], [-2, 48, 40, 22]]][i]) G.bladeBit(C, Z(x, y), q.a + a, l * q.k, 12 * q.k, { seed: x, tip: !!t });
    const r2 = rng(9 + i); V.chips(C, Array.from({ length: 20 }, () => { const t = -2.4 + r2() * 3.6, d = 30 + r2() * 84; return [q.p[0] + Math.cos(t) * d, q.p[1] + Math.sin(t) * d * 0.9, 1.6 + r2() * 3.4]; }), { col: ['#ffffff', '#c8d0ff', '#98a0b0'], seed: i + 2 }); });
  // her
  V.under(C, 984, 598, 126, 11, 0.5); const hy0 = 352, R0 = Q.seer(C, { at: [986, 338], scale: 0.86, mirror: true, torso: 10, head: 4, lit: { dx: -5, dy: 3, rim: '#ffd8b0' } }, { n: { to: [838, hy0], hand: 'flat', abs: 170, dir: [0.3, -1], up: 0 }, f: { to: [870, 446], hand: 'open', a: 0, dir: [1, 0.4] } });
  for (const [w, h, y, op] of [[50, 8, 24, 1], [74, 12, 38, 0.85], [98, 17, 54, 0.65]]) C.raw(`<ellipse cx="830" cy="${hy0 + y}" rx="${w}" ry="${h}" fill="none" stroke="#4c38c8" stroke-width="9" opacity="${op * 0.55}" ${SOFT}/><ellipse cx="830" cy="${hy0 + y}" rx="${w}" ry="${h}" fill="none" stroke="#4c38b8" stroke-width="6" opacity="${op * 0.8}"/><ellipse cx="830" cy="${hy0 + y}" rx="${w}" ry="${h}" fill="none" stroke="#ffffff" stroke-width="2.6" opacity="${op}"/>`);
  R0.draw();
  return C.svg();
};
