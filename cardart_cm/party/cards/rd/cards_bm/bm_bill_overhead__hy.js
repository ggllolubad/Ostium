'use strict';
// Bill Overhead (bm-h, 2026-12-22). We are the foe, on our back in a burned church under a storm. We have got two swords up, crossed -> he stands right over us with both arms at full stretch and the bill comes straight down at our face -> the swords have both snapped at the cross.
// Anchor: the bill's head coming at us. Light: lightning, upper left. Layers: storm, gable -> him -> swords, fists -> haft, head -> broken tips.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), B4 = require('../parts_bm4'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_bill_overhead', { land: [520, 380] }), lit = '#dce8ff'; B4.stormGable(C, {});
  const a = [800, -30], t = [400, 570], b = BM.bill(C, a, t, { side: 1, k: 1.3, hk: 1.62, lift: 1.2 }), h = q => [a[0] + (b.sock[0] - a[0]) * q, a[1] + (b.sock[1] - a[1]) * q];
  const P = BM.man(C, { at: [880, 556], scale: 1.42, mirror: true, pose: { torso: 10, head: 10 }, bill: b, n: h(0.2), f: h(0.7), lit, dx: -6, dy: 5, noBill: true, el: { n: -1, f: 1 } }); P.put(); B3.farShaft(C, b.sock, a, 44, 22, { side: 1 }); P.over(['fist_f', 'fist_n']);
  const s1 = () => W.sword(C, [214, 586], [640, 246], { w: 26 }), s2 = () => W.sword(C, [704, 596], [240, 290], { w: 26 });
  B4.halves(C, s1, [[424, 384], [446, 398], [462, 424]], [-20, -190, -70, [540, 326]], [0, 0, 0], { th: 7, kind: 'iron', seed: 4 }); B4.halves(C, s2, [[492, 416], [474, 440], [468, 466]], [0, 0, 0], [-176, -70, -30, [360, 370]], { th: 7, kind: 'iron', seed: 6 }); b.head();
  for (const [g, d, e] of [[[196, 600], -39, 1], [[722, 608], -146, -1]]) { void e; PV.gripFist(C, g, [Math.cos(d / 57.3), Math.sin(d / 57.3)], 1.9, { col: '#0c0807', rim: '#a8bcd8', op: 0.9 }); } BM.shards(C, [[520, 330, 16, 20], [380, 330, 13, 90], [560, 440, 14, 150], [330, 430, 12, 60]], 'iron'); return C.svg(); };
