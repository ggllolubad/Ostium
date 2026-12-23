'use strict';
// Frostbite (SC, 2026-12-23). At the rail of a ship frozen fast in the fleet, a low cold sun behind the masts. The Vessel holds his bare hand up before his eyes and looks at it: the finger ends have gone red, then white as wax, then blue-grey, the tips black, rime growing on them -> his breath falls from his mouth and is ice before it has crossed the rail: it lies there as a crust, icicles under it.
// Close. Anchor: the raised hand. Layers: sky, sea ice, ships -> him -> bitten fingers -> rail -> far hand on it -> breath, its crust.
const K = require('../r2kit'), M = require('../parts_ve4'), I = require('../parts_wo3'), X = require('../parts_sh3'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_fleet', { land: [650, 220], course: 'frost' });
  I.iceSea(C, { hor: 250, y1: 640, seed: 9, sky: ['#2c5c8c', '#84b4d8', '#f8e4c8'], sun: [930, 214] }); I.shipFar(C, [925, 268], 330, { face: -1, k: 0.12, seed: 5 }); I.shipFar(C, [168, 262], 210, { face: 1, k: 0.4, seed: 8 });
  // the rail lies behind him: he stands on deck, on our side of it
  X.icedRail(C, 470); X.rimeCrust(C, 736, 930, 470, 510, { seed: 6, th: 17 });
  const s = 1.75, lit = { dx: -5, dy: 4, rim: '#ffe8c8' }, R = M.monk(C, { torso: 6, head: 8 }, { at: [384, 716], scale: s, legs: null, lit }, { n: { to: [672, 306], bend: 1, open: true, view: 'back', point: -86, hand: 126, curls: [0.12, 0.06, 0.1, 0.2], spread: 0.22 }, f: { to: [806, 470], bend: 1, open: true, view: 'back', point: 6, curls: [0.3, 0.3, 0.3, 0.34] } });
  X.halo(C, 0.25, () => R.draw());
  X.frostbite(C, [[[633, 166], [645, 256], 13.5], [[666, 149], [668, 246], 14], [[708, 165], [690, 250], 14], [[743, 214], [712, 262], 12.5], [[613, 238], [612, 306], 13]], { seed: 5 });
  // his breath, and what it turns to
  for (const [q, a, b, sd] of [[[[498, 328], [514, 346], [526, 384], [530, 426], [524, 470]], 5, 20, 4], [[[498, 331], [508, 356], [510, 396], [504, 440]], 4, 15, 7]]) PV.steamJet(C, q, a, b, { op: 0.75, seed: sd, col: '#ffffff', cool: '#b8d8ec' });
  { const r = PV.rng11(8); for (let i = 0; i < 46; i++) { const t = r(), x = 522 + (r() - 0.5) * (22 + t * 46), y = 440 + t * 150, z = 2 + r() * 4.4, a = r() * 6.28; C.raw(`<path d="${X.PL(Array.from({ length: 5 }, (_, j) => [x + Math.cos(a + j * 1.257) * z * (0.7 + r() * 0.5), y + Math.sin(a + j * 1.257) * z * (0.7 + r() * 0.5)]))}" fill="${i % 3 ? '#f0f8fc' : '#a8ccdc'}" stroke="#3c6478" stroke-width="1.2"/>`); } }
  return C.svg(); };
