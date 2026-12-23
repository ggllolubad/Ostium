// World VI, the Stormwrack Coast: THE WHALE'S ROADS (boss room, the Thunder Whale). What stands where: room3/coast_boss.cpp
'use strict';
require('./room_kit3').room({ room: 'coast_boss', world: 'VI', boss: { x_from: 814, x_to: 1480 }, look: { water_id: 2, sky_id: 10, ground: [4, 2], water: '#0a1014', mirrorsky: '#6d7a84', air: '#6b7882', airz: [14, 60], airk: .55, sun: '#e2eaee', sunk: 1.0, lampk: 1.25,
  fill: '#76848f', fillk: .24, amb: '#3b4650', ambk: .5, shadow: '#0f161b', emline: .3, bloom: [.3, 60], skyink: .25, sheen: .8,
  streaks: [{ n: 1200, box: [-22, 26, 0, 14, 10, 30], fall: [-.26, -.9, 0], w: .014, col: '#ccd6dc', a: .42, seed: 3 }, { n: 300, box: [-6, 6, 0, 5, 4.5, 9], fall: [-.18, -.62, 0], w: .007, col: '#d3dde3', a: .5, seed: 4 }] } });
