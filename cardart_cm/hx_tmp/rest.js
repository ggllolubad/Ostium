const RD='/home/claude/cardart_cm/party/cards/rd/';
const K = require(RD+'r2kit'), X = require(RD+'parts_hx'), { hy, f } = K;
module.exports = () => { const C = hy.card('silver_lie', { land: [700, 300] });
  const pose = JSON.parse(process.env.POSE || '{}'), o = { at: [560, 330], scale: +(process.env.SC || 1.0), hide: (process.env.HIDE || '').split(',').filter(Boolean) };
  const R = X.draw(C, pose, o);
  for (const b of R.bones()) { const p = R.J(b); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4" fill="#0f0"/><text x="${f(p[0] + 5)}" y="${f(p[1] - 3)}" font-size="13" fill="#0f0">${b}</text>`); }
  try { const t = R.tip('pin'); C.raw(`<circle cx="${f(t[0])}" cy="${f(t[1])}" r="5" fill="#f0f"/>`); } catch (e) {}
  return C.svg(); };
