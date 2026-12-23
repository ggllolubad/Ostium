'use strict';
// Exhale. On the deck of a ship locked in the ice he breathes out everything he holds: five bursts one behind the other down one line, fire, frost, lightning, toxin, water, each bigger, the last full on a foe.
// Anchor: his lips and the foe's breast: the line between them. Layers: ship -> foe -> bursts from him outward -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), EL = require('../parts_el2'), E6 = require('../parts_el6'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => { const C = hy.card('ve_exhale', { land: [300, 270] }); B.iceShip(C, {}); const lit = '#d8ecff';
  const F = B.foe(C, [200, 590], 500, 1, { bend: [6, 4, 2, -4, -10], dy: [0, 0, 0, 4, 10], head: -22, L: [330, 270], lit, eyes: 'wide', seed: 4, far: null });
  F.sword(F.sh(-1), [100, 350], [82, 262], -100, 150, 9); F.arm(F.sh(1), [286, 400], [330, 462], 'open');
  const R = M.monk(C, { torso: 20, head: 6 }, { at: [1000, 590 - 300 * 0.84], scale: 0.84, mirror: true, lit: { dx: 7, rim: '#ffe0c8' }, legs: { n: { a: [1052, 566] }, f: { a: [930, 566] } } }, { n: { to: [1010, 330], open: true, view: 'back', point: 215, bend: 1, drop: 36 }, f: { to: [870, 356], open: true, view: 'palm', point: 160, bend: 1, drop: 36 } });
  const m = R.mouth(), e = [264, 276], at = t => lerp(m, e, t);
  R.shadow(1052, 588, 60); R.shadow(930, 588, 60);
  B.breathCone(C, m, [e[0] + 30, e[1]], 122, { op: 0.62 });
  B.noWash(C, () => { EL.hit(C, 'water', e, 128, { dir: [-1, 0], avoid: F.eyesAt, seed: 5 }); }); require('../parts_el23').gob23(C, [at(0.53), lerp(at(0.63), [at(0.63)[0], at(0.63)[1] - 12], 1), [at(0.73)[0], at(0.73)[1] - 4], at(0.835)], 46, { seed: 6, runs: [[0.4, 20, 4], [0.58, 34, 5.5], [0.68, 15, 4], [0.84, 24, 5.5]] }); // EP: one thick gob (its strands were the fingers of a hand)
   EL.hit(C, 'lightning', at(0.47), 62, { dir: [-1, 0], seed: 7 }); EL.hit(C, 'frost', at(0.3), 44, { dir: [-1, 0], seed: 8 }); EL.hit(C, 'fire', at(0.13), 32, { dir: [-1, 0], seed: 9 });
  V.bright(C, 1.12, () => R.draw());
  { const q = R.H([334, 244]); C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="8" ry="12" fill="#3a2018" opacity="0.4" filter="url(#soft)"/>`); }
  // where it leaves his lips: brightest there, over the first burst's edge
  { const u = [m[0] - 5, m[1] + 1], w = at(0.1); C.raw(`<path d="${A.ribD([u, lerp(u, w, 0.5), w], [2.4, 6, 13], 24, 0.1, 3)}" fill="#ffffff" opacity="0.75" filter="url(#soft)"/>`); for (const [y, l] of [[-6, 1], [-2, 1.25], [2, 1.1], [6, 0.9]]) { const e2 = lerp(u, w, l); C.raw(`<path d="${A.ribD([u, [(u[0] + e2[0]) / 2, (u[1] + e2[1]) / 2 + y * 0.8], [e2[0], e2[1] + y * 1.9]], [1, 2, 0.4], 20, 0, 3)}" fill="#ffffff" opacity="0.9"/>`); } }
  return C.svg(); });
