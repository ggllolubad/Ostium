'use strict';
// Cascade (el-p1, 2026-12-22; falls and foe redrawn by EG 2026-12-23; EK, 23 Dec: a thin rope from the spout, foam kept on the steps, plain slime). A terraced garden by night. From behind the head of a water stair he upends a big stone ewer -> the course falls from ledge to ledge;
// at the lowest it has turned into the next course -> that leaps off the end of the stair full on the foe at its foot, which bends back under it, its axe up.
// Drawn with him at the left and turned over at the end. Layers: sky, trees, hill -> him -> ledges -> on each ledge, then its falls, top to bottom -> foe -> last leap -> ewer -> hands.
const X = require('../parts_el19'), { K, A, A2, PV, M, E4, E5, E9, hy, lerp, foe10, him7 } = X;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_cascade', { land: [560, 330], course }), nx = M.NEXT[course], cl = M.CC[course][3], S = E5.gardenFall(C), g = S.LG;
  // the ewer lives in its own mirrored frame: X0 is its axis
  const X0 = 430, fl = p => [2 * X0 - p[0], p[1]], Z = [[430, 150], 102, 0.6], T = A2.ewer(new (require('../kit').Card)('x', { back: false }), ...Z), lip = fl(T.lip), gr = fl(T.grip), ew = () => { C.raw(`<g transform="translate(${2 * X0},0) scale(-1,1)">`); A2.ewer(C, ...Z); C.raw('</g>'); };
  const m = him7(C, null, [], { torso: 22, head: 0 }, { p: [214, 504], k: 0.82, course, lit: { rim: cl } }, { n: { to: [398, 206], open: true, spread: 0.5, curl: 0.35, wrist: 20, bend: 1, len: 1.22 }, f: { to: gr, grip: 10, bend: -1, len: 1.2 } });
  const dr = () => m.draw({ near: false }); m.shadow(214, 504, 130); dr(); X.glowOn(C, dr, [430, 260], 420, cl, [-14, -10], 0.9); S.ledges(); M.light(C, course, [430, 300], 300, 0.25); M.light(C, nx, [720, 500], 300, 0.4);
  const by = (i, t = 0.5) => g[i].back[0][1] + (g[i].lip[0][1] - g[i].back[0][1]) * t, bed = (i, cs, a, b, sd) => { const y0 = by(i, 0.18), y1 = by(i, 0.98), w = b - a, q = Array.from({ length: 6 }, (_, j) => [a + w * j / 5, y0 + (j % 2 ? 4 : 0)]), lo = Array.from({ length: 6 }, (_, j) => [b + 8 - (w + 16) * j / 5, y1 - (j % 3 ? 0 : 3)]); X.dimmed(0.5, () => X.lay13(C, cs, [[...q, ...lo]], Array.from({ length: cs === 'toxin' ? 0 : Math.round(w / 74) }, (_, j) => [a + 30 + j * 74 + (j * 31 % 22), by(i, 0.42), 46 + (j * 17 % 14)]).filter(q => cs !== 'fire' || i || Math.abs(q[0] - lip[0]) > 70), { seed: sd, runs: cs === 'fire' ? [{ q: [[a, by(i, 0.6)], [(a + b) / 2, by(i, 0.5)], [b, by(i, 0.62)]], W: [4, 9, 4] }] : [] })); };
  const drop = (cs, i, L, y1, sd) => { const yl = g[i].lip[0][1]; const lim = i < 2 && cs === 'water' ? g[i + 1].lip : null, on = fn => lim ? X.clip(C, `M${lim[0][0] - 2},0H${lim[1][0] + 2}V620H${lim[0][0] - 2}Z`, fn) : fn(); on(() => { for (const [j, [a, b, t]] of L.entries()) { const e = yl + (y1 - yl) * t, d = 9; X.sheet13(C, cs, [[a, yl - 9], [a - 1, yl + 8], [a - 3, (yl + e) / 2], [a - d * t, e]], [[b, yl - 9], [b + 1, yl + 8], [b + 4, (yl + e) / 2], [b + d * t, e - 3]], { seed: sd + j * 3, lick: 0, soft: 0.02, dim: 0.3 }); if (cs === 'fire') for (const u of b - a > 80 ? [0.12, 0.5, 0.86] : [0.45]) M.lick(C, cs, [a + (b - a) * u, e + 3], 50 + (j * 13 + u * 20) % 16, { seed: sd + j + Math.round(u * 9) }); } }); };
  bed(0, course, 300, 530, 5); { const y1 = by(0, 0.62), q = [[lip[0], lip[1] - 5], [lip[0] + 1, lip[1] + 14], [lip[0] - 1, (lip[1] + y1) / 2 + 4], [lip[0] + 2, y1]]; X.spout19(C, course, q, 13); }
  bed(1, course, 330, 656, 9); drop(course, 0, [[296, 344, 1], [378, 470, 1], [494, 530, 0.7]], by(1, 0.5), 8);
  bed(2, nx, 376, 812, 12); drop(course, 1, [[322, 382, 1], [416, 540, 1], [578, 610, 0.62], [630, 666, 1]], by(2, 0.46), 11);
  drop(nx, 2, [[366, 440, 1], [478, 516, 0.7], [548, 664, 1], [704, 740, 0.8]], 590, 14);
  // the foe at the foot; what is left leaps off the end of the stair on to it
  const F = foe10(C, null, [], { p: [914, 758], k: 1.1, hd: 0.6, face: -1, head: 14, L: [700, 430], lit: M.CC[nx][3], glow: 0.36, bend: [-10, -4, 14, 40, 56], dy: [0, 0, 4, 12, 18], eyes: 'wide', seed: 6, back: { arm: [[72, -232], [140, -258], [146, -350]], axe: [-104, 86, 62, -1, 58] } }), h = F.at(16.8, 0.3);
  F.solid(() => T18(C, nx, F, h, 60, () => X.take10(C, nx, F, [h[0] + 4, h[1] + 86], 70, { seed: 5 }), { drift: -0.2 }));
  F.solid(() => { const q = [[742, 474], [800, 470], [850, 484], [h[0] - 12, h[1] - 16], [h[0] + 6, h[1] + 14]]; if (nx === 'fire') X.fire10(C, q.map(([x, y], i) => [x, y - [10, 20, 24, 22, 12][i]]), q.map(([x, y], i) => [x - [0, 0, 6, 16, 16][i], y + [10, 18, 22, 20, 14][i]]), { seed: 5, lick: 0 }); else X.stream10(C, nx, q, 30, { seed: 6, w0: 0.8, end: 0.9, drops: 14 }); });
  F.solid(() => X.hit10(C, nx, h, 60, { dir: [0.6, 0.7], seed: 5, avoid: F.keep(46) })); F.front([44, -246], [-52, -248], [-76, -336], 'open'); F.eyes();
  ew(); m.top('f', ['hand']); m.eye(); m.top('n'); m.veins('n');
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
