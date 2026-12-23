'use strict';
// Cracked Skull (malediction; hx-L 2026-12-22). The edge of a plague pit white with lime, a pale morning. She stands on the bank and drives the root end of her staff down, both fists on it, into the crown of a skull as big as a cart, long buried -> it cracks across to the brow -> black smoke with a green light in it bursts from the crack and rolls down over three foes in the pit.
// Anchor: the staff's end in the crack. Layers: sky, pit -> foes -> smoke over them -> skull -> lime at its foot -> bank -> staff, her -> burst.
const K = require('../r2kit'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), HU = require('../parts_hxu'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('malediction', { land: [420, 260] }), lit = '#fff4d8', P = Z.limePit(C, { bk: [800, 500] }), o = { L: [300, 60], lit, eyes: 'wide', rimW: 3.4, alw: 3.2 };
  { const M = Y.foe(C, [[84, 504], [80, 438], [70, 374], [58, 324], [64, 288]], 0.55, 1, { ...o, seed: 4, head: -18 }); M.arm([78, 336], [128, 344], [148, 294], 'open'); M.arm([36, 338], [14, 396], [36, 446], 'open', true); }
  { const M = Y.foe(C, [[406, 500], [406, 432], [402, 368], [396, 320], [410, 288]], 0.55, 1, { ...o, seed: 9, head: 10, eyes: 'slit' }); M.arm([378, 334], [354, 386], [366, 438], 'open', true); M.arm([420, 334], [462, 340], [468, 272], 'open'); }
  { const M = Y.foe(C, [[242, 562], [240, 484], [234, 408], [226, 350], [236, 310]], 0.63, 1, { ...o, seed: 6, head: -8 }); HR.cleaverArm(C, M, 0.63, [208, 362], [160, 416], [148, 474], 104, -1, 1.0); M.arm([256, 364], [286, 414], [284, 352], 'open'); }
  const G = Z.giantSkull(C, [644, 458], 164, -4, { gap: 0.055 }), a = G.crack[0]; 
  Z.reek(C, [[a[0] - 26, a[1] + 20], [a[0] - 34, a[1] - 40], [570, 150], [450, 84], [310, 78], [170, 104], [70, 160], [20, 240]], 14, 62, { seed: 7, n: 26, fade: 0.8 });
  Z.reek(C, [[500, 110], [446, 140], [440, 180], [462, 220], [456, 256]], 26, 12, { seed: 11, n: 9 }); Z.reek(C, [[330, 80], [292, 130], [300, 200], [326, 260], [300, 350]], 28, 14, { seed: 15, n: 9 }); Z.reek(C, [[170, 104], [132, 160], [150, 226], [160, 290], [130, 380]], 28, 14, { seed: 19, n: 9 });
  Z.limeFoot(C, [[440, 640], [458, 596], [520, 566], [600, 560], [690, 566], [770, 548], [830, 560], [880, 640]]);
  P.front();
  const o1 = { at: [976, 326], scale: 1.05, mirror: true, hide: ['pin', 'poppet', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 18, head: 0, skirt: 29 }, o1, { n: [886, 197], f: [736, 302], feet: { n: [910, 510], f: [1036, 504] } });
  J.litClean(C, R, { dx: -7, dy: 4, rim: lit }); { const h = R.J('hand_f'); HR.gripBack(C, h, [716, 284], -112, 0.62); } Z.crownBreak(C, a, () => H.thornStaff(C, [a[0] - 4, a[1] + 32], [1030, 124], 11.5, { bend: 4, col: '#7e5a3e' })); R.top(['upperarm_n', 'forearm_n', 'hand_n']); HR.fingersOver(C, [716, 284], -112, 0.62, { len: [30, 36, 35, 28] }); HR.wraps(C, R.J('hand_f'), U.ang(R.J('forearm_f'), R.J('hand_f')), 15);
  Z.reek(C, [[a[0] - 32, a[1] + 14], [a[0] - 36, a[1] - 30], [a[0] - 64, a[1] - 90]], 8, 22, { seed: 21, n: 6, amp: 14 });
  return C.svg();
};
