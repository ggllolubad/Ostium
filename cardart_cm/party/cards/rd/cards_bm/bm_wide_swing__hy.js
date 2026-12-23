'use strict';
// Wide Swing (bm-h, 2026-12-22). A dyer's yard, tubs of colour. Two foes come on shield to shoulder -> one wide swing from the right, the blade laid flat along both -> it takes the upper third off both shields in the same stroke: the cut pieces are thrown up, boards and paint with them; the nearer foe has got its head down behind its rim.
// Anchor: the blade between the shields and their flying tops. Light: morning, upper left. Layers: yard -> trail -> foes -> lower shields -> bill -> flying tops -> him, fists.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B4 = require('../parts_bm4'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_wide_swing', { land: [420, 320] }), lit = '#fff2cc', L = [240, 90]; B4.dyerYard(C, {}); const F = { L, lit, glow: 0.1, rimW: 4.4, shadow: false }; BM.shade(C, 214, 596, 130); BM.shade(C, 520, 604, 140); BM.shade(C, 890, 598, 180);
  B2.trail(C, [[1080, 470], [900, 520], [700, 512], [520, 460], [380, 392]], 92, { op: 0.7, side: -1, fade: true });
  { const h = B2.backArm(C, [180, 330], [78, 300], [72, 196], 0.94, '#d8c49c', -78); W.battleAxe(C, [62, 240], [92, 74], { sd: -1, W: 54 }); h.fist(); }
  Y.foe(C, [[200, 640], [200, 540], [202, 440], [206, 350], [212, 296]], 0.94, 1, { ...F, eyes: 'wide', seed: 9, head: -10 });
  Y.foe(C, [[500, 640], [502, 550], [506, 470], [512, 398], [520, 356]], 0.96, 1, { ...F, eyes: 'wide', seed: 5, head: 12 });
  const S1 = () => BM.roundShield(C, [272, 440], 104, { sq: 0.86, a: 90, col: '#b08a34', seed: 7 }), S2 = () => BM.roundShield(C, [566, 478], 116, { sq: 0.88, a: 90, col: '#3c5c84', seed: 4 });
  const b = BM.bill(C, [1050, 262], [246, 408], { side: -1, k: 0.92, hk: 1.62 }), cut = (x0, x1, y) => [[x0, y(x0)], [(x0 + x1) / 2, y((x0 + x1) / 2)], [x1, y(x1)]], y = x => 408 + (246 - x) * 0.18 + 26;
  B4.halves(C, S1, cut(188, 360, x => y(x) - 6), [98, -186, -40, [272, 390]], [0, 0, 0], { th: 13, spl: 8, len: 34, seed: 5 }); B4.halves(C, S2, cut(470, 664, y), [-2, -270, 34, [566, 420]], [0, 0, 0], { th: 14, spl: 9, len: 38, seed: 8 });
  const P = BM.man(C, { at: [880, 384], scale: 0.9, mirror: true, pose: { torso: 16, head: -4 }, feet: { n: [990, 574], f: [776, 580] }, bill: b, n: 0.1, f: 0.5, lit, dx: -5, noBill: true, el: { n: -1 } }); P.putWith(b);
  BM.shards(C, [[420, 330, 22, 20], [452, 250, 17, 130], [660, 200, 14, 60], [330, 340, 16, 200], [120, 366, 18, 30], [660, 290, 16, 100]], 'wood'); return C.svg(); };
