'use strict';
// Cascade (el-p1, 2026-12-22). A terraced garden by night. From behind the head of a water stair he upends a big stone ewer -> the course falls from ledge to ledge;
// at the lowest it has turned into the next course -> that comes down on the foe at the foot, which bends back under it.
// Drawn with him at the left and turned over at the end. Layers: sky, trees, hill -> him -> ledges -> falls, top to bottom -> foe -> last fall on it -> ewer -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), A2 = require('../parts_al2'), E5 = require('../parts_el5'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_cascade', { land: [560, 330], course }), nx = M.NEXT[course], cl = M.CC[course][3], S = E5.gardenFall(C), g = S.LG;
  // the ewer lives in its own mirrored frame: X0 is its axis
  const X0 = 392, fl = p => [2 * X0 - p[0], p[1]], Z = [[392, 104], 102, 0.72], T = A2.ewer(new (require('../kit').Card)('x', { back: false }), ...Z), lip = fl(T.lip), gr = fl(T.grip), ft = fl(T.T(6, 98)), ew = () => { C.raw(`<g transform="translate(${2 * X0},0) scale(-1,1)">`); A2.ewer(C, ...Z); C.raw('</g>'); };
  const s = 0.82, m = M.mage(C, { torso: 20, head: 2 }, { at: [218, 262], scale: s, course }, { n: { to: ft, grip: 100, bend: 1, len: 1.2 }, f: { to: gr, grip: 10, bend: -1, len: 1.2 } });
  const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, [430, 260], 420, 1, cl), { op: 0.9, edge: [-14, -10] }); S.ledges(); M.light(C, course, [430, 300], 330, 0.4); M.light(C, nx, [720, 500], 300, 0.4);
  const wet = (cs, L, sd) => E5.flow(C, cs, [{ q: [[L.back[0][0] + 26, (L.back[0][1] + L.lip[0][1]) / 2], [(L.back[0][0] + L.back[1][0]) / 2, L.lip[0][1] - 12], [L.back[1][0] - 20, (L.back[0][1] + L.lip[0][1]) / 2]], W: [6, 12, 6] }], { seed: sd, lively: 0.4 });
  const by = (L, i) => (L.back[i][1] + L.lip[i][1]) / 2; wet(nx, g[2], 12); wet(course, g[1], 9); wet(course, g[0], 5);
  E5.veil(C, course, [lip, [lip[0] + 16, lip[1] - 3], [lip[0] + 30, lip[1] + 4]], [[lip[0] - 26, by(g[0], 0)], [lip[0] + 22, by(g[0], 0) + 4], [lip[0] + 70, by(g[0], 0)]], { seed: 5, W: 4, k: 0.8 });
  E5.veil(C, course, [[312, 264], [430, 267], [530, 264]], [[330, by(g[1], 0) + 4], [450, by(g[1], 0) + 8], [580, by(g[1], 0) + 4]], { seed: 8, W: 9, k: 0.8 });
  E5.veil(C, course, [[336, 370], [490, 373], [656, 370]], [[368, by(g[2], 0) + 2], [530, by(g[2], 0) + 8], [700, by(g[2], 0) + 2]], { seed: 11, W: 11, k: 0.9 });
  // the foe at the foot
  const p = [872, 742], k = 1.12, F = E.stand(C, p, k, { bend: [-20, -10, 14, 46, 62], face: -1, head: 20, L: [700, 430], lit: M.CC[nx][3], eyes: 'wide', seed: 6, glow: 0.32, near: { el: [-90, -200], wr: [-70, -118], hand: 'open', sh: [20, -256] }, far: { el: [142, -240], wr: [168, -326], hand: 'open', sh: [84, -258] } }); M.take(C, nx, F, { c: F.at(13, 0.4), r: 84 }, { seed: 5 });
  E5.veil(C, nx, [[380, 484], [600, 488], [812, 484]], [[400, 584], [620, 594], [838, 566]], { seed: 14, W: 13, k: 1 }); M.hit(C, nx, [828, 540], 62, { dir: [0.5, 0.8], avoid: F.eyesAt.map(e => [...e, 40]) }); E.eyes(C, F, k);
  ew(); m.top('f', ['hand']); m.eye(); m.top('n'); m.veins('n');
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
