'use strict';
// Grounding. Action map: lightning crackles on the foe -> it jumps to the anchor's ring, the nearest high iron -> runs
// down the shank -> into the flukes, bitten into wet ground -> it spends itself across a pool of standing water round
// the flukes: ripples ring out from the flukes and small forks skate over the surface (Volatile Water). No wave: the
// water lies flat on the floor.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('el_ground_the_arc', { land: [600, 200], course: 'lightning' });
  P.inkDefs(C);
  const at = [430, 330], h = 500, M = K.meta('el_ground_the_arc'), s = h / M.h, toC = q => [at[0] + (q[0] - M.w / 2) * s, at[1] + (q[1] - M.h / 2) * s];
  const F = hy.foe(C, 'cower', { at: [900, 610], h: 470 });
  const ring = toC([489, 60]), foot = [at[0], at[1] + h * 0.43];
  // the water welling up where the flukes bite, spreading over the floor
  C.raw(`<ellipse cx="${f(foot[0])}" cy="${f(foot[1] + 6)}" rx="300" ry="34" fill="#1a2c40" opacity="0.8" filter="url(#kRag)"/><ellipse cx="${f(foot[0] - 20)}" cy="${f(foot[1])}" rx="220" ry="20" fill="#3e6a96" opacity="0.75" filter="url(#kRag)"/>`);
  K.obj(C, 'el_ground_the_arc', { at, h, rot: 0 });
  // the crown sunk in the ground: the near half of the pool laps over the bottom of it, so it stands driven in, not balanced
  C.raw(`<path d="M${f(foot[0] - 300)},${f(foot[1] + 6)}C${f(foot[0] - 200)},${f(foot[1] - 18)} ${f(foot[0] + 200)},${f(foot[1] - 18)} ${f(foot[0] + 300)},${f(foot[1] + 6)}C${f(foot[0] + 200)},${f(foot[1] + 40)} ${f(foot[0] - 200)},${f(foot[1] + 40)} ${f(foot[0] - 300)},${f(foot[1] + 6)}Z" fill="#2a4660" opacity="0.92" filter="url(#kRag)"/>`);
  C.raw(`<path d="M${f(foot[0] - 240)},${f(foot[1] - 6)}C${f(foot[0] - 120)},${f(foot[1] - 16)} ${f(foot[0] + 120)},${f(foot[1] - 16)} ${f(foot[0] + 240)},${f(foot[1] - 6)}" stroke="#a8c4d4" stroke-width="3" fill="none" opacity="0.8"/>`);
  // the arc: off the foe to the ring, and the crackle down the shank to the floor
  C.raw(FX.stroke(C.r, 'lightning', [[F.chest[0] - 20, F.chest[1]], [760, 160], [620, 90], [ring[0] + 30, ring[1]]], 18));
  C.raw(FX.stroke(C.r, 'lightning', [[ring[0] + 8, ring[1] + 40], [at[0] + 10, at[1]], [foot[0] + 4, foot[1] - 30]], 10));
  C.raw(FX.impact(C.r, 'lightning', [F.chest[0] - 10, F.chest[1] + 10], 70, { dir: [-1, 0] }));
  // the current spent across the pool: ripple rings out from the flukes, small forks skating over the surface
  for (const [k, op] of [[1, 0.8], [1.6, 0.55], [2.3, 0.35]]) C.raw(`<ellipse cx="${f(foot[0])}" cy="${f(foot[1] + 2)}" rx="${f(90 * k)}" ry="${f(10 * k)}" fill="none" stroke="#dce8f0" stroke-width="${f(3.2 - k)}" opacity="${op}"/>`);
  for (const sg of [-1, 1]) for (let k = 0; k < 2; k++) { const L = 120 + C.r() * 90, e = [foot[0] + sg * L, foot[1] + 4 + (C.r() - 0.5) * 16]; C.raw(FX.bolt(C.r, [[foot[0] + sg * 30, foot[1] + 2], [(foot[0] + e[0]) / 2, e[1] - 8], e], 5, FX.COL.lightning)); }
  return C.svg();
};
