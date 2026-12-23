'use strict';
// Full Letting (batch du-b1, 2026-12-22). An old bath-house open to the sky. The foe came round the basin at him with its axe up; he has gone in low under it and past, one deep cut across it from shoulder to ribs -> thin runs go down the robe and drip into the clear water of the bath, where the red spreads out in clouds.
// Anchor: the slash and the reddening water. Layers: arches, floor, basin -> red water -> foe -> cut, runs -> him, low at the right, blade swept out behind.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du3'), LV = require('../parts_lvd'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_full_letting', { land: [660, 340] }), L = [560, 20], lit = '#e8f0ec'; const pool = T.bathHouse(C);
  const M = Y.foe(C, [[770, 494], [768, 420], [752, 330], [716, 240], [682, 186]], 0.86, -1, { L, lit, eyes: 'wide', seed: 5, head: 2, rimW: 4, glow: 0.12, wind: 0.3 });
  M.axe([776, 266], [872, 268], [886, 176], -108, 96, 78, -1, 96);
  pool.clip(() => T.redWater(C, [700, 556], 190, 46, [[706, 512, 18], [752, 520, 14], [668, 538, 16]]));
  M.arm([670, 240], [596, 244], [546, 176], 'open', true);
  // a wet ragged gash with two uneven runs, round at their ends: what falls from the hem goes into the water
  { const BM = require('../parts_bm'); BM.onRobe(C, M, () => BM.cut(C, [[682, 272], [716, 298], [756, 312], [800, 318]], 19, [[-20, 128, 8], [24, 58, 5.6]], { seed: 6, at: 0.42 })); }
  for (const [x, y, r] of [[722, 474, 4.6], [706, 498, 4], [752, 502, 4.4], [668, 520, 3.6]]) C.raw(`<path d="M${x},${y - r * 2.4}Q${x + r * 1.5},${y} ${x},${y + r}Q${x - r * 1.5},${y} ${x},${y - r * 2.4}Z" fill="#b02014" stroke="#2c0403" stroke-width="2.4"/>`);
  const o = { at: [272, 424], scale: 0.86, hide: ['rapier', 'dagger'] }, g = [230, 345]; U.feetShadow(C, [84, 396], 600, 0.8);
  const R = U.fit(C, 'duelist', { torso: 46, head: -26, cape: 40, sash: 30 }, o, { n: [420, 372], f: g, aimF: -160, feet: { n: [372, 568], f: [90, 572] }, heel: { f: 14 } });
  K.lit(C, () => R.draw(), { dx: 5, dy: 5, rim: '#e8f0ec', solid: 1 }); LV.held(C, R, 'f', -160, 226, { w: 7.4, k: 1.05, wet: [0.45, 0.98] });
  PV.flipCard(C); return C.svg();
};
