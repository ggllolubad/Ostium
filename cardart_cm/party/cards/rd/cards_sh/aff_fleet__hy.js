'use strict';
const K = require('../r2kit'), M = require('../parts_ve4'), I = require('../parts_wo3'), X = require('../parts_sh3'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_fleet', { land: [650, 220], course: 'frost' });
  I.iceSea(C, { hor: 250, y1: 640, seed: 9, sky: ['#2c5c8c', '#84b4d8', '#f8e4c8'], sun: [930, 214] }); I.shipFar(C, [925, 268], 330, { face: -1, k: 0.12, seed: 5 }); I.shipFar(C, [168, 262], 210, { face: 1, k: 0.4, seed: 8 });
  const s = 1.75, lit = { dx: -5, dy: 4, rim: '#ffe8c8' }, R = M.monk(C, { torso: 6, head: 8 }, { at: [384, 716], scale: s, legs: null, lit }, { n: { to: [672, 306], bend: 1, open: true, view: 'back', point: -86, hand: 126, curls: [0.12, 0.06, 0.1, 0.2], spread: 0.22 }, f: { to: [812, 498], bend: 1, open: true, view: 'back', point: 8, curls: [0.3, 0.3, 0.3, 0.34] } });
  X.halo(C, 0.25, () => R.draw()); X.icedRail(C, 512); X.clip(C, 'M700,300H1000V524H700Z', () => R.top('f', ['hand']));
  return C.svg(); };
