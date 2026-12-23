'use strict';
// Mirror of Justice. In a court room he has turned a man-high mirror of polished bronze to a foe that swings its axe; its own image has stepped half out of the metal, all bronze, and its axe is already in the foe.
// Anchor: the image coming out of the mirror's face. Layers: court -> his far arm -> mirror -> image inside, dim -> foe -> image outside, bright; axe, blood -> him, near hand on the frame -> rail.
const FX1 = require('../parts_fxa'), K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), X = require('../parts_fxb'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_return_it', { land: [780, 280] }), lit = '#ffe8b8'; H.courtHall(C, {}); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#1c3450" opacity="0.42"/>'); PV.halo(C, [560, 330], 420, 0.35, '#ffd890');
  const lt = { dx: 7, rim: '#ffe0a0' }, R = M.monk(C, { torso: 7, head: 4 }, { at: [196, 372], scale: 0.84, lit: lt, legs: { n: { a: [120, 574] }, f: { a: [270, 566] } } }, { n: { to: [350, 356], open: true, view: 'back', point: -4, thumb: [-0.9, 0.5], curls: [0.4, 0.44, 0.5, 0.56], bend: 1, drop: 40, len: 1.05 }, f: { to: [352, 214], grip: -80, bend: 1, drop: 34, len: 1.06 } });
  V.shade(C, 200, 594, 170, 13, 0.5); FX1.crisp(C, () => R.farArm(), { k: 1.08, w: 4 });
  const MR = H.bronzeMirror(C, 366, 92, 566, 566, 116, 520); H.hooked(C, [356, 208], -86, 0.9, { col: '#b69378' });
  // the image: one figure; what is still in the plate lies under it, dim, what is out of it stands free
  const img = () => { const I = B.foe(C, [560, 596], 486, 1, { bend: [-34, -26, -4, 14, 26], head: 4, L: [760, 240], lit: '#ffe8a8', eyes: 'wide', seed: 5, far: null, shadow: false }); return I; };
  V.clipIn(C, MR.face, () => H.asBronze(C, () => { const I = img(); V.foeArm(C, I, I.sh(-1), [470, 372], [452, 440], { open: 96, curl: 0.15 }, 0.74); }, { op: 0.62, lift: 0.7 }));
  // out of the plate
  PV.halo(C, [600, 330], 240, 0.6, '#ffd070'); 
  V.clipIn(C, 'M512,-20H1140V640H470L500,480L486,380L520,300L500,210Z', () => H.asBronze(C, () => { const I = img(); V.axe(C, I, I.sh(1), [668, 376], [738, 330], -42, 98, 96, 1, 58, 15); }, { lift: 1.22 }));
  const F = B.foe(C, [922, 600], 486, -1, { bend: [-10, -4, 0, 14, 32], head: -14, L: [640, 240], lit, eyes: 'wide', seed: 8, far: null }); V.axe(C, F, F.sh(-1), [1040, 236], [1022, 130], -112, 88, 84, -1, 64, 15); FX1.openArm(C, F, F.sh(1), [846, 416], [806, 486], 0.74, { turn: -8, flip: true });
  { const g = [21.4, 20.2, 18.8, 17.4].map(i => F.at(i, 0.98)); H.gash(C, null, g, 6, {}); H.bloodSpray(C, g[0], -112, 90, { n: 30 }); }
  FX1.crisp(C, () => R.draw({ far: false }), { k: 1.1, tint: [1.04, 1, 0.94], w: 4 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
