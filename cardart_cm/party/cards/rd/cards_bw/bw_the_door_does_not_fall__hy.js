'use strict';
// Last Door (repair 2026-12-22). A breached gatehouse, pale smoky light in the gap: he is down on one knee behind the great door, battered, holding it up with his
// shoulder and both arms -> from the far side axes split it, blades and light come through -> he does not give. Anchor: the door's inner face.
// Layers: gap light -> foes beyond -> masonry -> door, splits, blades -> rubble at its foot -> him -> hands on the boards -> dust.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_the_door_does_not_fall', { land: [300, 300] }), L = [250, 260], lit = '#ffe8b8';
  W.breach(C, { gap: [110, 470] });
  PV.cloak(C, { spine: [[196, 620], [200, 530], [212, 440], [232, 372], [244, 336]], k: 0.96, face: 1, head: 8, L: [420, 200], lit, eyes: 'slit', seed: 5, glow: 0.24, near: { el: [130, 330], wr: [172, 226], hand: 'fist', sh: [206, 410] } });
  W.battleAxe(C, [158, 254], [226, 90], { sd: 1, W: 84 }); hy.regrip(C, [172, 222], [0.38, -0.92]);
  W.rubble(C, -40, 330, 612, 90, { seed: 7, L });
  const q = [[392, 34], [584, 66], [566, 606], [330, 596]], DR = W.battleDoor(C, q, { seed: 5, splits: [[0.4, 0.15, 0.47, 0.045], [0.6, 0.55, 0.82, 0.04], [0.17, 0.53, 0.82, 0.045]], blades: [[0.44, 0.27, 112, 8], [0.2, 0.66, 92, -14], [0.62, 0.7, 76, 16]] });
  const o = { at: [786, 432], scale: 0.98, mirror: true, feet: { f: [668, 556], n: [958, 566] }, knee: { n: 1 } }, R = W.him(C, { torso: 26, head: 2 }, o, { n: { to: [606, 376], open: true, curl: 0.25, len: 1.4, bend: 1, spread: 0.4 }, f: { to: [586, 150], open: true, curl: 0.25, len: 1.5, bend: -1, spread: 0.4 } });
  R.shadow(608); R.draw();
  // battered: blood at the helm's edge and down his arm, cuts in the plate
  const h = R.P('head', [R.h.J.head.pivot[0] + 10, R.h.J.head.pivot[1] - 40]); PV.bleed(C, [h[0], h[1]], 54, 6, 3); PV.bleed(C, [R.sh_n[0] - 6, R.sh_n[1] + 20], 60, 6, 7); PV.bleed(C, [R.sh_n[0] + 16, R.sh_n[1] + 26], 36, 5, 9);
  W.rubble(C, 560, 760, 616, 34, { seed: 12, L, n: 9, size: 24 }); W.rubble(C, 960, 1160, 620, 70, { seed: 15, L, n: 12, size: 34 });
  PV.steamJet(C, [[430, 600], [420, 470], [470, 300], [440, 60]], 30, 90, { seed: 4, op: 0.2, col: '#f8e8c4', cool: '#a08a68', hot: '#fff4d8' });
  return C.svg();
};
