'use strict';
// Pricked Thumb (blood_price; new picture HX2, 2026-12-22). Close, over the coping of a field wall high on a fell, late on a clear morning. She has reached through an old briar and one of its hooked thorns has caught her thumb -> a bead wells there, one drop falls -> into the jar with the drop on its label that stands on the wall: nothing is wasted.
// The briar does it: nothing in her other hand. Anchor: the thorn's point at the thumb. Layers: fell, wall -> jar -> her -> cane -> hand -> bead, drop -> jar's front.
const K = require('../r2kit'), U = require('../parts_du2'), H = require('../parts_hx3'), J = require('../parts_hx4'), E6 = require('../parts_el6'), B = require('../parts_bw'), H9 = require('../parts_hx9'), M3 = require('../parts_bm3'), L6 = require('../parts_hx6'), N = require('../parts_hxu'), { hy } = K;
module.exports = () => {
  const C = hy.card('blood_price', { land: [600, 340] }), lit = '#fff0c4', sk = J.SK || '#b8967a'; N.fellPasture(C);
  const s = 1.72, wr = [500, 336], o = { at: [166, 668], scale: s, hide: ['pin', 'poppet', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 6, head: 18 }, o, { n: wr }), e = R.J('forearm_n'), a = Math.atan2(wr[1] - e[1], wr[0] - e[0]) * 180 / Math.PI;
  const HN = E6.hand6(C, wr, a + 14, 0.8, { sk, light: 0, side: -1, fg: { thumb: { d: -52, b: [4], w: 36 }, index: { d: -8, b: [10, 12] }, middle: { d: 2, b: [12, 14] }, ring: { d: 11, b: [14, 16] }, little: { d: 22, b: [16, 16] } } }), t = HN.tips[0];
  // the old briar behind: canes, leaves, a late rose or two
  H9.briarOn(C, [[1150, 300], [1010, 210], [880, 200], [760, 120], [640, 90], [540, -30]], 9, [[0.42, 22]], { seed: 11, n: 16, leaf: 34 }); H9.briarOn(C, [[1150, 470], [1040, 420], [960, 300], [930, 160], [980, 40], [960, -30]], 8, [], { seed: 13, n: 14, leaf: 32 });
  J.litClean(C, R, { dx: 6, dy: 4, rim: lit });
  const top = Math.max(t[1] + 50, 448), jar = N.bloodJar(C, [t[0] + 4, top], 42, 562 - top); jar.back();
  const cx = t[0] + 62; H9.briarOn(C, [[1150, 640], [1010, 520], [860, 440], [cx + 50, t[1] + 44], [cx, t[1] - 14], [cx + 30, t[1] - 110], [840, 130], [900, -30]], 13, [[0.17, 28], [0.78, 24]], { seed: 6, n: 18, leaf: 36 });
  J.plain(C, () => HN.draw()); J.wristRag2(C, wr, a, 26);
  N.bigThorn(C, [cx + 1, t[1] - 10], [t[0] - 1, t[1] - 5], 17, { bend: 0.22 });
  // the bead at the thorn's point, a run round the thumb's end, the drop on its way
  H.bloodDrop(C, [t[0] + 1, t[1] + 15], 7); C.raw(`<path d="${N.S([[t[0] - 8, t[1] - 6], [t[0] + 1, t[1] - 10], [t[0] + 7, t[1] - 2], [t[0] + 7, t[1] + 9], [t[0] - 1, t[1] + 13], [t[0] - 8, t[1] + 5]], 0.8)}" fill="#a4180f" stroke="#3c0604" stroke-width="2.6"/><ellipse cx="${t[0] - 2}" cy="${t[1] - 1}" rx="2.4" ry="3" fill="#ffb8a4"/>`);
  H.bloodDrop(C, [t[0] + 3, (t[1] + 22 + jar.land[1]) / 2 + 10], 5.4);
  jar.front();
  return C.svg();
};
