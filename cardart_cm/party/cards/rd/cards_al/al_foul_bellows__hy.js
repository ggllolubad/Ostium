'use strict';
// Foul Bellows. Chain: the alchemist, braced with his knees bent, works a pair of hand bellows held at his hips by
// both handles (near fist on the upper handle, far fist on the lower) -> the fume he has drawn into them leaves the
// brass nozzle as a tight green jet -> the jet strikes the nearest foe's chest and breaks into curling billows there
// (Apply 3 Toxin) -> the billows roll on sideways over the foes either side (copy the target's Toxin onto them; the target stands nearest, the two beside it further along the line, so the
// jet has a clear path).
// Anchors: the far fist is solved onto a point at hip height in front of him (the lower grip); the bellows' nose is
// placed from that fist along the line to the middle foe's measured chest; the near fist is solved onto a point above
// the lower grip, and the upper board is hinged at the nose up to wherever that fist actually landed (the boards pivot
// at the nose, so the upper grip IS the measured near fist). The jet starts at the nozzle's computed mouth and ends on
// the middle foe's measured chest; the side billows end on the side foes' measured heads.
// Layers: the two far foes -> the target -> the alchemist -> lower handle,
// bellows, upper handle -> both fists over the handles -> the jet -> the billows on the foes -> the foes' eyes.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_foul_bellows', { land: [800, 330] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null';
  // the target nearest, the two beside it further along the line (the fume rolls on from one to the next)
  const FL = hy.foe(C, 'stand', { at: [905, 612], h: 400, back: true }), FR = hy.foe(C, 'stand', { at: [1045, 612], h: 384, back: true });
  const FM = hy.foe(C, 'recoil', { at: [770, 612], h: 452 });
  // the alchemist, whole, braced: knees bent, leaning back a little against the push of the bellows
  const scale = 0.9, at = [210, floorY - 258 * 0.9], base = { torso: -4, head: 2, thigh_n: -26, shin_n: 22, thigh_f: 18, shin_f: 10 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), hip = R0.J('pelvis');
  // the far fist low at the hip, out in front (elbow bent, the upper arm down along the body)
  const gLt = [hip[0] + 118, hip[1] + 8];
  const elbowDown = R => { const s = R.J('upperarm_f'), e = R.J('forearm_f'); return Math.abs(Math.atan2(e[0] - s[0], e[1] - s[1]) * 180 / Math.PI - 20) * 0.6; };
  const bf = A.reach(C, base, 'f', gLt, o, { ua: [-120, 150, 4], fa: [-150, 60, 4], score: elbowDown });
  const R1 = A.hero(C, bf.pose, o), gL = R1.fist('f');
  const aim = A.ang(gL, FM.chest) * Math.PI / 180, ua = [Math.cos(aim), Math.sin(aim)];
  const N = [gL[0] + ua[0] * 215 + ua[1] * 30, gL[1] + ua[1] * 215 - ua[0] * 30];   // the nose: ahead of the lower grip, a little above its line
  const gUt = [gL[0] + 4, gL[1] - 84];
  const elbowDownN = R => { const s = R.J('upperarm_n'), e = R.J('forearm_n'); return Math.abs(Math.atan2(e[0] - s[0], e[1] - s[1]) * 180 / Math.PI - 30) * 0.6; };
  const bn = A.reach(C, bf.pose, 'n', gUt, Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4], score: elbowDownN });
  const R = A.hero(C, bn.pose, o), gU = R.fist('n');
  P.ground(C, at[0] + 10, 170, floorY + 4, 0.45);
  // the far billows first: the fume that has rolled on behind the side foes' hoods
  const FUc = A.FUME;
  R.put();
  const B = A.bellows(C, N, gU, gL, { nozzle: 84, board: 0.8 });
  R.over(['hand_f', 'hand_n']);
  // the jet: tight at the nozzle's mouth, a dense core of streaks that hardly spreads, breaking up as it nears the foe
  const tip = B.tip, hit = [FM.chest[0] - 8, FM.chest[1] - 6], L = Math.hypot(hit[0] - tip[0], hit[1] - tip[1]), u = [(hit[0] - tip[0]) / L, (hit[1] - tip[1]) / L], nn = [-u[1], u[0]];
  // the jet's body: a narrow soft wedge that hardly opens, then the dense streaks of it along its length
  C.raw(`<path d="${poly([[tip[0] + nn[0] * 6, tip[1] + nn[1] * 6], [hit[0] - u[0] * L * 0.15 + nn[0] * 30, hit[1] - u[1] * L * 0.15 + nn[1] * 30], [hit[0] - u[0] * L * 0.15 - nn[0] * 30, hit[1] - u[1] * L * 0.15 - nn[1] * 30], [tip[0] - nn[0] * 6, tip[1] - nn[1] * 6]])}" fill="${FUc.body}" opacity="0.55"/>`);
  for (let k = 0; k < 9; k++) { const s0 = (k / 8 - 0.5), pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6, wob = Math.sin(t * 6 + k * 1.7) * 3 * t; pts.push([tip[0] + u[0] * L * 0.86 * t + nn[0] * (s0 * (9 + 46 * t * t) + wob), tip[1] + u[1] * L * 0.86 * t + nn[1] * (s0 * (9 + 46 * t * t) + wob)]); }
    P.dry(C, pts, k % 3 === 1 ? 8 : 6, k % 2 ? FUc.lit : (k % 3 ? FUc.body : FUc.shade), { dry: 0.3, body: false, op: 0.95, bristles: 3 }); }
  // where it strikes: it piles up on the chest and bursts out in curling billows, then rolls on sideways at chest
  // height along the line, round the two foes beyond (their hoods stand clear above it)
  const SM = { col: '#7e8a34', shade: '#2e3a12', op: 0.7 }, cL = A.lerp2(FL.chest, FL.head, 0.15), cR = A.lerp2(FR.chest, FR.head, 0.15);
  S.smoke(C, [[hit[0] + 10, hit[1] + 6], [hit[0] + 60, hit[1] + 20], [cL[0] - 30, cL[1] + 10], [cL[0] + 50, cL[1]], [cR[0] - 10, cR[1] + 10], [cR[0] + 70, cR[1] - 10]], 70, SM);
  A.billows(C, [[hit[0] - 20, hit[1] + 2], [hit[0] - 6, hit[1] - 34], [hit[0] + 34, hit[1] - 10]], 32, 42, { n: 3, jit: 0.3, wisps: 1, op: 0.88 });
  A.billows(C, [[hit[0] + 54, hit[1] + 22], [cL[0] - 20, cL[1] + 16], [cL[0] + 40, cL[1] + 4]], 30, 42, { n: 5, jit: 0.5, wisps: 2, op: 0.8 });
  A.billows(C, [[cL[0] + 70, cL[1] - 4], [cR[0] - 20, cR[1] + 10], [cR[0] + 44, cR[1] - 4]], 26, 44, { n: 5, jit: 0.5, wisps: 2, op: 0.76 });
  for (const F of [FL, FM, FR]) A.foeEyes(C, F);
  require('fs').appendFileSync(dbg, `bellows bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} gL ${gL.map(Math.round)} gU ${gU.map(Math.round)} N ${N.map(Math.round)} tip ${tip.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
