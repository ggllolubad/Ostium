'use strict';
// Lit Lamp (SE, 2026-12-23). The lamp room at the head of the Sulphur Pits, a lit lamp on every other peg. Everyone who goes down takes one: the Elementalist already has three, two on one fist and one on the other, and his sleeve has caught over the hot cap of one -> out of the dark behind a pole hung with twenty more a small thin hand holds the next one out to him.
// Medium. Anchor: the offered lamp. Layers: racks -> small hooded lamp-keeper -> her pole of lamps -> him -> his lamps, fists -> burning cuff -> thin hand, offered lamp.
const K = require('../r2kit'), M2 = require('../parts_el2'), A5 = require('../parts_al5'), X = require('../parts_sh4'), N = require('../parts_fxc'), { G, H, W2, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('t_pits_lamp', { land: [720, 330], course: 'fire' }), lit = '#ffc878'; X.lampRoom(C);
  for (const [p, r, o] of [[[560, 330], 300, 0.42], [[500, 470], 300, 0.45], [[724, 440], 430, 0.95]]) PV.halo(C, p, r, o, '#ffa840');
  // the lamp-keeper, no taller than his breast: she has come up with the next one
  const fw = [742, 304], k = 0.76, F = A5.foeTall(C, [972, 800], 520, { k, face: -1, bend: [0, 0, 0, -8, -20], head: -10, L: [720, 300], lit, eyes: 'wide', seed: 4, shadow: false, glow: 0.2 });
  A5.foeArm(C, F, F.at(24.2, 0.1), [866, 442], [fw[0] + 26, fw[1] + 20], k, { hand: null, lw: 3.4, r: [34, 25, 17] });
  X.lampA(C, [fw[0] - 6, fw[1] + 18], 196, { k: 1.2, halo: 0.5 }); PV.gripFist(C, fw, [0.94, -0.34], k * 1.12, { col: F.col, rim: F.rim, op: 0.95, lw: 3 });
  const s = 1.22, at = [276, 566], n = [486, 372], g = [604, 214], m = M2.mage(C, { torso: 0, head: 2 }, { at, scale: s, bag: false, lit: { dx: -5, dy: 4, rim: '#ffe0a8' } }, { n: { to: n, grip: 0, bend: 1, len: 1.1 }, f: { to: g, grip: 0, bend: 1, len: 1.3 } }), dm = fn => X.halo(C, 0, () => X.dimmed(C, 1.36, fn));
  X.halo(C, 0.2, () => X.dimmed(C, 1.36, () => m.draw()));
  // each lamp hangs by its bail, and the bail runs up into his closed fingers
  const hang = (p, t, h, a, hl) => { X.lampA(C, t, h, { a, ring: false, halo: hl }); N.bail(C, p, t, h * 0.165, h * 0.325); };
  hang([g[0], g[1] + 6], [g[0] + 2, g[1] + 42], 146, 0, 0.3); dm(() => m.top('f', ['hand']));
  hang([n[0] - 6, n[1] + 6], [n[0] - 32, n[1] + 54], 146, 0, 0.2); hang([n[0] + 6, n[1] + 6], [n[0] + 36, n[1] + 44], 156, 0, 0.3); dm(() => m.top('n', ['hand']));
  // it is catching: the hanging edge of his sleeve, over the hot cap of the lamp
  X.softTop(C, 404, 436, () => X.burnHole(C, [406, 474], 18, -34, { seed: 6, fire: 58 }));
  void H; void W2; return C.svg(); };
