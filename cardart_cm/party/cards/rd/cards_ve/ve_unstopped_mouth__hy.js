'use strict';
// Endless Flagon. In a wall niche over a cellar stair a stone flagon lies on its side and pours and pours: over the sill, down step after step, and round the knees of two foes in the flooded cellar.
// Anchor: the flagon and its stream. Layers: brick, casks, niche, stair -> water on the stair -> pool -> foes -> pool over their legs, white water -> flagon -> stream.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), H = require('../parts_ve11'), X = require('../parts_fxb'), { hy, INK } = K;
module.exports = () => { const C = hy.card('ve_unstopped_mouth', { land: [560, 420] }), lit = '#ffd890'; const S0 = H.cellarStair(C, {});
  const pool = H.S([[742, 508], [900, 504], [1140, 508], [1140, 660], [-30, 660], [-30, 598], [300, 592], [560, 598], [640, 606], [676, 560], [716, 520]], true, 0.3);
  const fill = () => H.floodPool(C, pool, 504, 612, {}); fill(); H.cascade(C, S0, { from: 414 });
  F9.surge(C, [690, 578], 60, 26, -1, { seed: 4 });
  const L0 = [600, 240], FO = [[782, 640, 440, -1, 5, 528], [966, 660, 464, -1, 8, 546]];
  FO.forEach(([x, y, h, fc, sd, wl], i) => { const F = B.foe(C, [x, y], h, fc, { bend: i ? [0, -10, 6, 26, 44] : [0, -14, -4, 12, 18], head: i ? 16 : 6, L: L0, lit, eyes: 'wide', seed: sd, far: null, shadow: false });
    if (i) { F.sword(F.sh(-1), [1080, 372], [1094, 298], -82, 132, 12); V.foeArm(C, F, F.sh(1), [902, 392], [884, 444], { open: 122, curl: 0.25 }, 0.84); }
    else { F.sword(F.sh(1), [714, 340], [690, 400], 168, 104, 11); }
    V.clipIn(C, `M${x - 150},${wl}Q${x},${wl + 16} ${x + 150},${wl}V660H${x - 150}Z`, fill); H.shade(C, x, wl + 14, 74, 7, 0.5); F9.surge(C, [x - 8, wl + 12], 66, 30, -1, { seed: sd }); F9.surge(C, [x + 58, wl + 14], 30, 13, 1, { seed: sd + 3 }); });
  // the flagon
  V.shade(C, 232, 268, 170, 9, 0.7); C.g('translate(216,176) rotate(99)', C2 => H.stoneFlagon(C2));
  H.pourStream(C, [[336, 194], [380, 204], [412, 242], [424, 304], [428, 376]], [25, 28, 32, 36, 46], { seed: 5 });
  F9.surge(C, [424, 388], 48, 26, 1, { seed: 6 }); F9.surge(C, [404, 392], 40, 20, -1, { seed: 9 });
  return C.svg(); };
