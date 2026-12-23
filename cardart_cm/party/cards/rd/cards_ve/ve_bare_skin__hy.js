'use strict';
// Stigmata. Sleeves fallen back, both bare forearms up before him, palms open: in the middle of each palm stands a clear light with drops of dark red round it, and the foe's two swords bend aside from it.
// Anchor: the two lit palms. Layers: rock chapel, shaft -> foes, blades -> him -> forearms -> lights.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_bare_skin', { land: [500, 250] }); V.rockChapel(C, { L: [270, 330], hole: [380, -20], candles: false }); const lit = '#ffe0a8';
  // one foe, a sword in each fist, both thrust at him; each blade is wrenched aside before the light it meets
  const F = V.foe(C, [968, 700], 640, -1, { bend: [40, 26, 0, -30, -46], L: [480, 260], lit, eyes: 'wide', seed: 4, head: 6, far: null });
  { const g = [764, 206]; F.arm(F.sh(-1), [936, 236], [788, 206], null); V.turnedBlade(C, g, 178, 142, 62, 122, 24); const h = V.hilt(C, g, 178, 1.15); F.grip([h[0] + 2, h[1]], 178); }
  { const g = [728, 398]; F.arm(F.sh(1), [872, 474], [752, 400], null); V.turnedBlade(C, g, 184, 146, -64, 116, 24); const h = V.hilt(C, g, 184, 1.15); F.grip([h[0] + 2, h[1]], 184); }
  const R = M.monk(C, { torso: -3, head: 0 }, { at: [250, 498], scale: 1.18, lit: { rim: '#ffecc0' } }, { n: { to: [392, 338], open: true, view: 'palm', point: -72, bend: 1, spread: 0.18, roll: 0.2, hand: 90, drop: 74 }, f: { to: [500, 226], open: true, view: 'palm', point: -78, bend: 1, spread: 0.18, roll: 0.18, hand: 88, len: 1.12, drop: 26 } });
  V.pressArcs(C, [500, 226], -4, [78, 96], { open: 26 }); V.pressArcs(C, [400, 342], 16, [138, 158], { open: 22 });
  V.bright(C, 1.14, () => R.draw()); for (const s of ['f', 'n']) { const w = R['wr_' + s], a = R['ha_' + s] * Math.PI / 180, L = R['hs_' + s] * 0.3; V.palmLight(C, [w[0] + Math.cos(a) * L, w[1] + Math.sin(a) * L], 28, { seed: s === 'n' ? 3 : 8 }); }
  return C.svg(); };
