const RD = '/home/claude/cardart_cm/party/cards/rd/';
const hy = require(RD + 'hy'), K = require(RD + 'r2kit'), { f } = K;
module.exports = (a) => { const C = hy.card('el_turn_the_ring', { land: [600, 200] });
  const list = a || [[{}, ['sign'], 'hand_n', 5], [{}, ['book'], 'hand_f', 5]];
  list.forEach(([p, hide, b, sc], i) => { const R0 = hy.heroProbe(C, 'elementalist', p, { at: [0, 0], scale: sc, hide }); const j = R0.J(b);
    const cx = 280 + i * 560, cy = 306; const R = hy.heroProbe(C, 'elementalist', p, { at: [cx - j[0], cy - j[1]], scale: sc, hide });
    C.raw(`<clipPath id="cl${i}"><rect x="${i*560}" y="0" width="556" height="612"/></clipPath><g clip-path="url(#cl${i})">`); K.lit(C, () => R.draw());
    const pv = R.h.J[b].pivot; console.log(b, 'pivot', pv, R.h.J[b]);
    for (let dx = -60; dx <= 60; dx += 10) for (let dy = -60; dy <= 60; dy += 10) { const q = R.P(b, [pv[0] + dx, pv[1] + dy]); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${dx%30==0&&dy%30==0?4:2}" fill="${dx==0&&dy==0?'red':'#0f0'}"/>`); if (dx%30==0&&dy%30==0) C.raw(`<text x="${f(q[0]+4)}" y="${f(q[1]-3)}" font-size="11" fill="#ff0">${dx},${dy}</text>`); }
    C.raw('</g>'); });
  return C.svg(); };
