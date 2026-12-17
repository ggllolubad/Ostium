const RD='/home/claude/cardart_cm/party/cards/rd/';
const K = require(RD+'r2kit'), P = require(RD+'r2parts'), X = require(RD+'parts_hx'), { hy, f } = K;
module.exports = () => { const C = hy.card('twofold_curse', { land: [700, 300] }); P.inkDefs(C);
  const o = { at: [300, 470], scale: 1.3, rot: 0 };
  const R = X.draw(C, {}, o);
  const R2 = X.probe({}, o);
  for (const b of ['pelvis','torso','head','upperarm_n','forearm_n','hand_n','upperarm_f','forearm_f','hand_f','thigh_n','shin_n']) { const p=R2.J(b); console.error(b, p.map(Math.round)); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="red"/>`); }
  return C.svg(); };
