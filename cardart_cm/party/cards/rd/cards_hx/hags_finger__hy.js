'use strict';
// Hag's Finger (urgent batch 2026-12-22). A gap in a high hedge at low sun. She leans back with her whole weight on a staff grown like one long crooked finger -> its last joint is bent round
// the foe's near shoulder and its nail is dug into the breast of the robe -> it comes stumbling through the gap toward her, one arm flung back, the other hand trying to pull the finger off.
// Anchor: the nail in the cloth. Layers: field, hedge -> foe -> staff -> its hand on the staff -> her -> her fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('hags_finger', { land: [560, 300] }), L = [600, 200], lit = '#ffd894'; X.hedgeGap(C);
  PV.halo(C, [560, 330], 420, 0.8, '#ffe8b8'); const fN = [905, 306], fF = [790, 331], G = [606, 372];
  const F = { spine: [[168, 640], [196, 556], [244, 470], [306, 398], [366, 340]], k: 1.02, face: 1, head: -14, L, lit, eyes: 'wide', seed: 5, glow: 0.12, wind: 0.25, near: { el: [196, 420], wr: [104, 356], hand: 'open', sh: [296, 408] }, far: { el: [520, 470], wr: [596, 408], hand: null, drop: 0, sh: [360, 412] } }; const M = PV.cloak(C, F);
  C.def(`<clipPath id="bdy"><path d="${smooth(M.outline, true, 0.7)}"/></clipPath>`); C.raw('<g clip-path="url(#bdy)">');
  // the cloth dragged up into the crook of the finger
  for (const [a, b, c] of [[[322, 556], [270, 584], [216, 590]], [[318, 548], [240, 548], [186, 528]], [[326, 560], [306, 590], [292, 620]]]) { X.line(C, [a, b, c], 6, '#000', 0.85); X.line(C, [[a[0], a[1] - 4], [b[0], b[1] - 4], [c[0], c[1] - 4]], 2.4, lit, 0.6); } C.raw('</g>');
  const SP = [[1016, 282], fN, fF, [700, 351], [560, 380], [424, 386], [322, 398], [262, 446], [258, 506]], NL = [[276, 558], [314, 548]];
  U.LOG('bones ' + U.fit(C, 'hexweaver', {}, { at: [0, 0] }, {}).bones());
  const o = { at: [946, 390], scale: 1.16, mirror: true, hide: ['pin', 'poppet'] }; U.feetShadow(C, [838, 1056], 598); const R = U.fit(C, 'hexweaver', { torso: -13, head: 14 }, o, { n: fN, f: fF, feet: { n: [846, 572], f: [1064, 570] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffe0a0' }); X.hagFinger(C, SP, 23, [4, 5, 6, 7], NL); PV.gripFist(C, G, [1, -0.2], 1.18, { rim: '#e8b870', op: 0.9 });
  R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
