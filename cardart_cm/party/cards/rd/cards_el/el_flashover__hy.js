'use strict';
// Flashover (redraw 2026-12-22). A rich room hung with tapestries, its air thick with the haze he has let into it. From behind the door's jamb he puts one arm round and shoves a lit torch in, his fist hard round its shaft -> the haze takes and the whole room goes at once, along the ceiling, down the hangings, over the floor -> the three foes in it are caught where they stood.
// Anchor: the torch's head. Layers: room -> what goes behind them -> foes -> on them, before them -> jamb -> him -> torch, fist -> its own flame.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), E6 = require('../parts_el6'), Y = require('../parts_x2'), V = require('../parts_ve3'), { hy, f } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_flashover', { land: [420, 300], course }), [c0, c1, c2, cl] = M.CC[course], hd = [704, 284]; const c = V.tapestryRoom(C, {});
  V.roomGoes(C, M, E4, E6, course, 'back', hd);
  const L = hd, o = s => ({ L, lit: cl, eyes: 'wide', seed: s, rimW: 4, glow: 0.24 }); let n = 0; const T = { push: ([F, p, R]) => { n++; if (course !== 'frost') return V.takeV(C, M, E6, course, F, { c: p, r: R }, { seed: n + 3 }); const [x, y] = p, y1 = [478, 566, 640][n - 1], w = R * 1.75; V.iceShell(C, [[x - w * 1.16, x + w * 1.16, y1], [x - w, x + w * 0.98, y1 - (y1 - y) * 0.6], [x - w * 0.9, x + w * 0.86, y + 6], [x - w * 0.8, x + w * 0.72, y - R * 0.7]], { seed: n * 3 + 2, cols: 4, crown: R * 0.5, cracks: 3, op: 0.8 }); } };
  { const F = Y.foe(C, [[548, 478], [550, 408], [546, 344], [534, 292], [524, 260]], 0.66, 1, Object.assign(o(8), { head: -8 })); F.arm([518, 298], [470, 264], [446, 202], 'open'); F.arm([556, 302], [606, 304], [630, 246], 'open'); T.push([F, [540, 372], 44]); }
  { const F = Y.foe(C, [[132, 560], [136, 460], [128, 376], [112, 308], [104, 262]], 0.9, 1, Object.assign(o(5), { head: -10 })); F.arm([148, 322], [218, 336], [254, 262], 'open'); T.push([F, [130, 420], 60]); }
  { const F = Y.foe(C, [[366, 644], [370, 546], [362, 458], [344, 386], [334, 338]], 0.98, 1, Object.assign(o(3), { head: -12 })); F.arm([384, 402], [452, 444], [506, 392], 'open'); T.push([F, [362, 510], 66]); }
  V.roomGoes(C, M, E4, E6, course, 'front', hd); c.wallR(); c.front();
  const sc = 1.24, R = M.mage(C, { torso: 12, head: 0 }, { at: [1000, 486], scale: sc, mirror: true, course }, { n: { to: [838, 336], grip: 201, bend: 1, len: 1.3 }, f: { to: [930, 560], bend: 1, len: 1 } }); R.draw({ near: false }); R.eye();
  V.torchStaff(C, [882, 353], hd); R.top('n'); R.veins('n'); if (course !== 'water' && course !== 'lightning') M.lick(C, course, [hd[0] - 4, hd[1] + (course === 'fire' ? 4 : -8)], course === 'fire' ? 84 : 56, { seed: 4 });
  return C.svg();
};
module.exports.courses = true;
