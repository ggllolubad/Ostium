'use strict';
// Holy Water (SE, 2026-12-23). A church porch in the rain, the stoup on its pillar. A foe has followed him in out of the wet, a green poison soaked into its sleeve -> the Vessel has dipped two fingers in the stoup and flicks them -> one bright bead is about to land on the stain; where the drop before it fell, it already boils and steams.
// Close. Anchor: the bead. Layers: porch, churchyard -> foe, axe, stain -> stoup -> him -> water from his fingers -> bead.
const K = require('../r2kit'), M = require('../parts_ve4'), C6 = require('../parts_ve6'), X = require('../parts_sh4'), { W2, PV, H } = X, { hy } = K, { capsule } = require('../kit');
module.exports = () => { const C = hy.card('t_ve_spit', { land: [770, 400] }), lit = '#eef0d8'; X.churchPorch(C);
  const F = W2.foe(C, [956, 930], 830, { k: 1.24, face: -1, mark: 'none', bend: [0, 0, 4, 8, -4], head: -4, L: [560, 200], lit, eyes: 'wide', seed: 6, far: null, shadow: false }), sh = F.at(24.4, 0.1), e = [846, 478], w = [784, 316];
  W2.armed(C, F, sh, e, w, 1.2, -84, { kind: 'axe', L: 158, back: 74, side: -1 });
  const cloth = capsule(sh, e, 42, 34) + capsule(e, w, 34, 24); X.stainOn(C, cloth, [797, 366], [852, 484], 31, { seed: 7 });
  PV.steamJet(C, [[836, 452], [858, 424], [862, 388], [884, 346]], 6, 28, { op: 0.6, seed: 4, col: '#f4ffe0', cool: '#a8bc80' });
  for (const [x, y, z] of [[838, 532, 5], [841, 566, 4]]) H.clearDrop(C, [x, y], z, { col: '#a8d848', rim: '#1c300a' });
  X.column(C, 592, 530, 640, 62); X.stoup(C, [592, 466], 112);
  const s = 1.5, R = M.monk(C, { torso: 4, head: 6 }, { at: [322, 672], scale: s, legs: null, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [566, 246], bend: 1, open: true, view: 'back', point: -4, fold: [2, 3], curls: [0.05, 0.1, 0.5, 0.5], spread: 0.14, drop: 24 }, f: { to: [500, 462], bend: 1, open: true, view: 'back', point: 8, curls: [0.3, 0.3, 0.35, 0.4], drop: 26 } });
  X.halo(C, 0.3, () => C6.inked(C, () => { R.draw(); }, { k: 1.14 }));
  // the wet hand: it drips back into the stoup
  for (const [x, y, z] of [[566, 296, 5], [582, 350, 4], [600, 312, 3.4], [574, 402, 4]]) H.clearDrop(C, [x, y], z, { col: '#e0f4f4', rim: '#24444c' });
  X.flicked(C, [640, 236], [748, 374], 18, 22, { drops: [[0.06, 0, 4], [0.2, -6, 5.4], [0.32, 6, 3.2], [0.44, -8, 5], [0.58, 6, 3.4], [0.7, -9, 4]] });
  PV.flipCard(C);
  return C.svg(); };
