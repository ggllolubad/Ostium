'use strict';
// Blot Spread (repair 2026-12-22). A narrow wet street at dusk: the middle foe, already soaked through with the course, goes at the knees and clutches at the two beside it -> the course runs out along both its arms -> and where its
// hands have hold of them it starts on their cloth too. One tries to tear itself loose, the other is dragged down. He looks on from a doorstep up the street, his hand still lit.
// Anchor: the two hands on the neighbours' cloaks. Layers: street -> him -> neighbours -> middle foe -> what is on it -> its arms, the course along them -> hits under its hands.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_blot_spread', { land: [560, 420], course }), cl = M.CC[course][3], c = E4.wetStreet(C, {});
  PV.halo(C, [560, 380], 460, 0.4, '#a0948c');
  { const z = 4.0, p = c.P(0.96, 0, z), sc = c.s(z) * 1.9 / 606; PV.halo(C, [p[0], p[1] - 120], 130, 0.4, cl); const R = M.mage(C, { torso: 6, head: 4 }, { at: [p[0], p[1] - 288 * sc], scale: sc, mirror: true, course }, { n: { to: [p[0] - 104 * sc * 1.3, p[1] - 420 * sc], open: true, spread: 0.5, curl: 0, bend: 1 }, f: { to: [p[0] - 60 * sc, p[1] - 330 * sc], bend: 1 } }); R.shadow(p[0], p[1], 120); R.draw(); R.eye(); R.veins('n'); M.light(C, course, R.wr_n, 40, 0.9); }
  const k = 0.98, g1 = [292, 396], g2 = [824, 412];
  const F1 = E.stand(C, [214, 600], k, { bend: [20, 10, 0, -14, -30], face: 1, head: -6, L: [560, 380], lit: cl, eyes: 'wide', seed: 4, glow: 0.3, near: { el: [-74, -166], wr: [-108, -84], hand: 'open' } });
  const F2 = E.stand(C, [892, 604], k * 1.04, { bend: [24, 26, 22, 10, -8], dy: [0, 0, 6, 14, 22], face: -1, head: 12, L: [560, 380], lit: cl, eyes: 'wide', seed: 9, glow: 0.3, near: { el: [92, -178], wr: [112, -92], hand: 'open' } });
  const sp = [[590, 636], [584, 560], [560, 480], [540, 404], [534, 356]], F = PV.cloak(C, { spine: sp, k: 1.0, face: -1, head: 24, L: [560, 420], lit: cl, eyes: 'wide', seed: 6, glow: 0.34 }), av = [...F.eyesAt, ...F1.eyesAt, ...F2.eyesAt].map(e => [...e, 38]);
  M.take(C, course, F1, { c: [g1[0] - 40, g1[1] + 96], r: 26 }, { k: 0.4 }); M.take(C, course, F2, { c: [g2[0] + 46, g2[1] + 100], r: 26 }, { k: 0.4, seed: 9 }); M.take(C, course, F, { c: [568, 540], r: 50 }, {});
  const s1 = [488, 414], s2 = [606, 410], arm = (s, e, w) => PV.sleeve(C, s, e, w, k, { col: F.col, rim: F.rim, op: 0.9, hand: 'fist', drop: 20 });
  arm(s1, [396, 456], [g1[0] + 22, g1[1] + 6]); arm(s2, [706, 454], [g2[0] - 22, g2[1] + 6]);
  M.hit(C, course, [562, 456], 78, { dir: [0, 1], avoid: av, seed: 6 });
  M.cast(C, course, s1, g1, { path: [s1, [440, 432], [392, 444], [340, 420], g1], w: 50, seed: 5 }); M.cast(C, course, s2, g2, { path: [s2, [660, 428], [712, 440], [766, 414], g2], w: 50, seed: 8 });
  M.hit(C, course, [g1[0] - 8, g1[1] + 8], 44, { dir: [-1, 0.4], avoid: av, seed: 4 }); M.hit(C, course, [g2[0] + 12, g2[1] + 8], 44, { dir: [1, 0.4], avoid: av, seed: 9 }); for (const Q of [F, F1, F2]) E.eyes(C, Q, k);
  return C.svg();
};
module.exports.courses = true;
