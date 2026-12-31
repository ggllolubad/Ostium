// World X, the Venom Spires: THE HEART OF THE SPIRES (boss room, the Hive Queen). What stands where: room3/hive_boss.cpp
'use strict';
require('./room_kit3').room({ room: 'hive_boss', world: 'X', boss: { x_from: 814, x_to: 1480 }, look: {
  foretop: .13, ink: '#09080c', shadow: '#13111a', air: '#2e2a38', airz: [11, 32], airk: .3, sun: '#ece4ff', sunk: 2.4, shaft: '#cfc4e6', shaftk: 2.0, fill: '#807c90', fillk: .24, amb: '#322e3a', ambk: .52,
  lampk: 1.15, gamma: .62, vig: .42, sheen: .5,
  streaks: [{ n: 190, box: [2, 7, .1, 7, 8.5, 13.5], fall: [.01, -.02, 0], w: .012, col: '#e6def4', a: .7, seed: 3 }] } });
