'use strict';
// Mother's Place. In an old kitchen the table is laid for one at its head, where the carved chair stands empty with her shawl over its back; before the plate stand six small bowls, five alight, each with its own course, and he is just lighting the sixth.
// Anchor: the empty chair with the shawl. Layers: kitchen -> chair, shawl -> him -> table -> place setting -> bowls, flames -> his hand with the taper.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), EL = require('../parts_el2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), D = require('../parts_ve7'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_mothers_place', { land: [660, 420] }), lit = '#ffd08a'; D.oldKitchen(C, {});
  PV.halo(C, [680, 300], 380, 0.55, '#ffc070'); D.carvedChair(C, [690, 424], 1.02);
  D.woolShawl(C, [[610, 88], [664, 72], [722, 74], [786, 92], [806, 130], [812, 220], [820, 300], [770, 306], [752, 232], [742, 172], [690, 158], [640, 166], [618, 214], [600, 226], [584, 200], [592, 128]], [[770, 304], [796, 308], [820, 300]], { ribs: [[[770, 92], [786, 180], [796, 300]], [[746, 90], [762, 170], [776, 300]], [[700, 78], [704, 120], [700, 156]], [[650, 82], [640, 126], [640, 164]], [[616, 100], [606, 160], [602, 222]]] });
  const R = M.monk(C, { torso: 14, head: 10 }, { at: [246, 482], scale: 1.05, lit: { dx: 7, rim: lit } }, { n: { to: [452, 432], grip: 158, bend: 1, drop: 34 }, f: { to: [414, 474], flat: true, point: 12, flip: true, bend: 1, drop: 26 } });
  PV.halo(C, [280, 300], 280, 0.35, '#ffc070'); V.bright(C, 1.16, () => R.draw(), [1.05, 1, 0.92]);
  const T = D.clothTop(C, [430, 958, 424], [250, 1190, 620]);
  return C.svg(); };
