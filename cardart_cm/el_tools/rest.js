const RD = '/home/claude/cardart_cm/party/cards/rd/';
const hy = require(RD + 'hy'), K = require(RD + 'r2kit'), { f } = K;
module.exports = (a) => { const C = hy.card('el_turn_the_ring', { land: [600, 200] });
  const poses = a || [{}, { upperarm_n: -100, forearm_n: -60 }, { upperarm_f: -60, forearm_f: -30, upperarm_n: 30, forearm_n: 0 }];
  poses.forEach((p, i) => { const R = hy.heroProbe(C, 'elementalist', p, { at: [200 + i * 360, 400], scale: 0.75 }); K.lit(C, () => R.draw());
    for (const b of R.bones()) { const j = R.J(b); C.raw(`<circle cx="${f(j[0])}" cy="${f(j[1])}" r="4" fill="red"/><text x="${f(j[0] + 5)}" y="${f(j[1])}" font-size="13" fill="#ff0">${b}</text>`); } });
  return C.svg(); };
