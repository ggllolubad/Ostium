'use strict';
// Bandolier. Chain: the alchemist holds his bandolier up and open between both fists, about to duck his head into it
// -> its strap sags between his hands, the stoppered flasks swinging from it on their cords -> the day's brews, slung
// and ready (Brew a Fire Pot and a Small Beer).
// Anchors: the two ends of the strap are IN the rig's two measured fists (the cut-out is laid between them, end to
// end); the flasks hang from the strap by the cut-out's own cords.
// Layers: the alchemist -> the bandolier -> both fists over its ends -> the swing marks.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_bandolier', { land: [560, 250] });
  P.inkDefs(C);
  const scale = 1.1, at = [540, 552], base = { torso: 2, head: 6 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), hb = R0.bbox('head'), hc = [(hb[0] + hb[2]) / 2, hb[1]];
  const bf = A.reach(C, base, 'f', [hc[0] + 176, hc[1] - 36], o, { ua: [-120, 150, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [hc[0] - 150, hc[1] - 30], Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 180, 4], fa: [-170, 40, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n'), ff = R.fist('f');
  R.put();
  const id = 'al_bandolier', H = A.hold(C, id, [26, 14], [984, 14], nf, A.ang(nf, ff), Math.hypot(ff[0] - nf[0], ff[1] - nf[1]));
  R.over(['hand_n', 'hand_f']);
  // the flasks still swinging: two short dry-brush arcs under the outer ones
  for (const q of [H.at([150, 1100]), H.at([860, 1100])]) P.dry(C, [[q[0] - 22, q[1] + 4], [q[0], q[1] + 12], [q[0] + 22, q[1] + 4]], 4, C.pal[3], { dry: 1, body: false, op: 0.4, bristles: 3 });
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `bandolier reach f ${bf.d.toFixed(1)} n ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} s ${H.s.toFixed(3)}\n`);
  return C.svg();
};
