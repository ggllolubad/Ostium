const RD = '/home/claude/cardart_cm/party/cards/rd/';
const hy = require(RD + 'hy'), K = require(RD + 'r2kit'), { f } = K;
module.exports = (a) => { const C = hy.card('el_turn_the_ring', { land: [600, 200] });
  const poses = a || [[{ torso: 8, head: -8, upperarm_n: -42, forearm_n: 46, hand_n: -10, upperarm_f: 60, forearm_f: -20 }, ['sign']], [{}, ['sign', 'book']], [{ torso: 10, head: -14, upperarm_n: -70, forearm_n: 60, hand_n: 20, upperarm_f: 60, forearm_f: -20}, ['sign','book']]];
  poses.forEach(([p, hide], i) => { const R = hy.heroProbe(C, 'elementalist', p, { at: [200 + i * 380, 560], scale: 1.6, hide }); K.lit(C, () => R.draw());
    for (const b of ['hand_n','hand_f','forearm_n','forearm_f']) { const j = R.J(b); C.raw(`<circle cx="${f(j[0])}" cy="${f(j[1])}" r="3" fill="red"/>`); } });
  return C.svg(); };
