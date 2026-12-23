'use strict';
// Frostbite (SC, 2026-12-23). At the rail of a ship frozen fast in the fleet, a low cold sun behind the masts. The Vessel holds his bare hand up before his eyes and looks at it: the finger ends have gone red, then white as wax, then blue-grey, the tips black, rime growing on them -> his breath stands white before his lips; rime on lip and collar, ice and icicles on the rail.
// Close. Anchor: the raised hand. Layers: sky, sea ice, ships -> him -> bitten fingers -> rail -> far hand on it -> breath, its crust.
const K = require('../r2kit'), M = require('../parts_ve4'), I = require('../parts_wo3'), X = require('../parts_sh3'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_fleet', { land: [650, 220], course: 'frost' });
  I.iceSea(C, { hor: 250, y1: 640, seed: 9, sky: ['#2c5c8c', '#84b4d8', '#f8e4c8'], sun: [930, 214] }); I.shipFar(C, [925, 268], 330, { face: -1, k: 0.12, seed: 5 }); I.shipFar(C, [168, 262], 210, { face: 1, k: 0.4, seed: 8 });
  for (const [x, y, w, h, o] of [[560, 322, 120, 64, 0.8], [600, 304, 200, 90, 0.45]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#2c526c" opacity="${o}" filter="url(#soft2)"/>`); // a darker reach of ice, so that his breath can be seen
  // the rail lies behind him: he stands on deck, on our side of it
  X.icedRail(C, 470); X.rimeCrust(C, 736, 930, 470, 510, { seed: 6, th: 17 });
  const s = 1.75, lit = { dx: -5, dy: 4, rim: '#ffe8c8' }, R = M.monk(C, { torso: 6, head: 8 }, { at: [384, 716], scale: s, legs: null, lit }, { n: { to: [672, 306], bend: 1, open: true, view: 'back', point: -86, hand: 126, curls: [0.12, 0.06, 0.1, 0.2], spread: 0.22 }, f: { to: [806, 470], bend: 1, open: true, view: 'back', point: 6, curls: [0.3, 0.3, 0.3, 0.34] } });
  X.halo(C, 0.25, () => R.draw());
  X.frostbite(C, [[[633, 166], [645, 256], 13.5], [[666, 149], [668, 246], 14], [[708, 165], [690, 250], 14], [[743, 214], [712, 262], 12.5], [[613, 238], [612, 306], 13]], { seed: 5 });
  // his breath: one short cloud drifting forward from his lips, thinning before it reaches the hand; rime where it has settled, on lip, chin and the collar's edge
  { const E = require('../parts_fxe'); E.coldBreath(C, [502, 326], 96); E.rimeOn(C, [[490, 319], [500, 322]], 1.5, 9, 3); E.rimeOn(C, [[492, 336], [488, 350], [476, 360]], 1.7, 12, 5); E.rimeOn(C, [[486, 372], [512, 394], [548, 408]], 2.2, 30, 7); }
  return C.svg(); };
