'use strict';
// Winepress. In a press house he has pulled the prop out from under the great beam of a lever press: it has come down across the round shield an armed foe holds over itself, and at its other end the grapes under it burst.
// Anchor: the beam, from the heap at the left to the shield at the right. Layers: room, posts -> heap, boards -> foe, its arm, shield -> beam -> tub -> him, prop, fists.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), BM = require('../parts_bm'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_full_weight', { land: [900, 230] }), c = C6.mustHouse(C, {}); const lit = '#ffd8a0';
  for (const [x, y, R] of [[505, 372, 44], [600, 372, 44]]) C6.caskEnd(C, [x, y], R);
  const T = t => [-30 + 1100 * t, 128 + 74 * t], w = 58;
  // the bed of the press: a stone trough, the heap, the board and blocks the beam bears on; the two posts its end turns between
  V.shade(C, 230, 560, 270, 20, 0.7); V.P(C, 'M54,498H400L424,552H34Z', V.grad(C, [[0, '#a89c88'], [1, '#6c6252']], { y1: 498, y2: 552 }), C6.ST(6)); V.P(C, 'M34,552H424V588H34Z', '#544a3e', C6.ST(6)); C.raw('<path d="M36,556H422" stroke="#d8ccb0" stroke-width="3" opacity="0.7"/>'); V.P(C, 'M74,504H384L394,524H64Z', '#4a1838', C6.ST(3)); C6.L(C, [[96, 512], [220, 508], [360, 512]], 3, '#e898c4', 0.7);
  C6.timber(C, [26, 590], [26, 40], 44, { seed: 8, k: 0.6 });
  C6.grapeHeap(C, 104, 350, 352, 506);
  C6.timber(C, [76, 336], [378, 336], 34, { seed: 6 }); for (const x of [130, 228, 326]) C6.timber(C, [x, 318], [x, 288], 62, { seed: x }); C6.timber(C, [92, 270], [362, 270], 36, { seed: 12 }); C6.timber(C, [226, 254], [226, 166], 92, { seed: 14 });
  // the foe under it
  const F = V.foe(C, [900, 600], 318, -1, { bend: [20, -26, 10, 8, 2], L: [700, 260], lit, eyes: 'wide', seed: 5, far: null });
  const sh = [866, 233];
  { const e = (k, dy = 0) => `M${sh[0] - 104 * k},${sh[1] + dy}a${104 * k},${24 * k} 0 1 0 ${208 * k},0a${104 * k},${24 * k} 0 1 0 ${-208 * k},0Z`; C.raw(`<g transform="rotate(4 ${sh[0]} ${sh[1]})">`); V.P(C, e(1, 10), '#3a3c40', C6.ST(6)); V.P(C, e(0.94, 12), '#6a4428', C6.ST(2)); for (let i = -4; i <= 4; i++) C.raw(`<path d="M${sh[0] + i * 21},${sh[1] - 8}v40" stroke="#24140a" stroke-width="2.4" opacity="0.6"/>`); C.raw(`<path d="M${sh[0] - 88},${sh[1] + 16}q34,20 68,2" stroke="${INK}" stroke-width="13" fill="none"/><path d="M${sh[0] - 88},${sh[1] + 16}q34,20 68,2" stroke="#b08050" stroke-width="7" fill="none"/>`); C.raw('</g>'); }
  F.arm(F.sh(1), [796, 372], [812, 278], null); F.grip([812, 262], 6, 1.0);
  // the beam
  const B = C6.timber(C, T(0), T(1), w, { seed: 21 }); for (const t of [0.985, 0.62]) { const a = T(t); for (const [z, col] of [[26, INK], [18, '#6c6a68']]) C.raw(`<path d="M${f(B.Q(B.l * t, -w / 2)[0])},${f(B.Q(B.l * t, -w / 2)[1])}L${f(B.Q(B.l * t, w / 2)[0])},${f(B.Q(B.l * t, w / 2)[1])}" stroke="${col}" stroke-width="${z}"/>`); void a; }
  C6.timber(C, [70, 600], [70, 30], 44, { seed: 9 });
  C6.foeSword(C, F, F.sh(-1), [992, 446], [1034, 372], -66, 190, 12);
  // must bursting from under the board, running down the heap, off the trough's lip into the tub
  C6.jets(C, [352, 366], [[-70, 120, 6], [-60, 170, 8], [-50, 140, 5], [-42, 210, 9], [-33, 160, 6], [-25, 230, 8], [-15, 150, 7], [-7, 190, 9], [3, 130, 6], [12, 160, 7]], { seed: 4 }); C6.jets(C, [366, 440], [[-36, 90, 6], [-22, 130, 7], [-8, 110, 6], [4, 90, 5]], { seed: 9 }); C6.jets(C, [104, 368], [[-120, 100, 7], [-136, 140, 7], [-150, 120, 8], [-162, 130, 6], [-176, 100, 7]], { seed: 7 });
  C6.L(C, [[1092, 150], [1090, 118], [1082, 84]], 5, '#ffe4b0', 0.55); C6.L(C, [[1108, 138], [1106, 112], [1101, 92]], 4, '#ffe4b0', 0.4);
  C6.crunch(C, [866, 217], 100, { a: 4, n: 16 });
  V.P(C, 'M372,520L436,526L442,540L372,538Z', '#8a7e6a', C6.ST(5)); C6.sheetFall(C, 408, 438, 534, 566, { dx: 8 }); C6.woodTub(C, [434, 640], 66, 76); 
  const at = [588, 452], sc = 0.76, G = t => M.lerp([716, 246], [556, 650], t), g = C6.dg(G(1), G(0));
  const R = M.monk(C, { torso: -9, head: 8 }, { at, scale: sc, lit: { rim: lit, dx: -7 } }, { n: { to: M.add(G(0.47), [-9, -3]), grip: g, bend: 1 }, f: { to: M.add(G(0.26), [-9, -2]), grip: g, bend: 1 } });
  V.bright(C, 1.12, () => R.draw()); C6.timber(C, G(1), G(0), 23, { seed: 30 }); V.bright(C, 1.12, () => { R.top('f', ['hand']); R.top('n', ['hand']); });
  return C.svg(); };
