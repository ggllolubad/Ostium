// World V, the Storm Foundry: THE ANVIL LINE. What stands where: room3/foundry_floor.cpp
'use strict';
require('./room_kit3').room({ room: 'foundry_floor', world: 'V', look: {
  ink: '#0b0807', shadow: '#1a100c', air: '#3a281e', airz: [9, 26], airk: .34, sun: '#c8d6e4', sunk: 1.3, shaft: '#aebccc', shaftk: .9, fill: '#7d8590', fillk: .24, amb: '#3c3634', ambk: .62,
  lampk: 1.2, gamma: .6, emline: .2, bloom: [.42, 80], vig: .4, sheen: .5,
  streaks: [{ n: 420, box: [1.2, 3.0, .1, 6.6, 11.0, 13.7], fall: [.03, -.55, 0], w: .010, col: '#c2d2e2', a: .55, seed: 3 }, { n: 500, box: [-2, 2.4, 0, 6, 18.4, 24], fall: [.04, -.6, 0], w: .014, col: '#b8c6d6', a: .5, seed: 4 },
    { n: 40, emit: [-4.7, 1.3, 7.5, 1.6], lean: .5, w: .012, col: '#ffc060', a: .95, seed: 5, up: 1 }, { n: 30, emit: [-4.7, 1.3, 11.3, 1.6], lean: .5, w: .014, col: '#ffb050', a: .95, seed: 6, up: 1 }, { n: 34, emit: [4.7, 1.3, 12.4, 1.6], lean: -.5, w: .014, col: '#ffb050', a: .95, seed: 7, up: 1 }] } });
