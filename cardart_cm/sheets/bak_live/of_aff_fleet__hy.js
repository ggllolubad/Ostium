'use strict';
// Frostbite (SC, 2026-12-23). At the rail of a ship frozen fast in the fleet, a low cold sun behind the masts. The Vessel holds his bare hand up before his eyes and looks at it: the finger ends have gone red, then white as wax, then blue-grey, the tips black, rime growing on them -> his breath falls from his mouth and is ice before it has crossed the rail: it lies there as a crust, icicles under it.
// Close. Anchor: the raised hand. Layers: sky, sea ice, ships -> him -> bitten fingers -> rail -> far hand on it -> breath, its crust.
const K = require('../r2kit'), M = require('../parts_ve4'), I = require('../parts_wo3'), X = require('../parts_sh3'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_fleet', { land: [650, 220], course: 'frost' });
  I.iceSea(C, { hor: 250, y1: 640, seed: 9, sky: ['#2c5c8c', '#84b4d8', '#f8e4c8'], sun: [930, 214] }); I.shipFar(C, [925, 268], 330, { face: -1, k: 0.12, seed: 5 }); I.shipFar(C, [168, 262], 210, { face: 1, k: 0.4, seed: 8 });
  const s = 1.75, lit = { dx: -5, dy: 4, rim: '#ffe8c8' }, R = M.monk(C, { torso: 6, head: 8 }, { at: [384, 716], scale: s, legs: null, lit }, { n: { to: [672, 306], bend: 1, open: true, view: 'back', point: -86, hand: 126, curls: [0.12, 0.06, 0.1, 0.2], spread: 0.22 }, f: { to: [812, 498], bend: 1, open: true, view: 'back', point: 8, curls: [0.3, 0.3, 0.3, 0.34] } });
  X.halo(C, 0.25, () => R.draw()); X.icedRail(C, 512); X.clip(C, 'M700,300H1000V560H700Z', () => R.top('f', ['hand']));
  X.frostbite(C, [[[633, 166], [645, 256], 13.5], [[666, 149], [668, 246], 14], [[708, 165], [690, 250], 14], [[743, 214], [712, 262], 12.5], [[613, 238], [612, 306], 13]], { seed: 5 });
  // his breath, and what it turns to
  for (const [q, a, b, sd] of [[[[500, 326], [530, 338], [560, 384], [576, 440], [590, 506]], 6, 34, 4], [[[502, 330], [524, 356], [540, 410], [548, 460], [556, 508]], 5, 26, 7]]) PV.steamJet(C, q, a, b, { op: 0.8, seed: sd, col: '#ffffff', cool: '#b8d8ec' });
  X.rimeCrust(C, 500, 690, 512, 552, { seed: 6, th: 20 });
  return C.svg(); };
