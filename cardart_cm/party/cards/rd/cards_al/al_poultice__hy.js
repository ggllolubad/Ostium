'use strict';
// Poultice. Chain: the alchemist steadies the stone mortar by its lug with his near fist and bears down on the pestle
// with his far fist, pounding the herbs to a green mash -> beside the mortar on the block lies the poultice itself: a
// pad of linen spread thick with the mash, ready to bind on -> the herbs it is made of lie by it (Regen; draws out an
// ailment).
// Anchors: the mortar stands on the block's top face; the far fist is solved onto the top of the cut-out's own
// pestle and the near fist onto its lug; the pad and the herbs lie on the block's top face beside the mortar's foot.
// Layers: block -> herbs -> the alchemist -> mortar -> both fists over lug and pestle -> the pad and its mash.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const C = hy.card('al_poultice', { land: [560, 260] });
  P.inkDefs(C);
  const topY = 520, id = 'al_poultice', ms = 0.25, mfoot = [612, topY + 14], Hm = { at: A.at([495, 1104], mfoot, 0, ms) };
  S.slab(C, 400, 1100, topY - 26, topY + 44, { col: '#746f66', inset: 50 });
  A.herbBunch(C, [1010, topY + 4], 196, 0.8, { len: 150 });
  const scale = 1.26, at = [300, 520], base = { torso: 8, head: 10 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const bf = A.reach(C, base, 'f', Hm.at([676, 16]), o, { ua: [-90, 150, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', Hm.at([44, 580]), Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const R = A.hero(C, bn.pose, o);
  R.put();
  P.ground(C, mfoot[0], 110, topY + 12, 0.45);
  A.pin(C, id, [495, 1104], mfoot, 0, ms);
  R.over(['hand_n', 'hand_f']);
  // the poultice: a square of linen lying on the block, a thick lumpy spread of the green mash on it, wet
  const pc = [836, topY + 10], pad = [[pc[0] - 84, pc[1] - 14], [pc[0] + 62, pc[1] - 20], [pc[0] + 92, pc[1] + 14], [pc[0] - 66, pc[1] + 22]];
  P.ground(C, pc[0], 90, pc[1] + 12, 0.35);
  C.raw(`<path d="${smooth(pad, true, 0.25)}" fill="#e6dfcc" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="${smooth([pad[3], [pc[0] + 10, pc[1] + 22], pad[2]], false, 0.5)}" stroke="#a89c84" stroke-width="5" fill="none" opacity="0.7"/><path d="M${f(pad[0][0] + 16)},${f(pad[0][1] + 5)}L${f(pad[1][0] - 12)},${f(pad[1][1] + 6)}" stroke="#fffaf0" stroke-width="2" opacity="0.7" stroke-linecap="round"/>`);
  const mash = CK.blob(C.r, [pc[0] + 4, pc[1] - 2], 1, 14, 0.3, 1).map(q => [pc[0] + 4 + (q[0] - pc[0] - 4) * 62, pc[1] - 4 + (q[1] - pc[1] + 2) * 15]), md = smooth(mash, true, 0.8), mcl = 'pm' + C.id_();
  C.def(`<clipPath id="${mcl}"><path d="${md}"/></clipPath>`);
  C.raw(`<path d="${md}" fill="#5f7a34" stroke="${INK}" stroke-width="2.4"/><g clip-path="url(#${mcl})"><ellipse cx="${f(pc[0] + 10)}" cy="${f(pc[1] + 8)}" rx="66" ry="9" fill="#2f4216" opacity="0.7"/><path d="M${f(pc[0] - 40)},${f(pc[1] - 9)}q20,-8 44,-4t40,2" stroke="#c9dc8a" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>${[[-30, 0, 20], [-4, 3, -30], [24, -2, 50], [40, 4, 10]].map(([x, y, a]) => `<path d="M-7,0q7,-5 14,0q-7,5 -14,0z" transform="translate(${f(pc[0] + x)},${f(pc[1] + y)}) rotate(${a})" fill="#3c5a1e"/>`).join('')}</g>`);
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `poultice reach f ${bf.d.toFixed(1)} n ${bn.d.toFixed(1)}\n`);
  return C.svg();
};
