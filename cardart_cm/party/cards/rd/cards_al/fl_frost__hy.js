'use strict';
// Frost Phial (AB, 2026-12-23). A wood in April, moss and new ferns. A pale phial has broken on the moss -> the cold runs out of it over the ground, and every fern it has reached stands white and stiff among the green ones -> it has the foe
// by the hem and climbs it: clear ice to the thigh, hoar feeling its way up over the breast. Layers: wood -> green ferns behind -> rime -> white ferns -> foe, ice, hoar -> phial -> near ferns, half white.
const K = require('../r2kit'), A = require('../parts_al'), A3 = require('../parts_al3'), PV = require('../parts_pv'), B3 = require('../parts_bw3'), BM = require('../parts_bm'), Z = require('../parts_al6'), W = require('../parts_al7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_frost', { land: [600, 460] }), r = Z.rng(6), lit = '#fffbe0'; W.springWood(C);
  for (const [x, y, R, s] of [[60, 470, 130, 3], [250, 420, 92, 5], [1080, 470, 140, 7], [900, 424, 96, 9], [440, 410, 70, 11], [770, 412, 74, 13]]) W.fernPlant(C, [x, y], R, { seed: s, n: 8 });
  // the cold: over the moss from the phial to the foe and past it
  W.rimeGround(C, [[360, 552, 160, 38], [500, 536, 170, 44], [660, 548, 210, 50], [800, 528, 90, 24], [560, 494, 130, 22]], { seed: 5 });
  W.fernPlant(C, [470, 508], 150, { seed: 21, n: 9, frost: 1 }); W.fernPlant(C, [822, 524], 158, { seed: 24, n: 9, frost: 1 });
  // the foe
  const fo = [648, 578], M = Z.foe(C, fo, 500, { k: 0.8, face: -1, bend: [0, 2, 8, 20, 22], head: 14, L: [360, 60], lit, glow: 0.3, eyes: 'wide', seed: 5, back: { s: -0.7, el: [800, 330], wr: [826, 232], a: -74, kind: 'axe', L: 116, side: 1, W: 58 }, armN: [[566, 330], [508, 270], { hand: 'open', a: -12 }] });
  // hoar over the breast, ahead of the ice
  require('../parts_wo1').frostClimb(C, M, [M.at(8, -1.05), M.at(8, -0.5), M.at(8, 0), M.at(8, 0.5), M.at(8, 1.05)], [66, 112, 78, 138, 92, 122, 70], { seed: 6 });
  W.iceShell(C, M, [9, 11.6, 9.4, 12.6, 10], { seed: 6 });
  for (const [x, y, a, l, w] of [[566, 590, -112, 58, 12], [590, 598, -98, 40, 11], [742, 588, -66, 66, 13], [716, 598, -84, 44, 12], [640, 602, -92, 34, 13], [674, 602, -80, 40, 12], [768, 592, -48, 40, 10], [544, 594, -134, 36, 10]]) W.iceSpar(C, [x, y], a, l, w);
  // the phial: broken over, the cold still smoking from it
  { const p = [312, 532]; Z.shade(C, p[0], p[1] + 34, 150, 14, 0.55); for (const [x, y, a, l, w] of [[286, 562, -118, 50, 11], [312, 564, -92, 70, 13], [340, 562, -64, 56, 12]]) W.iceSpar(C, [x, y], a, l, w); W.bottleBurst(C, [p[0], p[1] + 6], 54, { na: 172, fa: 8, a0: -160, a1: -20, seed: 8, n: 6, d: 1.3, tint: '#5aa8cc', dark: '#0a3048', lite: '#f4fdff' }); }
  const G = { body: '#cfe8f0', shade: '#7cacc0', lite: '#ffffff', tear: 24, thin: 0.5, deep: 10, fx: 0.01, fy: 0.024 }; A3.gasMass(C, [A.ribD([[292, 500], [280, 440], [312, 390], [300, 340]], [8, 18, 14, 3], 40, 0.3, 6)], { ...G, seed: 9, op: 0.75 });
  // near ferns: the left one half taken, the right one still green
  W.fernPlant(C, [-20, 640], 150, { seed: 31, n: 9 }); W.fernPlant(C, [1040, 648], 220, { seed: 34, n: 9 }); W.fernPlant(C, [492, 662], 112, { seed: 37, n: 7, frost: 1 });
  for (let i = 0; i < 50; i++) { const x = 240 + r() * 640, y = 180 + r() * 380; if (Math.hypot(x - 620, y - 150) < 90) continue; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.2 + r() * 2.2)}" fill="#ffffff" opacity="0.9"/>`); }
  void INK; void smooth; void PV; return C.svg(); };
