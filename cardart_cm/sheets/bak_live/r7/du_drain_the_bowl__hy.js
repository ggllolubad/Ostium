'use strict';
// Drain the Bowl (batch du-b1, 2026-12-22). A barber's back room under one lamp. The foe has thrust at his head; he has shoved a plain white bowl up under its sword arm, so the blade goes by over his shoulder -> the same turn of his body has drawn his own edge across that arm -> the blood comes down out of the sleeve in one sheet, into the bowl.
// Anchor: the bowl under the opened arm. Layers: room -> foe -> bowl back, blood -> foe's arm, sword -> bowl front -> him, blade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du3'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_drain_the_bowl', { land: [660, 300] }), L = [560, 60], lit = '#ffd8a0'; T.barberBack(C);
  const M = Y.foe(C, [[978, 604], [970, 500], [948, 400], [910, 306], [872, 250]], 0.92, -1, { L, lit, eyes: 'wide', seed: 6, head: 0, rimW: 4, glow: 0.12, wind: 0.2 });
  M.arm([944, 336], [1030, 400], [1060, 320], 'open', true);
  const o = { at: [378, 356], scale: 0.96, hide: ['rapier', 'dagger'] }, bc = [606, 322], bf = [516, 318], g = [440, 336];
  T.bowl(C, bc, 104, 74, -6, { part: 'back' });
  M.sword([896, 340], [766, 252], [640, 166], -138, 268, 12);
  T.redPool(C, [606, 324], 74, { crown: 1.5, e: 0.22, n: 11, big: 0.62, seed: 6 }); T.curtain(C, [660, 204], [712, 232], 324, { n: 4, seed: 6, drift: -50, narrow: 0.9, join: 0.5, w: 1.3 }); U.rent(C, [[650, 190], [686, 210], [724, 232]], 6, [], { seed: 4, lit: '#ffb890' });
  T.bowl(C, bc, 104, 74, -6, { part: 'front' });
  U.feetShadow(C, [252, 500], 602); const R = U.fit(C, 'duelist', { torso: 8, head: 4, cape: 36, sash: 24 }, o, { n: bf, f: [238, 246], feet: { n: [504, 572], f: [250, 572] } });
  U.rapier(C, [238, 246], -64, 236, { k: 1.05, wet: [0.5, 0.96] }); K.lit(C, () => R.draw(), { dx: 5, dy: 5, rim: '#ffd8a0' }); R.top(['hand_f']); R.top(['hand_n']);
  PV.flipCard(C); return C.svg();
};
