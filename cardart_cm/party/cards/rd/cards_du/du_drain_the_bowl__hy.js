'use strict';
// Drain the Bowl (batch du-b1, 2026-12-22). A barber's back room under one lamp. The foe has thrust at his head; he has shoved a plain white bowl up under its sword arm, so the blade goes by over his shoulder -> the same turn of his body has drawn his own edge across that arm -> the blood comes down out of the sleeve in one sheet, into the bowl.
// Anchor: the bowl under the opened arm. Layers: room -> foe -> bowl back, blood -> foe's arm, sword -> bowl front -> him, blade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du3'), F1 = require('../parts_fix1'), F3 = require('../parts_fix3'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_drain_the_bowl', { land: [660, 300] }), L = [560, 60], lit = '#ffd8a0'; F6.barberPlain(C);
  const M = Y.foe(C, [[978, 604], [970, 500], [948, 400], [910, 306], [872, 250]], 0.92, -1, { L, lit, eyes: 'wide', seed: 6, head: 0, rimW: 4, glow: 0.12, wind: 0.2 });
  F3.handUp(C, M, [944, 340], [1026, 392], [1034, 300], { flip: true });
  const o = { at: [378, 356], scale: 0.96, hide: ['rapier', 'dagger'] }, bc = [606, 318], bf = [506, 340], bk = [238, 246];
  F6.foeSword(C, M, [896, 340], [766, 252], [640, 166], -138, 232, 13);
  U.feetShadow(C, [252, 500], 602); const R = U.fit(C, 'duelist', { torso: 8, head: 4, cape: 36, sash: 24 }, o, { n: bf, f: bk, feet: { n: [504, 572], f: [250, 572] } }); F6.him(C, R, { dx: 5, dy: 5, rim: '#ffd8a0' });
  F6.rapierIn(C, R, [R.bbox('hand_f')[0] * 0.5 + R.bbox('hand_f')[2] * 0.5, R.bbox('hand_f')[1] * 0.5 + R.bbox('hand_f')[3] * 0.5], -64, 224, { k: 1.05, kh: 0.92, wet: [0.4, 0.9], hand: 'hand_f' });
  // the bowl stands in his near hand: fingers under it, behind the white side; thumb hooked over the rim
  T.bowl(C, bc, 104, 74, -6, { part: 'back' });
  T.redPool(C, [606, 320], 74, { crown: 1.5, e: 0.22, n: 11, big: 0.62, seed: 6 }); T.curtain(C, [660, 204], [712, 232], 320, { n: 4, seed: 6, drift: -50, narrow: 0.9, join: 0.5, w: 1.3 }); U.rent(C, [[650, 190], [686, 210], [724, 232]], 6, [], { seed: 4, lit: '#ffb890' });
  C.raw('<ellipse cx="630" cy="316" rx="30" ry="8" fill="#a81c12"/><path d="M604,318Q630,326 658,315" stroke="#ff9a80" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>'); T.bowl(C, bc, 104, 74, -6, { part: 'front' }); F6.rimThumb(C, [512, 338], 0.96);
  PV.flipCard(C); return C.svg();
};
