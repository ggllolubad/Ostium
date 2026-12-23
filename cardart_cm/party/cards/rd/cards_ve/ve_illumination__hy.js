'use strict';
// Illumination. In a black catacomb he holds up a lit palm: along the wall the old painted people wake, colour and open eyes coming back to them, and point; and the Pursuivant beside him now sees the foe in the side passage and brings his crossbow to the shoulder.
// Anchor: the lit palm. Layers: gallery, painted people -> foe in the passage -> Pursuivant -> him, the light on his palm.
const K = require('../r2kit'), PV = require('../parts_pv'), G = require('../parts_pv4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_illumination', { land: [330, 150] }), LT = [330, 150]; C6.catacombGallery(C, { L: LT }); const lit = '#ffdf9c';
  for (const [x, H, k, w] of [[52, 214, 'elder', 0.75], [404, 214, 'woman', 1], [724, 212, 'shepherd', 0.85]]) C6.paintedFolk(C, [x, 276], H, k, w);
  const F = V.foe(C, [994, 640], 520, -1, { bend: [10, 4, 0, -8, -14], L: [400, 160], lit, eyes: 'wide', seed: 5, head: 4, far: null });
  C6.foeSword(C, F, F.sh(-1), [1070, 380], [1082, 286], -82, 150, 12); F.arm(F.sh(1), [900, 424], [888, 508], 'open');
  G.bowman(C, { torso: 2, head: 2 }, { at: [536, 396], scale: 0.88, lit: { dx: 7, rim: lit } }, { deg: -2, state: 'loaded' }).put();
  const R = M.monk(C, { torso: 2, head: 4 }, { at: [196, 384], scale: 0.96, lit: { dx: -7, rim: lit } }, { n: { to: [324, 176], open: true, view: 'palm', point: -78, spread: 0.16, bend: 1, drop: 50 }, f: { to: [304, 430], open: true, view: 'back', point: 66, bend: 1, curls: [0.2, 0.24, 0.28, 0.34] } });
  V.bright(C, 1.16, () => R.draw());
  PV.halo(C, [326, 160], 190, 0.7, '#ffe8b0'); PV.halo(C, [326, 160], 70, 0.95, '#fffbe8');
  return C.svg(); };
