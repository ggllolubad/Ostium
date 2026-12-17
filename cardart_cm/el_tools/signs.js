const RD = '/home/claude/cardart_cm/party/cards/rd/';
const hy = require(RD + 'hy'), K = require(RD + 'r2kit'), { f } = K;
module.exports = () => { const C = hy.card('el_turn_the_ring', { land: [600, 200] });
  ['fire','frost','lightning','water','toxin','void'].forEach((c, i) => { const key='elementalist_'+c; const R0 = hy.heroProbe(C, key, {}, { at: [0, 0], scale: 2.6 }); const j = R0.J('hand_n');
    const cx = 95 + i * 186, cy = 250; const R = hy.heroProbe(C, key, {}, { at: [cx - j[0], cy - j[1]], scale: 2.6 });
    C.raw(`<clipPath id="cl${i}"><rect x="${i*186+2}" y="0" width="182" height="612"/></clipPath><g clip-path="url(#cl${i})">`); K.lit(C, () => R.draw()); C.raw('</g>'); });
  return C.svg(); };
