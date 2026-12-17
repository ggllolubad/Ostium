'use strict';
// Cauterize. Chain: a brazier of live coals, a second iron heating in it -> the alchemist has drawn the hot iron out
// and lays its glowing end flat on the open gash in his own near forearm -> the wound sears shut under it: smoke
// curls up from the flesh, the blood stops (heals 5, gains 1 Fire).
// Anchors: the gash lies on the rig's own near forearm (between its measured elbow and wrist); the iron runs from the
// rig's measured far fist to the gash; the spare iron lies in the brazier's traced coal bed
// (trace/al__al_cauterize.json).
// Layers: brazier -> spare iron in the coals -> glow -> the alchemist -> the gash -> the iron -> far fist over its grip
// -> the glow at the touch -> smoke off the wound -> sparks.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
// a cautery iron from grip a to its flat end b: a round iron bar, dark at the grip, red then yellow-white toward the end
function iron(C, a, b, w = 9, hot = 0.45) { const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]], gid = 'ir' + C.id_(), q = (t, s) => [a[0] + d[0] * t + n[0] * s, a[1] + d[1] * t + n[1] * s];
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${A.g(a[0])}" y1="${A.g(a[1])}" x2="${A.g(b[0])}" y2="${A.g(b[1])}"><stop offset="0" stop-color="#2e2f33"/><stop offset="${A.g(1 - hot)}" stop-color="#3a3336"/><stop offset="${A.g(1 - hot * 0.55)}" stop-color="#b8401a"/><stop offset="${A.g(1 - hot * 0.2)}" stop-color="#f29a3a"/><stop offset="1" stop-color="#fff0b8"/></linearGradient>`);
  const body = [q(-0.02, -w * 0.5), q(0.86, -w * 0.5), q(0.9, -w * 0.9), q(1.0, -w * 0.95), q(1.02, 0), q(1.0, w * 0.95), q(0.9, w * 0.9), q(0.86, w * 0.5), q(-0.02, w * 0.5)];
  C.raw(`<path d="${smooth(body, true, 0.35)}" fill="url(#${gid})" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${f(q(0.02, -w * 0.2)[0])},${f(q(0.02, -w * 0.2)[1])}L${f(q(0.8, -w * 0.2)[0])},${f(q(0.8, -w * 0.2)[1])}" stroke="#c9ccd2" stroke-width="1.5" stroke-linecap="round" opacity="0.55" stroke-dasharray="${f(L * 0.3)} ${f(L * 0.08)} ${f(L * 0.2)} ${f(L)}"/><path d="M${f(q(0.05, w * 0.28)[0])},${f(q(0.05, w * 0.28)[1])}L${f(q(0.84, w * 0.28)[0])},${f(q(0.84, w * 0.28)[1])}" stroke="#000" stroke-width="2" opacity="0.35"/>`); }
