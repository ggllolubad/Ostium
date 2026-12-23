// World IX, the Hollow Barrow: THE KING'S CHAMBER (boss room, the Barrow King). What stands where: room3/barrow_boss.cpp
'use strict';
require('./room_kit3').room({ room: 'barrow_boss', world: 'IX', boss: { x_from: 814, x_to: 1480 }, look: {
  ink: '#0c0e0d', shadow: '#1a2222', air: '#6e7c78', airz: [12, 40], airk: .3, sun: '#fbf3d2', sunk: 2.2, shaft: '#e8e4ca', shaftk: 1.0, fill: '#8a9a98', fillk: .3, amb: '#485452', ambk: .62,
  lampk: 1.1, gamma: .62, vig: .36, sheen: .4,
  streaks: [{ n: 260, box: [-8, 8, .1, 6, 5, 16], fall: [-.03, -.04, 0], w: .016, col: '#eef0e4', a: .75, seed: 3 }] } });
