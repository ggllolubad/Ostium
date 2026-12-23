'use strict';
// Frozen Rail (WC, 2026-12-23). The quarterdeck of an iced ship seen as the boarders see it, from outside her rail. The Bulwark has leaned his door on the cap rail -> the frost has run rail, door and gauntlet together into one wall of ice -> the whalers' harpoons stick in it.
// Anchor: the ice at the foot of the door. Layers: sea ice, far rail, mast -> him -> door -> his fingers -> ship's side and rail -> ice -> harpoons.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), W8 = require('../parts_bw8'), X = require('../parts_x1'), { overEdge } = require('../parts_grip'), G = require('../parts_wo1'), I = require('../parts_wo3'), { hy } = K;
module.exports = () => { const C = hy.card('w_fleet_frozen_to_the_rail', { land: [600, 330], course: 'frost' }), lit = '#d8f2ff';
  const c = I.quarterdeck(C, { mast: -2.05 }), y = c.railY(0);
  const q = [[474, 214], [706, 200], [722, 520], [484, 520]], n = [476, 318], fr = [628, 206];
  const R = W.him(C, { torso: 12, head: -2 }, { at: [392, 452], scale: 1.14, feet: { n: [330, 770], f: [470, 770] }, lit: { dx: -6, dy: 5, rim: lit } }, { n: { to: [464, 322], len: 1.4, bend: 1, grip: -80 }, f: { to: [618, 236], len: 1.5, bend: 1, grip: 0 } });
  R.draw(); X.frontDoor(C, q, { th: 20, seed: 4, hits: [[0.4, 0.19, 1], [0.8, 0.28, 1]], col: '#7a6450' }); overEdge(C, n, 4, 1.2, { lit }); overEdge(C, fr, 92, 1.2, { lit });
  c.rail();
  I.iceMass(C, [[214, y - 4], [300, y - 20], [360, y - 40], [396, 316], [416, 286], [440, 270], [458, 288], [462, 318], [492, 322], [514, 334], [526, 362], [548, y - 20], [560, y - 34], [604, y - 30], [650, y - 70], [690, y - 54], [716, y - 92], [742, y - 36], [830, y - 18], [920, y - 4], [900, y + 22], [820, y + 30], [760, y + 24], [690, y + 48], [610, y + 34], [540, y + 60], [470, y + 38], [400, y + 48], [310, y + 24]], { g: 30, seed: 6, ic: [[270, y + 14, 60], [322, y + 24, 110], [376, y + 38, 74], [430, y + 38, 130], [492, y + 44, 90], [544, y + 52, 150], [600, y + 32, 84], [650, y + 36, 124], [700, y + 42, 100], [756, y + 22, 120], [810, y + 24, 70], [868, y + 20, 90]] });
  { const P = [606, y + 4]; for (const g of [[[-60, -26], [-20, -16], [0, 0]], [[0, 0], [34, 12], [52, 34], [90, 40]], [[0, 0], [-26, 24], [-70, 26]], [[0, 0], [14, -26], [44, -40]]]) { const d = g.map(e => [P[0] + e[0], P[1] + e[1]]); W8.iceSplit(C, d, 5, 0.6, { m: 6, seed: 4 }); } }
  I.hoarOn(C, [[588, 184], [612, 178], [640, 178], [668, 186]], 10, { seed: 4 }); I.hoarOn(C, [[474, 214], [540, 210], [592, 208]], 9, { seed: 6, icic: 30, n: 3 }); I.hoarOn(C, [[664, 203], [690, 202], [706, 201]], 8, { seed: 7 });
  I.harpoon(C, [566, 268], [330, 640], 11, 24); I.harpoon(C, [664, 296], [900, 640], 11, 24); I.harpoon(C, [606, y + 4], [700, 660], 11, 22);
  // a boarder on the ice, his arm back with the next one
  const A5 = require('../parts_al5');
  I.harpoon(C, [760, 176], [1130, 96], 13, 17, { stuck: false, shadow: false, iron: 0.3 });
  PV.sleeve(C, [968, 470], [1092, 300], [1008, 126], 1.05, { col: '#0a0908', rim: '#b8e0f4', op: 0.9, drop: 0, lw: 3, hand: null }); PV.gripFist(C, [1002, 124], [-0.977, 0.21], 1.05, { col: '#0a0908', rim: '#b8e0f4', op: 0.9 });
  const M = A5.foeTall(C, [930, 940], 700, { k: 1.05, face: -1, bend: [20, 14, 6, 6, -8], head: 4, L: [560, 200], lit: '#b8e0f4', glow: 0.1, eyes: 'none', rear: true, seed: 8 }); void M;
  return C.svg(); };
