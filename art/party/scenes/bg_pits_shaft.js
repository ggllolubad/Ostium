// World IV, the Sulphur Pits: THE SHAFT BOTTOM. What stands where: room3/pits_shaft.cpp
'use strict';
require('./room_kit3').room({ room: 'pits_shaft', world: 'IV', look: {
  ink: '#0d0a06', shadow: '#181408', air: '#4a3a1c', airz: [10, 26], airk: .22, sun: '#d6e2ea', sunk: 1.6, shaft: '#c4d2da', shaftk: 1.5, fill: '#8c8878', fillk: .28, amb: '#403826', ambk: .55,
  lampk: 1.2, gamma: .6, emline: .25, bloom: [.34, 70], vig: .4, sheen: .4,
  streaks: [{ n: 90, box: [-1.1, 1.2, .1, 5, 9.6, 11.6], fall: [.01, -.03, 0], w: .012, col: '#e6eef2', a: .7, seed: 3 }, { n: 26, emit: [9.8, .9, 12.4, 1.3], w: .013, col: '#ffc060', a: .95, seed: 5, up: 1 }] } });
