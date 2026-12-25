// World IV, the Sulphur Pits: THE FIRST BREACH (boss room, the Burning Lung). What stands where: room3/pits_boss.cpp
'use strict';
require('./room_kit3').room({ room: 'pits_boss', world: 'IV', boss: { x_from: 814, x_to: 1480 }, look: {
  ink: '#0d0805', shadow: '#1a1008', air: '#5a2c10', airz: [13, 28], airk: .14, fill: '#8c8068', fillk: .26, amb: '#3e3222', ambk: .55,
  lampk: 1.2, gamma: .6, emline: .2, bloom: [.20, 90], vig: .4, sheen: .6,
  streaks: [{ n: 90, emit: [5.8, 1.5, 13.0, 2.6], lean: -.8, g: 1.6, w: .017, col: '#ffbe5a', a: .95, seed: 5, up: 1 }] } });
