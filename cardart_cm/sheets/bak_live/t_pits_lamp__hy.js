'use strict';
// Lit Lamp (SE, 2026-12-23). The lamp room at the head of the Sulphur Pits, a lit lamp on every other peg. Everyone who goes down takes one: the Elementalist already has three, two on one fist and one on the other, and his sleeve has caught over the hot cap of one -> out of the dark behind a pole hung with twenty more a small thin hand holds the next one out to him.
// Medium. Anchor: the offered lamp. Layers: racks -> small hooded lamp-keeper -> her pole of lamps -> him -> his lamps, fists -> burning cuff -> thin hand, offered lamp.
const K = require('../r2kit'), M2 = require('../parts_el2'), A5 = require('../parts_al5'), X = require('../parts_sh4'), { G, H, W2, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('t_pits_lamp', { land: [720, 330], course: 'fire' }), lit = '#ffc878'; X.lampRoom(C);
  for (const [p, r, o] of [[[560, 330], 300, 0.42], [[500, 470], 300, 0.45], [[724, 440], 430, 0.95]]) PV.halo(C, p, r, o, '#ffa840');
  // the lamp-keeper, no taller than his breast: she has come up with the next one
  const fw = [742, 304], k = 0.76, F = A5.foeTall(C, [972, 800], 520, { k, face: -1, bend: [0, 0, 0, -8, -20], head: -10, L: [720, 300], lit, eyes: 'wide', seed: 4, shadow: false, glow: 0.2 });
  A5.foeArm(C, F, F.at(24.2, 0.1), [866, 442], [fw[0] + 26, fw[1] + 20], k, { hand: null, lw: 3.4, r: [34, 25, 17] });
  X.lampA(C, [fw[0] - 6, fw[1] + 18], 196, { k: 1.2, halo: 0.5 }); PV.gripFist(C, fw, [0.94, -0.34], k * 1.12, { col: F.col, rim: F.rim, op: 0.95, lw: 3 });
  const s = 1.22, at = [292, 566], n = [478, 336], g = [566, 222], m = M2.mage(C, { torso: 0, head: 2 }, { at, scale: s, bag: false, lit: { dx: -5, dy: 4, rim: '#ffe0a8' } }, { n: { to: n, grip: 0, bend: 1 }, f: { to: g, grip: 0, bend: 1, len: 1.2 } });
  X.halo(C, 0.2, () => X.dimmed(C, 1.36, () => m.draw()));
  X.lampA(C, [g[0] + 2, g[1] + 16], 158, { halo: 0.3 }); X.halo(C, 0, () => X.dimmed(C, 1.36, () => m.top('f', ['hand'])));
  X.lampA(C, [n[0] - 14, n[1] + 14], 170, { a: 5, halo: 0.2 }); X.lampA(C, [n[0] + 24, n[1] + 14], 182, { a: -3, halo: 0.3 }); X.halo(C, 0, () => X.dimmed(C, 1.36, () => m.top('n', ['hand'])));
  // it is catching: his sleeve, over the hot cap of the lamp
  X.softTop(C, 340, 384, () => X.burnHole(C, [394, 440], 25, -40, { seed: 6, fire: 76 }));
  void H; void W2; return C.svg(); };
