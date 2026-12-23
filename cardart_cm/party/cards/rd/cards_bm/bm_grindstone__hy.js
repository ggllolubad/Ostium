'use strict';
// Grindstone (bm-h, 2026-12-22). A grinder's shed, open on a stream, morning. He has the treadle under his foot and the big stone turning -> both fists hold the haft level at his chest and lay the blade's edge down on the top of the wheel -> a low fan of sparks is thrown off, away from him, out toward the water.
// Anchor: the edge on the stone, the sparks. Light: outside, left. Layers: shed, stream -> stone, treadle -> him -> bill -> sparks.
const K = require('../r2kit'), BM = require('../parts_bm'), B4 = require('../parts_bm4'), PV = require('../parts_pv'), { hy } = K;
module.exports = () => { const C = hy.card('bm_grindstone', { land: [400, 290] }), lit = '#fff2cc'; B4.grindShed(C, {}); const c = [416, 432], R = 122;
  BM.shade(C, 820, 590, 190); B4.treadleStone(C, c, R, 582, { t: [640, 556] });
  const b = BM.bill(C, [1086, 232], [276, 262], { side: -1, k: 0.98, hk: 1.6 }), P = BM.man(C, { at: [816, 378], scale: 0.94, mirror: true, pose: { torso: 10, head: 14 }, feet: { n: [900, 584], f: [680, 540] }, bill: b, n: 0.24, f: 0.68, lit, dx: -5, noBill: true, el: { n: 1, f: 1 } }); P.putWith(b);
  const e = [c[0] - 6, c[1] - R + 2]; B4.sparkFan(C, e, 168, 58, 400, 70, { seed: 5 }); return C.svg(); };
