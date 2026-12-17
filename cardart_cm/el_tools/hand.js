const RD = '/home/claude/cardart_cm/party/cards/rd/';
const hy = require(RD + 'hy'), K = require(RD + 'r2kit'), { f } = K;
// a: [pose, hide, bone to centre, scale]
module.exports = (a) => { const C = hy.card('el_turn_the_ring', { land: [600, 200] });
  const list = a || [[{}, ['sign'], 'hand_n', 4], [{}, ['book'], 'hand_f', 4]];
  list.forEach(([p, hide, b, sc], i) => { const R0 = hy.heroProbe(C, 'elementalist', p, { at: [0, 0], scale: sc, hide }); const j = R0.J(b);
    const cx = 280 + i * 560, cy = 306; const R = hy.heroProbe(C, 'elementalist', p, { at: [cx - j[0], cy - j[1]], scale: sc, hide });
    C.raw(`<clipPath id="cl${i}"><rect x="${i*560}" y="0" width="556" height="612"/></clipPath><g clip-path="url(#cl${i})">`); K.lit(C, () => R.draw()); C.raw('</g>');
    for (const bb of R.bones()) { const q = R.J(bb); if (Math.abs(q[0]-cx)<270 && Math.abs(q[1]-cy)<300) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="5" fill="red"/><text x="${f(q[0]+6)}" y="${f(q[1])}" font-size="16" fill="#ff0">${bb}</text>`); } });
  return C.svg(); };
