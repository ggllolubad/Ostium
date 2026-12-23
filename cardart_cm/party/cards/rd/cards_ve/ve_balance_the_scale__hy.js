'use strict';
// Balance. Five tall glass jars joined at the foot by one brass pipe, another course in each; he has just opened the last tap, and all five stand at exactly one height.
// Anchor: the one level line of five brass collars. Layers: tower room -> jars -> pipe, taps -> him at the right, far fist on the last key, near palm on the bench.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK } = K;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => { const C = hy.card('ve_balance_the_scale', { land: [390, 260] }); V.towerShop(C, {});
  const by = 498, X = [82, 226, 370, 514, 658], lev = 232, cs = ['fire', 'water', 'frost', 'lightning', 'toxin'];
  // the bench
  V.P(C, `M-10,${by - 26}H1130V${by + 34}H-10Z`, V.grad(C, [[0, '#a07850'], [1, '#6a4a30']], { y1: by - 26, y2: by + 34 }), `stroke="${INK}" stroke-width="5"`); for (let i = 0; i < 9; i++) C.raw(`<path d="M${i * 140 - 40},${by - 14 + (i * 17) % 34}q70,-6 150,2" stroke="#3a2414" stroke-width="2.4" fill="none" opacity="0.6"/>`); V.P(C, `M-10,${by + 34}H1130V630H-10Z`, V.grad(C, [[0, '#4a3220'], [1, '#1c120a']], { y1: by + 34, y2: 612 }), `stroke="${INK}" stroke-width="5"`); C.raw(`<path d="M-10,${by + 40}H1130" stroke="#e8b880" stroke-width="3" opacity="0.6"/>`);
  X.forEach((x, i) => { V.shade(C, x + 14, by + 8, 74, 12, 0.5); V.levelJar(C, x, by - 24, 52, 330, lev, cs[i], i + 3); });
  const py = by + 6, x0 = X[0] - 44, x1 = X[4] + 44; A.tube(C, [[x0, py], [370, py], [x1, py]], 24, 24, V.BR); for (const x of [x0, x1]) { C.raw(`<rect x="${x - 9}" y="${py - 19}" width="18" height="38" rx="5" fill="#c8923e" stroke="${INK}" stroke-width="5"/><path d="M${x - 4},${py - 12}v22" stroke="#ffe9a8" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`); }
  const keys = X.map(x => V.tap(C, [x, py], 1)), k5 = keys[4];
  // one glint runs through all five at the one height
  C.raw(`<path d="M${X[0] - 58},${lev + 6}H${X[4] + 96}" stroke="#fff2c0" stroke-width="12" opacity="0.32" filter="url(#soft)"/>`);
  PV.halo(C, [900, 330], 330, 0.35, '#ffd8a0');
  const R = M.monk(C, { torso: 3, head: 2 }, { at: [930, 548], scale: 1.2, mirror: true, lit: { dx: 7, rim: '#ffd8a0' } }, { n: { to: [778, 322], open: true, view: 'back', point: -112, bend: 1, spread: 0.12, drop: 50 }, f: { to: k5.mid, grip: -90, bend: 1 } });
  V.bright(C, 1.16, () => { R.draw(); R.top('f', ['hand']); });
  return C.svg(); });
