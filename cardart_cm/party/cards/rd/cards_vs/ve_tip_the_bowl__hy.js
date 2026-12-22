'use strict';
// Tip the Bowl (repair 2026-12-22). Temple steps by night: from the stair above he tips a broad stone bowl, brim full of fire, with both hands -> the fire
// slides over the lip and falls -> onto the upturned hood of a foe on the steps below, who had looked up. Anchor: the bowl's low lip.
// Layers: sky, columns, steps -> foe -> falling fire -> him -> bowl, fire in it -> hands -> blaze on the hood.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), M = require('../parts_vs2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ve_tip_the_bowl', { land: [480, 300] }), L = [470, 250], lit = '#ffb060', S = M.templeSteps(C, { x0: 620, y0: 640 });
  PV.halo(C, [520, 230], 360, 0.6, '#ff9a3c');
  const F = { spine: [[372, 720], [376, 650], [372, 590], [360, 546], [352, 520]], k: 0.98, face: 1, head: -30, L, lit, eyes: 'wide', seed: 6, glow: 0.3, far: { el: [462, 590], wr: [506, 520], hand: 'open' }, near: { el: [266, 580], wr: [226, 490], hand: 'open' } }; const Mk = PV.cloak(C, F);
  const bp = [588, 236], a = -36, R0 = 102, P = (x, y) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return [bp[0] + x * c - y * s, bp[1] + x * s + y * c]; }, lip = P(-R0 * 1.0, 8), hit = [404, 436];
  const R = M.monk(C, { torso: 16, head: 14 }, { at: [796, 310], scale: 0.8, mirror: true, legs: { n: { a: [868, S.y(868) - 34] }, f: { a: [768, S.y(742) - 21] } } }, { n: { to: P(64, 58), open: true, curl: 0.4, bend: 1, len: 1.15, spread: 0.25 }, f: { to: P(-26, 62), open: true, curl: 0.4, bend: 1, len: 1.3, spread: 0.25 } });
  R.draw(); R.heart('fire', 50, 0.8);
  const fall = [[lip[0] + 26, lip[1] - 6], [lip[0] - 14, lip[1] + 4], [lip[0] - 50, lip[1] + 36], [418, 372], hit];
  A.hotSkin(C, [A.ribD(fall, [10, 30, 30, 36, 44, 34], 40, 0.12, 4)], { r: [4, 9, 16] }); A.blazeAlong(C, fall, 74, 24, { n: 26, seed: 5, lean: 30, spread: 34, stops: [[0, '#a8561a', '#e2872c', '#ffd27a', '#fff3cc'], [1, '#a8561a', '#e2872c', '#ffd27a', '#fff3cc']] });
  M.stoneBowl(C, bp, a, R0, { lx: -1, lite: '#ffc890', fill: C2 => { C2.raw(`<ellipse cx="-6" cy="0" rx="${R0 * 0.93}" ry="${R0 * 0.25}" fill="#ffb040"/><ellipse cx="-16" cy="2" rx="${R0 * 0.7}" ry="${R0 * 0.16}" fill="#fff0b0"/>`); } });
  PV.flames(C, [[-70, -96, 70, 20], [-40, -84, 96, 24], [-6, -92, 110, 26], [30, -80, 90, 24], [62, -92, 62, 18]].map(([x, an, L2, w], i) => ({ b: P(x, 6), a: an, L: L2, w, s: i % 2 ? 8 : -8, ph: i })), {});
  R.top('f', ['hand']); R.top('n', ['mouth', 'fore', 'hand', 'sleeve']); R.veins('n', 'fire'); 
  PV.flames(C, [[330, 428, -112, 66, 18], [360, 416, -98, 104, 25], [394, 420, -84, 120, 28], [426, 440, -70, 88, 22], [448, 476, -58, 56, 15], [308, 462, -124, 48, 14]].map(([x, y, an, L2, w], i) => ({ b: [x, y], a: an, L: L2, w, s: i % 2 ? 9 : -9, ph: i })), {}); PV.halo(C, hit, 150, 0.6, '#ffb050');
  const r = PV.rng11(4); for (let i = 0; i < 18; i++) { const an = -Math.PI * r(), k = 60 + r() * 130; PV.fleck(C, [hit[0] + Math.cos(an) * k, hit[1] + Math.sin(an) * k * 0.9], 2 + r() * 3, [Math.cos(an), Math.sin(an)]); }
  return C.svg();
};
