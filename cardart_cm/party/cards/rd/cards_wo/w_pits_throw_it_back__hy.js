'use strict';
// Throw It Back (WA, 2026-12-23). The foot of the ladder shaft, day far up. A foe has breathed the yellow breath of the pits at the Elementalist -> he swings his cloak at it with both arms, wide as a bellows -> the breath rears up before the cloth like a wave, curls over and rolls back into the foe's own hood; it reels, choking.
// Anchor: the curl of gas between cloak and hood. Layers: shaft, ladder -> him -> cloak -> fists, near arm -> foe -> wave, its end in the hood -> its eyes.
const K = require('../r2kit'), PV = require('../parts_pv'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), M2 = require('../parts_el2'), E3 = require('../parts_el3'), G = require('../parts_wo1'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('w_pits_throw_it_back', { land: [420, 230], course: 'fire' }), S = q => smooth(q, true, 0.9);
  G.shaft(C, { mouth: [560, 20, 210, 70], land: 104, dn: -196, up: 90 });
  const gas = { body: '#ccaa22', shade: '#6a5210', lite: '#fff09a' }, L = [470, 120], lit = '#ffd870';
  const a = [716, 214], b = [716, 366], m = M2.mage(C, { torso: 20, head: 2 }, { at: [890, 332], scale: 0.86, mirror: true, legs: { n: { a: [986, 560] }, f: { a: [780, 566] } }, lit: { dx: 5, dy: 4, rim: '#ffe4a0' } }, { n: { to: b, grip: 96, len: 1.3, bend: 1 }, f: { to: a, grip: 84, len: 1.3, bend: -1 } });
  G.shade(C, 884, 592, 180, 14); m.draw({ near: false });
  G.flapCloak(C, [a[0] + 6, a[1] - 16], [b[0] + 10, b[1] + 24], [[482, 196], [452, 470]], { wave: 64 }); m.top('f', ['hand']); m.top('n'); m.eye();
  const M = A5.foeTall(C, [196, 598], 470, { k: 0.84, face: 1, bend: [30, 24, 6, -18, -30], head: -10, L, lit, glow: 0.2, eyes: 'none', seed: 7, armN: [[312, 430], [322, 336], { hand: 'open' }] }); G.sign(C, M, 'brim', { sd: -1 });
  const h = (x, y) => M.H(x, y), o = { ...gas, thin: 0.3, tear: 34, deep: 20 }, wv = [S([[404, 480], [452, 430], [486, 330], [492, 220], [470, 120], [410, 44], [318, 18], [244, 52], h(30, -140), h(40, -84), h(56, -30), h(96, -20), [318, 188], [352, 190], [366, 260], [340, 350], [356, 430]])];
  A3.gasMass(C, wv, { ...o, tear: 58, thin: 0.36, seed: 5 }); A3.gasMass(C, [S([[430, 420], [470, 320], [476, 200], [440, 110], [370, 52], [290, 60], [250, 110], [300, 116], [366, 120], [412, 190], [424, 300]])], { body: '#e8cc48', shade: '#a08420', lite: '#fffbd0', thin: 0.44, tear: 50, deep: 10, seed: 11, op: 0.85 });
  E3.faceClip(C, M, () => { A3.gasMass(C, [S([h(120, -120), h(60, -112), h(26, -96), h(12, -60), h(34, -24), h(70, -14), h(120, -30)])], { ...o, seed: 8, tear: 40 }); });
  return C.svg(); };
