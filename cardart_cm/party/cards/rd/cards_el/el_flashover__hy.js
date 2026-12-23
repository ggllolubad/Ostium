'use strict';
// Flashover (redraw 2026-12-22). A rich room hung with tapestries, its air thick with the haze he has let into it. From behind the door's jamb he puts one arm round and shoves a lit torch in, his fist hard round its shaft -> the haze takes and the whole room goes at once, along the ceiling, down the hangings, over the floor -> the three foes in it are caught where they stood.
// Anchor: the torch's head. Layers: room -> what goes behind them -> foes -> on them, before them -> jamb -> him -> torch, fist -> its own flame.
const N = require('../parts_el24'), P = require('../parts_el16'), K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), E6 = require('../parts_el6'), Y = require('../parts_x2'), V = require('../parts_ve3'), { hy, f } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_flashover', { land: [420, 300], course }), [c0, c1, c2, cl] = M.CC[course], hd = [704, 284]; const c = V.tapestryRoom(C, {});
  if (course !== 'fire' && course !== 'lightning') { PV.halo(C, [380, 250], 520, 0.5, cl); PV.halo(C, hd, 240, 0.8, c1); if (course !== 'void') P.A.softGas(C, [[720, 250], [520, 190], [260, 200], [20, 180]], 90, 160, { body: c0, shade: c2, lite: c1, op: 0.42, curls: 6, wisps: 3, seed: 5 }); if (course === 'frost') N.ice24(C, () => P.ceil16(C, course, c, hd)); else P.ceil16(C, course, c, hd); if (course === 'frost') for (const [x, y, a, l, w, s2] of [[14, 420, -36, 120, 46, 3], [8, 470, -14, 90, 40, 7], [20, 380, -62, 80, 36, 9], [600, 470, -76, 84, 36, 5], [634, 476, -108, 60, 30, 12], [566, 474, -100, 50, 26, 14]]) M.chunk(C, [x, y], a, l, w, { seed: s2 }); }
  else V.roomGoes(C, M, E4, E6, course, 'back', hd);
  const o = s => ({ L: hd, lit: cl, eyes: 'wide', seed: s, rimW: 4, glow: 0.24, face: 1, hd: 0.58 }), n = { v: 0 }, on = (F, u, y, r) => { F.solid(() => P.mark16(C, course, F, n.v++, r * 0.8)); return F; };
  // three foes, clear of one another: the far one with both arms up, the left one armed, the near one with its hand before it
  const F1 = P.foe10(C, null, [], { ...o(8), p: [560, 486], k: 0.66, head: -8, bend: [0, 3, -4, -18, -30], near: { sh: [16, -236], el: [100, -254], wr: [128, -344], hand: 'open' }, far: { sh: [-50, -236], el: [-124, -262], wr: [-140, -352], hand: 'open' } }); on(F1, 13, 0.1, 40);
  const F2 = P.foe10(C, null, [], { ...o(5), p: [142, 572], k: 0.9, head: -10, bend: [0, 4, -4, -20, -28], back: { arm: [[-60, -232], [-110, -262], [-112, -356]], axe: [-100, 84, 62, 1, 56] } }); F2.front([10, -232], [80, -190], [66, -286], 'open', true); on(F2, 14, 0, 52);
  const F3 = P.foe10(C, null, [], { ...o(3), p: [374, 650], k: 0.94, head: -12, bend: [0, 4, -4, -22, -32], far: { sh: [-52, -232], el: [-116, -188], wr: [-142, -108], hand: 'open' } }); F3.front([10, -232], [82, -186], [130, -246], 'open', true); on(F3, 14, 0, 58);
  for (const F of [F1, F2, F3]) F.eyes();
  if (course === 'fire') { P.fire10(C, [[-20, 566], [150, 588], [330, 578], [500, 560], [610, 556], [700, 560]], [[-20, 660], [150, 660], [330, 660], [500, 640], [620, 590], [700, 562]], { seed: 8, lick: 74, n: 17, from: 0.0, to: 0.96, soft: 0.001, k: 1.3 }); }
  else if (course === 'void') P.E7.solid(C, [F1, F2, F3], () => { for (const [x, y, w] of [[60, 600, 90], [250, 612, 110], [480, 604, 100]]) P.strike10(C, 'void', [x, y], w, { seed: Math.round(x / 9) }); });
  else if (course === 'lightning') P.E7.solid(C, [F1, F2, F3], () => { for (const [q, w, s, k] of [[[[604, 598], [540, 590], [470, 600], [404, 588]], 5, 4, 1], [[[384, 594], [310, 584], [236, 596], [176, 590]], 4.4, 9, -1], [[[158, 598], [100, 592], [24, 604]], 4, 15, 1], [[[470, 606], [430, 608], [392, 604]], 2.6, 22, 1]]) N.bolt24(C, q, w, { seed: s, w0: 0.3, step: 15, forks: [[0.3, k, 0.2], [0.6, -k, 0.16]] }); });   // EV1: broken, thin, tapering
  else P.E7.solid(C, [F1, F2, F3], () => V.roomGoes(C, M, E4, E6, course, 'front', hd)); c.wallR(); P.jamb16(C, [430, 268]);
  const sc = 1.24, R = M.mage(C, { torso: 12, head: 0 }, { at: [1000, 486], scale: sc, mirror: true, course }, { n: { to: [838, 336], grip: 201, bend: 1, len: 1.3 }, f: { to: [930, 560], bend: 1, len: 1 } }); R.draw({ near: false }); R.eye();
  V.torchStaff(C, [882, 353], hd); R.top('n'); R.veins('n'); if (course === 'toxin') P.torchCoat16(C, [882, 353], hd); else if (course !== 'water' && course !== 'lightning') M.lick(C, course, [hd[0] - 4, hd[1] + (course === 'fire' ? 4 : -8)], course === 'fire' ? 84 : 56, { seed: 4 });
  return C.svg();
};
module.exports.courses = true;
