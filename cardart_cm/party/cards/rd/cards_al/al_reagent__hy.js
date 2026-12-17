'use strict';
// Dropper. Chain: seen close, the alchemist holds the little bottle of reagent in his near fist, unstoppered -> in his
// far fist, above it, the stopper with its glass dropping-rod, just drawn out -> one heavy drop of the reagent hangs
// from the rod's tip and a second has let go: the dose, counted out drop by drop (Conjoin 2).
// Anchors: the bottle sits in the rig's measured near fist; the stopper sits in the measured far fist, straight above
// the bottle's mouth (a point of the cut-out); the rod hangs from the stopper, the drops from the rod's tip, over the mouth.
// Layers: the alchemist -> bottle (the cut-out below its neck) -> near fist -> rod -> stopper -> far fist -> the drops.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_reagent', { land: [600, 260] });
  P.inkDefs(C);
  const scale = 1.6, at = [250, 740], base = { torso: 4, head: 14 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  const bn = A.reach(C, base, 'n', [at[0] + 330, at[1] - 250], o, { ua: [-170, 60, 4], fa: [-150, 40, 4] });
  const R1 = A.hero(C, bn.pose, o), nf = R1.fist('n');
  const id = 'al_reagent', H = A.hold(C, id, [230, 760], [330, 290], nf, -84, 118, { skip: true }), mouth = H.at([338, 268]);
  const RE = { body: '#d2622a', core: '#ffe2c0', shade: '#6a2408', foam: '#f0a070' }, top = [mouth[0] + 2, mouth[1] - 196];
  const bf = A.reach(C, bn.pose, 'f', top, o, { ua: [-90, 150, 4], fa: [-150, 90, 4] });
  const R = A.hero(C, bf.pose, o), ff = R.fist('f');
  R.put();
  A.shard(C, id, [[-20, 262], [500, 262], [500, 1050], [-20, 1050]], H.ip, H.cp, H.a, H.s, { body: '#9ab0b4', band: 0.01, filter: 'url(#fig)' });
  C.raw(`<ellipse cx="${f(mouth[0])}" cy="${f(mouth[1])}" rx="${f(52 * H.s)}" ry="${f(16 * H.s)}" transform="rotate(${f(H.a + 0)} ${f(mouth[0])} ${f(mouth[1])})" fill="#1c2a2e" stroke="${INK}" stroke-width="2"/>`);
  R.over(['hand_n']);
  // the dropping-rod: clear glass hanging from the stopper, wet with reagent to half its length, a small bulb at its tip
  const tip = [ff[0] + 2, ff[1] + 112];
  C.raw(`<path d="M${f(ff[0] - 3.5)},${f(ff[1] + 10)}L${f(tip[0] - 3)},${f(tip[1] - 6)}Q${f(tip[0])},${f(tip[1] + 5)} ${f(tip[0] + 3)},${f(tip[1] - 6)}L${f(ff[0] + 3.5)},${f(ff[1] + 10)}Z" fill="#cfe0dc" fill-opacity="0.5" stroke="${INK}" stroke-width="2"/><path d="M${f(tip[0] - 2.4)},${f(tip[1] - 56)}L${f(tip[0] - 2.4)},${f(tip[1] - 6)}Q${f(tip[0])},${f(tip[1] + 3)} ${f(tip[0] + 2.4)},${f(tip[1] - 6)}L${f(tip[0] + 2.4)},${f(tip[1] - 56)}Z" fill="${RE.body}" opacity="0.9"/><path d="M${f(ff[0] - 1.6)},${f(ff[1] + 16)}L${f(tip[0] - 1.4)},${f(tip[1] - 12)}" stroke="#ffffff" stroke-width="1.6" opacity="0.9"/>`);
  // the stopper (the cut-out's own, above its neck) in his far fist
  const HS = A.hold(C, id, [370, 150], [350, 262], ff, 92, 112 * H.s, { skip: true });
  A.shard(C, id, [[-20, -20], [500, -20], [500, 262], [-20, 262]], HS.ip, HS.cp, HS.a, H.s, { body: '#6a4a2a', band: 0.01, filter: 'url(#fig)' });
  R.over(['hand_f']);
  // the drop hanging from the tip, swollen, and the one that has let go, over the mouth
  const hang = smooth([[tip[0] - 3, tip[1] - 2], [tip[0] - 9, tip[1] + 12], [tip[0] - 7, tip[1] + 24], [tip[0], tip[1] + 29], [tip[0] + 7, tip[1] + 24], [tip[0] + 9, tip[1] + 12], [tip[0] + 3, tip[1] - 2]], true, 0.8);
  C.raw(`<path d="${hang}" fill="${RE.body}" stroke="${INK}" stroke-width="2"/><path d="M${f(tip[0] + 2)},${f(tip[1] + 22)}q5,-3 5,-10" stroke="${RE.shade}" stroke-width="3" fill="none" opacity="0.5"/><ellipse cx="${f(tip[0] - 3)}" cy="${f(tip[1] + 12)}" rx="2.2" ry="4.4" fill="#ffffff" opacity="0.9"/>`);
  A.bead(C, [tip[0] + 1, A.lerp2(tip, mouth, 0.72)[1]], 7.5, [0, 1], RE);
  C.glow(tip[0], tip[1] + 16, 34, '#ffc890', 0.6);
  return C.svg();
};
