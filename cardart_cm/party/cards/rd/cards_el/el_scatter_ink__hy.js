'use strict';
// Scroll (repair 2026-12-21). A library stair: from the landing he whips a long scroll open like a banner, right across the hall over the stair -> the letters tear loose from its under edge and turn into the course as they fall ->
// they strike three foes: one low on the steps, one at the foot, one near us. Each takes it differently: one ducks under its arm, one topples back a step, one bends over its breast.
// Anchor: his fists on the roller. Layers: shelves -> stair -> him -> far foes -> scroll -> letters -> near foe.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_scatter_ink', { land: [560, 330], course }), [c0, c1, c2, cl] = M.CC[course], c = E.libraryStair(C, {}), r = PV.rng11(9);
  c.tiled([-6, 0, 0.7], [12, 0, 0], [0, 0, 4.7], 16, 7, '#7e6e5a', { seed: 4, brick: false, w: 2 });
  const top = E.stair(c, C, { x0: 1.15, x1: -1.15, n: 7, h: 1.0, z0: 3.1, z1: 4.3 });
  // him on the landing
  const zh = 3.5, ph = c.P(-2.0, 1.0, zh), sm = c.s(zh) * 1.8 / 606, hp = [ph[0], ph[1] - 296 * sm * 1.12], fist = [hp[0] + 116, hp[1] - 98];
  const R = M.mage(C, { torso: 4, head: -10 }, { at: hp, scale: sm * 1.12, course, legs: { n: { a: [ph[0] - 34, ph[1] - 8] }, f: { a: [ph[0] + 36, ph[1] - 8] } } }, { n: { to: fist, grip: -80, bend: 1, len: 1.1 }, f: { to: [fist[0] + 4, fist[1] + 34], grip: -80, bend: 1, len: 1.1 } });
  R.shadow(ph[0], ph[1] + 4, 150); 
  // foes
  const far = c.P(0.35, 0.43, 3.6), mid = c.P(1.95, 0, 2.7), nr = c.P(-0.36, 0, 1.85), kk = z => c.s(z) * 1.8 / 490;
  const F1 = E.stand(C, far, kk(3.6), { bend: [0, 0, -4, -14, -10], dy: [0, 4, 10, 20, 30], face: 1, head: 14, L: [far[0], 120], lit: cl, eyes: 'open', seed: 3, glow: 0.3, near: { el: [64, -200], wr: [96, -290], hand: 'open', sh: [10, -230] } });
  const F2 = E.stand(C, mid, kk(2.7), { bend: [0, 6, 22, 44, 56], dy: [0, 2, 6, 12, 16], face: -1, head: 4, L: [mid[0], 120], lit: cl, eyes: 'wide', seed: 5, glow: 0.3, far: { el: [170, -210], wr: [236, -150], hand: 'open', sh: [80, -250] }, near: { el: [-20, -170], wr: [-70, -110], hand: 'open', sh: [30, -240] } });
  R.draw();
  // the scroll: a ribbon of parchment from his roller across the card
  const mainP = [[fist[0] + 6, fist[1] + 10], [fist[0] + 90, fist[1] - 66], [fist[0] + 220, fist[1] - 62], [fist[0] + 370, fist[1] - 16], [fist[0] + 520, fist[1] - 40], [fist[0] + 640, fist[1] - 92], [fist[0] + 750, fist[1] - 70]];
  const S = E.scroll(C, mainP, 96, { course });
  A.tube(C, [[fist[0] - 10, fist[1] - 62], [fist[0] + 2, fist[1] + 82]], 15, 15, { col: '#8a5a34', dark: '#241206', lite: '#e0a868', w: 3 }); for (const [x, y] of [[-12, -68], [3, 88]]) C.raw(`<circle cx="${f(fist[0] + x)}" cy="${f(fist[1] + y)}" r="11" fill="#b08040" stroke="#120804" stroke-width="3"/>`); R.top('f', ['hand']); R.top('n'); R.veins('n'); R.eye();
  const F3 = E.stand(C, nr, kk(1.85), { bend: [4, 2, -8, -30, -52], dy: [0, 2, 6, 12, 18], face: 1, head: 12, L: [nr[0] + 60, 200], lit: cl, eyes: 'slit', seed: 7, glow: 0.3, near: { el: [70, -150], wr: [20, -210], hand: 'open', sh: [-30, -236] } });
  // letters tear loose along the lower edge and fall as the course
  const T = [[0.22, F3.at(18, 0.7), 50, F3], [0.62, F1.at(15.5, 0.8), 34, F1], [0.95, F2.at(14.5, -0.2), 46, F2]];
  for (const [t, q, w, F] of T) { const a = S.low(t), k = w / 74; M.take(C, course, F, { c: [q[0], q[1] + w * 1.4], r: w * 0.86 }, { seed: Math.round(t * 20) }); M.cast(C, course, [a[0], a[1] + 4], [q[0], q[1] - 8], { w: w * 1.5, k: k * 0.9, seed: Math.round(t * 30), avoid: F.eyesAt }); M.hit(C, course, q, w * 0.78, { dir: [0, 1], seed: 3 + Math.round(t * 9), avoid: F.eyesAt.map(e => [...e, 26]) }); }
  E.eyes(C, F1, kk(3.6)); E.eyes(C, F2, kk(2.7)); E.eyes(C, F3, kk(1.85));
  for (let i = 0; i < 22; i++) { const b = T[i % 3], a = S.low(b[0] + (r() - 0.5) * 0.16), t = Math.pow(r(), 1.4) * 0.8, p = [a[0] + (b[1][0] - a[0]) * t + (r() - 0.5) * 70, a[1] + (b[1][1] - a[1]) * t]; E.letter(C, p, 12 + r() * 9, (r() - 0.5) * 120, course, r); }
  return C.svg();
};
module.exports.courses = true;
