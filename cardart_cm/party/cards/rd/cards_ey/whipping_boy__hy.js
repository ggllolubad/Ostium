'use strict';
// Whipping Boy (exhaust set, Hexweaver, Pactbound). Chain: the Pactbound holds one of her straw poppets by the neck,
// out at arm's length in her raised far fist over a brazier (the near hand low at her belt) (Offer: a card of hers burns, and the dearer it was the harder this hits) -> its
// legs hang in the flames and catch -> it takes the punishment for the foe it stands for: the foe in front doubles
// over, and the burning poppet's smoke winds round its middle where it folds.
// Anchor: the brazier's coal bed (the library brazier 'round_the_brazier', pinned by its feet on the floor; its coal mouth measured from
// its pixels). Her near fist is solved straight above the coals; the poppet hangs from the fist by its head; the foe
// is placed beyond the brazier and the smoke runs from the poppet's legs to it.
// Layers: floor -> foe -> brazier -> the fire on its coals -> hero -> the poppet -> her fist again over its neck ->
// flames on its legs -> the smoke.
const K = require('../r2kit'), P = require('../r2parts'), Y = require('../parts_ey'), X = Y.HX, { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('whipping_boy', { land: [760, 330] }); P.inkDefs(C); Y.defs(C);
  Y.floor(C, 470);
  const bs = 0.3, bfoot = [560, 604], at = q => [bfoot[0] + (q[0] - 540) * bs, bfoot[1] + (q[1] - 978) * bs], mouth = at([540, 120]);
  const sc = 1.36, o = { at: [236, 470], scale: sc, rot: 0, hide: ['pin', 'poppet'] };
  const low = X.reach({ torso: 2, head: 6 }, o, 'n', [380, 470], { sh: [-60, 80], el: [-90, 90] });
  const near = X.reach(low.pose, o, 'f', [mouth[0] - 6, mouth[1] - 190], { sh: [-170, 40], el: [-90, 90] }), Fn = near.c;
  const F = hy.foe(C, 'doubled', { at: [900, 612], h: 480 });
  Y.lit(C, () => Y.pin(C, 'round_the_brazier', [540, 978], bfoot, 0, bs, { filter: null }));
  Y.fire(C, [mouth[0], mouth[1] + 8], 150, 76, { n: 5, drift: 0.05 });
  const R = X.draw(C, near.pose, o);
  // the poppet, hanging by its head from her fist: drawn upright, its head in the fist
  const ps = 1.9, P0 = Y.poppet(Y.blank(), [0, 0], 0, ps, { lit: false }), pv = [Fn[0] - P0.head[0] + 1, Fn[1] - P0.head[1] - 56];
  // its smoke: off the burning legs, across to the foe and round its middle where it folds
  const mid = [F.chest[0] + 10, F.chest[1] + 40];
  Y.smoke(C, [[pv[0] + 14, pv[1] - 4], [pv[0] + 100, pv[1] - 100], [mid[0] - 120, mid[1] - 70], [mid[0] - 40, mid[1] - 10], [mid[0] + 50, mid[1] + 10], [mid[0] + 70, mid[1] - 40]], 26, { op: 0.5 });
  const PP = Y.poppet(C, pv, 4, ps);
  X.draw(C, near.pose, o, { only: ['hand_f'] });
  // its legs alight: small flames licking up its straw feet, their char
  Y.fire(C, [pv[0] + 2, pv[1] + 6], 26, 26, { n: 2, drift: 0.06 });
  if (DBG) { console.warn('  HY x: ' + JSON.stringify({ near: [near.a, near.b, Math.round(near.d)], Fn, mouth, pv })); for (const q of [Fn, mouth, pv, PP.head]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`); }
  return C.svg();
};
