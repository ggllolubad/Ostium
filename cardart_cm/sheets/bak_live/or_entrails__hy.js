'use strict';
// Entrails (or-b1 redraw, 2026-12-22). A diviner's temple at dusk, a fire-bowl burning. A foe lies dead on the slab, opened, its robe sagging over the edge, one arm hanging, its eyes shut -> what was in it is in the deep earthen bowl beside it: the liver, the coils -> she leans over the dish, a finger on the liver, and reads.
// Anchor: the dish. Layers: temple -> her -> slab -> the dead foe, cloth, arm -> plinth, dish -> her hands.
const K = require('../r2kit'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), U = require('../parts_du2'), T3 = require('../parts_du3'), A3 = require('../parts_al3'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_entrails', { land: [850, 440] }), L = [250, 210], lit = '#ffc890'; N.haruspexTemple(C, { L: [280, 220] }); N.fireBowl(C, [262, 232], 44, 452);
  const o = { at: [596, 520], scale: 1.42, hide: ['hand_n'] }, tip = [806, 470], R = O.orac(C, 'oracle', { torso: 24, head: 10 }, o, { n: [752, 384], f: [930, 388] }); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim: '#ffd0a0' });
  N.stoneSlab(C, 30, 640, 408, 446, 46, 604, { legs: [0.14, 0.82] });
  // the dead foe on its back: head to the left, lolling; the belly fallen in where it was opened; feet turned up under the hem
  C.raw(`<ellipse cx="330" cy="434" rx="310" ry="17" fill="#000" opacity="0.8" filter="url(#soft)"/>`);
  const M = PV.cloak(C, { spine: [[600, 392], [530, 398], [420, 404], [310, 380], [212, 384]], w: [54, 48, 48, 74, 40], k: 0.92, face: 1, head: -16, L, lit, eyes: 'shut', seed: 5, glow: 0.16, shadow: false, hem: true, rimW: 4 });
  // the opening
  const cut = [[340, 372], [376, 362], [430, 362], [486, 376], [510, 386], [462, 398], [404, 400], [362, 390]]; C.raw(`<path d="${smooth(cut, true, 0.7)}" fill="#3a0505" stroke="#0a0202" stroke-width="7"/>`); N.clip(C, smooth(cut, true, 0.7), () => { C.raw('<ellipse cx="426" cy="388" rx="76" ry="16" fill="#5c0c08"/><ellipse cx="424" cy="386" rx="52" ry="9" fill="#1c0303"/>'); X.line(C, [[372, 394], [416, 397], [462, 394]], 4, '#e06a58', 0.7); }); X.line(C, [[340, 372], [376, 362], [430, 362], [486, 376], [510, 386]], 3.6, '#ffc8a0', 0.85);
  // cloth over the slab's edge, blood down it, the hanging arm
  N.fallenCloth(C, [[322, 414], [380, 424], [450, 420], [540, 424], [608, 416]], [30, 92, 58, 120, 40], { rim: '#e0a878' }); for (const [q, w, k] of [[[[380, 396], [384, 440], [381, 452]], 5, 1], [[[404, 399], [408, 450], [404, 494], [410, 566]], 7, 2], [[[462, 397], [468, 440], [466, 486]], 5, 4]]) T3.thinRun(C, q, w, k);
  PV.sleeve(C, [286, 404], [262, 470], [246, 540], 0.92, { col: '#0c0807', rim: '#e8b080', op: 0.95, hand: 'open', drop: 0, lw: 3.6 }); C.raw(`<path d="${smooth([[330, 588], [370, 578], [430, 580], [486, 584], [500, 594], [450, 604], [390, 606], [340, 600]], true, 0.8)}" fill="#7c120c" stroke="#1c0303" stroke-width="4"/>`); X.line(C, [[360, 588], [400, 584], [440, 587]], 4, '#ff9a80', 0.7);
  // plinth and dish
  X.block(C, 762, 566, 948, 660, { col: '#8c7664', dark: '#1c120c', lite: '#ffd8a8', seed: 5 }); N.offalBowl(C, [854, 470], 168, 104); PV.halo(C, [840, 440], 200, 0.2, '#ffb878');
  const h2 = R.F.J('hand_n'), h = R.J('hand_n'), fg = { thumb: { d: -46, b: [30], w: 30 }, index: { d: 2, b: [2, 4] }, middle: { d: 10, seg: [44, 26, 18], b: [84, 80] }, ring: { d: 16, seg: [42, 24, 16], b: [88, 80] }, little: { d: 24, seg: [32, 20, 16], b: [80, 76] } };
  N.cuffHand(C, R.F.J('forearm_n'), h2, 22, () => A3.gloveHand(C, [h2[0] - 2, h2[1]], 26, 0.42, { sk: '#a08a74', fg: { thumb: { d: -40, b: [16], w: 30 }, index: { d: -6, b: [30, 40] }, middle: { d: 2, b: [34, 40] }, ring: { d: 9, b: [34, 40] }, little: { d: 18, b: [30, 40] } } }).draw(), { lite: '#ffd0a8' });
  N.cuffHand(C, R.J('forearm_n'), h, 26, () => A3.gloveHand(C, [h[0] - 2, h[1]], 34, 0.52, { sk: '#b8a088', fg }).draw(), { lite: '#ffd0a8' }); N.LOG('entrails hand ' + h.map(Math.round));
  return C.svg();
};
