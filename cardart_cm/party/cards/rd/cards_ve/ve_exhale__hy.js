'use strict';
// Exhale. On the deck of a ship locked in the ice he breathes out everything he holds: five bursts one behind the other down one line, fire, frost, lightning, toxin, water, each bigger, the last full on a foe.
// Anchor: his lips and the foe's breast: the line between them. Layers: ship -> foe -> bursts from him outward -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), EL = require('../parts_el2'), E6 = require('../parts_el6'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_exhale', { land: [300, 270] }); B.iceShip(C, {}); const lit = '#d8ecff';
  const F = B.foe(C, [200, 590], 500, 1, { bend: [6, 4, 2, -4, -10], dy: [0, 0, 0, 4, 10], head: -22, L: [330, 270], lit, eyes: 'wide', seed: 4, far: null });
  F.sword(F.sh(-1), [100, 350], [82, 262], -100, 150, 9); F.arm(F.sh(1), [286, 400], [330, 462], 'open');
  const R = M.monk(C, { torso: 20, head: 6 }, { at: [1000, 590 - 300 * 0.84], scale: 0.84, mirror: true, lit: { dx: 7, rim: '#ffe0c8' }, legs: { n: { a: [1052, 566] }, f: { a: [930, 566] } } }, { n: { to: [1010, 330], open: true, view: 'back', point: 215, bend: 1, drop: 36 }, f: { to: [870, 356], open: true, view: 'palm', point: 160, bend: 1, drop: 36 } });
  const m = R.mouth(), e = [264, 276], at = t => lerp(m, e, t);
  R.shadow(1052, 588, 60); R.shadow(930, 588, 60);
  A.softGas(C, [m, at(0.2), at(0.45), at(0.7), at(0.95)], 5, 34, { seed: 4, n: 40, body: '#c8dcec', shade: '#6c88a8', lite: '#ffffff', op: 0.5, wisps: 8 });
  B.noWash(C, () => { EL.hit(C, 'water', e, 128, { dir: [-1, 0], avoid: F.eyesAt, seed: 5 }); }); EL.cast(C, 'toxin', at(0.54), at(0.84), { w: 104, seed: 6 }); EL.hit(C, 'lightning', at(0.47), 62, { dir: [-1, 0], seed: 7 }); EL.hit(C, 'frost', at(0.3), 44, { dir: [-1, 0], seed: 8 }); EL.hit(C, 'fire', at(0.15), 32, { dir: [-1, 0], seed: 9 });
  V.bright(C, 1.12, () => R.draw());
  { const q = R.H([322, 238]); C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="8" ry="12" fill="#3a2018" opacity="0.4" filter="url(#soft)"/>`); }
  return C.svg(); };
