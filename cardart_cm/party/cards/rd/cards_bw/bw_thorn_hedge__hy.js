'use strict';
// Thorn Hedge (live repair 2026-12-22). A sunken lane between walls of tangled briar as high as a man: the duelist lunges out through the gap, one long briar run out of the hedge and wound round his sword arm
// -> the foe, on open ground before the hedge, nothing on it or round it, is cut at the breast and reels back from the blade: sleeve torn, scratches, its axe swinging up in its free hand.
// Anchor: his sword arm. Layers: lane -> hedge -> foe -> hedge end he breaks from -> him -> the briar round his arm.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), Y = require('../parts_x2'), D5 = require('../parts_du5'), D3 = require('../parts_du3'), F5 = require('../parts_fix5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_thorn_hedge', { land: [420, 270] }), L = [380, 240], lit = '#e0dca0', ST = (q, w, o) => W.stem(C, q, w, Object.assign({ L, every: 40, crisp: 'none' }, o));
  W.sunkenLane(C); W.hedge(C, [[590, 1160, 130, 520]], { seed: 6, L, clear: [[700, 300, 170], [930, 330, 230]] }); W.hedge(C, [[-60, 236, 116, 570]], { seed: 9, L, clear: [[200, 300, 130]] });
  C.raw(`<path d="${smooth([[540, 540], [700, 520], [900, 526], [1140, 512]], false)}V630H520Z" fill="#54462e" filter="url(#soft)"/><path d="${smooth([[560, 566], [760, 552], [960, 560], [1140, 548]], false)}" stroke="#8a7850" stroke-width="5" fill="none" opacity="0.4" filter="url(#soft)"/>`);
  PV.halo(C, [930, 330], 290, 0.55, '#c8c890');
  C.raw('<g transform="translate(-24,0)">');
  const F = { L, lit, eyes: 'wide', seed: 5, glow: 0.26, head: -12 }, M = Y.foe(C, [[900, 590], [914, 510], [932, 430], [958, 366], [984, 322]], 0.88, -1, F);
  M.axe([990, 380], [1052, 366], [1072, 254], -98, 104, 60, -1, 66);
  D5.limb5(C, M, [922, 398], [850, 470], [776, 452], 0.88, { hand: 'open' }); F5.scratch(C, [[846, 446, -22, 26, 5], [832, 442, -24, 28, 4], [816, 440, -18, 24, 4], [968, 470, -34, 22, 5], [960, 492, -30, 20, 4]]);
  // the sleeve torn by the hedge: rags hanging from the forearm
  for (const q of [[[842, 488], [846, 508], [838, 526], [831, 512], [826, 518], [820, 486]], [[812, 484], [812, 500], [803, 514], [798, 498], [790, 480]]]) C.raw(`<path d="${F5.PL(q)}" fill="#0c0908"/><path d="${F5.PL(q, false)}" fill="none" stroke="#c8c090" stroke-width="2.8" stroke-linejoin="round"/>`);
  C.raw('</g>');
  // the duelist, breaking out
  const o = { cls: 'duelist', at: [420, 358], scale: 0.95, hide: ['dagger', 'rapier'] }, hand = [648, 274], D0 = A.fig(C, { torso: 24, head: -14, thigh_n: -34, shin_n: 34, thigh_f: 34, shin_f: 12 }, o, { n: hand, f: [248, 292] });
  C.raw(`<ellipse cx="430" cy="604" rx="220" ry="13" fill="#000" opacity="0.5" filter="url(#soft)"/>`); K.lit(C, () => D0.draw());
  const tip = [856, 374], a = Math.atan2(tip[1] - hand[1], tip[0] - hand[0]) * 180 / Math.PI; D3.slit(C, [[874, 348], [862, 372], [853, 398], [850, 424]], 6.5); D3.thinRun(C, [[850, 420], [848, 446], [851, 484]], 4.4, 3); D3.thinRun(C, [[858, 392], [862, 414], [860, 440]], 3.4, 6);
  U.rapier(C, hand, a, Math.hypot(tip[0] - hand[0], tip[1] - hand[1]), { k: 1.12, wet: [0.86, 1] });
  const sh = D0.J('upperarm_n'), P = (t, k) => { const u = [hand[0] - sh[0], hand[1] - sh[1]], l = Math.hypot(...u); return [sh[0] + u[0] * t - u[1] / l * k, sh[1] + u[1] * t + u[0] / l * k]; };
  D5.rimmed(C, () => D0.top(['upperarm_n', 'forearm_n', 'hand_n']), { r: 2.2, from: sh, R: 120 });
  // one briar, out of the hedge behind him, under his arm and twice round it, its tip free above the wrist
  { const q = [[-20, 262], [80, 222], [180, 246], [280, 226], [372, 252], [440, 268], P(0.1, 44), P(0.2, 6), P(0.27, -31), P(0.34, 0), P(0.4, 34), P(0.49, 4), P(0.57, -29), P(0.64, 0), P(0.7, 30), P(0.78, 2), P(0.85, -34), P(0.86, -62), P(0.78, -84)], N = q.length - 1; ST(q, 9.5, { seed: 31, every: 34, thorn: 0.85, fromDark: true, under: [[8.35 / N, 9.7 / N], [12.35 / N, 13.7 / N]], leaves: [[0.12, 1, 28], [0.27, -1, 24], [0.97, -1, 20]] }); }
  ST([[-20, 440], [70, 392], [150, 408], [212, 384], [266, 402]], 9, { seed: 24, leaves: [[0.5, 1, 26]] });  ST([[-20, 590], [80, 530], [170, 560], [240, 540], [310, 572]], 9, { seed: 21, leaves: [[0.5, 1, 28]] });
  W.chips(C, [250, 330], 180, 8, { spread: 160, R: 90, seed: 5, cols: ['#5a6e34', '#7a6a3a', '#3a4a22'] });
  return C.svg();
};
