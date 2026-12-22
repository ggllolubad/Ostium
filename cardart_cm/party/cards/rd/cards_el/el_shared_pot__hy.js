'use strict';
// Shared Pot (el-p2, 2026-12-22). A refectory by day. Behind the long table he ladles broth out of a big iron pot, its lid stood against it: the broth is lit by the course -> he fills the hexweaver's bowl;
// the duelist already has his and lifts it, its light on his face.
// Anchor: the pot on the board. Layers: hall -> duelist, hexweaver, him -> table -> pot, lid -> bowls -> hands -> ladle, pour -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), M = require('../parts_el2'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), U = require('../parts_du2'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_shared_pot', { land: [560, 330], course }), cl = M.CC[course][3], [c0, c1, c2] = E5.RC[course]; E6.refectory(C); const P = [630, 536], bD = [292, 384], bH = [872, 410];
  PV.halo(C, [560, 300], 420, 0.3, '#0a0806');
  const d = U.fit(C, 'duelist', { torso: 4, head: 4 }, { at: [170, 520], scale: 1.12, hide: ['rapier', 'dagger'] }, { n: [bD[0] - 34, bD[1] + 30], f: [bD[0] + 34, bD[1] + 30] }), h = U.fit(C, 'hexweaver', { torso: 0, head: -8 }, { at: [1004, 520], scale: 1.16, mirror: true, hide: ['pin', 'poppet'] }, { n: [bH[0] + 40, bH[1] + 28], f: [bH[0] - 22, bH[1] + 34] });
  const gL = [716, 270], sp = [808, 340], m = M.mage(C, { torso: 4, head: 4 }, { at: [440, 530], scale: 1.16, course }, { n: { to: gL, grip: 30, bend: 1, len: 1.16 }, f: { to: [560, 392], grip: 60, bend: 1, len: 1 } });
  K.lit(C, () => d.draw(), { dx: 6, dy: 3, rim: '#fff0c8' }); E4.onFig(C, () => d.draw(), () => PV.halo(C, bD, 240, 1, cl), { op: 0.42, edge: [-10, -2] }); K.lit(C, () => h.draw(), { dx: -5, dy: 3, rim: '#fff0c8' }); E4.onFig(C, () => h.draw(), () => PV.halo(C, bH, 240, 1, cl), { op: 0.42, edge: [10, -2] });
  const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, [P[0], P[1] - 170], 420, 1, cl), { op: 0.7, edge: [-14, -8] }); m.eye();
  E6.boardTop(C, 474, 552); const T = E6.ironPot(C, P, 106, course); E6.potLid(C, [772, 526], 74, 24); E6.brothSteam(C, course, [T.c[0], T.c[1] - 4], 120); E6.risen(C, course, [T.c[0] + 54, T.c[1] + 4], 72, { seed: 5 });
  // the bowls, in their hands
  E6.brothBowl(C, bD, 50, course); d.top(['hand_f']); d.top(['hand_n']); E6.brothSteam(C, course, [bD[0], bD[1] - 8], 60); E6.brothBowl(C, bH, 50, course, { col: '#86603e' }); h.top(['hand_f']); h.top(['hand_n']);
  // the ladle over her bowl, and what runs from its lip
  A2.pourRun(C, [sp[0] + 26, sp[1] + 8], [bH[0] - 8, bH[1] + 2], 8, { body: course === 'void' ? '#1c0f34' : c0, lite: course === 'void' ? '#c8a0ff' : c1, deep: c2, sag: 14 }); A2.ladle(C, [gL[0] - 70, gL[1] - 40], sp, 24, 1.1, course === 'void' ? '#3a1c66' : c0); M.light(C, course, [sp[0] + 10, sp[1]], 80, 0.6); m.top('n'); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
