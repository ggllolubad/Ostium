'use strict';
// Deep Winter. Chain: deep winter has put the brazier's fire out -> snow lies heaped in its bowl, over the dead coals,
// right to the bowl's own rim and drooping over it -> icicles hang from the bowl's real underside and hoar frost has
// run down its legs -> it stands in a drift: the cold has taken even the fire (Block, Fortify, Frost, Bank).
// Rim, underside and legs are traced from the brazier's own picture (trace/bw_deep_winter.json).
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_deep_winter', { land: [520, 250], course: 'frost' }); P.inkDefs(C);
  const id = 'bw_deep_winter', pl = { at: [560, 372], h: 440, rot: 0 };
  P.ground(C, pl.at[0], 230);
  K.obj(C, id, pl);
  for (const k of ['leg0', 'leg1', 'leg2']) S.frostLine(C, S.line(id, pl, k), 9);
  // icicles from the bowl's own underside, between the legs
  const under = S.chainOf(S.region(id, pl, 'bowl'), 'near');
  S.iciclesOn(C, under.slice(Math.round(under.length * 0.2), Math.round(under.length * 0.86)).map(p => [p[0], p[1] - 3]), 52);
  S.snowCap(C, S.region(id, pl, 'ash'), { t: 74, droop: 16 });
  S.bank(C, pl.at[0] - 430, pl.at[0] + 430, 566, 36);
  P.snow(C, 46);
  return C.svg();
};
