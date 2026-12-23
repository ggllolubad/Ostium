'use strict';
// Bill and Hook (bm-b, 2026-12-22). The lists on a windy day. A foe came on behind a tall kite shield -> he has reached over it, set the hook on the shield's top rim and leaned back -> rim, shield and arm are wrenched down toward him -> behind it the foe pitches forward on its toes, bare.
// Anchor: the hook on the rim. Light: high, left. Layers: lists -> foe's legs, foe -> bill -> shield -> horn in front of the rim, fingers -> him.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), T = require('../parts_tu'), D3 = require('../parts_du3'), D4 = require('../parts_du4'), O3 = require('../parts_or3'), W3 = require('../parts_bw3'), { hy, f } = K;
module.exports = () => { const C = hy.card('bm_bill_and_hook', { land: [420, 90] }), lit = '#fff4d0', L = [420, 60]; D3.lists(C);
  BM.shade(C, 230, 590, 170); BM.shade(C, 860, 592, 150); const F = { L, lit, glow: 0.1, rimW: 4, shadow: false }, M0 = PV.cloak(C, { spine: [[-300, 0], [-300, 10], [-300, 20], [-300, 30], [-300, 40]], k: 0.1, ...F });
  BM.foeLeg(C, M0, [998, 430], [1024, 504], [1070, 566], 128, 0.84); BM.foeLeg(C, M0, [942, 430], [918, 512], [944, 566], 140, 0.86);
  const b = BM.bill(C, [48, 196], [736, 330], { side: 1, k: 0.98, hk: 1.5 }), h = b.heel;
  const M = Y.foe(C, [[1004, 470], [980, 400], [938, 326], [880, 264], [830, 226]], 0.9, -1, { ...F, eyes: 'wide', seed: 5, head: 10, wind: 0.5, w: [92, 92, 88, 82, 42] }); M.sword([930, 320], [1020, 290], [1062, 206], -72, 150, 12);
  b.put(); M.arm([866, 330], [800, 440], [700, 460], null); BM.kite(C, [h[0] + 40, h[1] + 14], [742, 590], 92, { seed: 5 });
  const P = BM.man(C, { at: [226, 372], scale: 0.88, pose: { torso: -14, head: 8 }, feet: { n: [92, 556], f: [360, 556] }, bill: b, n: 0.14, f: 0.56, lit, noBill: true, el: { n: 1 } }); P.put(); C.def('<clipPath id="bh"><path d="M-20,-20H470V640H-20Z"/></clipPath>'); C.raw('<g clip-path="url(#bh)">'); b.put(); C.raw('</g>'); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']); return C.svg(); };
