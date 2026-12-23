'use strict';
// Stab Through the Gap (bm-c, 2026-12-22). Dark, one torch. A foe has shut itself up behind a kite shield and a sallet with its bevor up: from here it is a wall -> between the shield's rim and the bevor a hand of mailed neck shows -> the bill's long spike comes in from the right and goes straight into the neck; the blood gathers on the rim and spills over.
// Anchor: the spike in the gap. Light: the torch, right of the helm. Layers: dark, torch -> foe's cloak -> bill -> helm over, shield over the spike's end -> blood -> his fist and arm at the right.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), X = require('../parts_x1'), X1 = require('../parts_fix1'), W7 = require('../parts_bw7'), { hy } = K;
module.exports = () => { const C = hy.card('bm_stab_through_the_gap', { land: [420, 250] }), lit = '#ffb860', L = [760, 90]; B2.torchDark(C, [738, 92]);
  X1.hoodBehind(C, [322, 166], 145, 370, { lit, dn: 130 }); X1.mailNeck(C, 262, 392, 232, 392, lit);
  BM.litUp(C, () => W7.sallet(C, [336, 146], 1.12, 1, 1, { lit, knock: [2, -20, 0] }), { k: 0.62, dx: -5, dy: 4, rim: lit }); C.raw('<ellipse cx="326" cy="290" rx="76" ry="14" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const b = BM.bill(C, [1560, 200], [446, 316], { side: 1, k: 1.62, hk: 1.12 }), w = b.at(256, 0);
  X1.stab(C, w, b.u, 1.5, { runs: [[-6, 34, 5], [4, 42, 7], [13, 26, 4]] }); b.put(); B2.longSpike(C, b, 266, 256); BM.flecks(C, [w[0] + 34, w[1] + 14], 40, 70, 5, { spread: 60 });
  BM.kite(C, [318, 376], [318, 1040], 292, { col: '#3e1c18', col2: '#8a6c3c', lite: lit }); X1.rimPool(C, [[330, 362], [372, 364], [414, 368], [452, 374]], 13, [[0.16, 66, 5], [0.48, 168, 8], [0.7, 96, 6], [0.88, 38, 4.5]]);
  BM.freeArm(C, [1400, 640], [1190, 560], b.haft(0.66), b.a, 1.85, { lit, mir: -1, dx: 6, far: true }); BM.freeArm(C, [1250, 700], [1000, 560], b.haft(0.78), b.a, 1.85, { lit, mir: -1, dx: 6 }); return C.svg(); };
