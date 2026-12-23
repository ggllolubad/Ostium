// World V, the Storm Foundry: THE BELL PIT. What stands where: room3/foundry_mould.cpp
'use strict';
require('./room_kit3').room({ room: 'foundry_mould', world: 'V', look: { water_id: 2, water: '#080a0e', mirror: .8,
  ink: '#0b0807', shadow: '#151216', air: '#2c2a2c', airz: [10, 26], airk: .22, sun: '#c2d0e0', sunk: 2.3, shaft: '#a8b8ca', shaftk: 1.5, fill: '#7d8794', fillk: .26, amb: '#363236', ambk: .52,
  lampk: 1.2, gamma: .6, emline: .2, bloom: [.42, 80], vig: .4, sheen: .6,
  streaks: [{ n: 700, box: [-6, 5.5, .02, 7, 7.5, 12.6], fall: [.05, -.55, 0], w: .009, col: '#c0cede', a: .5, seed: 3 }, { n: 420, box: [-14, 10, 0, 11, 15, 24], fall: [.08, -.8, 0], w: .014, col: '#aebccb', a: .45, seed: 4 },
    { n: 46, emit: [6.3, 3.3, 9.9, 1.5], lean: -.7, w: .013, col: '#ffc060', a: .95, seed: 5, up: 1 }, { n: 30, emit: [2.1, .1, 9.8, 1.2], lean: 0, w: .011, col: '#ffb858', a: .95, seed: 6, up: 1 }] } });
