'use strict';
// Entrails (OR, 2026-12-23). A diviner's temple at dusk, a fire-bowl burning. A foe lies dead on the slab, opened, its robe hanging down over the end, one arm hanging, its eyes shut -> what was in it is in the deep earthen bowl beside it: the liver, the coils -> she leans over the dish, a finger on the liver, the other hand on the rim, and reads.
// Anchor: the dish. Layers: temple -> her -> slab -> pool -> the dead foe, cloth, arm -> plinth, dish -> her hands.
const { K, PV, N, Q, X, U, hy, smooth } = require('../parts_orr'), T3 = require('../parts_du3');
module.exports = () => {
  const C = hy.card('or_entrails', { land: [850, 440] }), L = [250, 210], lit = '#ffc890'; N.haruspexTemple(C, { L: [280, 220] }); N.fireBowl(C, [262, 232], 44, 452);
  const R = Q.seer(C, { at: [584, 516], scale: 1.42, torso: 24, head: 10, lit: { dx: 6, dy: 5, rim: '#ffd0a0' } }, { n: { to: [812, 462], hand: 'point', abs: 40, dir: [-0.3, 1] }, f: { to: [960, 428], hand: 'flat', abs: 44, dir: [0.2, -1], up: 0 } }); R.draw();
  N.stoneSlab(C, 30, 620, 404, 442, 44, 578, { legs: [0.14, 0.8] });
  // the pool lies on the floor right under the drip
  C.raw(`<ellipse cx="406" cy="582" rx="96" ry="13" fill="#1c0303"/><ellipse cx="405" cy="581" rx="90" ry="10.5" fill="#7c120c"/>`); X.line(C, [[346, 578], [390, 574], [444, 576]], 3.4, '#ff9a80', 0.7);
  C.raw(`<ellipse cx="320" cy="430" rx="300" ry="17" fill="#000" opacity="0.8" filter="url(#soft)"/>`);
  PV.cloak(C, { spine: [[662, 572], [650, 470], [592, 392], [420, 400], [310, 376], [212, 380]], w: [66, 58, 46, 50, 74, 40], k: 0.92, face: 1, head: -16, L, lit, eyes: 'shut', seed: 5, glow: 0.16, shadow: false, hem: true, rimW: 4 });
  const cut = [[340, 368], [376, 358], [430, 358], [486, 368], [510, 378], [462, 394], [404, 396], [362, 386]]; C.raw(`<path d="${smooth(cut, true, 0.7)}" fill="#3a0505" stroke="#0a0202" stroke-width="7"/>`); N.clip(C, smooth(cut, true, 0.7), () => { C.raw('<ellipse cx="426" cy="384" rx="76" ry="16" fill="#5c0c08"/><ellipse cx="424" cy="382" rx="52" ry="9" fill="#1c0303"/>'); X.line(C, [[372, 390], [416, 393], [462, 390]], 4, '#e06a58', 0.7); }); X.line(C, [[340, 368], [376, 358], [430, 358], [486, 368], [510, 378]], 3.6, '#ffc8a0', 0.85);
  // cloth over the slab's edge, blood down it, the hanging arm
  N.fallenCloth(C, [[322, 410], [380, 420], [450, 416], [530, 414], [580, 404]], [30, 92, 58, 90, 40], { rim: '#e0a878' }); for (const [q, w, k] of [[[[380, 392], [384, 436], [381, 448]], 5, 1], [[[404, 395], [408, 446], [404, 490], [408, 540]], 7, 2], [[[462, 393], [468, 436], [466, 482]], 5, 4]]) T3.thinRun(C, q, w, k);
  C.raw('<path d="M408,546q5,10 0,15q-5,-5 0,-15" fill="#b02014" stroke="#2c0403" stroke-width="2.4"/>');
  PV.sleeve(C, [286, 400], [262, 462], [246, 524], 0.92, { col: '#0c0807', rim: '#e8b080', op: 0.95, hand: 'open', drop: 0, lw: 3.6 });
  X.block(C, 768, 566, 944, 660, { col: '#8c7664', dark: '#1c120c', lite: '#ffd8a8', seed: 5 }); N.offalBowl(C, [856, 470], 160, 104); PV.halo(C, [840, 440], 200, 0.2, '#ffb878');
  // her again in front of the bowl: the forearm that reaches over it, the hand on its far rim
  N.clip(C, 'M690,380L1010,380V520L800,540L742,456L690,440Z', () => R.wrap(() => { R.arm('f'); R.arm('n'); }));
  return C.svg();
};
