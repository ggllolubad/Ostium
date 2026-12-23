'use strict';
// Banked Coals. He leans both palms on a charcoal burner's turf-covered stack, taller than he is: its turf has fallen open and the stood billets glow red inside; the sword a foe thrusts at it from the far side goes white and bends aside where it enters the turf.
// Anchor: the mound. Layers: clearing -> foe -> mound -> steam -> soft blade -> him at the left, palms on the turf.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK, smooth } = K;
module.exports = () => { const C = hy.card('ve_banked_coals', { land: [560, 360] }); V.burnersClearing(C, {}); const lit = '#ffb070';
  V.cordwood(C, 150, 432, 7, 3, 12); V.cordwood(C, 850, 424, 8, 3, 11);
  C.raw('<ellipse cx="560" cy="560" rx="430" ry="52" fill="#4a3426" opacity="0.75" filter="url(#soft)"/>'); PV.halo(C, [560, 420], 420, 0.5, '#ff7a30');
  PV.steamCloud(C, [[566, 110], [584, 60], [560, 16], [592, -40]], 18, 52, { op: 0.5, seed: 3, col: '#c8b8b8', shade: '#6a5a6a' });
  const F = V.foe(C, [1000, 592], 508, -1, { bend: [22, 14, 2, -14, -22], L: [560, 380], lit, eyes: 'wide', seed: 4, head: 8, far: null });
  const mo = V.charStack(C, [566, 552], 262, 452);
  // its sword, straight, driven into the turf at chest height: only the steel right at the turf glows; the other hand up against the heat
  { const g = [896, 262], a = 189, l = 174, t = a * Math.PI / 180, tip = [g[0] + Math.cos(t) * l, g[1] + Math.sin(t) * l]; PV.halo(C, tip, 74, 0.9, '#ff8a30'); V.thrustSword(C, g, a, l, 19);
    V.foeArm(C, F, F.sh(1), [1000, 312], [928, 272], null, 0.74); const h = V.hilt(C, g, a, 1.05); F.grip([h[0] + 2, h[1]], a);
    for (const [x, y, z, c] of [[2, -14, 14, '#55502c'], [-7, 2, 15, '#5c4228'], [3, 15, 14, '#4c4a28']]) { V.P(C, smooth([[-1, 0.2], [-0.7, -0.7], [0.1, -0.9], [0.8, -0.5], [0.9, 0.4], [0.1, 0.9], [-0.7, 0.8]].map(([u, v]) => [tip[0] - 5 + x + u * z, tip[1] + y + v * z * 0.66]), true, 0.6), c, 'stroke="#1a120a" stroke-width="2.6"'); } for (let i = 0; i < 9; i++) C.raw(`<path d="M${f(tip[0] - 14 + i * 3.4)},${f(tip[1] - 16 + (i * 7) % 12)}q-1,-8 ${-6 + (i * 5) % 11},${-13 - (i * 3) % 7}" stroke="${i % 2 ? '#8a8a4c' : '#565c2c'}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`); }
  V.foeArm(C, F, F.sh(-1), [936, 226], [874, 172], { open: -122, flip: true }, 0.74);
  V.rake(C, [752, 588], [846, 398]);
  const h1 = mo.at(-0.4, 0.74), h2 = mo.at(-0.86, 0.3); PV.halo(C, [150, 300], 240, 0.4, '#ffb080');
  for (const h of [h1, h2]) V.shade(C, h[0] + 6, h[1] + 10, 40, 22, 0.75);
  const R = M.monk(C, { torso: 27, head: -10 }, { at: [206, 362], scale: 0.86, lit: { rim: '#ff9a50' }, legs: { n: { a: [104, 574] }, f: { a: [262, 574] } } }, { n: { to: h2, open: true, view: 'back', point: -42, bend: 1, spread: 0.2, len: 1.1, flip: true }, f: { to: h1, open: true, view: 'back', point: -58, bend: 1, spread: 0.2, len: 1 } });
  R.shadow(200, 600, 130); V.bright(C, 1.16, () => R.draw(), [1.1, 0.98, 0.86]); R.heart('fire', 40, 0.5);
  return C.svg(); };
