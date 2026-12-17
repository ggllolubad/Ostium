const RD = '/home/claude/cardart_cm/party/cards/rd/';
const hy = require(RD + 'hy'), K = require(RD + 'r2kit'), { rigFig } = require(RD + 'rig'), { f } = K;
module.exports = () => { const C = hy.card('el_turn_the_ring', { land: [600, 200] });
  ['duelist','oracle','alchemist','hexweaver','bulwark','vessel'].forEach((k, i) => { const at=[95+i*185, 420];
    let R; try { R = rigFig(C, k, {}, { at, scale: 0.62, filter:'url(#fig)' }); } catch(e) { console.log(k, e.message); return; }
    C.raw(`<text x="${at[0]-60}" y="30" font-size="16" fill="#ff0">${k}</text>`);
    for (const b of R.bones()) { const j = R.J(b); C.raw(`<circle cx="${f(j[0])}" cy="${f(j[1])}" r="3" fill="red"/><text x="${f(j[0] + 4)}" y="${f(j[1])}" font-size="9" fill="#ff0">${b}</text>`); } console.log(k, R.bones().join(' ')); });
  return C.svg(); };
