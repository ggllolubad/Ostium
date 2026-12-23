'use strict';
// Stigmata. Sleeves fallen back, both bare forearms up before him, palms open: in the middle of each palm stands a clear light with drops of dark red round it, and the foe's two swords bend aside from it.
// Anchor: the two lit palms. Layers: rock chapel, shaft -> foes, blades -> him -> forearms -> lights.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_bare_skin', { land: [500, 250] }); V.rockChapel(C, { L: [270, 330], hole: [380, -20], candles: false }); const lit = '#ffe0a8';
  // one foe, a sword in each fist, both thrust at him; each blade is wrenched aside before the light it meets
  const F = V.foe(C, [968, 700], 640, -1, { bend: [40, 26, 0, -30, -46], L: [480, 260], lit, eyes: 'wide', seed: 4, head: 6, far: null });
  { const g = [764, 206]; F.arm(F.sh(-1), [936, 236], [788, 206], null); V.curledBlade(C, [g, [720, 206], [676, 205], [642, 195], [621, 169], [614, 134], [613, 94], [613, 52]], 25, { hot: 0.45 }); const h = V.hilt(C, g, 178, 1.15); F.grip([h[0] + 2, h[1]], 178); }
  { const g = [728, 398]; F.arm(F.sh(1), [872, 474], [752, 400], null); V.curledBlade(C, [g, [684, 402], [642, 409], [606, 426], [578, 453], [556, 486], [536, 520]], 25, { hot: 0.42 }); const h = V.hilt(C, g, 184, 1.15); F.grip([h[0] + 2, h[1]], 184); }
  const R = M.monk(C, { torso: -3, head: 0 }, { at: [250, 498], scale: 1.18, lit: { rim: '#ffecc0' } }, { n: { to: [392, 338], open: true, view: 'palm', point: -72, bend: 1, spread: 0.18, roll: 0.2, hand: 90, drop: 74 }, f: { to: [500, 226], open: true, view: 'palm', point: -78, bend: 1, spread: 0.18, roll: 0.18, hand: 88, len: 1.12, drop: 26 } });
  V.pressArcs(C, [500, 226], -4, [78, 96], { open: 26 }); V.pressArcs(C, [400, 342], 16, [138, 158], { open: 22 });
  const palms = ['f', 'n'].map(s => { const w = R['wr_' + s], a = R['ha_' + s], L = R['hs_' + s] * 0.32, t = a * Math.PI / 180; return [[w[0] + Math.cos(t) * L, w[1] + Math.sin(t) * L], a, w]; });
  palms.forEach(([p, a], i) => V.palmWound(C, p, a, 21, 'glow', { seed: 3 + i * 5 })); V.bright(C, 1.14, () => R.draw()); palms.forEach(([p, a], i) => V.palmWound(C, p, a, 21, 'wound', { seed: 3 + i * 5 }));
  V.bloodFall(C, [palms[0][0][0] + 34, palms[0][0][1] + 52], 5.4); V.bloodFall(C, [palms[1][0][0] + 40, palms[1][0][1] + 54], 5.4);
  return C.svg(); };
