'use strict';
// Heavy Quarrel. Chain: the Pursuivant down on his near knee in the mud (the near shin flat on the ground, the foot
// behind), bow at his cheek aimed up, just loosed -> a thick bolt with a heavy square iron head -> strikes the cleaver
// the foe holds up before its face as a guard: sparks off the blade -> the cleaver is torn out of the hand, turning away
// up and back, the fingers springing open (guard snapped aside).
// 3D: the foe stands a few strides off, mid-right, its near forearm raised across in front of its hood (bent, tapered,
// a hand), its other arm hidden behind it. The cleaver's place is computed from that hand (pushed on along the bolt's way
// and turned), the strike point is on its blade, and the bow is aimed (two passes) at that strike point, so the bolt
// meets the blade on the muzzle's line.
// Layers: mud floor (fades) -> foe -> its guard arm -> cleaver -> sparks -> bolt -> figure -> contact shadows.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), HX = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_heavy_quarrel', { land: [820, 220] });
  P.inkDefs(C);
  const tilt = C.tilt || 0, floorY = 600;
  // kneeling: far thigh forward, far shin upright; near thigh straight down, near shin flat on the ground behind
  // (the card's tilt is taken out of the near leg so the shin lies level on the floor)
  const s = 0.8, base = { thigh_f: -63, shin_f: 44, thigh_n: -18 - tilt, shin_n: 78, torso: -3 };
  const o0 = { at: [235, 452], scale: s, bow: 'loosed' };
  const P0 = A.hero(C, base, o0), kneeB = Math.max(...P0.pts('shin_n').map(q => q[1]));
  const o = Object.assign({}, o0, { at: [235, 452 + (floorY - 2 - kneeB)] });   // the shin's underside on the floor
  const R0 = A.hero(C, base, o), hj = R0.J('head'), cheek = [hj[0] + 22 * s, hj[1] - 40 * s];
  // the floor: trodden mud, lit a little toward the light, its far edge fading off
  S.floorFade(C, 520, { col: '#5a4632', op: 0.9, band: 90 });
  // the foe (no arms of its own), then its guard arm drawn as a limb
  const Fh = 520, Fk = Fh / 600, F = hy.foe(C, 'stand', { at: [870, 612], h: Fh });
  const sh = [F.shoulder[0] + 26 * Fk, F.shoulder[1] + 22 * Fk], el = [F.head[0] - 118 * Fk, F.head[1] + 118 * Fk], wr = [F.head[0] - 86 * Fk, F.head[1] - 8 * Fk];
  const arm = A.foeArm(C, sh, el, wr, Fk, { hand: 'open' });
  // the cleaver: it stood up out of the fist along the forearm; now pushed up and back off the open hand and turned
  const rotd = (v, d) => { const r = d * Math.PI / 180; return [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r)]; };
  const cu = rotd(arm.u, 70), cw = [arm.hand[0] + arm.u[0] * 34 * Fk + 26, arm.hand[1] + arm.u[1] * 34 * Fk - 6];
  const q = (a2, b2) => [cw[0] + (cu[0] * a2 + cu[1] * b2) * Fk, cw[1] + (cu[1] * a2 - cu[0] * b2) * Fk];   // steelCleaver's frame
  const hit = A.lerp2(q(36, 12), q(76, 12), 0.5);
  const aimAt = deg => A.aim(C, base, o, { butt: cheek, deg, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  let Q = aimAt(-12); Q = aimAt(Math.round(Math.atan2(hit[1] - Q.B.boltTip[1], hit[0] - Q.B.boltTip[0]) * 10 * 180 / Math.PI) / 10);
  const B = Q.B, u0 = [hit[0] - B.boltTip[0], hit[1] - B.boltTip[1]], ul = Math.hypot(u0[0], u0[1]), u = [u0[0] / ul, u0[1] / ul];
  // its turn: two faint arcs behind it
  for (const [r0, op] of [[1.05, 0.4], [1.18, 0.25]]) { const a0 = Math.atan2(arm.u[1], arm.u[0]), a1 = Math.atan2(cu[1], cu[0]), R = 112 * Fk * r0, pts = [];
    for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; pts.push([cw[0] + Math.cos(a) * R, cw[1] + Math.sin(a) * R]); }
    P.dry(C, pts, 4, '#e8dcc4', { dry: 1, body: false, op, bristles: 3 }); }
  HX.steelCleaver(C, cw, cu, 1, Fk, {});
  const L = 1.6 * 101.28 * s;
  A.sparks(C, hit, [-u[0] * 0.4 + 0.1, -u[1] - 0.9], 62, { n: 13, sp: 80, seed: 3 });
  A.bolt(C, [hit[0] - u[0] * 2, hit[1] - u[1] * 2], u, L, { head: 'heavy', w: 12, halo: 3, vane: '#e2d4ae' });
  A.trailBack(C, [hit[0] - u[0] * (L + 20), hit[1] - u[1] * (L + 20)], u, 130, { n: 4, spread: 10, op: 0.45 });
  // contact shadows under the near knee and shin and the far foot
  const R = Q.R, sn = R.pts('shin_n'), x0 = Math.min(...sn.map(p => p[0])), x1 = Math.max(...sn.map(p => p[0]));
  C.raw(`<ellipse cx="${f((x0 + x1) / 2)}" cy="${floorY + 2}" rx="${f((x1 - x0) / 2 + 14)}" ry="7" fill="#000" opacity="0.4" filter="url(#soft)"/>`);
  const ff = R.J('foot_f'); C.raw(`<ellipse cx="${f(ff[0] + 6)}" cy="${floorY + 2}" rx="40" ry="6" fill="#000" opacity="0.4" filter="url(#soft)"/>`);
  R.put();
  A.log('pv_heavy_quarrel', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} hit ${hit.map(Math.round)} tip ${B.boltTip.map(Math.round)} kneeB ${Math.round(kneeB)} shin ${[x0, x1].map(Math.round)} head ${R.bbox('head').map(Math.round)} tilt ${tilt}`);
  return C.svg();
};
