'use strict';
// Hamper (al_restock). Chain: kneeling on one knee at his wicker hamper, lid open, the alchemist lowers a flask he
// has just filled (brimming, the cork pushed home, the draught still running down its side) into the straw by its
// neck -> it goes in beside the full flasks already banked there, in their straw, ready (Refill 1 flask. Bank 1).
// His head is bowed over the work; his far arm hangs behind him.
// Anchors: the kneel is set from its joints so his near foot and far knee stand on the floor line; the near fist is
// solved onto a point low and forward of the raised knee; the flask hangs from that fist by its neck; the hamper is
// placed FROM the flask: a point of its own opening (computed from its corners) sits under the flask's foot, sunk
// 12 px into the straw, and its height is what puts its bottom on the floor line.
// Layers: floor shadow -> the hamper's lid, inside, straw and back rim -> the banked flasks -> the alchemist -> the
// new flask -> near fist over its neck -> the hamper's front and side faces (they hide the flasks' lower bodies and
// the new flask's foot) .
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('al_restock', { land: [640, 300] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null';
  // the kneel (as Flash Pan): near thigh level, near shin down, far knee on the floor; leaning in over the hamper
  const scale = 0.98, base = { torso: 34, head: 26, thigh_n: -82, shin_n: 78, thigh_f: 6, shin_f: 88 }, o0 = { scale, hide: ['flask', 'apron'], hand: 'hand_n' };
  const K0 = A.hero(C, base, Object.assign({ at: [300, 400] }, o0)), low = Math.max(K0.J('foot_n')[1] + 10 * scale, K0.J('shin_f')[1] + 16 * scale);
  const at = [300, 400 + floorY - low], o = Object.assign({ at }, o0);
  const R0 = A.hero(C, base, o), knee = R0.J('shin_n'), hip = R0.J('pelvis');
  // the near fist low and forward past the knee (the anchor); the far arm hanging behind
  const bf = A.reach(C, base, 'f', [hip[0] - 40, hip[1] + 60], o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [knee[0] + 130, knee[1] - 20], Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  // the flask hangs from the fist by its neck; the hamper is placed FROM it: its opening's slot (u, v) under the
  // flask's foot, the foot sunk 12 px into the straw, the hamper's bottom on the floor
  const k = 0.95, fm = [nf[0] + 2, nf[1] + 4], foot = [fm[0], fm[1] + 108 * k];
  const W = 190, dv = [66, -34], u0 = 0.18, v0 = 0.45, Hh = (floorY + 2) - (foot[1] - 12) + dv[1] * v0 - W * 0.03 * u0, bl = [foot[0] + W * 0.04 - W * 1.08 * u0 - dv[0] * v0, floorY + 2];
  const Hm = A.hamper(C, bl, W, Hh, dv, { lidH: 0.9 });
  const slot = (u, v) => [Hm.TL[0] + (Hm.TR[0] - Hm.TL[0]) * u + dv[0] * v, Hm.TL[1] + (Hm.TR[1] - Hm.TL[1]) * u + dv[1] * v];
  P.ground(C, hip[0] + 10, 200, floorY + 4, 0.45);
  Hm.back();
  // the banked flasks, standing in the straw: three, each its own colour and height
  for (const [u, v, liq, kk] of [[0.48, 0.55, '#3e6a2e', 0.9], [0.7, 0.35, '#b08a24', 0.82], [0.88, 0.62, '#5a2a5a', 0.86]]) { const q = slot(u, v); A.flask(C, [q[0], q[1] - 80 * kk], kk, { liq, level: q[1] - 64 * kk }); }
  R.put();
  // the new flask, hanging from the fist by its neck: full to the shoulder, wet down its side
  A.flask(C, fm, k, { liq: '#8a2a1e', level: fm[1] + 58 * k, wet: true, tint: '#e4f0ea' });
  R.over(['hand_n']);
  Hm.frontF();
  require('fs').appendFileSync(dbg, `restock bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} knee ${knee.map(Math.round)} H ${Hh.toFixed(0)} bl ${bl.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
