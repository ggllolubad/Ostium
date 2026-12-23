'use strict';
// Flood. Seen from behind him, both palms thrust out: his water fills a steep town street from wall to wall and takes three foes, barrels and a door down with it.
// Anchor: the crest at the foes. Layers: street -> foes, door, barrels -> the flood over their legs, foam -> the jets from his palms -> him from behind.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), EL = require('../parts_el2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B5 = require('../parts_bw5'), X2 = require('../parts_x2'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M, D2 = Math.PI / 180;
module.exports = () => { const C = hy.card('ve_flood_the_line', { land: [640, 260] }), c = B.fallStreet(C, {}), lit = '#ffe4b8';
  // the foes, taken off their feet; each inside its own turned frame
  const foe = (x, y, a, H, face, seed, arms) => { const id = C.id_(); void id; C.g(`translate(${x},${y}) rotate(${a})`, C2 => { C2.pal = C.pal; const F = B.foe(C2, [0, 0], H, face, { bend: [face * -20, face * -8, 4, 0, face * -4], L: [0, -300], lit, eyes: 'wide', seed, far: null, shadow: false }); arms(F); }); };
  foe(800, 470, 24, 330, -1, 4, F => { F.arm(F.sh(-1), [66, -262], [96, -330], 'open'); F.axe(F.sh(1), [-80, -190], [-98, -262], -96, 74, 46, -1, 44); });
  foe(318, 448, -34, 320, 1, 5, F => { F.arm(F.sh(-1), [-76, -250], [-92, -320], 'open'); F.sword(F.sh(1), [80, -200], [112, -262], -58, 104, 7); });
  foe(586, 410, 12, 300, -1, 7, F => { F.arm(F.sh(-1), [72, -190], [104, -244], 'open'); F.sword(F.sh(1), [-64, -196], [-100, -246], -128, 96, 7); });
  // what else it took: a house door, planks up, and two barrels
  B.driftDoor(C, [728, 326], 20, 0.6); X2.cask(C, [468, 316], 30, 40, 28); X2.cask(C, [946, 330], 27, 36, -34);
  const hi = [[196, 350], [262, 318], [350, 352], [450, 326], [560, 346], [660, 314], [760, 350], [860, 322], [950, 344], [1016, 350]], lo = [[-60, 640], [200, 660], [500, 660], [800, 660], [1180, 640]];
  B.floodBack(C, lo, hi, c.v, {});
  B5.foam(C, [[-30, 600], [70, 496], [150, 420], [200, 352]], 20, 9, { seed: 8, n: 60, s: 1.1 }); B5.foam(C, [[1150, 590], [1090, 480], [1046, 404], [1014, 352]], 20, 9, { seed: 9, n: 60, s: 1.1 });
  B5.foam(C, hi, 17, 17, { seed: 5, n: 110, s: 1.35 });
  { const r = PV.rng11(6); for (let i = 0; i < 46; i++) { const p = hi[Math.floor(r() * 9)], x = p[0] + r() * 96, y = 334 - r() * r() * 110, z = 1.4 + r() * 3; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(z)}" fill="#e4f6f8" stroke="#2c6078" stroke-width="0.7"/>`); } }
  const a = [222, 398], b = [566, 384];
  EL.cast(C, 'water', [a[0] + 8, a[1] - 4], [212, 292], { w: 54, sag: 0, seed: 3 }); EL.cast(C, 'water', [b[0] + 4, b[1] - 4], [632, 236], { w: 60, sag: -14, seed: 6 });
  const R = M.monkBack(C, { at: [388, 640], scale: 0.98, turn: 0.35, legs: null, lit: { rim: '#fff0c8' } }, { n: { to: a, open: true, view: 'back', point: -112, bend: -1, flip: true, spread: 0.2 }, f: { to: b, open: true, view: 'back', point: -62, bend: 1, spread: 0.2 } });
  V.bright(C, 1.15, () => R.draw({ arms: 'front' }));
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
