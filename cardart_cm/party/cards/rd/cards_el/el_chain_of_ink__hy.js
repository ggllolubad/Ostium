'use strict';
// Flint (repair 2026-12-21). Down a mine gallery: near us at the right he cracks two big flints together at arm's length -> the course leaps from the stroke to the first foe, from it across the gallery to the second,
// and from that to a third far down the rails. Near one doubled up, second flung against the props, third turning to run.
// Anchor: the stroke. Layers, far to near: gallery -> third foe -> leap -> second foe -> leap -> first foe -> leap -> him, flints, fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_chain_of_ink', { land: [430, 300], course }), [c0, c1, c2, cl] = M.CC[course], c = E.mineGallery(C, {}), kk = z => c.s(z) * 1.8 / 490;
  const pC = c.P(-0.52, 0, 6.0), pB = c.P(-1.02, 0, 2.35), pA = c.P(0.24, 0, 3.0), S = [610, 262], kC = kk(6.0) * 1.1, kB = kk(2.35), kA = kk(3.0), Card = require('../kit').Card;
  const oC = { bend: [10, 0, -8, -20, -30], dy: [0, 0, 4, 8, 12], face: -1, head: 10, L: pB, lit: cl, eyes: 'open', seed: 3, glow: 0.34, near: { el: [-90, -210], wr: [-130, -140], hand: 'open', sh: [-20, -240] } };
  const oB = { bend: [0, -2, -10, -30, -42], dy: [0, 2, 4, 8, 12], face: 1, head: 2, L: [440, 330], lit: cl, eyes: 'wide', seed: 5, glow: 0.32, far: { el: [70, -200], wr: [96, -130], hand: 'open', sh: [0, -240] }, near: { el: [-96, -170], wr: [-120, -70], hand: 'open', sh: [-60, -240] } };
  const oA = { bend: [6, 0, -14, -20, -6], dy: [0, 2, 8, 16, 22], face: 1, head: 0, L: S, lit: cl, eyes: 'slit', seed: 7, glow: 0.32, near: { el: [60, -130], wr: [10, -84], hand: 'fist', sh: [-6, -230] } };
  const M0 = (p, k, o) => { const X = new Card('x', { back: false }); X.pal = C.pal; return E.stand(X, p, k, o); }, qB = M0(pB, kB, oB).at(18.5, 0.7), qA = M0(pA, kA, oA).at(19, 0.75);
  const FC = E.stand(C, pC, kC, oC), qC = FC.at(20, -0.2); M.take(C, course, FC, { c: [qC[0], qC[1] + 46], r: 30 }, {}); M.cast(C, course, qB, qC, { w: 40, k: 0.5, seed: 7, sag: -26 }); M.hit(C, course, qC, 32, { dir: [1, 0], seed: 4, avoid: FC.eyesAt.map(e => [...e, 14]) }); E.eyes(C, FC, kC);
  const FB = E.stand(C, pB, kB, oB); M.take(C, course, FB, { c: FB.at(11, 0.1), r: 72 }, { seed: 8 });
  const FA = E.stand(C, pA, kA, oA); M.take(C, course, FA, { c: FA.at(11, 0.1), r: 58 }, { seed: 5 }); M.cast(C, course, FA.at(18, -0.7), qB, { w: 62, k: 0.75, seed: 9, sag: -14 }); M.hit(C, course, qB, 58, { dir: [-1, 0], seed: 6, avoid: FB.eyesAt.map(e => [...e, 30]) });
  M.cast(C, course, S, qA, { w: 62, k: 0.8, seed: 12 }); M.hit(C, course, qA, 56, { dir: [-1, 0.2], seed: 9, avoid: FA.eyesAt.map(e => [...e, 26]) }); E.eyes(C, FB, kB); E.eyes(C, FA, kA * 1.1);
  // him, close at the right
  const n = [S[0] + 58, S[1] + 48], fr = [S[0] + 66, S[1] - 42], R = M.mage(C, { torso: 10, head: -4 }, { at: [1010, 640], scale: 1.62, mirror: true, course, legs: null, bag: false }, { n: { to: [n[0] + 28, n[1] + 26], grip: 118, bend: 1, len: 1.15 }, f: { to: [fr[0] + 34, fr[1] - 18], grip: 60, bend: -1, len: 1.3 } });
  R.farArm(); R.draw({ far: false, near: false }); E.flint(C, fr, 146, 58, { seed: 3 }); R.top('f', ['hand']); E.flint(C, n, 220, 58, { seed: 5 }); R.top('n', null, true); R.eye(); R.veins('n'); R.veins('f', course, 0.8, 0.7, 1.1);
  M.light(C, course, S, 130, 0.9); PV.halo(C, S, 46, 1, '#ffffff'); for (let i = 0; i < 9; i++) { const a = (150 + i * 28) * Math.PI / 180, l = 34 + (i % 3) * 16; C.raw(`<path d="${M.taper([[S[0] + Math.cos(a) * 12, S[1] + Math.sin(a) * 12], [S[0] + Math.cos(a) * l, S[1] + Math.sin(a) * l]], 6, 0.6)}" fill="#fffbe8"/>`); }
  return C.svg();
};
module.exports.courses = true;
