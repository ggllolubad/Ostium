'use strict';
// Knock (hx-J 2026-12-22). Inside a foe's dark lodging. One blow from outside: the door comes in off its top hinge, boards snapped where it was struck, moonlight and splinters coming in with it -> she stands on the step behind, small and black against the moon, the fist that knocked still up -> at the table the foe goes over backward, chair and all, candle and cup with it.
// Anchor: the door falling in out of the light. Layers: room, lane -> her -> frame -> door -> table -> chair, foe -> splinters.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), HX2 = require('../parts_hx2'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('knock_at_the_door', { land: [660, 280] }), lit = '#e4f0ff', D = [742, 952, 128, 470], R0 = J.darkLodging(C, { door: D });
  const o = { at: [874, 378], scale: 0.62, mirror: true, hide: ['pin', 'poppet'] }, R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 4, head: -4, skirt: 20 }, o, { n: [768, 252], f: [752, 330], feet: { n: [848, 484], f: [902, 484] } }); J.litClean(C, R, { dx: 5, dy: 2, rim: '#ffffff' });
  R0.frame(); R.top(['hand_f']); J.pryMark(C, [726, 200]);
  const q = [[692, 206], [560, 138], [542, 596], [728, 506]], B = J.burstDoor(C, q, [0.5, 0.33], { n: 5 }); J.strapHinge(C, B.P(0.5, 0.13), B.P(-0.06, 0.12), 15, true); J.strapHinge(C, B.P(0.5, 0.82), [738, 436], 15);
  H.shade(C, 250, 600, 150, 10); J.tipChair(C, [292, 596], 46, 0.92);
  require('../parts_hxw').shins(C, [[[346, 440], [388, 344], -66], [[360, 470], [432, 404], -42]], 0.68, { lit });
  const M = Y.foe(C, [[366, 446], [318, 474], [262, 462], [212, 402], [188, 356]], 0.68, 1, { L: [760, 260], lit, eyes: 'wide', seed: 5, rimW: 4, head: -30, shadow: false });
  J.up(C, M, [236, 388], [304, 356], [312, 286]); C.raw(`<path d="${smooth([[262, 386], [300, 380], [324, 368], [332, 380], [338, 402], [318, 426], [270, 424]], true, 0.4)}" fill="${M.col}"/><path d="${smooth([[324, 367], [331, 378], [336, 392], [343, 402]], false, 0.8)}" fill="none" stroke="${M.rim}" stroke-width="4" stroke-linecap="round"/>`); J.up(C, M, [196, 404], [126, 414], [84, 356], true); J.tipChair(C, [292, 596], 46, 0.92, 'front');
  J.kickedTable(C, [486, 492], 58, 12, 92); J.flyCup(C, [500, 318], -40, 1.1); J.flyCandle(C, [522, 432], 28, 0.9);
  J.flySplit(C, B.P(0.5, 0.33), 176, 62, 330, 30); J.flySplit(C, [702, 190], 200, 60, 120, 10, { seed: 9 });
  return C.svg();
};
