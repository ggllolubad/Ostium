'use strict';
// Freeze (redraw 2026-12-22). A snowed farmyard by moonlight. The well has brimmed over and the foe stands drenched beside it, one hand out for him -> he bends across the well from the other side and sets his palm on its water -> the ice runs over the kerb and up the foe in one crust, arm and all, and has reached its eyes.
// Anchor: the shell of ice. Layers: yard -> foe -> well -> shell over the foe's body and arm, blocks at its foot -> him, his hand on the ice -> frost under the hand.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_el2'), E6 = require('../parts_el6'), S2 = require('../surf'), Y = require('../parts_x2'), V = require('../parts_ve3'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('el_deep_cold', { land: [760, 330], course: 'frost' }), L = [470, 96], lit = '#d8ecff'; V.wellYard(C, {});
  const F = Y.foe(C, [[776, 604], [778, 500], [770, 402], [750, 312], [730, 242]], 1.06, -1, { L, lit, eyes: 'wide', seed: 5, head: 6, rimW: 4, glow: 0.2 });
  F.arm([716, 318], [630, 352], [540, 318], 'open');
  const W = V.frozenWell(C, [410, 440], 148, 96);
  V.iceShell(C, [[470, 720, 608], [506, 640, 580], [516, 590, 520], [500, 572, 460], [452, 556, 434]], { seed: 9, cols: 4, crown: 10, cracks: 2, op: 0.95 });
  C.g('translate(668,352) rotate(-74)', C2 => V.iceShell(C2, [[-44, 40, 10], [-42, 38, -46], [-36, 30, -96], [-30, 24, -132]], { seed: 12, cols: 4, crown: 26, cracks: 1 })); V.hang(C, [[552, 352, 34, 11], [574, 362, 66, 15], [598, 370, 42, 12], [618, 378, 92, 17]]);
  V.iceShell(C, [[540, 970, 610], [606, 920, 566], [634, 900, 500], [630, 892, 430], [622, 886, 360], [618, 870, 300], [634, 842, 262]], { seed: 6, cols: 6, crown: 46 });
  for (const [x, y, a, l, w, s] of [[612, 600, -112, 84, 40, 3], [650, 606, -98, 58, 34, 5], [930, 602, -66, 92, 44, 8], [886, 608, -82, 60, 36, 9], [566, 606, -106, 40, 26, 11]]) M.chunk(C, [x, y], a, l, w, { seed: s });
  const sc = 0.98, R = M.mage(C, { torso: 34, head: -8 }, { at: [172, 372], scale: sc, course: 'frost', legs: { n: { a: [120, 574] }, f: { a: [246, 570] } } }, { n: { to: [392, 414], open: true, bend: 1, len: 1.24, wrist: -34, spread: 0.5, curl: 0.05 }, f: { to: [330, 420], open: true, bend: 1, len: 1.3 } });
  R.shadow(190, 598, 150); R.draw(); R.eye(); R.veins('n');
  M.rime(C, [416, 432], 46, 13, { seed: 4, fr: 0 }); PV.halo(C, [410, 420], 80, 0.7, '#e8f8ff'); R.top('n', ['hand']);
  return C.svg();
};
