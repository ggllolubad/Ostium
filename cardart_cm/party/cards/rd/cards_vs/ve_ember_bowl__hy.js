'use strict';
// Ember Bowl (repair 2026-12-22). Close, on a threshing floor at evening: a shallow iron bowl of live embers planted on one palm, he flings a fistful with the
// other -> they fan out -> and land on the foe, whose cloth has caught: it beats at itself. Anchor: the throwing hand.
// Layers: floor, barn -> foe, fires on it -> him, far arm with the bowl -> embers -> near arm.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), M = require('../parts_vs2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ve_ember_bowl', { land: [420, 320] }), L = [520, 300], lit = '#ffb060', r = PV.rng11(6);
  M.threshFloor(C);
  const F = { spine: [[190, 670], [194, 570], [196, 480], [182, 400], [172, 362]], k: 1.12, face: 1, head: 24, L, lit, eyes: 'wide', seed: 6, glow: 0.3, near: { el: [110, 510], wr: [218, 452], hand: 'open' }, far: { el: [320, 500], wr: [286, 398], hand: 'open' } }, Mk = PV.cloak(C, F);
  W.burntCloth; for (const [i, o, H, wd] of [[15, 0.72, 70, 26], [9, 0.3, 58, 24], [21, 0.86, 46, 16]]) { const p = Mk.at(i, o); PV.blaze(C, p, H, wd, 7, { seed: i, lean: -12 }); }
  const bowl = [566, 452], hand = [506, 226], R = M.monk(C, { torso: 14, head: 6 }, { at: [838, 556], scale: 1.32, mirror: true, legs: {} }, { n: { to: hand, open: true, spread: 0.7, curl: 0.05, bend: 1, len: 1.5 }, f: { to: [bowl[0] + 30, bowl[1] + 44], open: true, curl: 0.55, bend: 1, len: 1.3, spread: 0.2 } });
  R.draw({ near: false }); R.heart('fire', 40, 0.7);
  A.lathe(C, [bowl[0], bowl[1] + 42], [[0, 34], [5, 38], [12, 30], [22, 62], [40, 92], [52, 98], [58, 104]], { e: 0.26, col: '#4a4644', dark: '#100d0c', lite: '#d8a878', lx: -1, top: 'open', inside: '#2a0e06', w: 5 }); PV.coalBed(C, [bowl[0], bowl[1] - 14], 88, 22, { seed: 5, size: 17 }); PV.halo(C, [bowl[0], bowl[1] - 20], 130, 0.6, '#ff9a3a'); PV.flames(C, [[524, 436, -96, 44, 12], [568, 430, -86, 58, 14], [610, 438, -98, 38, 11]].map(([x, y, a, L2, w], i) => ({ b: [x, y], a, L: L2, w, s: 4, ph: i })), {}); R.top('f', ['hand']);
  // the thrown embers: thick at the hand, spreading, each a coal with its tail
  const c = PV.curve([[486, 226], [420, 236], [340, 290], [250, 372]], 40); PV.halo(C, [400, 262], 150, 0.6, '#ffa040'); for (let i = 0; i < 76; i++) { const t = Math.pow(r(), 0.8), j = Math.floor(t * 38), q = c[j], e = c[j + 1], sp = 12 + t * 86, d = [e[0] - q[0], e[1] - q[1]], x = q[0] + (r() - 0.5) * sp * 0.7, y = q[1] + (r() - 0.5) * sp, z = 3 + r() * 6; if (r() < 0.45) { const a = r() * 6.28; C.raw(`<path d="${D2(x, y, z * 1.5, a, r)}" fill="#e8641c" stroke="#3a1006" stroke-width="2.4"/><path d="M${f(x - z)},${f(y - z * 0.2)}L${f(x)},${f(y - z)}L${f(x + z * 0.8)},${f(y - z * 0.3)}" stroke="#ffe09a" stroke-width="2.4" fill="none"/>`); } else PV.fleck(C, [x, y], z * 0.7, d, 5); }
  R.top('n'); R.veins('n', 'fire');
  return C.svg();
};
const D2 = (x, y, z, a, r) => 'M' + Array.from({ length: 6 }, (_, i) => { const t = a + i / 6 * 6.283, m = z * (0.7 + r() * 0.5); return (x + Math.cos(t) * m).toFixed(1) + ',' + (y + Math.sin(t) * m * 0.85).toFixed(1); }).join('L') + 'Z';
