'use strict';
// Gaff Wound (bm-e, 2026-12-22). A slaughter yard at dusk, wet setts, a fire in the shed. The hook was in a foe's shoulder -> he has wrenched it back and it has torn free: cloth and flesh have come away with it -> one ragged hole in the shoulder, the blood pulled out in an arc from there to the hook; the foe twists round the wound, its axe slipping.
// Anchor: the arc between wound and hook. Light: the fire, left. Layers: yard -> foe, wound -> arc -> bill -> him.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_gaff_wound', { land: [760, 300] }), lit = '#ffd090', L = [560, 220]; C.raw('<g transform="translate(1160,-10) scale(-1.06,1.06)">'); require('../parts_pv3').forgeYard(C, {}); C.raw('</g>'); B3.tint(C, '#0c1018', 0.2); PV.halo(C, [640, 300], 420, 0.5, '#ffc890');
  const F = { L, lit, glow: 0.13, rimW: 5, shadow: false };
  { const h = B2.backArm(C, [950, 440], [1052, 436], [1032, 300], 1.2, '#d8a468', -96); W.battleAxe(C, [1040, 366], [1012, 96], { sd: -1, W: 66 }); h.fist(); }
  const M = Y.foe(C, [[890, 860], [912, 690], [926, 540], [898, 420], [856, 342]], 1.2, -1, { ...F, eyes: 'wide', seed: 5, head: -24 });
  B3.ripped(C, [[806, 400], [840, 436], [868, 474], [884, 532]], 38, [[-14, 80, 12], [14, 160, 17], [38, 70, 9]], '#ffd090', { seed: 6 }); M.arm([930, 490], [872, 610], [792, 560], 'open', true);
  B3.goreArc(C, [[836, 440], [752, 404], [664, 322], [562, 218]], 62, { seed: 9 });
  const b = BM.bill(C, [54, 508], [640, 118], { side: 1, k: 1.12, hk: 1.45 });
  const P = BM.man(C, { at: [196, 640], scale: 1.22, pose: { torso: -16, head: 12 }, bill: b, n: 0.26, f: 0.72, lit, dx: 5, noBill: true, el: { n: 1 }, bright: 1.15 }); P.putWith(b); BM.bleedDown(C, [[b.heel[0] - 14, b.heel[1] - 4], [b.heel[0] + 20, b.heel[1] + 4]], [[-8, 40, 7], [10, 64, 8]]); return C.svg(); };
