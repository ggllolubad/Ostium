'use strict';
// Banked Coals. He leans both palms on a charcoal burner's turf-covered stack, taller than he is: the banked fire stands red in its vents, and on the far side the foe's blade goes soft in that heat and the snow it flings is steam before it lands.
// Anchor: the mound. Layers: clearing -> foe -> mound -> steam -> soft blade -> him at the left, palms on the turf.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK, smooth } = K;
module.exports = () => { const C = hy.card('ve_banked_coals', { land: [560, 360] }); V.burnersClearing(C, {}); const lit = '#ffb070';
  V.cordwood(C, 150, 432, 7, 3, 12); V.cordwood(C, 850, 424, 8, 3, 11);
  C.raw('<ellipse cx="560" cy="560" rx="430" ry="52" fill="#4a3426" opacity="0.75" filter="url(#soft)"/>'); PV.halo(C, [560, 420], 420, 0.5, '#ff7a30');
  const F = V.foe(C, [1002, 592], 508, -1, { bend: [18, 12, 4, -16, -30], L: [560, 380], lit, eyes: 'wide', seed: 4, head: 4, far: null });
  const mo = V.turfMound(C, [556, 556], 250, 466, { vents: [[-0.62, 0.1, 25], [-0.06, 0.07, 30], [0.5, 0.09, 27], [-0.2, 0.37, 26], [0.4, 0.4, 24], [0.1, 0.66, 20]] });
  PV.steamCloud(C, [[566, 96], [580, 50], [560, 10], [590, -40]], 16, 46, { op: 0.45, seed: 3, col: '#c8b8b8', shade: '#6a5a6a' });
  // the armful of snow it has thrown with its open hand: lumps leave the palm, shrink, turn to water, and only steam reaches the turf
  require('../parts_fix3').handUp(C, F, F.sh(-1), [1004, 246], [886, 214]);
  PV.steamCloud(C, [[716, 214], [690, 160], [716, 96], [690, 20], [700, -50]], 18, 58, { op: 0.7, seed: 5, col: '#f4e8e4', shade: '#9a8a9c' });
  { const lump = (x, y, z, s) => C.raw(`<path d="${smooth([[-1, -0.2], [-0.5, -0.9], [0.4, -0.8], [1, -0.1], [0.6, 0.8], [-0.5, 0.8]].map(([a, b], i) => [x + a * z * (1 + ((s * i * 7) % 5) * 0.08), y + b * z * (1 - ((s * i * 3) % 4) * 0.07)]), true, 0.7)}" fill="#f4f6fc" stroke="#3a4664" stroke-width="3"/><path d="M${x - z * 0.4},${y + z * 0.45}q${z * 0.5},${z * 0.3} ${z},-${z * 0.3}" stroke="#a8b4d0" stroke-width="3" fill="none"/>`);
    for (const [x, y, z, s0] of [[828, 158, 22, 2], [796, 194, 15, 3], [790, 140, 17, 5], [838, 204, 12, 4], [762, 166, 10, 2], [758, 200, 8, 3], [812, 118, 9, 4]]) lump(x, y, z, s0); for (let i = 0; i < 34; i++) { const x = 742 + (i * 61) % 116; C.raw(`<circle cx="${x}" cy="${f(112 + (i * 37) % 116)}" r="${1.4 + i % 3}" fill="#eef2fc"/>`); } for (const [x, y] of [[738, 190], [726, 226], [748, 232], [720, 254], [736, 160]]) C.raw(`<path d="M${x},${y}q-8,11 0,17q8,-6 0,-17Z" fill="#b8dcf0" stroke="#24405c" stroke-width="2.2"/>`); }
  // its sword, thrust at the stack: cold at the guard, red, then white; the last third has gone soft and hangs, its point running
  { const w = [952, 366]; F.arm(F.sh(1), [1016, 430], w, null); const g = [w[0] - 16, w[1] - 2], q = [g, [886, 352], [824, 340], [764, 336], [722, 350], [706, 390], [704, 446]]; V.meltBlade(C, q, 12); const h = V.hilt(C, g, 188, 1.1); F.grip([h[0] + 2, h[1]], 188); }
  const a1 = mo.edge(0.56, -1), a2 = mo.edge(0.38, -1);
  void a1; void a2; const h1 = mo.at(-0.66, 0.6), h2 = mo.at(-0.78, 0.42); PV.halo(C, [150, 300], 240, 0.4, '#ffb080');
  for (const h of [h1, h2]) V.shade(C, h[0] + 6, h[1] + 14, 44, 20, 0.7);
  const R = M.monk(C, { torso: 30, head: -14 }, { at: [204, 366], scale: 0.86, lit: { rim: '#ff9a50' }, legs: { n: { a: [96, 574] }, f: { a: [250, 574] } } }, { n: { to: h2, open: true, view: 'back', point: -34, bend: 1, spread: 0.2, len: 1.1, flip: true }, f: { to: h1, open: true, view: 'back', point: -48, bend: 1, spread: 0.2, len: 1.1 } });
  R.shadow(190, 600, 130); V.bright(C, 1.16, () => R.draw(), [1.1, 0.98, 0.86]); R.veins('n', 'fire', 0.9); R.heart('fire', 40, 0.5);
  return C.svg(); };
