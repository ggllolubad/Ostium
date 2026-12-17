const RD = '/home/claude/cardart_cm/party/cards/rd/';
const hy = require(RD + 'hy'), K = require(RD + 'r2kit'), EL = require(RD + 'parts_el'), { f } = K;
module.exports = (a) => { const C = hy.card('el_turn_the_ring', { land: [600, 200] });
  a.forEach(([p, hide], i) => { const x = 150 + (i % 4) * 280, y = 470; const R = EL.hero(C, p, [x, y], 0.8, { hide: hide || ['sign', 'book'] }); 
    C.raw(`<clipPath id="q${i}"><rect x="${(i%4)*280}" y="0" width="276" height="612"/></clipPath><g clip-path="url(#q${i})">`); R.put(); C.raw('</g>');
    const g = R.grip(), ax = R.gripAxis(); C.raw(`<circle cx="${f(g[0])}" cy="${f(g[1])}" r="4" fill="#0f0"/><path d="M${f(g[0]-ax[0]*50)},${f(g[1]-ax[1]*50)}L${f(g[0]+ax[0]*50)},${f(g[1]+ax[1]*50)}" stroke="#0f0" stroke-width="2"/>`);
    const t = R.tipOf('index'); C.raw(`<circle cx="${f(t[0])}" cy="${f(t[1])}" r="4" fill="#f0f"/><text x="${(i%4)*280+4}" y="${20}" font-size="12" fill="#ff0">${i}: ${JSON.stringify(p).replace(/"/g,'').slice(0,46)}</text>`);
    console.log(i, 'grip', g.map(Math.round), 'axis', ax.map(v=>v.toFixed(2)), 'index', t.map(Math.round), 'head', R.J('head').map(Math.round)); });
  return C.svg(); };
