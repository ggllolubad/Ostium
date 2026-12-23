'use strict';
// Illumination. In a black catacomb he holds up a lit palm: along the wall the old painted people wake, colour and open eyes coming back to them, and point; and the Pursuivant beside him now sees the foe in the side passage and brings his crossbow to the shoulder.
// Anchor: the lit palm. Layers: gallery, painted people -> foe in the passage -> Pursuivant -> him, the light on his palm.
const K = require('../r2kit'), PV = require('../parts_pv'), G = require('../parts_pv4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_illumination', { land: [330, 150] }), LT = [330, 150]; C6.catacombGallery(C, { L: LT }); const lit = '#ffdf9c';
  for (const [x, H, k, w] of [[40, 200, 'elder', 0.75], [402, 196, 'woman', 1]]) C6.paintedFolk(C, [x, 272], H, k, w); C6.paintedDove(C, [768, 104], 44, 1);
  const F = V.foe(C, [994, 640], 520, -1, { bend: [10, 4, 0, -8, -14], L: [400, 160], lit, eyes: 'wide', seed: 5, head: 4, far: null });
  C6.foeSword(C, F, F.sh(-1), [1070, 380], [1082, 286], -82, 150, 12); F.arm(F.sh(1), [900, 424], [888, 508], 'open');
  G.bowman(C, { torso: 2, head: 2 }, { at: [588, 408], scale: 0.84, lit: { dx: 5, rim: '#d8b478' } }, { deg: -2, state: 'loaded' }).put();
  const lt = { dx: -5, rim: '#e8c888' }, R = M.monk(C, { torso: 2, head: 4 }, { at: [182, 384], scale: 0.96, lit: lt }, { n: { to: [306, 170], open: true, view: 'palm', point: -78, spread: 0.18, bend: 1, drop: 50 }, f: { to: [290, 430], open: true, view: 'back', point: 66, bend: 1, curls: [0.2, 0.24, 0.28, 0.34] } });
  // the light stands behind and round the hand; the plaster right behind it is in its shadow
  PV.halo(C, [306, 166], 250, 0.5, '#ffe8b0'); C.raw('<ellipse cx="310" cy="166" rx="62" ry="72" fill="#5a3410" opacity="0.8" style="filter:blur(13px)"/>');
  C6.inked(C, () => R.draw(), { k: 1.16, w: 3.6 });
  { const p = [306, 176]; C.raw(`<circle cx="${p[0]}" cy="${p[1]}" r="17" fill="#fff0b0" opacity="0.8" style="filter:blur(6px)"/><circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#ffffff" style="filter:blur(2px)"/>`); for (let i = 0; i < 6; i++) { const a = -2.05 + i * 0.2, r0 = 78, r1 = 94 + (i * 37 % 5) * 7; C6.L(C, [[p[0] + Math.cos(a) * r0, p[1] - 8 + Math.sin(a) * r0], [p[0] + Math.cos(a) * r1, p[1] - 8 + Math.sin(a) * r1]], 4, '#fff4c8', 0.9); } }
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
