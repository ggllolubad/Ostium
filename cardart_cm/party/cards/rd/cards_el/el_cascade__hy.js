'use strict';
// Cascade (el-p1, 2026-12-22). A terraced garden by night. From behind the head of a water stair he upends a big stone ewer -> the course falls from ledge to ledge;
// at the lowest it has turned into the next course -> that comes down on the foe at the foot, which bends back under it.
// Drawn with him at the left and turned over at the end. Layers: sky, trees, hill -> him -> ledges -> falls, top to bottom -> foe -> last fall on it -> ewer -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), A2 = require('../parts_al2'), E5 = require('../parts_el5'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_cascade', { land: [560, 330], course }), nx = M.NEXT[course], cl = M.CC[course][3], S = E5.gardenFall(C), g = S.LG;
  // the ewer lives in its own mirrored frame: X0 is its axis
  const X0 = 430, fl = p => [2 * X0 - p[0], p[1]], Z = [[430, 150], 102, 0.6], T = A2.ewer(new (require('../kit').Card)('x', { back: false }), ...Z), lip = fl(T.lip), gr = fl(T.grip), ft = fl(T.T(6, 98)), ew = () => { C.raw(`<g transform="translate(${2 * X0},0) scale(-1,1)">`); A2.ewer(C, ...Z); C.raw('</g>'); };
  const s = 0.82, m = M.mage(C, { torso: 20, head: 2 }, { at: [218, 262], scale: s, course }, { n: { to: ft, grip: 100, bend: 1, len: 1.2 }, f: { to: gr, grip: 10, bend: -1, len: 1.2 } });
  const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, [430, 260], 420, 1, cl), { op: 0.9, edge: [-14, -10] }); S.ledges(); M.light(C, course, [430, 300], 330, 0.4); M.light(C, nx, [720, 500], 300, 0.4);
  const wet = (cs, L, sd) => E5.flow(C, cs, [{ q: [[L.back[0][0] + 26, (L.back[0][1] + L.lip[0][1]) / 2], [(L.back[0][0] + L.back[1][0]) / 2, L.lip[0][1] - 12], [L.back[1][0] - 20, (L.back[0][1] + L.lip[0][1]) / 2]], W: [6, 12, 6] }], { seed: sd, lively: 0.4 });
  const fall = (C, cs, a, b, L, o) => cs !== 'lightning' ? E6.falls(C, cs, a, b, L, o) : E5.veil(C, cs, a, b, o);
  const by = (L, i) => (L.back[i][1] + L.lip[i][1]) / 2; wet(nx, g[2], 12); wet(course, g[1], 9); wet(course, g[0], 5);
  fall(C, course, [[lip[0] - 17, lip[1] - 2], [lip[0], lip[1] - 5], [lip[0] + 17, lip[1] - 2]], [[lip[0] - 18, by(g[0], 0)], [lip[0] + 6, by(g[0], 0) + 4], [lip[0] + 32, by(g[0], 0)]], [[0.5, 34, 1.02]], { seed: 5, W: 4, k: 0.8 });
  fall(C, course, [[312, 264], [430, 267], [530, 264]], [[330, by(g[1], 0) + 4], [450, by(g[1], 0) + 8], [580, by(g[1], 0) + 4]], [[0.08, 26, 1.0], [0.25, 52, 1.03], [0.42, 16, 0.6], [0.6, 60, 1.0], [0.79, 22, 0.8], [0.93, 34, 1.03]], { seed: 8, W: 9, k: 0.8 });
  fall(C, course, [[336, 370], [490, 373], [656, 370]], [[368, by(g[2], 0) + 2], [530, by(g[2], 0) + 8], [700, by(g[2], 0) + 2]], [[0.05, 40, 1.03], [0.19, 20, 0.7], [0.36, 74, 1.0], [0.55, 26, 0.9], [0.7, 18, 0.55], [0.86, 62, 1.03]], { seed: 11, W: 11, k: 0.9 });
  // the foe at the foot
  const p = [872, 742], k = 1.12, F = E.stand(C, p, k, { bend: [-20, -10, 14, 46, 62], face: -1, head: 20, L: [700, 430], lit: M.CC[nx][3], eyes: 'wide', seed: 6, glow: 0.32, near: { el: [-90, -200], wr: [-70, -118], hand: 'open', sh: [20, -256] }, far: { el: [142, -240], wr: [168, -326], hand: 'open', sh: [84, -258] } }); E6.take6(C, nx, F, { c: F.at(13, 0.4), r: 84 }, { seed: 5 });
  fall(C, nx, [[380, 484], [600, 488], [812, 484]], [[400, 584], [620, 594], [838, 566]], [[0.05, 30, 1.0], [0.18, 66, 1.03], [0.33, 22, 0.64], [0.48, 46, 1.0], [0.64, 84, 1.02], [0.8, 26, 0.8], [0.94, 74, 1.02]], { seed: 14, W: 13, k: 1 }); E6.hit6(C, nx, [828, 540], 62, { dir: [0.5, 0.8], avoid: F.eyesAt.map(e => [...e, 40]) }); E.eyes(C, F, k);
  ew(); m.top('f', ['hand']); m.eye(); m.top('n'); m.veins('n');
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
