'use strict';
// Ice Over. Chain: the cold sets in on the full water bucket -> its water has frozen hard, a cracked cap of ice lying
// exactly where the water lay (Fortify) -> the water that slopped over the rim hangs frozen as icicles from the rim ->
// hoar frost has taken both iron hoops and snow lies along the top of each, round the bucket -> the bucket stands
// frozen into the snow (Bank). Every line is traced from the bucket's own picture (trace/bw_k_bank_the_cold.json).
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_k_bank_the_cold', { land: [520, 240], course: 'frost' }); P.inkDefs(C);
  const id = 'bw_k_bank_the_cold', pl = { at: [545, 356], h: 470, rot: 17 };
  P.ground(C, pl.at[0], 240);
  K.obj(C, id, pl);
  const water = S.region(id, pl, 'water');
  S.iceFace(C, water);
  for (let i = 0; i < 2; i++) { const top = S.bandLine(id, pl, i, 'top'), bot = S.bandLine(id, pl, i, 'bot');
    S.frostBand(C, top, bot);
    S.iciclesOn(C, S.bandLine(id, pl, i, 'bot', { a: 0.06, b: 0.6 }).map(p => [p[0], p[1] + 4]), i ? 22 : 34);
    S.snowLedge(C, top.map(p => [p[0], p[1] - 3]), 13); }
  // the frozen overflow: icicles from the near rim, rooted on the rim's own edge
  const rim = S.chainOf(water, 'near').map(p => [p[0], p[1] + 9]);
  S.iciclesOn(C, rim.slice(Math.round(rim.length * 0.08), Math.round(rim.length * 0.7)), 58);
  S.bank(C, pl.at[0] - 330, pl.at[0] + 330, 590, 30);
  P.snow(C, 50);
  return C.svg();
};
