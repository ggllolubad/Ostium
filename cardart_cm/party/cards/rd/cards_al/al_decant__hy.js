'use strict';
// Decant. Chain: the alchemist stands over an empty waxed jar, the green ewer of brine held out in his far fist by its
// handle and tipped -> the brine leaves the spout in one thin, slow, twisting thread (pour slow: the sediment stays
// behind in the ewer) -> down into the middle of the jar's mouth, a ripple running out on the brine rising in it: a
// Brine Jar is made (Brew a Brine Jar).
// Anchors: the ewer hangs by its handle from the rig's measured far fist; the thread starts at the ewer's spout tip
// (the cut-out's leftmost point) and ends at the centre of the jar's traced mouth (trace/fl_brinejar.json); the jar is
// placed FROM the spout, its mouth straight under it, its foot on the floor.
// Layers: floor shadows -> jar -> the thread -> the jar's near lip over its foot -> the alchemist -> the ewer -> his fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_decant', { land: [600, 300] });
  P.inkDefs(C);
  const scale = 0.86, at = [196, 598 - 262 * scale], base = { torso: 4, head: 14 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const bf = A.reach(C, base, 'f', [at[0] + 196, at[1] - 176], o, { ua: [-90, 150, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, bf.pose, o), fist = R.fist('f');
  // the ewer, mirrored so its spout points away from him, hung by its handle from the fist and tipped
  const eid = 'al_decant', H = A.hold(C, eid, [936, 330], [6, 74], fist, 31, 200, { skip: true, flip: true }), spout = H.at([6, 74]);
  // the jar, placed from the spout: the middle of its mouth straight under it, its foot on the floor
  const jid = 'fl_brinejar', mI = A.cen(A.traced(jid, 'mouth')), drop = 112, js = (596 - (spout[1] + drop)) / (1110 - mI[1]), jm = [spout[0] + 3, spout[1] + drop], HJ = { at: A.at(mI, jm, 0, js) }, mouth = A.tracedAt(jid, 'mouth', HJ);
  P.ground(C, HJ.at([456, 1110])[0], 100, 598, 0.5);
  P.ground(C, at[0] + 10, 150, 600, 0.45);
  A.pin(C, jid, mI, jm, 0, js);
  // the ripple where the thread meets the brine in the mouth
  const mc = 'jm' + C.id_(); C.def(`<clipPath id="${mc}"><path d="${A.DL(mouth, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${mc})"><ellipse cx="${f(jm[0])}" cy="${f(jm[1] + 3)}" rx="15" ry="4.4" fill="none" stroke="${A.WATER.core}" stroke-width="2" opacity="0.85"/><path d="M${f(jm[0] - 30)},${f(jm[1] + 5)}q30,-11 62,-1" fill="none" stroke="${A.WATER.core}" stroke-width="1.6" opacity="0.5" stroke-dasharray="16 10 8 12"/></g>`);
  // the thread of brine: it necks under the spout, twists, and goes into the mouth unbroken
  A.stream(C, [[spout[0] - 1, spout[1] - 2], [spout[0] + 4, spout[1] + 20], [spout[0] + 4, spout[1] + drop * 0.6], [jm[0], jm[1] + 3]], 10, 5.5, { twists: 3, lw: 1.9 });
  // the jar's near lip over the foot of the thread: it falls INTO the jar
  const near = S.chainOf(mouth, 'near'); C.raw(`<path d="${A.DL(near.slice(3, -3))}" fill="none" stroke="#6f8558" stroke-width="4.5" stroke-linecap="round"/><path d="${A.DL(near.slice(2, -2).map(q => [q[0], q[1] + 2.6]))}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`);
  R.put();
  A.pin(C, eid, H.ip, H.cp, H.a, H.s, { flip: true });
  R.over(['hand_f']);
  // a bead gathering under the spout's lip
  A.bead(C, [spout[0] - 9, spout[1] + 8], 2.6, [0.2, 1]);
  return C.svg();
};
