'use strict';
// Heavy Sack (bear_the_burden; hx-L 2026-12-22). A stone stair out of a cellar, day coming down it from the door at its head. She climbs it bent double under a lumpy sack bigger than herself, its neck over her shoulder, both fists on it at the collar bone; it is stained green and violet from inside -> the last of the duelist's sickness is drawn off him down into it -> he stands above her straight and light, his cloak lifting, a hand held down to her.
// Anchor: the sack. Layers: wall, door, stair -> duelist -> the drawn-off stain -> her -> sack over her back -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), A3 = require('../parts_al3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), HV = require('../parts_hxv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bear_the_burden', { land: [660, 300] }), lit = '#fff0c4', T = Z.cellarStair(C, { y0: 588, ri: 32, door: [-30, 136, -40] });
  const hd = [496, 214], D = U.fit(C, 'duelist', { torso: 16, head: 4, cape: 34 }, { at: [376, 239], scale: 0.7, hide: ['rapier', 'dagger'] }, { n: hd, f: [322, 232], feet: { n: [356, 391], f: [474, 468] } }); K.lit(C, () => D.draw(), { dx: 5, dy: 3, rim: lit }); { const w = D.J('hand_n'), e = D.J('forearm_n'), l = Math.hypot(w[0] - e[0], w[1] - e[1]); A3.gloveHand(C, [w[0] - (w[0] - e[0]) / l * 6, w[1] - (w[1] - e[1]) / l * 6], U.ang(e, w), 0.3, { side: 1, light: 0, sk: '#6a5446', fg: { thumb: { d: -38, b: [14] }, index: { d: -10, b: [6, 8] }, middle: { d: -2, b: [6, 8] }, ring: { d: 6, b: [6, 8] }, little: { d: 15, b: [6, 8] } } }).draw(); }
  // the neck lies over her near shoulder; both fists hold it at the collar bone, the near one above, the far one under it; the tied end hangs on her chest
  const HZ = require('../parts_hxz'), HU = require('../parts_hxu'), HR = require('../parts_hxr'), o = { at: [735, 372], scale: 0.86, mirror: true, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] }, gn = [667, 272], gf = [634, 334], R = U.fit(C, 'hexweaver', { torso: 30, head: -12, skirt: 29 }, o, { n: gn, f: [592, 388], feet: { n: [680, 481], f: [792, 511] } }); const el = [592, 396]; HZ.farUnder(C, R, { dx: -7, dy: 4, rim: lit }, () => HZ.foldedArm(C, [676, 340], el, gf, 0.86, 'back'));
  T.front();
  Z.sackBig(C, [[676, 300], [690, 268], [712, 198], [752, 110], [806, 64], [872, 58], [930, 34], [1004, 62], [1040, 128], [1078, 190], [1062, 280], [1056, 356], [986, 398], [930, 444], [842, 420], [790, 392], [740, 344], [700, 326]], { lumps: [[822, 148, 58], [950, 112, 62], [1000, 248, 60], [874, 270, 66], [944, 366, 52], [784, 290, 44]], stains: [[968, 310, 50, '#5c8a2c'], [846, 116, 40, '#7a4ab0'], [1016, 176, 32, '#5c8a2c'], [812, 330, 34, '#7a4ab0'], [900, 210, 30, '#7a4ab0']], patch: [930, 210, 34, 14], seam: [[1050, 190], [1020, 300], [960, 384], [890, 424]], creases: [[[800, 214], [838, 236], [872, 240]], [[806, 178], [842, 170], [880, 176]]] });
  Z.clean(C, () => R.top(['upperarm_n']));
  // the forearm once more, in front of braid and tied end: from its elbow up to the fist
  { const sh = R.J('upperarm_n'), en = R.J('forearm_n'); if (process.env.HXDBG) console.log(sh, en); HZ.upperSleeve(C, [sh[0] + 20, sh[1] + 1], [en[0] - 3, en[1] - 7], 0.9); }
  // the gathered neck: out of the sack, over the shoulder beside her own neck, down through both fists, its loose mouth sticking out below them
  HZ.slackNeck(C, [[812, 128], [764, 156], [728, 184], [702, 212], [684, 244], [668, 278], [650, 310], [638, 340], [636, 362]], [62, 44, 27, 21, 18, 16, 14, 13, 11], { fade: [764, 730], hang: [4, 46] });
  HZ.foldedArm(C, null, el, gf, 0.86, 'front');
  HU.farFist(C, { J: n => n === 'hand_f' ? gf : el }, 0.86, { m: -1, sk: '#ae9279' }); HR.wraps(C, [gf[0] - 5, gf[1] + 6], U.ang(el, gf), 11, { n: 3 });
  Z.clean(C, () => R.top(['forearm_n', 'hand_n']));
  Z.reek(C, [[440, 130], [500, 104], [580, 118], [660, 92], [750, 98], [838, 118]], 5, 16, { seed: 5, col: '#3c2450', thread: '#c89cf0', op: 0.9, n: 14, fade: 0.9, amp: 14 }); Z.reek(C, [[442, 166], [510, 146], [590, 156], [680, 146], [770, 182], [850, 176], [940, 152], [1006, 170]], 5, 12, { seed: 9, col: '#34501c', thread: '#b8dc70', op: 0.9, n: 14, fade: 0.9, amp: 14 });
  return C.svg();
};
