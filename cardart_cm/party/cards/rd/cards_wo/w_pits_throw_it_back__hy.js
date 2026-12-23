'use strict';
// Throw It Back (WA, 2026-12-23). The foot of the ladder shaft, day far up. A foe has breathed the yellow breath of the pits at the Elementalist -> he swings his cloak at it with both arms, wide as a bellows -> the breath rears up before the cloth like a wave, curls over and rolls back into the foe's own hood; it reels, choking.
// Anchor: the curl of gas between cloak and hood. Layers: shaft, ladder -> him -> cloak -> fists, near arm -> foe -> wave, its end in the hood -> its eyes.
const K = require('../r2kit'), PV = require('../parts_pv'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), M2 = require('../parts_el2'), E3 = require('../parts_el3'), G = require('../parts_wo1'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('w_pits_throw_it_back', { land: [420, 230], course: 'fire' }), S = q => smooth(q, true, 0.9);
  G.shaft(C, { mouth: [560, 20, 210, 70], land: 104, dn: -196, up: 90 });
  const gas = { body: '#ccaa22', shade: '#6a5210', lite: '#fff09a' }, L = [470, 120], lit = '#ffd870';
  const a = [690, 262], b = [716, 410], m = M2.mage(C, { torso: 20, head: 2 }, { at: [882, 334], scale: 0.86, mirror: true, legs: { n: { a: [980, 554] }, f: { a: [800, 556] } }, lit: { dx: 5, dy: 4, rim: '#ffe4a0' } }, { n: { to: b, grip: 96, len: 1.3, bend: 1 }, f: { to: a, grip: 84, len: 1.2, bend: 1 } });
  G.shade(C, 884, 592, 180, 14); m.draw({ near: false });
  G.flapCloak(C, [a[0] + 6, a[1] - 16], [b[0] + 10, b[1] + 24], [[486, 196], [440, 500]], { wave: 70, col: '#a8503a', dark: '#2a0e08', lite: '#ffd488' }); m.top('f', ['hand']); m.top('n'); m.eye();
  const mk = () => A5.foeTall(C, [196, 598], 470, { k: 0.84, face: 1, bend: [30, 24, 6, -18, -30], head: -10, L, lit, glow: 0.2, eyes: 'slit', seed: 7, armN: [[288, 424], [318, 334], { hand: 'open', r: [34, 26, 18] }] });
  let M = mk();
  const h = (x, y) => M.H(x, y), o = { ...gas, thin: 0.3, tear: 34, deep: 20 }, wv = [S([[404, 480], [452, 430], [486, 330], [492, 220], [470, 120], [410, 44], [318, 18], [244, 52], h(40, -140), h(30, -84), h(46, -30), h(96, -20), [318, 188], [352, 190], [366, 260], [340, 350], [356, 430]])];
  A3.gasMass(C, wv, { ...o, tear: 58, thin: 0.36, seed: 5 }); A3.gasMass(C, [S([[430, 420], [470, 320], [476, 200], [440, 110], [370, 52], [290, 60], [250, 110], [300, 116], [366, 120], [412, 190], [424, 300]])], { body: '#e8cc48', shade: '#a08420', lite: '#fffbd0', thin: 0.44, tear: 50, deep: 10, seed: 11, op: 0.85 });
  M = mk(); G.sign(C, M, 'brim', { sd: -1 });
  E3.faceClip(C, M, () => { A3.gasMass(C, [S([h(130, -130), h(84, -112), h(58, -92), h(50, -66), h(64, -40), h(96, -16), h(140, -20)])], { ...o, seed: 8, tear: 26, thin: 0.24, deep: 10 }); });
  return C.svg(); };
