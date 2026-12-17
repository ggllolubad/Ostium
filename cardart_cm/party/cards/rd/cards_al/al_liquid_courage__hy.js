'use strict';
// Aqua Vitae (al_liquid_courage). Chain: at the foot of a stone stair that climbs away into the dark (a pair of eyes
// waits at its head), the duelist stands ready to go up first, his free hand hanging back at his side -> the alchemist,
// sitting on a fallen block behind him, leans in and reaches up and presses a bottle of aqua vitae into that hand ->
// the duelist's fingers close on its neck over the alchemist's hand on its body (A hero sheds 4 stress; Brew a Mead).
// Anchors: the duelist's arms are set from his joints, hanging (the near hand a little behind his hip);
// the bottle hangs from that fist by its neck (cut-out al_liquid_courage, its neck and foot measured in its own
// pixels); the alchemist's near fist is solved onto the bottle's body, below the duelist's fist; the alchemist's
// seat is set from his measured pelvis and his feet stand on the floor line (the sit is set from its joints); the
// stair's lowest step starts at the duelist's hip, so the steps climb away behind him.
// Layers: the stair (top step first) and the eyes -> the seat block -> the alchemist -> the duelist (in front of the stair) -> the bottle ->
// the alchemist's near fist over its body -> the duelist's near fist over its neck.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('al_liquid_courage', { land: [700, 260] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null';
  // the duelist, standing at the right facing left toward the alchemist, the stair behind him; rapier and dagger
  // hidden (the hand that takes the bottle is free); his near hand reaches down for the bottle, his far arm hangs
  const dsc = 0.84, dbase = { torso: 4, head: 10 }, dopt0 = { cls: 'duelist', scale: dsc, hide: ['rapier', 'dagger'], mirror: true };
  const D0 = A.hero(C, dbase, Object.assign({ at: [690, 400] }, dopt0)), dlow = Math.max(D0.J('foot_n')[1], D0.J('foot_f')[1]) + 14 * dsc;
  const dopt = Object.assign({ at: [690, 400 + floorY - dlow] }, dopt0), D1 = A.hero(C, dbase, dopt), dhip = D1.J('pelvis');
  const take = [dhip[0] - 160, dhip[1] - 40];
  const df = A.reach(C, dbase, 'f', [dhip[0] + 10, dhip[1] + 100], Object.assign({ bend: [0, 160] }, dopt), { ua: [-180, 180, 8], fa: [-160, 160, 8] });
  const dn = A.reach(C, df.pose, 'n', take, Object.assign({ bend: [0, 160] }, dopt), { ua: [-180, 180, 5], fa: [-160, 160, 5] });
  // the bottle: its neck in the duelist's fist, hanging straight
  const D = A.hero(C, dn.pose, dopt), dfist = D.fist('n');
  const M = A.META.al_liquid_courage, neckI = [M.endLo[0] + 6, M.endLo[1] + 70], footI = M.endHi, bL = 150;
  const Hb = A.hold(C, 'al_liquid_courage', neckI, footI, [dfist[0], dfist[1] - 2], 96, bL, { skip: true });
  const body = Hb.at([footI[0] * 0.7 + neckI[0] * 0.3, footI[1] * 0.62 + neckI[1] * 0.38]);
  // the alchemist sitting on a block behind him: thighs level, shins down, leaning in, looking up at him
  const sc = 0.96, base = { torso: 14, head: -14, thigh_n: -86, shin_n: 84, thigh_f: -78, shin_f: 80 }, o0 = { scale: sc, hide: ['flask', 'apron'], hand: 'hand_n' };
  const A0 = A.hero(C, base, Object.assign({ at: [388, 400] }, o0)), low = Math.max(A0.J('foot_n')[1], A0.J('foot_f')[1]) + 12 * sc;
  const o = Object.assign({ at: [388, 400 + floorY - low] }, o0), R0 = A.hero(C, base, o), hip = R0.J('pelvis'), kneeN = R0.J('shin_n');
  const bf = A.reach(C, base, 'f', [kneeN[0] - 10, kneeN[1] - 14], o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', body, Object.assign({ bend: [-150, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  // the stair: steps climbing away to the right from past the duelist's front foot, into the dark
  const sx = dhip[0] + 10, rise = 46, run = 64;
  for (let i = 5; i >= 0; i--) { const y = floorY - rise * (i + 1) + 6; S.slab(C, sx + i * run, 1180, y - 18, y, { col: i > 2 ? '#4e4a44' : '#66615a', inset: 10, bottom: y + rise + 4 }); }
  C.raw(`<rect x="${sx + 3 * run}" y="0" width="${1120 - sx}" height="${floorY - rise * 4}" fill="#0a0806" opacity="0.5" filter="url(#soft2)"/>`);
  K.eyes(C, [[Math.min(1060, sx + 4 * run + 40), floorY - rise * 6 - 60, 0.8, 0.9]]);
  // the seat: a fallen block under him, its top at his seat
  const seatY = hip[1] + 26 * sc;
  P.ground(C, hip[0] + 30, 260, floorY + 4, 0.45);
  S.slab(C, hip[0] - 110, hip[0] + 70, seatY - 16, seatY, { col: '#6e6a62', inset: 16, bottom: floorY + 4 });
  R.put();
  P.ground(C, dhip[0], 180, floorY + 4, 0.4);
  D.put();
  A.pin(C, 'al_liquid_courage', Hb.ip, Hb.cp, Hb.a, Hb.s);
  R.over(['hand_n']);
  D.over(['hand_n']);
  require('fs').appendFileSync(dbg, `courage df ${df.d.toFixed(1)} take ${take.map(Math.round)} dn ${dn.d.toFixed(1)} bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} dfist ${dfist.map(Math.round)} nf ${nf.map(Math.round)} body ${body.map(Math.round)} s ${Hb.s.toFixed(3)} head ${R.bbox('head').map(Math.round)} dhead ${D.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
