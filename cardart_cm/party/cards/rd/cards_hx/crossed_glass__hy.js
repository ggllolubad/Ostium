'use strict';
// Bewilder (crossed_glass; hx-M 2026-12-22). A clipped yew maze, looked down into from a mounting. She squats on top of the hedge where two alleys meet, a hand mirror held out in each hand, and throws the sun into them -> each glass shows the one what comes from the other side -> two foes come round the corner, dazzled, and strike at each other: a sword goes home, an axe comes down.
// Anchor: the two blades across the corner. Layers: maze -> her on the hedge -> mirrors -> beams -> foes -> blades, blood.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), J = require('../parts_hx4'), Z6 = require('../parts_hx6'), Z = require('../parts_hx7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('crossed_glass', { land: [560, 400] }), lit = '#fff4c0';
  require('../parts_pvr').patched('./parts_hx7', [['const o = sx < 0 ? 70 : -70', 'const o = sx < 0 ? 24 : -24']]).yewMaze(C, { hz: 222, walls: [[-520, -420, 30, 1500], [420, 520, 60, 1500], [-420, -200, 560, 650], [200, 420, 440, 530], [-1000, -520, 330, 420], [-1000, -520, 800, 890], [520, 1000, 210, 300], [520, 1000, 680, 770]] });
  const s = 0.64, o = { at: [566, 204], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_f'] }, gf = [452, 170], gn = [684, 176], R = U.fit(C, 'hexweaver', { torso: 2, head: 6, skirt: 14 }, o, { n: gn, f: gf, feet: { n: [602, 318], f: [530, 314] } }); Z6.shade(C, 566, 330, 84, 10, 0.75); require('../parts_hx8').her(C, R, s, { dx: 4, dy: 3, rim: lit, solid: 1 }, { k: 1.1, far: false });
  const fistAt = (b, e) => { const h = R.J(b), a = U.ang(R.J(e), h) * U.D2; return [h[0] + Math.cos(a) * 13, h[1] + Math.sin(a) * 13]; }, ff = fistAt('hand_f', 'forearm_f'), fn = fistAt('hand_n', 'forearm_n'), HL = 60, ma = [ff[0] - 50, ff[1] + 32], mb = [fn[0] + 58, fn[1] + 6];   // each glass hangs out from a fist, its handle right through it
  const o1 = { L: [560, -100], lit, eyes: 'wide', rimW: 3.6, alw: 3.2 };
  Z.lightBeam(C, ma, [340, 372], 16, 66, { op: 0.75 }); Z.lightBeam(C, mb, [778, 368], 16, 66, { op: 0.75 });   // behind the hoods: a hood must never turn pale
  Z6.shade(C, 316, 576, 110, 13, 0.7); const A = Y.foe(C, [[310, 576], [312, 512], [316, 446], [328, 390], [346, 360]], 0.6, 1, { ...o1, seed: 5, head: 4 });
  A.arm([292, 410], [222, 438], [246, 356], 'open', true); A.sword([350, 412], [414, 468], [480, 446], 7, 300, 9.5);
  Z6.shade(C, 806, 572, 110, 13, 0.7); const B = Y.foe(C, [[812, 572], [810, 508], [804, 442], [790, 386], [772, 354]], 0.6, -1, { ...o1, seed: 8, head: 4 });
  
  Z.handGlass(C, ma, 25, 31, U.ang(ma, ff), HL, () => Z.smallFoe(C, [ma[0], ma[1]], 21, -1), { tilt: 20 }); Z.handGlass(C, mb, 25, 31, U.ang(mb, fn), HL, () => Z.smallFoe(C, [mb[0], mb[1]], 21, 1), { tilt: -20 }); { const h = R.J('hand_f'), a = U.ang(R.J('forearm_f'), h); require('../parts_hxu').farFist(C, R, s * 1.12, { m: -1 }); require('../parts_hxr').wraps(C, h, a, 7, { n: 3 }); } R.top(['hand_n']);
  B.arm([826, 404], [764, 440], [694, 384], null); B.axe([770, 408], [700, 430], [632, 372], 184, 178, 62, -1, 96); B.grip([692, 377], 184); Z.thinRuns(C, [748, 482], [764, 487], [[0.1, 74, 5], [0.5, 40, 3.6], [0.95, 22, 3]], 4);
  Z.thinRuns(C, [424, 436], [464, 430], [[0.12, 34, 3.4], [0.4, 72, 5], [0.62, 26, 3], [0.9, 48, 4]], 5); Z.sparks(C, [446, 428], [-175, -5], 9, 64, { col: '#d8483c' });
  return C.svg();
};
