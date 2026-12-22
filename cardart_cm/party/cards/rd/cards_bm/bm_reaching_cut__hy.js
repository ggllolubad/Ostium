'use strict';
// Reaching Cut (bm-c, 2026-12-22). A colonnade over a garden. Three foes, one behind the other: the third thought itself safe -> he reaches the bill's full length past the first, who shrinks down out of its way -> the hook has a fistful of the third one's cloak and hauls: it comes sliding forward between the other two.
// Anchor: the hook and the cloth drawn to it. Light: low sun through the columns, right. Layers: colonnade -> third... the last foe -> bill, the hooked foe, cloth, horn -> crouching foe -> him.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), E6 = require('../parts_el6'), D4 = require('../parts_du4'), { hy } = K;
module.exports = () => { const C = hy.card('bm_reaching_cut', { land: [930, 210] }), lit = '#ffe4b4', L = [900, 200]; E6.stoa(C, {}); B2.gardenBed(C, [[938, 458], [1130, 458], [1130, 620], [1078, 620]]);
  const F = { L, lit, glow: 0.12, rimW: 4, shadow: false }, M0 = B2.F0(C, F); BM.shade(C, 200, 594, 180); BM.shade(C, 520, 600, 100); BM.shade(C, 770, 590, 120); BM.shade(C, 1066, 534, 70);
  { const M = Y.foe(C, [[1080, 520], [1082, 444], [1082, 374], [1080, 316], [1076, 284]], 0.56, -1, { ...F, eyes: 'open', seed: 9, head: 4 }); M.sword([1096, 316], [1104, 390], [1056, 372], -104, 112, 9); }
  const b = BM.bill(C, [56, 232], [838, 296], { side: 1, k: 0.96, hk: 1.45 }), h = b.heel; b.put();
  BM.foeLeg(C, M0, [900, 480], [950, 532], [1006, 572], 146, 0.8); BM.foeLeg(C, M0, [880, 484], [836, 536], [806, 584], 160, 0.84);
  const M = Y.foe(C, [[912, 520], [904, 436], [892, 356], [868, 290], [846, 254]], 0.84, -1, { ...F, eyes: 'wide', seed: 5, head: -4, w: [82, 88, 90, 84, 42], wind: 0.3 }); M.axe([900, 316], [894, 412], [816, 444], 164, 58, 48, -1, 44);
  BM.clothPeak(C, M, [838, 314], [852, 392], h, { w: 17, hang: 54, rim: '#ffe4b4' }); b.over(BM.HORN);
  { const M = Y.foe(C, [[492, 606], [500, 558], [508, 516], [528, 482], [554, 466]], 0.72, 1, { ...F, eyes: 'slit', seed: 8, head: 22 }); M.arm([530, 502], [512, 566], [588, 580], 'fist'); W.sword(C, [700, 588], [614, 604], { w: 10 }); }
  const P = BM.man(C, { at: [204, 382], scale: 0.86, pose: { torso: -13, head: 10 }, feet: { n: [84, 562], f: [346, 562] }, bill: b, n: 0.13, f: 0.6, lit, dx: 5, noBill: true, el: { n: 1 } }); P.putWith(b);
  return C.svg(); };
