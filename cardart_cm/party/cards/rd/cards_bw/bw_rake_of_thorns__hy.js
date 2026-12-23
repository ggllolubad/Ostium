'use strict';
// Rake (helper C, 2026-12-22). By one torch, close. A foe has its big painted shield up and only its eyes over the rim -> he drags his barbed forearm across the face of it -> the five barbs have torn five uneven trenches through paint and board, and the wood comes up before them in curls.
// Anchor: the barbs in the wood at the right end of the trenches. Layers: dark, torch -> foe -> shield -> trenches -> him, forearm, barbs -> curls, chips.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), Z = require('../parts_bw7'), F2 = require('../parts_fix2'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_rake_of_thorns', { land: [640, 320] }), L = [90, 130], lit = '#ffc47c'; B2.torchDark(C, L);
  { const k = 1.12, M = Y.foe(C, [[400, 860], [396, 660], [390, 440], [378, 262], [374, 214]], k, 1, { L, lit, seed: 8, head: 8, eyes: 'open', shadow: false }); void M; }
  const P = Z.boardShield(C, [[176, 196], [716, 158], [756, 700], [196, 720]], { L, seed: 6 });
  PV.gripFist(C, [262, 200], [1, -0.07], 1.5, { col: '#120c0a', rim: '#ffc47c', op: 0.95 });
  void P;
  const wr = [664, 214], el0 = [722, 420], R = W.him(C, { torso: 10, head: -4 }, { at: [958, 690], scale: 1.6, mirror: true, feet: { n: [1100, 1050], f: [840, 1050] } }, { n: { to: wr, len: 1.55, bend: 1, grip: 20, maxBend: 90 } }); void el0; const e = R.el_n, u = Z.L2(e, wr, 1), at = t => Z.L2(e, u, t);
  // the trenches, each to its own barb
  const T = [0.94, 0.76, 0.57, 0.38, 0.19], ends = T.map((t, i) => { const p = at(t); return [p[0] - 74 - (i % 2) * 8, p[1] + 14]; }), st = [[262, 296], [226, 352], [300, 404], [238, 470], [330, 520]], ws = [22, 32, 26, 36, 24]; ends.forEach((b, i) => F2.rakeCut(C, st[i], b, ws[i], { seed: i * 3 + 2 }));
  PV.halo(C, [620, 330], 190, 0.35, '#ffc890'); R.draw();
  // barbs riveted along the forearm's outer edge, their points in the wood
  T.forEach((t, i) => { const p = at(t), b = [p[0] - 17, p[1] + 3], a = Math.atan2(ends[i][1] - b[1], ends[i][0] - b[0]) / Z.D2; W.ironSpike(C, b, a, Math.hypot(ends[i][0] - b[0], ends[i][1] - b[1]) + 16, 12, { lx: -1, lit: '#fff0d0' }); });
  [[0, -46, -8, -118, 74, 15, 60], [1, -70, 6, 206, 52, 12, -70], [2, -30, 12, 128, 60, 13, -66], [3, -92, 10, 112, 78, 16, 70], [4, -34, 12, 82, 84, 15, 62]].forEach(([i, dx, dy, an, l, w, tn]) => Z.tornRibbon(C, [ends[i][0] + dx, ends[i][1] + dy], an, l, w, tn, { seed: i + 4 }));
  W.chips(C, [600, 330], 200, 22, { spread: 200, R: 170, seed: 5, cols: ['#f4d29a', '#c08a52', '#7a2c22'] });
  return C.svg();
};
