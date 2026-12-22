'use strict';
// Knock Off the Scale (batch bw-b2, 2026-12-22). Outside a smithy door in deep winter, the forge alight inside. Old weld scale and ice have grown over him as thick as roof slates -> he has laid his crusted forearm along the anvil that stands at the door and beats it with a hammer in his other hand -> the last blow has just burst the crust off in slabs, and clean steel shows where it was.
// Drawn facing right, then flipped. Anchor: the bare steel on the arm. Layers: door, snow -> anvil -> him -> crust on back and arm -> hammer, fist -> flying scale.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), P2 = require('../r2parts'), Y = require('../parts_x2'), B = require('../parts_bw3'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_knock_off_the_scale', { land: [640, 330] }); P2.inkDefs(C); B4.smithyDoorWinter(C);
  C.raw('<ellipse cx="590" cy="592" rx="170" ry="14" fill="#000" opacity="0.5" filter="url(#soft)"/>'); W.anvil(C, [640, 598], 1.5, 1, { lit: '#ffd090' });
  const hf = [606, 300], hand = [704, 212], top = [764, 106];
  const R = W.him(C, { torso: 32, head: -2 }, { at: [350, 360], scale: 0.9, feet: { n: [262, 560], f: [436, 556] }, lit: { dx: -7, dy: 4, rim: '#ffd8a0' } }, { n: { to: [662, 326], len: 1.65, bend: 1 }, f: { to: hand, len: 1.85, bend: -1, grip: -60 } });
  R.shadow(606); R.draw(); W.lift(C, () => R.top('n', ['fore', 'hand']), 1.55);   // clean steel where the crust was
  const T = (x, y) => R.P('torso', [R.h.J.pelvis.pivot[0] + x, R.h.J.pelvis.pivot[1] + y]), H = (x, y) => R.P('head', [R.h.J.head.pivot[0] + x, R.h.J.head.pivot[1] + y]);
  // the crust: down his back, over the shoulder, the helm's crown, and along the arm but for where the hammer lands
  B4.scaleCrust(C, [T(-90, -60), T(-96, -120), T(-84, -180), T(-52, -216)], 25, { seed: 4, dens: 1 }); B4.scaleCrust(C, [[R.sh_n[0] - 36, R.sh_n[1] - 8], [R.sh_n[0], R.sh_n[1] - 34], [R.sh_n[0] + 36, R.sh_n[1] - 12]], 25, { seed: 8, dens: 1 });
  const e = R.el_n, w = R.wr_n; B4.scaleCrust(C, [[e[0] - 6, e[1] - 26], [e[0] + (w[0] - e[0]) * 0.5, (e[1] + w[1]) / 2 - 26], [w[0] + 26, w[1] - 26]], 23, { seed: 15, gap: [0.4, 0.84], dens: 1 });
  W.sledge(C, [top[0] - 29, top[1] - 16], [-0.87, -0.49], [-0.49, 0.87], { len: 158, W: 66, H: 54 }); R.top('f', ['hand'], true);
  PV.sparks(C, [hf[0] + 4, hf[1] + 6], [0.2, -1], 70, { n: 9, sp: 80, seed: 3 });
  for (const [x, y, k, a, sd] of [[684, 264, 29, 20, 1], [752, 304, 24, 60, 4], [540, 232, 25, 200, 2], [790, 236, 18, 10, 8], [724, 350, 16, 140, 3], [826, 320, 18, 75, 10], [500, 300, 15, 40, 7], [780, 392, 15, 20, 12]]) B4.scaleBit(C, [x, y], k, a, sd);
  P2.snow(C, 50);
  PV.flipCard(C); return C.svg();
};
