'use strict';
// Blasting Charge (WA, 2026-12-23). A loading place of the pits. A powder keg, wedged between the rock and a foe swollen with gas, goes off -> white fire, staves and hoops fly, the swollen one is lifted off its feet and its gas bursts out of it green -> the two beside it are thrown -> behind a loaded ore cart the Alchemist crouches with his hands clapped to his ears.
// Anchor: the bursting keg. Layers: rock -> flash -> far foe -> swollen foe -> staves -> near foe -> cart, rails -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), M4 = require('../parts_al4'), G = require('../parts_wo1'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('w_pits_blasting_charge', { land: [890, 430] }), P = [900, 452], L = P, lit = '#ffd890', S = q => smooth(q, true, 0.9);
  G.pits(C, { L: P, far: null, gy: 446, seed: 8, yel: 0.24, R: 820, sets: [[446, 760, 470, 150, 20, 0.7]] });
  G.rock(C, [[1010, 640], [984, 520], [1012, 420], [986, 330], [1030, 240], [1010, 130], [1060, -10], [1140, -10], [1140, 640]], { L: P, R: 520, g: 66, seed: 11, yel: 0.2, amb: 0.2 });
  G.boom(C, P, 250, { seed: 7, a0: -205, a1: 12 });
  const F = { L, lit, glow: 0.2, shadow: false, eyes: 'wide' };
  const thrown = (D, k, sd) => { const q = (x, y) => [D[0] + x * k, D[1] + y * k], M0 = { col: '#0d0a08', rim: lit, k: k * 1.05 }; BM.foeLeg(C, M0, q(20, 150), q(96, 196), q(170, 160), 30, k); BM.foeLeg(C, M0, q(10, 130), q(110, 110), q(168, 44), -20, k); const M = PV.cloak(C, { spine: [q(76, 140), q(4, 116), q(-74, 76), q(-138, 20), q(-166, -22)], k, face: -1, head: -20, seed: sd, ...F }); A5.foeArm(C, M, M.at(24, 0.5), q(-226, 80), q(-300, 130), k, { hand: 'open' }); A5.foeArm(C, M, M.at(24, -0.4), q(-104, -100), q(-150, -170), k, { hand: 'open' }); G.sign(C, M, 'brim', { sd: 1, hem: false }); };
  G.blast(C, [772, 300], [852, 60], 26, 74, { seed: 5, rise: 0, thin: 0.36, cols: ['#b4c42c', '#5a6a10', '#f8ffa8', '#d8f060'] });
  thrown([1006, 134], 0.54, 9); PV.flipCard; thrown([474, 98], 0.38, 4);
  // the swollen one, blown off its feet: tight as a sack, the gas in it alight through its splits
  { const M0 = { col: '#0d0a08', rim: lit, k: 0.86 }, gr = { cols: ['#7a9a10', '#1c2804', '#a4c020', '#e8f470', '#fdffd0'] }; BM.foeLeg(C, M0, [742, 470], [806, 498], [826, 560], 40, 0.84); BM.foeLeg(C, M0, [712, 480], [736, 540], [708, 594], 60, 0.84);
    const M = PV.cloak(C, { spine: [[762, 520], [736, 452], [694, 384], [640, 306], [612, 262]], w: [92, 214, 236, 128, 42], k: 0.84, face: -1, head: -16, seed: 5, ...F }); G.heat(C, M, [[M.at(4, 0.62), M.at(8, 0.56), M.at(12, 0.6), M.at(17, 0.5)], [M.at(8, 0.24), M.at(11, 0.2), M.at(15, 0.26)], [M.at(2.6, 0.02), M.at(6, -0.04), M.at(9.6, 0)], [M.at(6, -0.36), M.at(10, -0.3), M.at(14.4, -0.4)], [M.at(3.4, -0.66), M.at(5.6, -0.62), M.at(8, -0.68)]], { w: 9, ...gr });
    A5.foeArm(C, M, M.at(24, 0.5), [548, 340], [494, 284], 0.84, { hand: 'open', flip: true }); A5.foeArm(C, M, M.at(24.4, -0.5), [706, 226], [724, 146], 0.84, { hand: 'open' }); G.sign(C, M, 'brim', { sd: -1, hem: false, crown: false }); }
  G.kegBurst(C, [P[0] + 8, P[1] + 66], 1.1); G.staves(C, P, [[-108, 214, 40, 84], [-74, 176, -60, 80], [-46, 226, 40, 84], [-14, 176, 80, 84]], [[-92, 262, 24], [-22, 118, -50]]);
  G.oreCart(C, 244, 474, 316, 566, { L: P }); 
  G.shade(C, 120, 584, 130, 14); const lt = { dx: -4, dy: 3, rim: '#ffd890' }, ear = [231, 209], R = M4.man(C, { torso: 26, head: 16, thigh_n: -6, shin_n: 84, thigh_f: -84, shin_f: 80 }, { at: [104, 424], scale: 0.84, fore: [1, 1.25], lit: lt }, { n: { to: ear, hand: 'open', elbow: 1 }, f: { to: [276, 192], hand: 'open', elbow: 1 } }); R.put(); M4.gloveOut(C, R.n.E, ear, { hand: 'open', k: 0.86, s: 27, cut: 0.3, lit: lt });
  return C.svg(); };
