'use strict';
// Gleaning. Evening on a reaped field where three foes lie: bent like a gleaner he plucks the stalks that have grown out of them, their ears fire, frost and lightning, and lays them to the glowing sheaf on his arm.
// Anchor: the stalk in his fist over the nearest foe. Layers: field -> far foes, their ears -> near foe -> him -> sheaf, near hand -> plucked stalk, far hand.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), B4 = require('../parts_bm4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_gather_the_inks', { land: [420, 430] }); C6.stubbleEve(C, {}); const rim = '#ffc878';
  const ears = (list, w) => list.forEach(([a, b, c, k], i) => C6.courseEar(C, a, b, c, w, { bend: k || 0.05, seed: i + 5 }));
  B4.fallenCloak(C, [560, 402], 96, 46, -1, { rim }); ears([[[530, 376], [518, 296], 'lightning'], [[562, 366], [570, 280], 'lightning', -0.05], [[598, 376], [616, 306], 'lightning', -0.08]], 7);
  B4.fallenCloak(C, [180, 446], 140, 64, 1, { rim }); ears([[[130, 402], [104, 286], 'frost'], [[178, 392], [178, 262], 'frost', -0.04], [[224, 404], [250, 298], 'frost', -0.08]], 10);
  B4.fallenCloak(C, [410, 584], 226, 104, 1, { rim, seed: 5 });
  return C.svg(); };
