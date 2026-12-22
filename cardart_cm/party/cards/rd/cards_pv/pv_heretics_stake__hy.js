'use strict';
// Heretic's Stake (new picture, 2026-12-22). An open field outside a town at night, nobody there. A thick burnt post, its top split and charred, stands in a great pile of round firewood with the sawn ends toward us -> the fire that was lit
// under it has caught again and climbs one side of the post in a long flame -> embers and smoke go up from its top.
// Anchor: the post and the flame on it. No figure, no chain, no rope. Layers: sky, town, field -> glow -> back billets -> post -> flame on it -> front billets -> low fire between them -> embers, smoke.
const K = require('../r2kit'), A = require('../parts_pv'), S = require('../surf'), T = require('../parts_tu'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_heretics_stake', { land: [540, 330] }), rnd = A.rng11(8);
  A.nightSky(C, { moon: null, hor: 440, top: '#120f1c', low: '#5c3428', glow: '#ff9a50', stars: 30, clouds: 9, seed: 23, roofs: [[[-10, 450], [-10, 396], [40, 396], [70, 360], [100, 396], [170, 396], [170, 372], [230, 372], [252, 300], [274, 372], [330, 404], [380, 404], [410, 376], [440, 404], [440, 450]], [[760, 450], [760, 410], [800, 384], [840, 410], [900, 410], [900, 380], [960, 380], [990, 350], [1020, 380], [1080, 400], [1130, 400], [1130, 450]]], tone: ['#1c1620', '#1c1620'] });
  A.turf(C, { gy: 440, L: [540, 480], lit: '#d88a4c', mid: '#4a3226', dark: '#120c0c', seed: 12 }); A.halo(C, [530, 330], 430, 0.8, '#ff8a30'); C.raw('<ellipse cx="540" cy="560" rx="420" ry="60" fill="#ff8a30" opacity="0.3" filter="url(#soft2)"/>');
  const B = (a, b, R, sd, o = {}) => T.billet(C, a, b, R, { seed: sd, ...o });
  // the back of the pile, leaning in to the post
  B([300, 470], [480, 400], 30, 3); B([786, 468], [610, 398], 30, 4); B([370, 430], [500, 372], 26, 5); B([716, 428], [590, 370], 26, 6);
  // the post: as thick as a man's body, a few degrees off upright, burnt thin below its head, the head split and broken
  const sb = [540, 520], st = [566, 92], Ls = Math.hypot(st[0] - sb[0], st[1] - sb[1]), u = [(st[0] - sb[0]) / Ls, (st[1] - sb[1]) / Ls], n = [-u[1], u[0]], W = t => 31 - 6 * Math.exp(-Math.pow((t - 0.55) / 0.2, 2)) + 3 * Math.sin(t * 17), Pt = (t, o) => [sb[0] + u[0] * Ls * t + n[0] * o * W(t) / 34, sb[1] + u[1] * Ls * t + n[1] * o * W(t) / 34];
  const o1 = []; for (let i = 0; i <= 18; i++) o1.push(Pt(i / 18 * 0.96, -34 + (rnd() - 0.5) * 3)); o1.push(Pt(1.02, -24), Pt(0.955, -15), Pt(1.06, -6), Pt(1.03, 2), Pt(0.93, 8), Pt(0.99, 19), Pt(0.95, 30)); for (let i = 18; i >= 0; i--) o1.push(Pt(i / 18 * 0.93, 34 + (rnd() - 0.5) * 3));
  C.raw(`<path d="${T.PL2(o1)}" fill="#1c1410" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`); T.charStake(C, Pt, 34, [[-12, 0.2, 0.62, 7, 3], [9, 0.36, 0.74, 6, -3], [-4, 0.66, 0.9, 5, 2], [18, 0.12, 0.34, 5, -2]], { outline: o1, hot: 0.7 });
  // the flame: rooted in the pile, up the post's left side and round it, thinning to a tongue below the head
  T.climb(C, [[470, 470], [482, 390], [498, 300], [508, 214], [528, 140]], 54, { seed: 6 });
  // the front of the pile
  B([222, 556], [420, 470], 44, 7); B([868, 552], [664, 468], 44, 8); B([330, 520], [470, 440], 38, 9); B([762, 516], [620, 440], 38, 10); A.flames(C, [[430, 480, 90, -8], [470, 470, 130, -2], [610, 474, 110, 6], [650, 486, 80, 12], [560, 490, 100, 2]].map(([x, y, L, a], i) => ({ b: [x, y], a: -90 + a, L, w: L * 0.42, s: (i % 2 ? -1 : 1) * 14, ph: i })), { glow: 0.4 });
  B([318, 590], [470, 500], 46, 11); B([774, 588], [622, 500], 46, 12); B([430, 566], [510, 480], 44, 13, { e: 0.9 }); B([660, 566], [580, 480], 44, 14, { e: 0.9 }); B([544, 582], [544, 486], 48, 15, { e: 0.96, k: 0.8 });
  A.flames(C, [[384, 548, 58, -6], [488, 536, 66, 4], [604, 534, 62, -4], [716, 546, 60, 8]].map(([x, y, L, a], i) => ({ b: [x, y], a: -90 + a, L, w: L * 0.44, s: 8, ph: i * 2 })), { glow: 0.3 });
  S.smoke(C, [[566, 96], [600, 40], [580, -30]], 34, { op: 0.5 });
  for (let i = 0; i < 40; i++) { const x = 470 + rnd() * 220, y = 40 + rnd() * 400; A.fleck(C, [x, y], 1.4 + rnd() * rnd() * 4, [0.2, -1], 4); }
  return C.svg();
};
