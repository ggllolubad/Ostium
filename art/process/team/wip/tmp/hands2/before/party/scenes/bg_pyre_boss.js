// World XIII, the Black Pyre: THE APSE OF THE SAINT (boss room, the Saint Unending). What stands where: room3/pyre_boss.cpp
'use strict';
require('./room_kit3').room({ room: 'pyre_boss', world: 'XIII', boss: { x_from: 814, x_to: 1480 }, look: {
  ink: '#0a090c', shadow: '#16141c', air: '#3e3d46', airz: [12, 30], airk: .25, sun: '#e4e9ef', sunk: 1.8, shaft: '#ccd2da', shaftk: 1.3, fill: '#84848e', fillk: .26, amb: '#34333c', ambk: .46,
  lampk: 1.15, gamma: .62, emline: .5, bloom: [.10, 70], vig: .4, sheen: .45,
  streaks: [{ n: 150, box: [1, 7, .2, 6, 7.5, 11.5], fall: [.02, -.03, .01], w: .012, col: '#dfe0e4', a: .7, seed: 3 }] } });
