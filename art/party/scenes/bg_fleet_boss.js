// World VII, the Icebound Fleet: WHERE IT ROSE (boss room, the Leviathan in the Ice). What stands where: room3/fleet_boss.cpp
'use strict';
require('./room_kit3').room({ room: 'fleet_boss', world: 'VII', boss: { x_from: 814, x_to: 1480 }, look: { water_id: 2, sky_id: 7, ground: [1], water: '#04080c', mirror: .4, mirrorsky: '#46535f', air: '#3c4a57', airz: [15, 80], airk: .62, sun: '#e6eef2', sunk: 1.1, lampk: 1.2,
  fill: '#5d6d7e', fillk: .22, amb: '#33404e', ambk: .52, shadow: '#0c121a', skyink: .2, sheen: .7, sat: .8,
  streaks: [{ n: 700, box: [-14, 14, -.2, 8, 5, 22], fall: [-.42, -.16, 0], w: .015, col: '#dde8ef', a: .5, seed: 3 }] } });
