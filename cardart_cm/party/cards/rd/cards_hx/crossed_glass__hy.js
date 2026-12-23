'use strict';
// Bewilder (crossed_glass; hx-M 2026-12-22). A clipped yew maze, looked down into from a mounting. She squats on top of the hedge where two alleys meet, a hand mirror held out in each hand, and throws the sun into them -> each glass shows the one what comes from the other side -> two foes come round the corner, dazzled, and strike at each other: a sword goes home, an axe comes down.
// Anchor: the two blades across the corner. Layers: maze -> her on the hedge -> mirrors -> beams -> foes -> blades, blood.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), J = require('../parts_hx4'), Z6 = require('../parts_hx6'), Z = require('../parts_hx7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('crossed_glass', { land: [560, 400] }), lit = '#fff4c0';
  Z.yewMaze(C, { hz: 222, walls: [[-106, 84, 190, 900], [-520, -420, 30, 1500], [420, 520, 60, 1500], [-240, 400, 900, 1000], [-420, -200, 560, 650], [200, 420, 440, 530], [-1000, -520, 330, 420], [-1000, -520, 800, 890], [520, 1000, 210, 300], [520, 1000, 680, 770], [-300, -210, 1000, 1500], [100, 190, 1000, 1500]] });
  const s = 0.58, o = { at: [560, 178], scale: s, mirror: true, hide: ['pin', 'poppet'] }, gf = [462, 142], gn = [672, 156], R = U.fit(C, 'hexweaver', { torso: 18, head: -16, skirt: 20 }, o, { n: gn, f: gf, feet: { n: [506, 232], f: [602, 238] } }); Z6.shade(C, 556, 242, 74, 9, 0.7); K.lit(C, () => R.draw(), { dx: 5, dy: 3, rim: lit }); R.top(['thigh_n', 'shin_n', 'foot_n']);
  const ma = [430, 166], mb = [708, 182];
  const o1 = { L: [560, -100], lit, eyes: 'wide', rimW: 3.6, alw: 3.2 };
  Z.lightBeam(C, ma, [340, 372], 16, 66, { op: 0.75 }); Z.lightBeam(C, mb, [778, 368], 16, 66, { op: 0.75 });   // behind the hoods: a hood must never turn pale
  Z6.shade(C, 316, 576, 110, 13, 0.7); const A = Y.foe(C, [[310, 576], [312, 512], [316, 446], [328, 390], [346, 360]], 0.6, 1, { ...o1, seed: 5, head: 4 });
  J.up(C, A, [292, 410], [222, 438], [250, 366], true); A.sword([350, 412], [414, 468], [480, 446], 7, 300, 9.5);
  Z6.shade(C, 806, 572, 110, 13, 0.7); const B = Y.foe(C, [[812, 572], [810, 508], [804, 442], [790, 386], [772, 354]], 0.6, -1, { ...o1, seed: 8, head: 4 });
  
  Z.handGlass(C, ma, 25, 31, -38, 26, () => Z.smallFoe(C, [ma[0], ma[1]], 21, -1), { tilt: 20 }); Z.handGlass(C, mb, 25, 31, -146, 26, () => Z.smallFoe(C, [mb[0], mb[1]], 21, 1), { tilt: -20 }); R.top(['hand_f']); R.top(['hand_n']);
  B.arm([826, 404], [764, 440], [694, 384], null); B.axe([770, 408], [700, 430], [632, 372], 184, 178, 62, -1, 96); B.grip([692, 377], 184); Z.gash(C, [746, 480], [764, 488], 9); U.blood(C, [753, 482], 66, 8, 4); U.blood(C, [764, 488], 36, 6, 7);
  Z.gash(C, [424, 436], [470, 428], 8); U.blood(C, [440, 438], 66, 8, 5); U.blood(C, [456, 436], 40, 6, 9); Z.sparks(C, [446, 428], [-175, -5], 9, 64, { col: '#d8483c' });
  return C.svg();
};
