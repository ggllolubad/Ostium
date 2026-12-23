'use strict';
// Silver Tongue (silver_tongue; hx-L 2026-12-22). The wet steps of a guildhall at nightfall. She speaks from the top step, and the words leave her lips as one thin ribbon of quicksilver -> it winds round one foe's shield, the next one's sword and the last one's shield (never round a foe) and draws them out of their hands into the air -> three empty-handed foes snatch after them.
// Anchor: the ribbon. Layers: hall, steps -> foes -> ribbon's far turns -> shields, sword -> near turns -> her -> beads.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), Y = require('../parts_x2'), E6 = require('../parts_el6'), J = require('../parts_hx4'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('silver_tongue', { land: [560, 260] }), lit = '#ffd8a4', o = { L: [500, 60], lit, eyes: 'wide', rimW: 3.8, alw: 3.4 }; Z.guildSteps(C);
  const foe = (x, y, k, seed, head, fn) => { Z.shade(C, x, y + 2, 130 * k, 12); fn(Y.foe(C, [[x + 6, y], [x + 4, y - 122 * k], [x, y - 240 * k], [x - 12, y - 340 * k], [x - 40, y - 408 * k]], k, -1, { ...o, seed, head })); };
  foe(806, 540, 0.52, 9, 2, M => { M.arm([830, 378], [868, 434], [872, 486], 'open'); M.arm([784, 378], [730, 388], [698, 314], 'open', true); });
  foe(580, 592, 0.555, 5, -20, M => { M.arm([604, 414], [650, 466], [660, 520], 'open'); M.arm([560, 414], [506, 456], [448, 414], 'open', true); });
  foe(1034, 598, 0.575, 7, -26, M => { M.arm([1012, 412], [952, 420], [914, 332], 'open', true); M.arm([1056, 412], [1096, 418], [1086, 340], 'open'); });
  const k = 0.93, g = { at: [160, 306], scale: k, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 4, head: 0 }, g, { n: [104, 352], feet: { n: [104, 466], f: [220, 470] } }), LT = { dx: -7, dy: 4, rim: lit }; Z.shade(C, 110, 482, 70, 9); Z.shade(C, 226, 486, 70, 9);
  J.litClean(C, R, LT); const fw = [330, 252], H = E6.hand6(C, fw, -24, 0.34, { sk: J.SK, light: 0, side: 1, spread: 0.8 }); Z.farArm(C, [196, 210], [256, 294], [fw[0] - 3, fw[1] + 1], k); J.plain(C, () => H.draw()); Z.overArm(C, R, LT, true);
  const mc = [243, 149], mo = [249, 157]; Z.openMouth(C, mc, k, 1, 'back');
  const A = Z.windLegs([446, 156], 68, 76, 58, 2.5, 0.24, 180), B = Z.windLegs([668, 108], 32, 16, 112, 2.5, 0.5, 180), D = Z.windLegs([884, 150], 66, 80, 56, 2.5, 0.24, 180), F = l => l[0].p[0], E = l => l[l.length - 1].p.slice(-1)[0];
  const S = Z.silverRibbon(C, [Z.link(mo, [[272, 152], [308, 160], [344, 148]], F(A)), ...A, Z.link(E(A), [[540, 150], [566, 146], [592, 158], [614, 150]], F(B)), ...B, Z.link(E(B), [[742, 82], [770, 116], [796, 110]], F(D)), ...D, Z.link(E(D), [[974, 142], [1000, 164], [1028, 150]], [1062, 116])], 14, { prof: [0.72, 1.08, 0.95, 0.82, 0.76, 0.72, 0.7, 0.66, 0.62, 0.6, 0.56, 0.52, 0.5, 0.42, 0.02] });
  S.far(); PV.roundShield(C, [446, 156], 53, 62, -10, { seed: 4 }); PV.roundShield(C, [884, 150], 50, 60, 8, { seed: 9, wood: '#6a3a30' }); W.sword(C, [758, 134], [558, 77], { w: 12 }); S.near(); Z.openMouth(C, mc, k, 1, 'lip');
  for (const [x, y, r] of [[306, 186, 5], [330, 114, 4], [560, 186, 5], [800, 144, 4], [1086, 104, 5], [1100, 88, 3]]) Z.silverBead(C, [x, y], r);
  return C.svg();
};
