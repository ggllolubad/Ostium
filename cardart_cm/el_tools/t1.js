const RD = '/home/claude/cardart_cm/party/cards/rd/';
const hy = require(RD + 'hy'), K = require(RD + 'r2kit'), EL = require(RD + 'parts_el'), P = require(RD + 'r2parts'), { f } = K;
module.exports = () => { const C = hy.card('el_turn_the_ring', { land: [600, 200] }); P.inkDefs(C);
  ['fire','frost','lightning','water','toxin','void'].forEach((c, i) => { EL.glyph(C, c, [90 + i * 120, 90], 90); EL.inkBlot(C, [90 + i * 120, 230], 26, c, { runs: 2 }); });
  const R = EL.hero(C, { upperarm_n: -30, forearm_n: 20 }, [900, 430], 1.3, { hide: ['sign', 'book'] }); R.put();
  for (const k of ['thumb','index','middle','ring','little']) { const q = R.tipOf(k); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="#f0f"/>`); }
  const g = R.grip(), ax = R.gripAxis(); C.raw(`<circle cx="${f(g[0])}" cy="${f(g[1])}" r="4" fill="#0f0"/><path d="M${f(g[0]-ax[0]*60)},${f(g[1]-ax[1]*60)}L${f(g[0]+ax[0]*60)},${f(g[1]+ax[1]*60)}" stroke="#0f0" stroke-width="2"/>`);
  EL.inkStroke(C, [[100, 400], [250, 380], [400, 420]], 20, 'fire');
  EL.spark(C, [[150, 560], [250, 500], [330, 480]]);
  return C.svg(); };
