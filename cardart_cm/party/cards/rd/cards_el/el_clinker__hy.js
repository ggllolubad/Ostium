'use strict';
// Clinker (redraw 2026-12-22). The slag tip behind an ironworks at night, close. From the right he holds out a lump of furnace slag as big as a head, in long tongs, right up to the foe's face -> black glass full of holes, and the course is alive in every hole and comes out of it -> the foe rears back, its hands up before the light.
// Anchor: the lump. Layers: tip -> foe -> far jaw -> lump -> what comes out of it -> near jaw, handles -> him, fists.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M = require('../parts_el2'), E4 = require('../parts_el4'), E6 = require('../parts_el6'), Y = require('../parts_x2'), V = require('../parts_ve3'), { hy, f } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_clinker', { land: [560, 290], course }), [c0, c1, c2, cl] = M.CC[course], J = [566, 262], R0 = 106; V.slagHeap(C, {});
  PV.halo(C, J, 420, course === 'void' ? 0.35 : 0.5, cl);
  const F = Y.foe(C, [[214, 830], [216, 690], [214, 540], [206, 430], [214, 346]], 1.62, 1, { L: J, lit: cl, eyes: 'wide', seed: 5, head: -6, rimW: 5, glow: 0.3 });
  PV.sleeve(C, [276, 520], [388, 600], [436, 486], 1.3, { col: F.col, rim: F.rim, op: 0.9, drop: 0, lw: 4, hand: 'open' }); 
  const p = [742, 330], h0 = [1030, 506], h1 = [966, 590];
  V.smelterTongs(C, J, R0, p, h0, h1, 'back'); const T = V.clinkerLump(C, M, J, R0, course); V.comesOut(C, M, E4, T, J, R0, course, E6);
  const R = M.mage(C, { torso: 12, head: 2 }, { at: [1112, 628], scale: 1.5, mirror: true, course, legs: null, bag: false }, { n: { to: [902, 516], grip: 229, bend: 1, len: 1.2 }, f: { to: [886, 418], grip: 211, bend: 1, len: 1.1 } });
  R.draw({ near: false }); V.smelterTongs(C, J, R0, p, h0, h1, 'front'); R.top('f', ['hand']); R.top('n'); R.eye(); R.veins('n'); PV.flipCard(C);
  return C.svg();
};
module.exports.courses = true;
