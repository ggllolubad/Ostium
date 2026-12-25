// World V, the Storm Foundry: THE GREAT ANVIL (boss room, the Anvil Titan). What stands where: room3/foundry_boss.cpp
'use strict';
require('./room_kit3').room({ room: 'foundry_boss', world: 'V', boss: { x_from: 814, note: 'right 45% kept for the ruler; the great hearth frames it' }, look: { water_id: 2, water: '#080a0e', mirror: .8,
  ink: '#0b0807', shadow: '#161114', air: '#2c2624', airz: [10, 26], airk: .2, sun: '#cbd8e6', sunk: 1.35, shaft: '#b2c0d0', shaftk: 1.1, fill: '#7d8794', fillk: .24, amb: '#38322f', ambk: .5,
  lampk: 1.2, gamma: .6, emline: .2, bloom: [.15, 80], vig: .4, sheen: .6,
  streaks: [{ n: 420, box: [-3.7, -1.6, .02, 9, 8.3, 10.3], fall: [.0, -.7, 0], w: .011, col: '#cbd8e4', a: .6, seed: 3 },
    { n: 70, emit: [5.6, 1.2, 12.2, 2.6], lean: -.8, w: .017, col: '#ffc060', a: .95, seed: 5, up: 1 }, { n: 26, emit: [4.6, 1.5, 8.9, 1.5], lean: -.3, w: .012, col: '#ffc060', a: .95, seed: 6, up: 1 }] } });
