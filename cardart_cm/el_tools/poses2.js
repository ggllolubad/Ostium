const RD = '/home/claude/cardart_cm/party/cards/rd/';
const hy = require(RD + 'hy'), K = require(RD + 'r2kit'), EL = require(RD + 'parts_el'), { f } = K;
module.exports = (a) => { const C = hy.card('el_turn_the_ring', { land: [600, 200] });
  a.forEach(([p, hide], i) => { const x = 140 + (i % 4) * 280, y = 470; const R = EL.hero(C, p, [x, y], 0.75, { hide: hide || ['sign', 'book'] });
    C.raw(`<clipPath id="q${i}"><rect x="${(i%4)*280}" y="0" width="276" height="612"/></clipPath><g clip-path="url(#q${i})">`); R.put(); C.raw('</g>');
    C.raw(`<text x="${(i%4)*280+4}" y="${20}" font-size="11" fill="#ff0">${i}: ${JSON.stringify(p).replace(/"/g,'').slice(0,50)}</text>`); });
  return C.svg(); };
