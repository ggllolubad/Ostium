'use strict';
// Blasting Charge (WA, 2026-12-23). A loading place of the pits. A powder keg, wedged between the rock and a foe swollen with gas, goes off -> white fire, staves and hoops fly, the swollen one is lifted off its feet and its gas bursts out of it green -> the two beside it are thrown -> behind a loaded ore cart the Alchemist crouches with his hands clapped to his ears.
// Anchor: the bursting keg. Layers: rock -> flash -> far foe -> swollen foe -> staves -> near foe -> cart, rails -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), A = require('../parts_al'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), M4 = require('../parts_al4'), G = require('../parts_wo1'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('w_pits_blasting_charge', { land: [890, 430] }), P = [900, 452], L = P, lit = '#ffd890', S = q => smooth(q, true, 0.9);
  G.pits(C, { L: P, far: null, gy: 446, seed: 8, yel: 0.05, R: 820, sets: [] }); G.pitLamp(C, [404, 128], 58, -10);
  G.rock(C, [[1010, 640], [984, 520], [1012, 420], [986, 330], [1030, 240], [1010, 130], [1060, -10], [1140, -10], [1140, 640]], { L: P, R: 520, g: 66, seed: 11, yel: 0.2, amb: 0.2 });
  G.boom(C, P, 250, { seed: 7, a0: -205, a1: 12 });
  const F = { L, lit, glow: 0.2, shadow: false, eyes: 'wide' };
  const thrown = (D, k, sd) => { const q = (x, y) => [D[0] + x * k, D[1] + y * k], M0 = { col: '#0d0a08', rim: lit, k: k * 1.05 }; BM.foeLeg(C, M0, q(20, 150), q(96, 196), q(170, 160), 30, k); BM.foeLeg(C, M0, q(10, 130), q(110, 110), q(168, 44), -20, k); const M = PV.cloak(C, { spine: [q(76, 140), q(4, 116), q(-74, 76), q(-138, 20), q(-166, -22)], k, face: -1, head: -20, seed: sd, ...F }); A5.foeArm(C, M, M.at(24, 0.5), q(-236, 40), q(-290, -40), k, { hand: 'open' }); A5.foeArm(C, M, M.at(24, -0.4), q(-104, -100), q(-150, -170), k, { hand: 'open' }); G.sign(C, M, 'brim', { sd: 1, hem: false }); };
  thrown([1004, 138], 0.52, 9);
  // the one it was wedged against: blown back off his balance; the poison streams out of his breast into the keg, a last wisp still on him
  PV.halo(C, [760, 380], 210, 0.8, '#ffc060');
  const M = A5.foeTall(C, [690, 598], 470, { k: 0.86, ...F, face: 1, bend: [40, 26, 0, -44, -66], head: -8, rimW: 4.4, armF: [[572, 260], [516, 178], { hand: 'open' }], armN: [[742, 304], [790, 222], { hand: 'open' }], far: 0.5 }); G.sign(C, M, 'brim', { sd: -1, crown: false });
  { const c = M.at(17, 0.3), gc = { body: '#a8c42c', shade: '#4a5e10', lite: '#f4ffa0' }, w1 = [[c[0] - 16, c[1] - 8], [c[0] + 34, c[1] + 16], [c[0] + 74, c[1] + 66], [842, 440], [886, 452]], w2 = [[c[0] - 24, c[1] + 40], [c[0] + 30, c[1] + 66], [c[0] + 84, c[1] + 96], [848, 474], [890, 470]], w3 = [[c[0] - 6, c[1] + 84], [c[0] + 44, c[1] + 112], [820, 500], [880, 490]];
    A3.gasMass(C, [A.ribD(w1, [3, 13, 19, 15, 8], 40, 0.2, 3), A.ribD(w2, [2, 9, 15, 12, 6], 40, 0.2, 4), A.ribD(w3, [2, 8, 11, 6], 40, 0.2, 5)], { ...gc, seed: 7, tear: 26, thin: 0.3, deep: 6, op: 0.95 }); PV.halo(C, [882, 460], 60, 0.7, '#e8ff70'); }
  G.kegBurst(C, [P[0] + 8, P[1] + 66], 1.1); G.staves(C, P, [[-74, 176, -60, 80], [-40, 220, 40, 84], [-12, 170, 80, 84]], [[-22, 118, -50]]);
  G.oreCart(C, 244, 474, 316, 566, { L: P }); 
  G.shade(C, 120, 584, 130, 14); const lt = { dx: -3, dy: 2, rim: '#e8c080' }, ear = [184, 186], R = M4.man(C, { torso: 26, head: 6, thigh_n: -6, shin_n: 84, thigh_f: -84, shin_f: 80 }, { at: [104, 424], scale: 0.84, fore: [1, 1.25], lit: lt }, { n: { to: ear, hand: 'none', elbow: -1 }, f: { to: [270, 190], hand: 'open', elbow: 1 } }); R.put(); M4.gloveOut(C, R.n.E, [190, 190], { hand: 'open', k: 0.86, s: 24, cut: 0.42, turn: 8, lit: { dx: -2, dy: 1.4, rim: '#c8a060' } });
  return C.svg(); };
