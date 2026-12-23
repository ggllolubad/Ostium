'use strict';
// Silver Tongue (silver_tongue; hx-L 2026-12-22). The wet steps of a guildhall at nightfall. She speaks from the top step, and the words leave her lips as one thin ribbon of quicksilver -> it winds round one foe's shield, the next one's sword and the last one's shield (never round a foe) and draws them out of their hands into the air -> three empty-handed foes snatch after them.
// Anchor: the ribbon. Layers: hall, steps -> foes -> ribbon's far turns -> shields, sword -> near turns -> her -> beads.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), Y = require('../parts_x2'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('silver_tongue', { land: [560, 260] }), lit = '#ffd8a4', o = { L: [500, 60], lit, eyes: 'wide', rimW: 3.8, alw: 3.4 }; Z.guildSteps(C);
  const foe = (x, y, k, seed, head, fn) => { Z.shade(C, x, y + 2, 130 * k, 12); fn(Y.foe(C, [[x + 6, y], [x + 4, y - 122 * k], [x, y - 240 * k], [x - 12, y - 340 * k], [x - 40, y - 408 * k]], k, -1, { ...o, seed, head })); };
  foe(806, 520, 0.66, 9, 0, M => { M.arm([786, 306], [742, 338], [742, 270], 'open', true); M.arm([826, 306], [872, 372], [884, 432], 'open'); });
  foe(604, 568, 0.72, 5, 6, M => { M.arm([578, 336], [532, 378], [500, 330], 'open', true); M.arm([628, 338], [676, 410], [690, 474], 'open'); });
  foe(1016, 574, 0.74, 7, 4, M => { M.arm([990, 336], [938, 376], [926, 306], 'open', true); M.arm([1042, 336], [1092, 400], [1084, 330], 'open'); });
  const g = { at: [168, 292], scale: 1.0, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 4, head: -10 }, g, { n: [214, 268], f: [312, 252], feet: { n: [110, 466], f: [226, 470] } }); Z.shade(C, 110, 482, 70, 9); Z.shade(C, 232, 486, 70, 9);
  const mo = [272, 142], c1 = Z.coil([446, 236], 84, 78, 70, 2, 0.22, { t0: 180 }), c2 = Z.coil([668, 142], 34, 14, 130, 3, 0.4, { t0: 180 }), c3 = Z.coil([872, 214], 78, 80, 70, 2, 0.22, { t0: 180 });
  const w = 9.5, q = l => Z.quicksilver(C, l, [w * 0.9, w, w, w * 0.9]);
  for (const c of [c1, c2, c3]) c.back.forEach(q);
  PV.roundShield(C, [446, 236], 66, 76, -10, { seed: 4 }); PV.roundShield(C, [872, 214], 60, 72, 8, { seed: 9, wood: '#6a3a30' }); W.sword(C, [742, 160], [574, 118], { w: 11 });
  for (const c of [c1, c2, c3]) c.front.forEach(q);
  console.log(c1.from, c1.to, c2.from, c2.to, c3.from, c3.to);
  K.lit(C, () => R.draw(), { dx: -7, dy: 4, rim: lit });
  return C.svg();
};
