'use strict';
// Contagion. Chain: the Hexweaver holds the end of her Hex cord out at arm's length; it runs over the first foe's hood to the
// middle foe (the target) and is knotted round its neck -> from that knot the curse runs on as two glowing black
// threads, out to the necks of the foes on either side -> where each thread arrives, a Hex cord has knotted itself
// round that foe's neck too ("Curses are like coughs. They want company.").
// Anchor: the middle foe's Hex knot (X.hexCord, from its measured outline). Her cord runs from her measured near fist
// to it; each thread runs from it to the neighbour's own Hex knot (X.hexCord on that foe), sagging between.
// Layers: the three foes -> their Hex cords -> the threads (glow, then thread) -> hero -> her cord -> knots over the
// threads' ends -> her near fist redrawn over the cord.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
const CORD = { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' };
module.exports = () => {
  const C = hy.card('contagion', { land: [700, 260] }); P.inkDefs(C);
  // the neighbours are dragged in toward the target by the threads (pulled: the left one turned to face it)
  const L = hy.foe(C, 'pulled', { at: [462, 612], h: 350, flip: true }), R = hy.foe(C, 'pulled', { at: [995, 610], h: 420 });
  const M = hy.foe(C, 'stand', { at: [722, 610], h: 470 });
  const kL = X.hexCord(C, L, { w: 6 }).knot, kR = X.hexCord(C, R, { w: 6 }).knot, kM = X.hexCord(C, M, { w: 7 }).knot;
  // the threads: from the middle knot out to each neighbour's knot, sagging a little; a violet glow under each so the
  // black thread reads against the dark
  const thr = (a, b) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 16], pts = [a, X.lerp(a, m, 0.6), m, X.lerp(m, b, 0.4), b];
    C.raw(`<path d="${X.D(pts)}" fill="none" stroke="#b890ff" stroke-width="11" stroke-linecap="round" opacity="0.28"/>`);
    X.thread(C, pts, 4.5, { col: '#2a1e30', edge: '#06030a', lite: '#d8b8ff' }); };
  thr(kM, kL); thr(kM, kR);
  for (const [k, r] of [[kM, 46], [kL, 34], [kR, 34]]) C.glow(k[0], k[1], r, '#c8a0ff', 0.7);
  // her: at the left, near arm out level, fist at shoulder height holding the end of her cord; far arm drawn back
  const sc = 1.22, o = { at: [180, 476], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -4, head: -2, thigh_n: -14, shin_n: 10, thigh_f: 16, shin_f: -4, hand_n: -10 };
  const near = X.reach(base, o, 'n', [440, 250], { sh: [-150, 20], el: [-60, 60], step: 3 });
  const shf = X.probe(near.pose, o).J('upperarm_f');
  const far = X.reach(near.pose, o, 'f', [shf[0] - 150, shf[1] + 170], { sh: [-40, 260], el: [-120, 80], step: 4 }), pose = far.pose;
  X.draw(C, pose, o);
  const fn = X.fist(X.probe(pose, o), 'n'), top = [(fn[0] + kM[0]) / 2, Math.min(fn[1], kM[1]) + 4];
  S.rope(C, [fn, X.lerp(fn, top, 0.6), top, X.lerp(top, kM, 0.5), kM], 6, CORD);
  S.rope(C, [fn, [fn[0] - 10, fn[1] + 34], [fn[0] - 4, fn[1] + 66]], 5, CORD); X.fray(C, [fn[0] - 4, fn[1] + 66], 95, 9);
  X.knot(C, kM, 10, 0, CORD); X.knot(C, kL, 8, 0, CORD); X.knot(C, kR, 8, 0, CORD);
  X.draw(C, pose, o, { only: ['hand_n'] });
  if (process.env.HXDBG) console.warn('  HY contagion: ' + ['near', near.d.toFixed(1), 'far', far.d.toFixed(1), 'fist', fn.map(Math.round), 'kM', kM.map(Math.round), 'L top', L.top.map(Math.round)].join(' '));
  return C.svg();
};
