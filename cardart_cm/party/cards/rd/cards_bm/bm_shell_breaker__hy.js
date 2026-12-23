'use strict';
// Shell Breaker (bm-h, 2026-12-22). From behind the foe's own shield. It is dark in here, its arm is through the straps, it thinks it is safe -> the beak of the bill comes through the boards from the other side, straight at us: planks torn open round it and bent inward, the light of the fire outside in every joint.
// Anchor: the beak and the torn boards. Light: behind the shield. Layers: light -> planks -> blade seen through the hole -> flaps -> beak -> arm, straps -> chips.
const K = require('../r2kit'), BM = require('../parts_bm'), B4 = require('../parts_bm4'), PV = require('../parts_pv'), X = require('../parts_x1'), { hy } = K;
module.exports = () => { const C = hy.card('bm_shell_breaker', { land: [600, 240] }), p = [610, 236]; B4.boardRound(C, [600, 322], 462, () => B4.shieldInside(C, p, { R: 142, a: -7, behind: () => B4.socketBehind(C, p) }));
  for (const [a, b, t, w, sd] of [[[486, 160], [498, 250], [336, 166], 20, 4], [[736, 104], [768, 196], [902, 88], 22, 5], [[500, 306], [540, 366], [440, 410], 14, 6]]) B4.tornFlap(C, a, b, t, { seed: sd, w });
  B4.beakSpike(C, [628, 214], 52, [548, 486]);
  for (const [x0, y0, x1, y1] of [[250, 400, 262, 640], [900, 372, 916, 640]]) { X.line(C, [[x0 - 4, y0], [(x0 + x1) / 2 - 24, (y0 + y1) / 2], [x1, y1]], 60, '#0a0504'); X.line(C, [[x0 - 4, y0], [(x0 + x1) / 2 - 24, (y0 + y1) / 2], [x1, y1]], 48, '#5a3620'); }
  PV.sleeve(C, [-80, 660], [240, 584], [872, 548], 2.3, { col: '#0a0707', rim: '#e8a860', op: 0.9, hand: null, drop: 0, lw: 5 }); PV.gripFist(C, [896, 546], [0.16, 1], 2.4, { col: '#0c0908', rim: '#e8a860', op: 0.9 });
  { const x = 258, y = 520, h = 138; X.body(C, K.smooth([[x - 36, y - h * 0.62], [x + 34, y - h * 0.66], [x + 46, y], [x + 40, y + h], [x - 34, y + h], [x - 40, y]], true, 0.6), { col: '#7a4a2a', dark: '#1c0e06', lite: '#ffc880', w: 6, r: 14 }); }
  BM.shards(C, [[410, 270, 30, 20], [800, 40, 26, 60], [430, 60, 22, 130], [880, 230, 24, 90], [700, 440, 22, 40], [320, 330, 16, 200]], 'wood'); return C.svg(); };
