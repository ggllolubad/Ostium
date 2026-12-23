'use strict';
// Freeze (redraw 2026-12-22; him, foe and tree redrawn by EG 2026-12-23; EK, 23 Dec: a tree in one skin, the caught hand with its palm, rime from his fingers to the ice). A snowed farmyard by moonlight. The well has brimmed over and the foe stands drenched beside it, one hand out for him -> he bends across the well from the other side and sets his palm on its water -> the ice runs over the kerb and up the foe in one crust, arm and all, and has reached its eyes.
// Anchor: the shell of ice. Layers: yard -> foe -> well -> shell over the foe's body and arm, blocks at its foot -> him, his hand on the ice -> frost under the hand.
const X = require('../parts_el19'), { K, PV, M, E6, V3, hy, f, foe10, him7 } = X;
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => {
  const C = hy.card('el_deep_cold', { land: [760, 330], course: 'frost' }), L = [470, 96], lit = '#d8ecff'; X.yard19(C);
  const p = [778, 612], k = 1.2, un = (x, y) => [(x - p[0]) / k, (y - p[1]) / k + 45], F = foe10(C, null, [], { p, k, hd: 0.74, L, lit, eyes: 'wide', face: -1, head: 6, seed: 5, glow: 0.3, bend: [0, 0, -8, -28, -42], dy: [0, 0, 0, 2, 6] });
  F.front(un(716, 318), un(630, 352), un(540, 318), 'open'); F.eyes();
  const W = V3.frozenWell(C, [410, 440], 148, 96);
  V3.iceShell(C, [[470, 720, 608], [506, 640, 580], [516, 590, 520], [500, 572, 460], [452, 556, 434]], { seed: 9, cols: 4, crown: 10, cracks: 2, op: 0.95 });
  C.g('translate(668,352) rotate(-74)', C2 => V3.iceShell(C2, [[-44, 40, 10], [-42, 38, -46], [-34, 28, -78], [-28, 23, -98]], { seed: 12, cols: 4, crown: 16, cracks: 1 })); V3.hang(C, [[552, 352, 34, 11], [574, 362, 66, 15], [598, 370, 42, 12], [618, 378, 92, 17]]);
  V3.iceShell(C, [[540, 970, 610], [606, 920, 566], [634, 900, 500], [630, 892, 430], [622, 886, 360], [618, 870, 300], [634, 842, 262]], { seed: 6, cols: 6, crown: 34 });
  for (const [x, y, a, l, w, s] of [[612, 600, -112, 84, 40, 3], [650, 606, -98, 58, 34, 5], [930, 602, -66, 92, 44, 8], [886, 608, -82, 60, 36, 9], [566, 606, -106, 40, 26, 11]]) M.chunk(C, [x, y], a, l, w, { seed: s });
  const R = him7(C, null, [], { torso: 38, head: -12 }, { p: [178, 600], k: 0.98, course: 'frost', hipY: 280, legs: { n: -70, f: 62 }, lit: { rim: '#c8ecfa' } }, { n: { to: [394, 408], open: true, bend: 1, len: 1.2, wrist: 24, spread: 0.5, curl: 0.05 }, f: { to: [330, 414], open: true, bend: 1, len: 1.2, wrist: 20, spread: 0.4 } });
  R.shadow(178, 602, 160); R.draw(); R.eye(); R.veins('n');
  X.rimeRun19(C, [[418, 428], [448, 428], [478, 436], [512, 446]], [7, 11, 16, 20]); PV.halo(C, [420, 420], 80, 0.7, '#e8f8ff'); R.top('n', ['hand']);
  return C.svg();
});
