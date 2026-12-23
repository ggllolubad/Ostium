// World IX, the Hollow Barrow: THE KING'S CHAMBER (boss room, the Barrow King). What stands where: room3/barrow_boss.cpp
'use strict';
require('./room_kit3').room({ room: 'barrow_boss', world: 'IX', boss: { x_from: 814, x_to: 1480 }, look: {
  ink: '#0c0e0d', shadow: '#121a20', air: '#5c6c74', airz: [12, 40], airk: .22, sun: '#ffdca2', sunk: 3.0, shaft: '#f0d6a4', shaftk: .9, fill: '#6f8490', fillk: .22, amb: '#38464e', ambk: .55,
  lampk: 1.1, gamma: .62, vig: .36, sheen: .4,
  streaks: [{ n: 260, box: [-8, 8, .1, 6, 5, 16], fall: [-.03, -.04, 0], w: .016, col: '#eef0e4', a: .75, seed: 3 }] } });
