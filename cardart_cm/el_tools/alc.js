const RD = '/home/claude/cardart_cm/party/cards/rd/';
const hy = require(RD + 'hy'), K = require(RD + 'r2kit'), { rigFig } = require(RD + 'rig'), { f } = K;
module.exports = (a) => { const C = hy.card('el_lend_the_nib', { land: [600, 200] });
  (a || [{}, { upperarm_n: -60, forearm_n: 20 }, { upperarm_n: -80, forearm_n: 0, hand_n: 0 }]).forEach((p, i) => { const R = rigFig(C, 'alchemist', p, { at: [200 + i * 330, 470], scale: 0.9, mirror: true, hide: ['flask'], filter: 'url(#fig)' });
    for (const b of ['hand_n', 'hand_f', 'forearm_n']) { const q = R.J(b); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="red"/><text x="${f(q[0] + 5)}" y="${f(q[1])}" font-size="12" fill="#ff0">${b}</text>`); } console.log(R.bones()); });
  return C.svg(); };
