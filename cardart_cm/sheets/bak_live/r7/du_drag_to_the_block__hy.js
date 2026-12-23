'use strict';
// Headsman's Block (2026-12-22, second staging). A scaffold over the roofs at first light. Near us, big, the block with the axe in it -> beyond it the duelist walks forward behind a level sword -> the foe gives way before the point, step by step,
// arms out for balance, and has just looked round over its shoulder and seen what it is backing into. Nobody touches anybody. Anchor: the block. Layers: town, rail, boards -> him, sword -> foe -> axe, block.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_drag_to_the_block', { land: [560, 300] }), L = [620, 200], lit = '#ffdcb4', g = [836, 262]; X.scaffold(C);
  const o = { at: [964, 336], scale: 0.94, mirror: true, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [868, 1050], 594); const R = U.fit(C, 'duelist', { torso: 10, head: 2, cape: 16, sash: 8 }, o, { n: g, f: [1010, 330], feet: { n: [872, 566], f: [1050, 558] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#ffdcb4' }); U.rapier(C, g, 180, 214, { k: 1.05 }); R.top(['hand_n']);
  const M = PV.cloak(C, { spine: [[540, 566], [530, 480], [508, 396], [480, 324], [454, 276]], k: 0.86, face: -1, head: 14, L, lit, eyes: 'wide', seed: 5, glow: 0.14, wind: 0.2 }), S = (a, b, c) => PV.sleeve(C, a, b, c, 0.86, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 0, lw: 3 }); S([448, 336], [372, 372], [318, 316]); S([526, 344], [584, 404], [642, 372]);
  // the block, near us, with the axe standing in it
  { const e = [212, 392]; X.chopBlock(C, [226, 462], 176, 170, { e: 0.25 }); W.battleAxe(C, [20, 236], e, { sd: 1, W: 88, lit: '#fff4e4' }); X.line(C, [[112, 466], [150, 470], [196, 468]], 6, '#1c0f08'); X.line(C, [[116, 472], [152, 476], [194, 474]], 2.2, '#e8c090', 0.7); }
  return C.svg();
};
