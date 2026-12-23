'use strict';
// Trip (bm-b, 2026-12-22). An inn's yard after rain, seen from the ground. The foe was running past -> behind it he has put the hook round its ankle and pulled -> it comes down full length toward us, both hands out to the wet setts -> its face is a hand from the puddle.
// Anchor: the falling foe, large; second: the ankle in the hook. Light: the inn's windows. Layers: yard -> him -> bill -> foe's leg -> horn over the ankle -> foe's body, arms -> splash.
const K = require('../r2kit'), LV = require('../parts_lvm'), F9 = require('../parts_fix9'), BM = require('../parts_bm'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), T = require('../parts_tu'), D3 = require('../parts_du3'), D4 = require('../parts_du4'), O3 = require('../parts_or3'), W3 = require('../parts_bw3'), { hy, f } = K;
module.exports = () => { const C = hy.card('bm_trip', { land: [610, 270] }), lit = '#ffd8a0', L = [620, 220]; BM.innYard(C, { p: [360, 566, 380, 46] });
  C.raw('<g transform="translate(-46,0)">');   // he stands whole in the frame, both fists on the haft
  BM.shade(C, 960, 598, 170); BM.shade(C, 500, 556, 270);
  // both stand on the same setts at one depth: his hat and its hood are of a size
  const b = BM.bill(C, [1112, 112], [706, 560], { side: -1, k: 1.0, hk: 1.5, beak: 3 }), an = b.at(73, -29), P = BM.man(C, { at: [968, 346], scale: 0.98, mirror: true, pose: { torso: -8, head: 14 }, feet: { n: [1072, 570], f: [858, 572] }, bill: b, n: 0.1, f: 0.82, lit, dx: -5, noBill: true, el: { n: -1, f: -1 } }); LV.putWith(C, P, b);
  const F = { L, lit, glow: 0.14, rimW: 4, shadow: false }, kf = 0.76, M0 = PV.cloak(C, { spine: [[-300, 0], [-300, 10], [-300, 20], [-300, 30], [-300, 40]], k: 0.1, ...F }), Z = q => q.map(([x, y]) => [552 + (x - 572) * 0.78, 424 + (y - 416) * 0.78]);
  // one boot kicked up free, the other on the beak: the beak goes behind the ankle and its point comes out above
  BM.foeLeg(C, M0, [528, 414], [616, 376], [664, 296], -14, 0.66); BM.foeLeg(C, M0, [530, 430], [an[0] - 104, an[1] - 8], an, 70, 0.66); b.over([[56, -4], [118, -4], [118, -130], [56, -130]]);
  const wn = [232, 566], M = Y.foe(C, [[556, 424], [500, 420], [444, 428], [384, 448], [336, 470]], kf, -1, { ...F, eyes: 'wide', seed: 5, head: -72, w: [56, 66, 78, 88, 46], hem: true, far: { el: [262, 498], wr: [142, 458], hand: 'open' } });
  // the robe rucked up over the thighs as it falls: it slides back in loose folds and hangs to the setts
  require('../parts_fix8').hemFall(C, M, Z([[508, 344], [556, 346], [598, 356], [630, 372]]), Z([[640, 392], [622, 404], [628, 428], [604, 436], [612, 466], [586, 470], [588, 498], [560, 494], [546, 512], [522, 496], [500, 478]]), [[[540, 356], [576, 392], [584, 440]], [[566, 356], [604, 384], [612, 410]], [[520, 380], [546, 430], [556, 474]], [[500, 410], [516, 450], [524, 482]]].map(Z));
  F9.handWater(C, wn, 1, 'under'); M.arm([410, 486], [352, 578], wn, 'open'); F9.handWater(C, wn, 1, 'over');
  W.sword(C, [166, 330], [76, 268], { w: 10 }); C.raw('</g>'); return C.svg(); };
