'use strict';
// Mother's Place. In an old kitchen the table is laid for one at its head, where the carved chair stands empty with her shawl over its back; before the plate stand six small bowls, five alight, each with its own course, and he is just lighting the sixth.
// Anchor: the empty chair with the shawl. Layers: kitchen -> chair, shawl -> him -> table -> place setting -> bowls, flames -> his hand with the taper.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), EL = require('../parts_el2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), D = require('../parts_ve7'), { hy } = K, { lerp } = M;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => { const C = hy.card('ve_mothers_place', { land: [660, 420] }), lit = '#ffd08a'; D.oldKitchen(C, {});
  PV.halo(C, [680, 300], 380, 0.55, '#ffc070'); D.carvedChair(C, [690, 424], 1.02);
  D.woolShawl(C, [[610, 88], [664, 72], [722, 74], [786, 92], [806, 130], [812, 220], [820, 300], [770, 306], [752, 232], [742, 172], [690, 158], [640, 166], [618, 214], [600, 226], [584, 200], [592, 128]], [[770, 304], [796, 308], [820, 300]], { ribs: [[[770, 92], [786, 180], [796, 300]], [[746, 90], [762, 170], [776, 300]], [[700, 78], [704, 120], [700, 156]], [[650, 82], [640, 126], [640, 164]], [[616, 100], [606, 160], [602, 222]]] });
  const R = M.monk(C, { torso: 14, head: 10 }, { at: [246, 482], scale: 1.05, lit: { dx: 7, rim: lit } }, { n: { to: [424, 418], grip: 236, bend: 1, drop: 34 }, f: { to: [372, 486], open: true, view: 'back', point: 40, bend: 1, drop: 26 } });
  PV.halo(C, [280, 300], 280, 0.35, '#ffc070'); V.bright(C, 1.16, () => R.draw(), [1.05, 1, 0.92]);
  D.clothTop(C, [430, 958, 424], [250, 1190, 620]);
  // her place: a pewter plate with a knife and a spoon beside it, a cup, a round loaf
  B.dish(C, [694, 458], 78, { sq: 0.2 }); B.tableSpoon(C, [806, 478], [794, 448], 5, '#c8b890'); A.lathe(C, [858, 462], [[0, 16], [6, 18], [40, 21], [52, 24]], { e: 0.3, col: '#9a9a98', dark: '#2a2a2c', lite: '#f0ecdc', w: 4, top: 'open' });
  B.hunk(C, [694, 446], 30, -4);
  const X = [[494, 552], [594, 574], [700, 582], [806, 580], [910, 566], [1006, 540]], cs = ['void', 'fire', 'water', 'frost', 'lightning', 'toxin'], Rb = 38, top = i => [X[i][0], X[i][1] - Rb * 0.86];
  for (let i = 5; i >= 0; i--) { const p = X[i], t = top(i); D.clayBowl(C, p, Rb, 'back'); if (i) { EL.lick(C, cs[i], [t[0], t[1] + 7], 44, { seed: i + 2 }); } else { PV.halo(C, [t[0], t[1] - 16], 70, 0.7, '#a468f0'); D.courseFlame(C, [t[0] + 4, t[1] + 6], 46, 'void'); } D.clayBowl(C, p, Rb, 'front'); }
  // the taper from his fist down to the last bowl
  const h = [424, 418], e = [482, 498]; D.taper(C, lerp(h, e, -0.42), e, 9); V.bright(C, 1.16, () => R.top('n', ['hand']), [1.05, 1, 0.92]);
  return C.svg(); });
