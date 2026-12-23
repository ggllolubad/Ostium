'use strict';
// Ash-Mark (SC, 2026-12-23). The choir aisle of the burning cathedral, black flames at its piers. Something has laid its hand on the Vessel in passing: the print of it stands on the breast of his pale habit in black ash -> there is no fire in it and no light, yet it smokes, and grains of it run down the cloth -> he looks down at it, his own hand held away.
// Close. Anchor: the print. Layers: aisle, black fire -> him -> print, laid along the cloth -> smoke.
const K = require('../r2kit'), M = require('../parts_ve4'), J = require('../parts_wo5'), X = require('../parts_sh3'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_pyre', { land: [430, 480], course: 'void' });
  const c = J.pyreNave(C, { v: [800, 250], H: 1.5, F: 600, xw: 2.0, zs: [3.0, 4.6, 6.4, 8.6], zb: 10.5, sp: 2.1, tp: 3.2, h: 4.4, L: [0.2, 1.8, 4.4], lance: [[0, 0.8, 3.9]], seed: 9 });
  { const a = c.P(1.75, 0, 4.4), b = c.P(1.7, 0, 3.1); J.blackFire(C, [a, X.lerp(a, b, 0.5), b], 190, { seed: 4, lean: -8 }); const p = c.P(-1.5, 0, 7), q = c.P(-1.6, 0, 5.4); J.blackFire(C, [q, X.lerp(p, q, 0.5), p], 90, { seed: 7 }); }
  const s = 2.0, R = M.monk(C, { torso: -4, head: 30 }, { at: [370, 770], scale: s, legs: null, lit: { dx: -5, dy: 4, rim: '#d8c0ff' } }, { n: { to: [250, 1000], bend: 1, grip: 90 }, f: { to: [700, 450], bend: 1, open: true, view: 'palm', point: -70, curls: [0.2, 0.2, 0.24, 0.3], spread: 0.2 } });
  X.halo(C, 0.2, () => R.draw()); 
  X.ashHand(C, [436, 520], -84, 1.1, { fall: 110 });
  G1.gasDrift(C, [], [[[[478, 478], [520, 430], [514, 366], [548, 290], [530, 190], [560, 110]], [5, 13, 17, 15, 19, 6]], [[[462, 560], [512, 520], [556, 470], [584, 400], [612, 340]], [4, 10, 14, 12, 4]]], { cols: ['#4a4552', '#151318', '#9c94a4'], seed: 6, thin: 0.36, op: 0.95 });
  // his eye goes down to it
  G.path(C, X.S([[424, 270], [432, 263], [442, 265], [448, 273], [440, 275], [431, 274]], true, 0.8), '#7c5e4c'); G.line(C, [[424, 271], [433, 275], [442, 277], [448, 274]], 2.4, '#22120c', 0.95); C.raw('<circle cx="441" cy="278" r="2.6" fill="#1a100c"/>');
  return C.svg(); };
