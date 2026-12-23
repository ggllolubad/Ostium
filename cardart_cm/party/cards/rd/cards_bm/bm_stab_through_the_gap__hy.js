'use strict';
// Stab Through the Gap (bm-c, 2026-12-22). Dark, one torch. A foe has shut itself up behind an iron shield and a great helm: from here it is a wall -> between the shield's rim and the helm there is a gap no wider than two fingers -> the bill's long spike comes in from the right and goes straight through it.
// Anchor: the spike in the gap. Light: the torch, right of the helm. Layers: dark, torch -> foe's cloak -> bill -> helm over, shield over the spike's end -> blood -> his fist and arm at the right.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), X1 = require('../parts_fix1'), { hy } = K;
module.exports = () => { const C = hy.card('bm_stab_through_the_gap', { land: [420, 250] }), lit = '#ffb860', L = [760, 90]; B2.torchDark(C, [738, 92]);
  X1.hoodBehind(C, [352, 172], 142, 356, { lit });
  const b = BM.bill(C, [1560, 200], [446, 316], { side: 1, k: 1.62, hk: 1.12 });
  B2.greatHelm(C, [356, 186], 0.84, 3, { lit }); B2.wallShield(C, [330, 606], 322, 262, { lit }); b.put(); B2.longSpike(C, b, 266, 244); BM.wound(C, b.at(244, 0), b.u, 1.25, { runs: [[-6, 40, 8], [9, 84, 10]] }); BM.flecks(C, b.at(236, 4), 20, 90, 6, { spread: 80 });
  BM.freeArm(C, [1250, 700], [1000, 560], b.haft(0.78), b.a, 1.85, { lit, mir: -1, dx: 6 }); return C.svg(); };