module.exports = () => {
  const C = hy.card('al_cauterize', { land: [520, 280] });
  P.inkDefs(C);
  // the brazier, close at the right, its legs off the bottom of the frame
  const bid = 'al_cauterize', bs = 0.5, Hb = { at: A.at([500, 160], [880, 452], 0, bs) }, coals = A.tracedAt(bid, 'coals', Hb), cc = A.cen(coals);
  A.pin(C, bid, [500, 160], [880, 452], 0, bs);
  iron(C, [cc[0] - 196, cc[1] - 92], [cc[0] - 20, cc[1] + 4], 9, 0.5);
  const ccl = 'cb' + C.id_(); C.def(`<clipPath id="${ccl}"><path d="${A.DL(coals, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${ccl})"><path d="${A.DL(S.chainOf(coals, 'near').map(q => [q[0], q[1] - 2]).concat([[cc[0] + 300, cc[1] + 200], [cc[0] - 300, cc[1] + 200]]), true)}" fill="#3a2114" opacity="0"/></g>`);
  C.glow(cc[0], cc[1] - 10, 200, '#ff9a40', 0.45);
  for (let i = 0; i < 7; i++) { const x = cc[0] - 150 + C.r() * 300, y = cc[1] - 40 - C.r() * 170; C.raw(`<path d="M${f(x)},${f(y)}q${f((C.r() - 0.5) * 8)},-6 ${f((C.r() - 0.5) * 6)},-${f(8 + C.r() * 8)}" stroke="#ffc070" stroke-width="${f(1.4 + C.r() * 1.4)}" stroke-linecap="round" fill="none" opacity="${f(0.5 + C.r() * 0.4)}"/>`); }
  // the alchemist from the hips up: near forearm held out, bared to the iron
  const scale = 1.3, at = [236, 548], base = { torso: 6, head: 16 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), sn = R0.J('upperarm_n');
  const Ln = Math.hypot(R0.J('forearm_n')[0] - sn[0], R0.J('forearm_n')[1] - sn[1]) + Math.hypot(R0.J('hand_n')[0] - R0.J('forearm_n')[0], R0.J('hand_n')[1] - R0.J('forearm_n')[1]);
  const bn = A.reach(C, base, 'n', [sn[0] + Ln * 0.9, sn[1] + Ln * 0.22], o, { ua: [-180, 60, 4], fa: [-150, 40, 4] });
  const R1 = A.hero(C, bn.pose, o), el = R1.J('forearm_n'), wr = R1.J('hand_n'), wound = A.lerp2(el, wr, 0.5), fu = [(wr[0] - el[0]) / Math.hypot(wr[0] - el[0], wr[1] - el[1]), (wr[1] - el[1]) / Math.hypot(wr[0] - el[0], wr[1] - el[1])], fn = [-fu[1], fu[0]];
  const touch = [wound[0] - fu[0] * 20 - fn[0] * 3, wound[1] - fu[1] * 20 - fn[1] * 3], bf = A.reach(C, bn.pose, 'f', [touch[0] + 120, touch[1] - 96], o, { ua: [-90, 150, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, bf.pose, o), fist = R.fist('f');
  R.put();
  // the gash along the forearm: open and dark toward the wrist, already seared black where the iron has been
  const gp = t => [wound[0] + fu[0] * t, wound[1] + fu[1] * t], g2 = (t, s) => [gp(t)[0] + fn[0] * s, gp(t)[1] + fn[1] * s];
  C.raw(`<path d="${smooth([g2(-40, 0), g2(-16, -7), g2(14, -8), g2(46, 0), g2(14, 7), g2(-16, 6)], true, 0.8)}" fill="#7a100a" stroke="#1c0403" stroke-width="2"/><path d="${smooth([g2(-34, 0), g2(-16, -4), g2(-2, -4), g2(-2, 3), g2(-16, 3)], true, 0.8)}" fill="#120c0a"/><path d="${smooth([g2(4, -4), g2(22, -4.4), g2(38, -1)], false, 0.8)}" stroke="#f08070" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.9"/>`);
  A.run(C, g2(26, 5), 30, 3, A.WINE);
  iron(C, [fist[0] - (touch[0] - fist[0]) * 0.1, fist[1] - (touch[1] - fist[1]) * 0.1], touch, 9, 0.5);
  R.over(['hand_f']);
  C.glow(touch[0], touch[1], 42, '#ffd070', 0.75);
  S.smoke(C, [[touch[0] + 4, touch[1] - 8], [touch[0] + 30, touch[1] - 50], [touch[0] + 90, touch[1] - 96], [touch[0] + 130, touch[1] - 170], [touch[0] + 190, touch[1] - 230]], 30, { col: '#b8b0a4', shade: '#4a443e', op: 0.7 });
  for (const [dx, dy] of [[-22, -16], [16, -24], [-8, -34]]) C.raw(`<path d="M${f(touch[0] + dx * 0.4)},${f(touch[1] + dy * 0.4)}L${f(touch[0] + dx)},${f(touch[1] + dy)}" stroke="#ffe2a0" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>`);
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `cauterize reach n ${bn.d.toFixed(1)} f ${bf.d.toFixed(1)} wound ${wound.map(Math.round)} fist ${fist.map(Math.round)}\n`);
  return C.svg();
};
