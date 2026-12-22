'use strict';
// Drag Down (bm-d, 2026-12-22). The aisle of a stable by night. Two foes stood between him and the third -> the hook has gone over them and under the leather strap that crosses the third one's back -> he hauls: it comes over the heads of the two in front, feet trailing.
// Anchor: the strap drawn out to the hook. Light: the lantern, above. Layers: stable -> bill -> dragged foe, strap, horn -> the two that duck -> him -> straw.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), A = require('../parts_al'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), V2 = require('../parts_vs2'), { hy, f } = K;
module.exports = () => { const C = hy.card('bm_drag_down', { land: [420, 120] }), lit = '#ffcf88', L = [520, 70]; require('../parts_hx2').stable(C, { fy: 500 });
  const F = { L, lit, glow: 0.12, rimW: 4, shadow: false }, M0 = B2.F0(C, F); BM.shade(C, 930, 598, 170); BM.shade(C, 470, 600, 110); BM.shade(C, 660, 602, 110);
  const b = BM.bill(C, [1100, 236], [330, 116], { side: -1, k: 0.98, hk: 1.45 }), h = b.heel; b.put();
  BM.foeLeg(C, M0, [170, 330], [120, 400], [60, 446], 150, 0.82); BM.foeLeg(C, M0, [196, 344], [160, 420], [118, 484], 140, 0.82);
  const M = Y.foe(C, [[156, 356], [206, 306], [272, 262], [342, 238], [392, 246]], 0.84, 1, { ...F, eyes: 'wide', seed: 5, head: 18, w: [64, 82, 90, 84, 42] }); B2.tails(C, M, [116, 316], [186, 392], 146, 96, { n: 5, seed: 5, bend: 0.3 }); BM.beltPulled(C, [250, 330], [330, 196], [h[0], h[1] - 4], 19, { col: '#8a5a34' }); b.over(BM.HORN); M.arm([330, 290], [330, 372], [280, 420], 'fist');
  { const M = Y.foe(C, [[452, 606], [448, 560], [446, 516], [462, 480], [488, 462]], 0.76, 1, { ...F, eyes: 'wide', seed: 8, head: 20 }); M.sword([458, 500], [470, 570], [540, 566], -20, 110, 10); }
  { const M = Y.foe(C, [[668, 612], [676, 560], [676, 510], [658, 466], [630, 444]], 0.8, -1, { ...F, eyes: 'slit', seed: 9, head: 16 }); M.arm([650, 480], [720, 408], [648, 366], 'fist'); }
  const P = BM.man(C, { at: [936, 386], scale: 0.88, mirror: true, pose: { torso: -14, head: 8 }, feet: { n: [1052, 560], f: [806, 572] }, bill: b, n: 0.12, f: 0.6, lit, dx: 5, noBill: true, el: { n: 1 } }); P.putWith(b); return C.svg(); };
