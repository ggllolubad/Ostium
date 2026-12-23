'use strict';
// Two-Rank Sweep (bm-i, 2026-12-22). A shelf of rock by a waterfall. Two foes stand soaked, one near, one behind -> one level stroke comes round from the right at breast height, through the nearer and into the further -> the water it tears off their cloaks flies after the blade and freezes on the way: ropes and drops at the blade, hail behind.
// Anchor: the band of hail across two black foes. Light: the sky, upper right. Layers: falls -> far foe -> near foe -> cuts, hail -> bill -> him.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B5 = require('../parts_bm5'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_two_rank_sweep', { land: [620, 300] }), lit = '#f0f8ff', L = [900, 120]; B5.fallsLedge(C, {}); B5.rect(C, -10, -10, 1140, 640, '#24485c', 0.3); BM.shade(C, 220, 590, 170); BM.shade(C, 610, 566, 120); BM.shade(C, 950, 606, 160); const F = { L, lit, glow: 0.14, rimW: 4.6, shadow: false };
  B2.trail(C, [[560, 300], [680, 350], [800, 384], [940, 400], [1060, 388], [1180, 350]], 84, { op: 0.6, side: 1, col: '#dff2fa', fade: true });
  { const h = B2.backArm(C, [660, 296], [738, 262], [744, 164], 0.88, '#a8c4d4', -72); W.sword(C, [744, 164], [806, 4], { w: 12 }); BM.hilt(C, [744, 164], -69, 0.7); h.fist(); }
  const M1 = Y.foe(C, [[600, 600], [604, 510], [612, 420], [630, 334], [650, 270]], 0.88, -1, { ...F, eyes: 'wide', seed: 5, head: 22 });
  const M2 = Y.foe(C, [[940, 650], [944, 548], [942, 440], [930, 338], [902, 270]], 1.08, -1, { ...F, eyes: 'wide', seed: 9, head: -16 });
  BM.onRobe(C, M1, () => B5.wetGleam(C, [[566, 420, 130, 6], [600, 470, 100, 5], [636, 410, 150, 6], [664, 460, 90, 5]])); BM.onRobe(C, M2, () => B5.wetGleam(C, [[872, 440, 120, 7], [912, 480, 110, 6], [962, 440, 150, 7], [1010, 470, 110, 6]], { seed: 8 }));
  BM.cut(C, [[1022, 372], [950, 388], [856, 372]], 30, [], { seed: 5, rim: '#e8f6ff' });
  M2.arm([960, 346], [1056, 452], [1010, 538], null); W.battleAxe(C, [1040, 474], [960, 606], { sd: -1, W: 56 }); M2.grip([1010, 526], 120);
  B5.hailTrail(C, [[590, 340], [680, 350], [800, 384], [930, 402], [1050, 392], [1170, 356]], 46, { n: 120, s0: 6, s1: 25 });
  const b = BM.bill(C, [16, 372], [716, 312], { side: 1, k: 0.9, hk: 1.62, clean: true }), P = BM.man(C, { at: [216, 398], scale: 0.94, pose: { torso: 20, head: -8 }, feet: { n: [106, 578], f: [352, 586] }, bill: b, n: 0.28, f: 0.82, lit, dx: 5, noBill: true, el: { n: 1 } }); P.putWith(b);
  BM.onRobe(C, M1, () => { const e = [[98, 50], [112, 61], [130, 70], [152, 68], [172, 50]].map(q => b.at(...q)); X.line(C, e, 8, '#4a0c0a'); }); BM.bleedDown(C, [[112, 62], [130, 70], [152, 68]].map(q => b.at(...q)), [[-14, 44, 5], [10, 74, 6]], 4); B5.drip(C, [[560, 580, 22], [650, 578, 26], [892, 594, 26]]); return C.svg(); };
