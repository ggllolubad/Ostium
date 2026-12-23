'use strict';
// Cracked Skull (malediction; hx-L 2026-12-22). The edge of a plague pit white with lime, a pale morning. She stands on the bank and drives the root end of her staff down, both fists on it, into the crown of a skull as big as a cart, long buried -> it cracks across to the brow -> black smoke with a green light in it bursts from the crack and rolls down over three foes in the pit.
// Anchor: the staff's end in the crack. Layers: sky, pit -> foes -> smoke over them -> skull -> lime at its foot -> bank -> staff, her -> burst.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('malediction', { land: [420, 260] }), lit = '#fff4d8', P = Z.limePit(C, { bk: [800, 500] }), o = { L: [300, 60], lit, eyes: 'wide', rimW: 3.4, alw: 3.2 };
  { const M = Y.foe(C, [[84, 508], [80, 434], [78, 362], [82, 306], [102, 270]], 0.6, 1, { ...o, seed: 4, head: 0 }); M.arm([104, 322], [164, 366], [178, 302], 'open'); M.arm([58, 324], [26, 384], [38, 440], 'open', true); }
  { const M = Y.foe(C, [[408, 506], [406, 432], [400, 360], [392, 306], [402, 270]], 0.6, 1, { ...o, seed: 9, head: -14 }); M.arm([424, 320], [474, 356], [482, 296], 'open'); M.arm([374, 322], [336, 380], [350, 434], 'open', true); }
  { const M = Y.foe(C, [[246, 566], [242, 482], [236, 400], [226, 336], [238, 294]], 0.68, 1, { ...o, seed: 6, head: -4 }); M.cleaver([208, 350], [164, 412], [172, 470], 98, -1, 0.95); M.arm([262, 352], [326, 398], [336, 330], 'open'); }
  const G = Z.giantSkull(C, [628, 456], 166, -4, { gap: 0.055 }), a = G.crack[0]; 
  Y.hexGas(C, [[[[a[0] - 6, a[1] + 20], [a[0] - 40, a[1] - 60], [500, 150], [380, 110], [240, 120], [100, 170]], 16, 60], [[[500, 160], [420, 190], [330, 240], [300, 310]], 30, 26]], { body: '#1c2814', shade: '#050804', lite: '#a8cc5c', seed: 7 });
  Z.limeFoot(C, [[440, 640], [458, 596], [520, 566], [600, 560], [690, 566], [770, 548], [830, 560], [880, 640]]);
  P.front();
  const o1 = { at: [976, 326], scale: 1.05, mirror: true, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 18, head: 0, skirt: 22 }, o1, { n: [836, 190], f: [744, 240], flip: 'n', feet: { n: [910, 510], f: [1036, 504] } });
  H.thornStaff(C, [a[0], a[1] + 4], [1000, 92], 11, { bend: 5 }); K.lit(C, () => R.draw(), { dx: -7, dy: 4, rim: lit });
  return C.svg();
};
