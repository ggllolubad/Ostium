'use strict';
// Balance. Five tall glass jars joined at the foot by one brass pipe, another course in each; he has just opened the last tap, and all five stand at exactly one height.
// Anchor: the one level line of five brass collars. Layers: tower room -> jars -> pipe, taps -> him at the right, far fist on the last key, near palm on the bench.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_balance_the_scale', { land: [390, 260] }); V.towerShop(C, {});
  const by = 498, X = [82, 226, 370, 514, 658], lev = 232, cs = ['fire', 'water', 'frost', 'lightning', 'toxin'];
  // the bench
  V.P(C, `M-10,${by - 26}H1130V${by + 34}H-10Z`, V.grad(C, [[0, '#a07850'], [1, '#6a4a30']], { y1: by - 26, y2: by + 34 }), `stroke="${INK}" stroke-width="5"`); for (let i = 0; i < 9; i++) C.raw(`<path d="M${i * 140 - 40},${by - 14 + (i * 17) % 34}q70,-6 150,2" stroke="#3a2414" stroke-width="2.4" fill="none" opacity="0.6"/>`); V.P(C, `M-10,${by + 34}H1130V630H-10Z`, V.grad(C, [[0, '#4a3220'], [1, '#1c120a']], { y1: by + 34, y2: 612 }), `stroke="${INK}" stroke-width="5"`); C.raw(`<path d="M-10,${by + 40}H1130" stroke="#e8b880" stroke-width="3" opacity="0.6"/>`);
  X.forEach((x, i) => { V.shade(C, x + 14, by + 8, 74, 12, 0.5); V.levelJar(C, x, by - 24, 52, 330, lev, cs[i], i + 3); });
  const py = by + 6; A.tube(C, [[-20, py], [340, py], [X[4] + 34, py]], 24, 24, V.BR); for (const x of [X[4] + 36]) A.lathe(C, [x, py + 14], [[0, 13], [28, 13]], Object.assign({ e: 0.3 }, V.BR));
  const keys = X.map(x => V.tap(C, [x, py], 1)); const k5 = keys[4];
  const R = M.monk(C, { torso: 4, head: 0 }, { at: [900, 548], scale: 1.22, mirror: true, lit: { dx: 7, rim: '#ffd8a0' } }, { n: { to: [1000, 572], open: true, view: 'back', bend: 1, curl: 0.4 }, f: { to: k5.mid, grip: -90, bend: 1 } });
  R.draw(); R.top('f', ['hand']);
  return C.svg(); };
