'use strict';
// Clean Linen. Chain: the alchemist has been cut high on his far arm, through the sleeve -> he has wound a strip of
// boiled linen round the arm over the cut, turn lapping turn -> his near fist hauls the tail of it tight across his
// chest -> the blood is stopped: it has soaked through the first turns in a stain, the outer turn and the tail are
// clean; the basket of rolled linen it came from stands by him (heals 4, sheds 2 stress).
// Anchors: every turn runs from one real edge of the rig's upper arm to the other (limb width measured from its drawn
// polygons); the stain is clipped to the turns; the tail starts on the last turn and ends in the rig's measured near fist.
// Layers: basket -> the alchemist -> the turns -> the stain in them -> the tail -> his near fist over the tail.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_clean_linen', { land: [560, 250] });
  P.inkDefs(C);
  const scale = 1.55, at = [226, 608], base = { torso: 4, head: 12 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  // the cut arm held up and out, clear of his body: upper arm level, forearm up
  const R0 = A.hero(C, base, o), sh = R0.J('upperarm_f');
  const bf = A.reach(C, base, 'f', [sh[0] + 300, sh[1] - 74], o, { ua: [-60, 120, 4], fa: [-150, 60, 4] });
  const R1 = A.hero(C, bf.pose, o), el = R1.J('forearm_f'), mid = A.lerp2(sh, el, 0.56);
  // the near fist below the arm and back toward his chest, where it hauls the tail
  const bn = A.reach(C, bf.pose, 'n', [mid[0] - 26, mid[1] + 150], o, { ua: [-170, 60, 4], fa: [-150, 40, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  // the basket of linen standing by
  const bid = 'al_clean_linen', bs = 0.2, bb = [958, 600], bbI = [383, 1090];
  P.ground(C, bb[0], 96, 600, 0.5);
  A.pin(C, bid, bbI, bb, 0, bs);
  R.put();
  // the old run of blood down the sleeve below the cut, from before the linen went on
  const B = { u: [(el[0] - sh[0]) / Math.hypot(el[0] - sh[0], el[1] - sh[1]), (el[1] - sh[1]) / Math.hypot(el[0] - sh[0], el[1] - sh[1])] };
  // the turns round the upper arm, shoulder side first
  const W = A.bandage(C, R, 'upperarm_f', 'upperarm_f', 'forearm_f', { turns: 5, t0: 0.38, t1: 0.76, w: 30, slant: 0.5, bow: 13 });
  // blood soaked through the first two turns over the cut, wicking along the weave
  A.stain(C, [W.c[1][0] - W.n[0] * W.half * 0.15 - W.u[0] * 6, W.c[1][1] - W.n[1] * W.half * 0.15 - W.u[1] * 6], 30, W.bands.slice(0, 4), { ang: Math.atan2(W.n[1], W.n[0]) * 180 / Math.PI, long: 1.7 });
  // the tail: off the under edge of the last turn, straight and taut down to his near fist, its loose end past the fist
  const und = W.n[1] > 0 ? 1 : -1, from = [W.c[4][0] + W.n[0] * W.half * und * 0.9 + W.u[0] * 12, W.c[4][1] + W.n[1] * W.half * und * 0.9 + W.u[1] * 12];
  const dir = [nf[0] - from[0], nf[1] - from[1]], dl = Math.hypot(dir[0], dir[1]), du = [dir[0] / dl, dir[1] / dl];
  A.strip(C, [from, A.lerp2(from, nf, 0.5), [nf[0] + du[0] * 4, nf[1] + du[1] * 4]], 30, { tw: [3] });
  A.strip(C, [[nf[0] + du[0] * 4, nf[1] + du[1] * 4], [nf[0] + du[0] * 36 - 8, nf[1] + du[1] * 36 + 10], [nf[0] + du[0] * 52 - 30, nf[1] + du[1] * 52 + 44], [nf[0] + du[0] * 50 - 34, nf[1] + du[1] * 50 + 86]], 28, { tw: [0.5] });
  R.over(['hand_n']);
  return C.svg();
};
