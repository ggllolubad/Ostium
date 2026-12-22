'use strict';
// Censer (repair 2026-12-22). A nave's aisle: he swings a big pierced brass censer on its chains at full arm's length -> it comes up through a long arc,
// thin smoke tearing off its holes -> into the foe's shoulder, with sparks; the foe is knocked back off its line. Anchor: the censer at the blow.
// Layers: aisle -> foe -> smoke along the arc -> him -> chains, censer -> sparks -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_vs2'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ve_censer', { land: [420, 300] }), L = [470, 330], lit = '#ffc070', r = PV.rng11(5);
  M.aisle(C); const c = [408, 322], hand = [640, 222];
  PV.cloak(C, { spine: [[330, 650], [318, 560], [294, 470], [250, 400], [222, 366]], k: 1.02, face: 1, head: -18, L, lit, eyes: 'wide', seed: 6, glow: 0.26, far: { el: [372, 520], wr: [430, 566], hand: 'open' }, near: { el: [172, 500], wr: [96, 440], hand: 'open' } });
  const arc = [[866, 556], [760, 590], [620, 570], [500, 480], [430, 380]]; A.softGas(C, arc, 60, 22, { seed: 5, body: '#c8bca8', shade: '#6a6056', lite: '#fff4dc', op: 0.95, n: 40, curls: 14, wisps: 9, tear: 40 });
  for (const dx of [0, 1, 2]) { const q = PV.curve(arc.map(([x, y], i) => [x + 8 * dx, y - 26 * dx + 14]), 26); PV.arcStreak(C, q, 1, 5, { col: '#ffd8a0', op: 0.35 }); }
  const R = M.monk(C, { torso: 14, head: 6 }, { at: [830, 352], scale: 0.92, mirror: true, legs: { n: { a: [940, 560] }, f: { a: [748, 566] } } }, { n: { to: hand, grip: 160, bend: 1, len: 1.25 }, f: { to: [964, 300], open: true, bend: 1, spread: 0.4 } });
  R.shadow(840, 598, 140); R.draw(); U.censer(C, [hand[0] - 10, hand[1] + 4], c, 58); R.top('n', ['hand']); R.veins('n', 'fire', 0.9);
  const h = [c[0] - 46, c[1] + 16]; PV.halo(C, h, 110, 0.8, '#ffd080'); 
  for (let i = 0; i < 14; i++) { const a = Math.PI * (r() < 0.6 ? 1.35 + r() * 0.5 : 0.2 + r() * 0.35), k = 40 + r() * 130; PV.fleck(C, [h[0] + Math.cos(a) * k, h[1] + Math.sin(a) * k], 2 + r() * 3.6, [Math.cos(a), Math.sin(a)]); }
  A.softGas(C, [[c[0] + 6, c[1] - 40], [c[0] - 30, c[1] - 110], [c[0] + 20, c[1] - 190], [c[0] - 40, c[1] - 290]], 9, 30, { seed: 9, body: '#c8b898', shade: '#6a5e50', lite: '#fff0d0', op: 0.45, fade: [[410, 240], [400, 40]] });
  return C.svg();
};
