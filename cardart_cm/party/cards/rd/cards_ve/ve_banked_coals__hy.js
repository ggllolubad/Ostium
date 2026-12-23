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
  // its sword, thrust in at chest height; the other arm up against the heat
  { const w = [882, 292], g = [w[0] - 18, w[1] - 3], tip = [736, 250]; V.softSword(C, [g, [826, 286], [792, 280], [762, 268], tip], 26); { const q = [[-20, 4], [-12, -12], [4, -15], [17, -6], [19, 8], [4, 15], [-12, 14]].map(([x, y]) => [tip[0] + x - 3, tip[1] + y]); V.P(C, smooth(q, true, 0.6), '#6a4a2c', `stroke="${INK}" stroke-width="3.6"`); C.raw(`<path d="M${tip[0] - 14},${tip[1] - 8}l-6,-12M${tip[0] - 4},${tip[1] - 12}l-1,-13M${tip[0] + 6},${tip[1] - 11}l5,-11" stroke="#8a8a4c" stroke-width="3" stroke-linecap="round"/><path d="M${tip[0] + 2},${tip[1] + 13}q10,-2 15,-9" stroke="#ffb050" stroke-width="3.4" fill="none" stroke-linecap="round"/>`); } F.arm(F.sh(1), [954, 322], w, null); const h = V.hilt(C, g, 188, 1.1); F.grip([h[0] + 2, h[1]], 188); }
  require('../parts_fix3').handUp(C, F, F.sh(-1), [934, 252], [872, 186]);
  V.rake(C, [752, 588], [846, 398]);
  const h1 = mo.at(-0.4, 0.74), h2 = mo.at(-0.86, 0.3); PV.halo(C, [150, 300], 240, 0.4, '#ffb080');
  for (const h of [h1, h2]) V.shade(C, h[0] + 6, h[1] + 10, 40, 22, 0.75);
  const R = M.monk(C, { torso: 27, head: -10 }, { at: [206, 362], scale: 0.86, lit: { rim: '#ff9a50' }, legs: { n: { a: [104, 574] }, f: { a: [262, 574] } } }, { n: { to: h2, open: true, view: 'back', point: -42, bend: 1, spread: 0.2, len: 1.1, flip: true }, f: { to: h1, open: true, view: 'back', point: -58, bend: 1, spread: 0.2, len: 1 } });
  R.shadow(200, 600, 130); V.bright(C, 1.16, () => R.draw(), [1.1, 0.98, 0.86]); R.heart('fire', 40, 0.5);
  return C.svg(); };
