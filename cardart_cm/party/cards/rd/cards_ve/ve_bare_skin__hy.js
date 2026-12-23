'use strict';
// Stigmata. Sleeves fallen back, both bare forearms up before him, palms open: in the middle of each palm stands a clear light with drops of dark red round it, and the two swords aimed at him bend aside from it.
// Anchor: the two lit palms. Layers: rock chapel, shaft -> foes, blades -> him -> forearms -> lights.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_bare_skin', { land: [500, 250] }); V.rockChapel(C, { L: [270, 330], hole: [380, -20] }); const lit = '#ffe0a8';
  const F = V.foe(C, [984, 602], 540, -1, { bend: [40, 26, 10, -10, -24], L: [480, 240], lit, eyes: 'wide', seed: 4, head: 4, far: null });
  { const g = [826, 146]; F.arm(F.sh(1), [908, 252], [852, 150], null); V.bentBlade(C, [g, [770, 143], [716, 140], [672, 124], [652, 84], [650, 14]], 21, { hot: 0.56 }); const h = V.hilt(C, g, 177, 1); F.grip([h[0] + 2, h[1]], 177); F.arm(F.sh(-1), [1080, 330], [1062, 432], 'open'); }
  const B = V.foe(C, [806, 606], 372, -1, { k: 0.74, bend: [44, 30, 12, -20, -46], L: [480, 330], lit, eyes: 'open', seed: 8, head: 8, far: null });
  { const g = [644, 418]; B.arm(B.sh(1), [732, 438], [672, 420], null); V.bentBlade(C, [g, [600, 414], [562, 414], [530, 428], [516, 468], [520, 536]], 20, { hot: 0.56 }); const h = V.hilt(C, g, 178, 0.92); B.grip([h[0] + 2, h[1]], 178); B.arm(B.sh(-1), [874, 432], [880, 508], 'open'); }
  const R = M.monk(C, { torso: -3, head: 0 }, { at: [250, 498], scale: 1.18, lit: { rim: '#ffecc0' } }, { n: { to: [392, 318], open: true, view: 'palm', point: -72, bend: 1, spread: 0.18, roll: 0.2, hand: 90, drop: 74 }, f: { to: [512, 226], open: true, view: 'palm', point: -78, bend: 1, spread: 0.18, roll: 0.18, hand: 88, len: 1.12, drop: 26 } });
  V.pressArcs(C, [512, 226], -38, [104, 126, 148], { open: 26 }); V.pressArcs(C, [392, 318], 38, [118, 138, 158], { open: 22 });
  R.draw(); for (const s of ['f', 'n']) { const w = R['wr_' + s], a = R['ha_' + s] * Math.PI / 180, L = R['hs_' + s] * 0.3; V.palmLight(C, [w[0] + Math.cos(a) * L, w[1] + Math.sin(a) * L], 26, { seed: s === 'n' ? 3 : 8 }); }
  return C.svg(); };
