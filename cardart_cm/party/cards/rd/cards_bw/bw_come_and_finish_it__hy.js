'use strict';
// Last Stand (batch bw-B, third round 2026-12-22). The foot of a throne, by firelight. He has his back to it and both feet planted wide; blood runs out of the slit of his helm; the split door is still up on his arm and the mace is lifted back for the next blow -> on the wall before him, and along the floor to his feet, the shadows of five of them close in, weapons up.
// Anchor: him against the pale wall, the shadows' weapons round him. Light: low fire at the right, behind the foes (out of the picture). Layers: wall, floor -> shadows on wall -> shadows on floor -> steps, throne -> him -> door -> fingers -> mace -> blood.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), G2 = require('../parts_grip'), B = require('../parts_bw6'), F3 = require('../parts_fix3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_come_and_finish_it', { land: [600, 300] }); B.shadeHall(C, { fy: 486 });
  // on the wall: three, each clear of the next; on the floor: two more, thrown toward his feet
  B.armedFoeShade(C, [672, 486], 0.46, { arm: 'sword', op: 0.68 }); B.armedFoeShade(C, [812, 488], 0.62, { arm: 'cleaver', op: 0.78 }); B.armedFoeShade(C, [1034, 492], 0.86, { arm: 'axe', op: 0.88 });
  B.clip(C, 'M-20,490H1140V640H-20Z', () => { B.armedFoeShade(C, [872, 494], 0.7, { arm: 'spear', op: 0.72, sy: -0.24, shear: 0.95 }); B.armedFoeShade(C, [1130, 496], 0.86, { arm: 'axe', op: 0.8, sy: -0.25, shear: 1.0 }); });
  C.raw('<rect x="-20" y="-10" width="230" height="470" fill="#0c0808" opacity="0.4" filter="url(#soft)"/>'); B.throneBack(C, 24, 408, 1.02);
  B.daisSteps(C, [[196, 410], [262, 456], [322, 506]], 556);
  const R = W.him(C, { torso: 6, head: 4 }, { at: [316, 344], scale: 0.88, feet: { n: [214, 540], f: [418, 552] }, lit: { dx: 6, dy: 4, rim: '#ffcf90' } }, { n: { to: [178, 226], mace: true, grip: 236, len: 1.35, bend: -1, maxBend: 120 }, f: { to: [470, 256], len: 1.3, bend: 1, grip: 90 } });
  R.shadow(600); R.draw({ near: false });
  const P = X.frontDoor(C, [[496, 138], [612, 164], [590, 512], [470, 512]], { th: 22, seed: 5, col: '#9a6e48' }); B.crackIn(C, [P(0.62, 0), P(0.56, 0.16), P(0.64, 0.34), P(0.57, 0.52), P(0.6, 0.66)], 8, { seed: 11 });
  F3.overEdge(C, [476, 258], 4, 1.02); R.top('n', null, true); B.maceOver(C, R, 1.0, { lit: '#ffe0b0' });
  // blood: out of the slit, down the helm, off its chin; a cut over the breast
  const O = R.P('head', [0, 0]), J0 = R.h.J.pelvis.pivot, H = (x, y) => R.P('head', [J0[0] + x, J0[1] + y]); const e = [H(52, -286), H(74, -284), H(92, -290)];
  for (const [p, l, w, s] of [[e[0], 34, 3.6, 5], [e[1], 66, 5, 3], [e[2], 44, 3.8, 8]]) PV.bleed(C, [p[0], p[1] + 5], l, w, s);
  return C.svg();
};
