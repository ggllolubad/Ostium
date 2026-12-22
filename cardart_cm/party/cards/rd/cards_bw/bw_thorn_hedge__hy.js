'use strict';
// Thorn Hedge (repair 2026-12-22). A sunken lane, a real wall of tangled briar as high as a man: the duelist lunges out through its gap, blade first, thorned stems
// wound round his sword arm -> a foe hangs caught in the hedge, stems across it, and the point comes at its breast.
// Anchor: his sword arm. Layers: lane -> hedge -> foe -> stems over the foe -> hedge end he breaks from -> him -> stems round the arm.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_thorn_hedge', { land: [420, 270] }), L = [380, 240], lit = '#e0dca0', ST = (q, w, o) => W.stem(C, q, w, Object.assign({ L, every: 40 }, o));
  W.sunkenLane(C); W.hedge(C, [[560, 1160, 130, 560]], { seed: 6, L }); W.hedge(C, [[-60, 236, 116, 570]], { seed: 9, L });
  // caught: feet off the lane, arms dragged wide
  const F = { spine: [[934, 590], [946, 510], [940, 430], [914, 366], [898, 328]], k: 0.96, face: -1, head: 20, L, lit, eyes: 'wide', seed: 5, glow: 0.26, shadow: false, far: { el: [1010, 290], wr: [1056, 200], hand: 'open', sh: [956, 390] }, near: { el: [826, 470], wr: [768, 530], hand: 'open', sh: [900, 408] } }; PV.halo(C, [900, 380], 220, 0.3, '#c8c890'); PV.cloak(C, F);
  ST([[1120, 420], [1060, 380], [1010, 420], [950, 452], [880, 440], [836, 480], [780, 470], [730, 500]], 10, { seed: 3, leaves: [[0.3, 1, 30]] }); ST([[1130, 250], [1080, 260], [1034, 236], [1010, 270], [984, 330], [1010, 400], [980, 500], [900, 520], [850, 580]], 9, { seed: 8, under: [[0.3, 0.38]], leaves: [[0.72, -1, 28]] }); ST([[700, 600], [760, 560], [800, 500], [850, 520], [930, 570], [1000, 540], [1060, 590]], 9, { seed: 12 }); 
  // the duelist, breaking out
  const o = { cls: 'duelist', at: [420, 366], scale: 0.95, hide: ['dagger', 'rapier'] }, hand = [652, 282], D0 = A.fig(C, { torso: 24, head: -14, thigh_n: -34, shin_n: 34, thigh_f: 34, shin_f: 12 }, o, { n: hand, f: [248, 300] });
  C.raw(`<ellipse cx="430" cy="604" rx="220" ry="13" fill="#000" opacity="0.5" filter="url(#soft)"/>`); K.lit(C, () => D0.draw());
  C.raw('<g filter="url(#fig)">'); const tip = [866, 376]; W.sword(C, hand, tip, { w: 6.5 }); C.raw('</g>'); D0.top(['hand_n']); C.raw(`<path d="M${tip[0] - 16},${tip[1] - 12}Q${tip[0] - 2},${tip[1] - 4} ${tip[0] - 10},${tip[1] + 14}" stroke="#060404" stroke-width="7" fill="none"/>`); PV.bleed(C, [tip[0] - 6, tip[1] + 2], 46, 5, 3); PV.bleed(C, [tip[0] + 4, tip[1] + 2], 24, 4, 6);
  // torn stems trailing from him back into the hedge, and those round his arm: they pass behind it and over it by turns
  ST([[110, 470], [190, 430], [250, 470], [310, 440], [360, 470], [400, 440]], 9, { seed: 21, fromDark: true, leaves: [[0.5, 1, 28]] }); ST([[90, 250], [170, 210], [240, 240], [300, 220], [348, 250]], 8, { seed: 24, fromDark: true });
  const sh = D0.J('upperarm_n'), P = (t, k) => { const u = [hand[0] - sh[0], hand[1] - sh[1]], l = Math.hypot(...u); return [sh[0] + u[0] * t - u[1] / l * k, sh[1] + u[1] * t + u[0] / l * k]; };
  ST([P(-0.12, 64), P(0.0, 40), P(0.1, -24), P(0.24, -30), P(0.32, 30), P(0.44, 34), P(0.53, -24), P(0.64, -26), P(0.72, 26), P(0.83, 28), P(0.9, -22), P(1.06, -46), P(1.2, -40)], 8, { seed: 31, fromDark: true, every: 26, thorn: 0.85, under: [[0.235, 0.295], [0.435, 0.485], [0.61, 0.66], [0.79, 0.83]], leaves: [[0.96, -1, 24]] });
  W.chips(C, [250, 330], 180, 8, { spread: 160, R: 90, seed: 5, cols: ['#5a6e34', '#7a6a3a', '#3a4a22'] });
  return C.svg();
};
