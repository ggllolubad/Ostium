'use strict';
// Silver Tongue (silver_tongue; hx-L 2026-12-22). The wet steps of a guildhall at nightfall. She speaks from the top step, and the words leave her lips as one thin ribbon of quicksilver -> it winds round one foe's shield, the next one's sword and the last one's shield (never round a foe) and draws them out of their hands into the air -> three empty-handed foes snatch after them.
// Anchor: the ribbon. Layers: hall, steps -> foes -> ribbon's far turns -> shields, sword -> near turns -> her -> beads.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), Y = require('../parts_x2'), J = require('../parts_hx4'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('silver_tongue', { land: [560, 260] }), lit = '#ffd8a4', o = { L: [500, 60], lit, eyes: 'wide', rimW: 3.8, alw: 3.4 }; Z.guildSteps(C);
  const foe = (x, y, k, seed, head, fn) => { Z.shade(C, x, y + 2, 130 * k, 12); fn(Y.foe(C, [[x + 6, y], [x + 4, y - 122 * k], [x, y - 240 * k], [x - 12, y - 340 * k], [x - 40, y - 408 * k]], k, -1, { ...o, seed, head })); };
  foe(812, 536, 0.55, 9, 2, M => { M.arm([834, 364], [874, 424], [878, 478], 'open'); M.arm([786, 364], [728, 372], [694, 296], 'open', true); });
  foe(578, 580, 0.59, 5, -20, M => { M.arm([604, 392], [652, 446], [664, 504], 'open'); M.arm([556, 392], [500, 436], [440, 392], 'open', true); });
  foe(1036, 586, 0.61, 7, -26, M => { M.arm([1014, 390], [950, 398], [912, 306], 'open', true); M.arm([1058, 390], [1096, 396], [1088, 318], 'open'); });
  const g = { at: [164, 292], scale: 1.0, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 4, head: 0 }, g, { n: [214, 268], f: [330, 236], feet: { n: [104, 466], f: [226, 470] } }); Z.shade(C, 110, 482, 70, 9); Z.shade(C, 232, 486, 70, 9);
  J.litClean(C, R, { dx: -7, dy: 4, rim: lit });
  const mo = [262, 121], A = Z.windLegs([434, 172], 80, 76, 74, 2.5, 0.24, 180), B = Z.windLegs([660, 116], 34, 16, 116, 2.5, 0.5, 180), D = Z.windLegs([880, 166], 76, 80, 70, 2.5, 0.24, 180), F = l => l[0].p[0], E = l => l[l.length - 1].p.slice(-1)[0];
  const S = Z.silverRibbon(C, [Z.link(mo, [[294, 118], [322, 138], [344, 134]], F(A)), ...A, Z.link(E(A), [[536, 158], [560, 150], [584, 166], [606, 158]], F(B)), ...B, Z.link(E(B), [[736, 88], [764, 128], [790, 122]], F(D)), ...D, Z.link(E(D), [[984, 160], [1006, 184], [1034, 170]], [1062, 138])], 10.5);
  S.far(); PV.roundShield(C, [434, 176], 62, 74, -10, { seed: 4 }); PV.roundShield(C, [880, 166], 58, 70, 8, { seed: 9, wood: '#6a3a30' }); W.sword(C, [752, 142], [548, 84], { w: 12 }); S.near();
  for (const [x, y, r] of [[318, 168, 5], [340, 104, 4], [560, 150, 5], [792, 156, 4.5], [1086, 118, 5], [1100, 100, 3]]) Z.silverBead(C, [x, y], r);
  return C.svg();
};
