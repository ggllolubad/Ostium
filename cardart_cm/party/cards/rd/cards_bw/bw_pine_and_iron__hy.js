'use strict';
// Ironbound. Chain: the iron-bound barrel stands out in the cold -> hoar frost has taken its four iron hoops and snow
// lies along the top of each one, following the hoop round the barrel (Fortify: bound tight) -> snow has settled on its
// lid -> the cold runs out along the floor as a drift and reaches the foes, whose hoods are crusted (Frost to every foe).
// Every frost line is the hoop's own traced edge (trace/bw_pine_and_iron.json), not a guessed stroke.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_pine_and_iron', { land: [480, 260], course: 'frost' }); P.inkDefs(C);
  const Fs = [hy.foe(C, 'stand', { at: [880, 606], h: 440 }), hy.foe(C, 'stand', { at: [1030, 606], h: 400, back: true })];
  const id = 'bw_pine_and_iron', pl = { at: [400, 342], h: 500, rot: 0 };
  P.ground(C, pl.at[0], 210);
  K.obj(C, id, pl);
  for (let i = 0; i < 4; i++) { const top = S.bandLine(id, pl, i, 'top'), bot = S.bandLine(id, pl, i, 'bot');
    S.frostBand(C, top, bot);
    S.iciclesOn(C, S.bandLine(id, pl, i, 'bot', { a: 0.08, b: 0.62 }).map(p => [p[0], p[1] + 4]), i < 2 ? 30 : 22);
    S.snowLedge(C, top.map(p => [p[0], p[1] - 3]), 13); }
  S.snowCap(C, S.region(id, pl, 'lid'));
  // the cold reaching the foes: a low drift from the barrel's foot to theirs
  S.bank(C, pl.at[0] - 270, 1140, 596, 24);
  for (const F of Fs) S.snowFoe(C, F);
  P.snow(C, 36);
  return C.svg();
};
