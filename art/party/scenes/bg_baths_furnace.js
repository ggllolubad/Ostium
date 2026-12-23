// World III, the Boiling Baths: THE FURNACE STAIR. What stands where: room3/baths_furnace.cpp
'use strict';
require('./room_kit3').room({ room: 'baths_furnace', world: 'III', look: { water_id: 2, water: '#0a0708', mirror: .9,
  ink: '#0c0706', shadow: '#1e0e0a', air: '#2c1a14', airz: [9, 24], airk: .2, fill: '#8a7a78', fillk: .22, amb: '#3e2e2a', ambk: .5,
  lampk: 1.2, gamma: .6, emline: .2, bloom: [.34, 80], vig: .42, sheen: .55,
  streaks: [{ n: 60, box: [-3.2, -1.8, 0, 2.5, 7.8, 9.0], fall: [0, -.20, 0], w: .012, col: '#e8d8c8', a: .6, seed: 3 }, { n: 60, box: [2.8, 4, 0, 2.5, 6.3, 7.5], fall: [0, -.20, 0], w: .012, col: '#e8d8c8', a: .6, seed: 4 },
    { n: 60, emit: [.55, .9, 13.0, 1.7], lean: -.2, w: .015, col: '#ffc060', a: .95, seed: 5, up: 1 }] } });
