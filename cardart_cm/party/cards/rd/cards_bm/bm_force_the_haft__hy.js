'use strict';
// Force the Haft (bm-c, 2026-12-22). The floor of a quarry at dusk. The butt is set in the ground behind him and both fists are under the haft -> a war hammer has come down on it with a foe's whole weight -> the ash bows like a longbow and does not break; his boots have ploughed two furrows back through the grit.
// Anchor: the hammer on the bent haft. Light: the sky's last band, right. Layers: quarry, grit -> furrows -> foe -> him, bent bill, fists -> hammer -> chips, dust.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), A3 = require('../parts_al3'), O3 = require('../parts_or3'), D4 = require('../parts_du4'), { hy } = K;
module.exports = () => { const C = hy.card('bm_force_the_haft', { land: [600, 160] }), lit = '#ffc894', L = [760, 260]; B2.quarryFloor(C, {}); B2.grit(C, 470);
  const F = { L, lit, glow: 0.12, rimW: 4, shadow: false }, M0 = B2.F0(C, F); BM.shade(C, 330, 590, 200); BM.shade(C, 1000, 592, 130);
  B2.furrow(C, [640, 548], [286, 556], 40, { seed: 3 }); B2.furrow(C, [830, 590], [518, 588], 46, { seed: 6 });
  BM.foeLeg(C, M0, [1002, 446], [968, 514], [932, 574], 176, 0.92); BM.foeLeg(C, M0, [1042, 446], [1062, 514], [1084, 580], 120, 0.92);
  B2.backArm(C, [950, 320], [916, 200], [834, 126], 0.92, '#c89868', 163); const M = Y.foe(C, [[1032, 506], [1026, 430], [1006, 360], [974, 304], [942, 274]], 0.92, -1, { ...F, eyes: 'open', seed: 5, head: 4, w: [92, 94, 92, 84, 42] });
  const b = B2.bowBill(C, [[96, 560], [190, 452], [308, 350], [432, 286], [560, 268]], { side: 1, k: 0.95, hk: 1.4, a: 6 });
  const P = BM.man(C, { at: [316, 392], scale: 0.88, pose: { torso: 16, head: 0 }, feet: { n: [214, 556], f: [444, 572] }, bill: b, n: b.haft(0.5), f: b.haft(0.82), gripA: { n: b.aAt(0.5), f: b.aAt(0.82) }, lit, dx: 5, noBill: true, el: { n: 1 } }); P.put(); b.put(); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']);
  O3.longHammer(C, [986, 80], [566, 206], 60, { sd: -1 }); M.arm([1000, 330], [1068, 222], [944, 93], null); M.grip([944, 93], 163); M.grip([834, 126], 163);
  BM.shards(C, [[620, 250, 18, -40], [500, 226, 20, 200], [528, 196, 14, 240], [640, 214, 12, -20]], 'wood'); BM.knock(C, [560, 262], 30, { dir: -100, spread: 170, n: 12 });
  return C.svg(); };
