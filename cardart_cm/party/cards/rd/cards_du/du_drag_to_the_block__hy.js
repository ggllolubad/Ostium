'use strict';
// Headsman's Block (2026-12-22, second staging). A scaffold over the roofs at first light. Near us, big, the block with the axe in it -> beyond it the duelist walks forward behind a level sword -> the foe gives way before the point, step by step,
// arms out for balance, and has just looked round over its shoulder and seen what it is backing into. Nobody touches anybody. Anchor: the block. Layers: town, rail, boards -> him, sword -> foe -> axe, block.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), U = require('../parts_du2'), X = require('../parts_x1'), F3 = require('../parts_fix3'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_drag_to_the_block', { land: [560, 300] }), L = [620, 200], lit = '#ffdcb4', g = [836, 262]; F6.plainScaffold(C);
  const o = { at: [964, 336], scale: 0.94, mirror: true, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [868, 1050], 594); const R = U.fit(C, 'duelist', { torso: 10, head: 2, cape: 16, sash: 8 }, o, { n: g, f: [1010, 330], feet: { n: [872, 566], f: [1050, 558] } }); F6.him(C, R, { dx: 6, dy: 3, rim: '#ffdcb4' }); F6.rapierIn(C, R, g, 180, 214, { k: 1.1, kh: 0.98 });
  const M = Y.foe(C, [[560, 566], [552, 470], [534, 368], [504, 276], [474, 222]], 0.84, -1, { head: 12, L, lit, eyes: 'wide', seed: 5, glow: 0.14, rimW: 4 }); F3.toes(C, 556, 574, 0.84, -1, M);
  M.arm([466, 312], [392, 350], [342, 286], 'open'); M.arm([548, 318], [604, 384], [662, 348], 'open', true);
  // the block, near us, with the axe standing in it
  F6.oakBlock(C, [226, 462], 176, 170, { e: 0.25, edge: [[[140, 474], [66, 482], 5], [[216, 472], [300, 452], 5]] }); W.battleAxe(C, [20, 236], [212, 392], { sd: 1, W: 88, lit: '#fff4e4' }); X.line(C, [[118, 470], [150, 475], [200, 470]], 6, '#1c0f08');
  return C.svg();
};
