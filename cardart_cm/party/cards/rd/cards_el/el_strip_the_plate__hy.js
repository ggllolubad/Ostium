'use strict';
// Strip the Plate (repair 2026-12-22). A foundry yard in the snow: the foe's breastplate has been heated red -> he has ducked in low and set a hand white with frost flat against it -> the iron cannot stand it: it bursts off in big
// curved pieces, glowing at the heart and rimed along the breaks, and the foe reels back with only its cloth left.
// Anchor: his palm on the foe's breast; every piece flies out from there. Layers: yard -> foe -> what is left on the cloth -> far pieces -> him, hand -> near pieces, steam.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), W = require('../parts_bw'), { hy, f, smooth } = K;
module.exports = (course = 'frost') => {
  const C = hy.card('el_strip_the_plate', { land: [640, 380], course }), r = PV.rng11(4); E4.foundryYard(C, {}); PV.halo(C, [700, 330], 330, 0.45, '#ffc890');
  const F = PV.cloak(C, { spine: [[712, 598], [706, 500], [722, 404], [762, 320], [800, 256]], w: [106, 100, 100, 98, 44], k: 1.18, face: -1, head: -16, L: [520, 330], lit: '#ffc48a', eyes: 'wide', seed: 5, glow: 0.26, near: { sh: [812, 356], el: [920, 410], wr: [990, 340], hand: 'open' }, far: { sh: [830, 360], el: [930, 470], wr: [912, 556], hand: 'open' } }), av = F.eyesAt.map(e => [...e, 40]), h = [708, 372]; (C._foes = C._foes || []).push(F.outline);
  A.clipTo(C, F.outline, () => { PV.halo(C, h, 150, 0.8, '#ff7a30'); for (const [x, y, z, w, a] of [[-10, -40, 46, 20, 30], [40, 10, 50, 24, 70], [10, 58, 54, 22, 10], [-40, 20, 26, 40, 0]]) M.rime(C, [h[0] + x, h[1] + y], z, w, { seed: z, a, fr: 0 }); });
  const pc = [h[0] + 26, h[1] + 44]; E4.platePiece(C, 1, [pc[0] + 134, pc[1] - 86], 38, 0.92, { seed: 4 }); E4.platePiece(C, 3, [pc[0] + 104, pc[1] + 116], 34, 1.05, { seed: 8 });
  const wr = [h[0] - 102, h[1] + 14], g = Math.atan2(h[1] - wr[1], h[0] - wr[0]) * 57.3, sc = 0.98, R = M.mage(C, { torso: 26, head: -10 }, { at: [336, 392], scale: sc, course, legs: { n: { a: [214, 566] }, f: { a: [452, 564] } } }, { n: { to: wr, open: true, bend: 1, len: 1.22 }, f: { to: [300, 300], grip: 20, bend: 1 } }); R.shadow(335, 596, 180);
  R.draw({ near: false }); R.eye(); PV.halo(C, h, 90, 0.9, '#ffffff'); R.top('n', ['mouth', 'fore', 'sleeve'], true); const H = M.handBack(C, wr, g, 0.56, { side: 1, course, spread: 1 }); H.draw(); M.rime(C, H.P(86, 0), 34, 26, { seed: 6, fr: 5, op: 0.85, a: g }); R.veins('n', course, 1, 0.46, 0.95);
  for (let i = 0; i < 10; i++) { const a = (i * 36 + 10) * Math.PI / 180, q = [h[0] + Math.cos(a) * 64, h[1] + Math.sin(a) * 58], l = 34 + (i * 41 % 40); C.raw(`<path d="${M.taper([q, [q[0] + Math.cos(a) * l, q[1] + Math.sin(a) * l]], 6, 0.6)}" fill="#ffffff" opacity="0.85"/>`); }
  E4.platePiece(C, 0, [pc[0] - 104, pc[1] - 124], -26, 1.05, { seed: 5 }); E4.platePiece(C, 2, [pc[0] - 118, pc[1] + 116], -48, 1.32, { seed: 7 });
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, l = 90 + r() * 150, p = [h[0] + Math.cos(a) * l, h[1] + Math.sin(a) * l * 0.85]; if (!av.some(e => Math.hypot(p[0] - e[0], p[1] - e[1]) < 50)) { if (i % 2) PV.fleck(C, p, 2 + r() * 3, [Math.cos(a), Math.sin(a)]); else M.splinter(C, p, a * 57.3, 12 + r() * 20, 5 + r() * 4, { seed: i }); } }
  PV.snowFall(C, 90, 6); E.eyes(C, F, 1.18);
  return C.svg();
};
