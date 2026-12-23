'use strict';
// Drag Over the Rocks (bm-j, 2026-12-22). A mountain side of broken stone. A foe has gone down on its shield up the slope -> from below he has the hook on the shield's lower rim and leans back -> shield and foe come down the scree to him feet first, half riding, half scraping, one hand clawing for a hold -> iron grinds on stone in sparks, loose rocks roll ahead of it.
// Anchor: the sparks under the shield. Light: the sun, upper left. Layers: peaks, scree -> track -> foe -> bill -> shield, sparks -> legs -> him -> rolling stones.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), B4 = require('../parts_bm4'), B6 = require('../parts_bm6'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_drag_over_the_rocks', { land: [620, 420] }), lit = '#fff2cc', L = [300, 110], G = B6.scree(C, {}); const F = { L, lit, glow: 0.1, rimW: 4.6, shadow: false }, M0 = B2.F0(C, F);
  B2.skid(C, [1120, 262], [760, 430], 70, { bits: 'stone', seed: 3 }); BM.shade(C, 170, 566, 140);
  const a = -23, sh = [694, 424], Q = B2.FR(sh, a); C.raw(`<ellipse cx="${sh[0]}" cy="${sh[1] + 26}" rx="170" ry="34" fill="#000" opacity="0.6" transform="rotate(${a} ${sh[0]} ${sh[1]})" filter="url(#soft)"/>`);
  { const h = B2.backArm(C, [872, 268], [960, 206], [1010, 262], 0.96, '#d8c49c', 40); h.fist(); }
  
  const b = B6.billAt(C, [14, 170], [540, 484], { side: 1, k: 0.86, hk: 1.5 }); b.put();
  B6.flatShield(C, sh, 176, 56, a, {}); b.over([[100, 30], [118, 12], [205, 12], [210, 95], [100, 95]]);
  BM.foeLeg(C, M0, [742, 346], [678, 296], [622, 352], 205, 0.9); BM.foeLeg(C, M0, [752, 372], [676, 344], [604, 398], 200, 0.94); const M = Y.foe(C, [[676, 356], [736, 356], [800, 330], [850, 280], [878, 230]], 0.94, -1, { ...F, eyes: 'wide', seed: 5, head: 18, w: [44, 66, 84, 80, 42] }); M.arm([846, 306], [778, 250], [716, 214], null); W.battleAxe(C, [738, 262], [676, 126], { sd: -1, W: 48 }); M.grip([716, 214], -115);
  const P = BM.man(C, { at: [178, 366], scale: 0.84, pose: { torso: -18, head: 14 }, feet: { n: [80, 560], f: [296, 540] }, bill: b, n: 0.14, f: 0.46, lit, dx: 5, noBill: true, el: { n: 1 } }); P.put(); B6.clipX(C, -20, 400, () => b.put()); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']);
  B6.gritSparks(C, Q(-60, 70), 190, 60, 250, 52, { seed: 5 }); B6.gritSparks(C, Q(90, 64), 175, 70, 170, 28, { seed: 8 });
  for (const [x, y, w, h, t, s] of [[520, 520, 62, 44, 12, 4], [452, 486, 40, 30, -20, 7], [590, 560, 80, 54, -8, 9], [410, 560, 50, 38, 30, 12], [660, 520, 46, 34, 16, 18]]) B6.stoneAt(C, [x, y], w, h, t, { seed: s, col: '#a0968a' }); void G; return C.svg(); };
