'use strict';
// Wind and Hold. Reversed, close on the bow. Chain: the Pursuivant (mirrored, at the right) holds the spanned bow level
// before his chest, head bent to it -> his far hand lays a long war-bolt into the groove (much longer than his quarrels,
// a heavy square head, long vanes), its head reaching out past the prod -> his near fist on the stock presses the horn
// nut closed over the string (the nut drawn turning into its catch, a short arc on it) (Span; next Shot Pierce 3).
// Anchors: the bow is the rig's (bow 'empty': spanned, no bolt); the war-bolt is drawn in the measured groove from the
// nut to past the prod; the far fist solved onto the bolt's middle.
// Layers: figure (bow empty) -> war-bolt in the groove -> far fist over it -> the nut's turn arc.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_wind_and_hold', { land: [260, 140] });
  P.inkDefs(C);
  const s = 1.8, base = { head: 22, torso: 8 }, o = { at: [960, 660], scale: s, mirror: true, bow: 'empty' };
  const R0 = A.hero(C, base, o), B0 = A.bow(R0);
  const Q = A.aim(C, base, o, { butt: [B0.butt[0] - 10, B0.butt[1] - 120], deg: 180 + 6, ua: [-180, 180, 4], fa: [-160, 40, 4], bend: [-150, 5], wrist: [-180, 180], far: false });
  const B = Q.B, tail = B.boltTail, dir = B.dir, Lw = 2.3 * 101.28 * 0.847 * s, tip = [tail[0] + dir[0] * Lw, tail[1] + dir[1] * Lw];
  const mid = [tail[0] + dir[0] * Lw * 0.22, tail[1] + dir[1] * Lw * 0.22 - 6];
  const rf = A.reach(C, Q.pose, 'f', mid, o, { ua: [-180, 180, 4], fa: [-150, 20, 4] });
  const R = A.hero(C, rf.pose, o); R.put();
  // being laid in: its head already in the groove past the prod, its tail still up in his far fist, coming down into it
  const ff = R.fist('f'), hd = B.at(3.95, -11), d0 = [hd[0] - ff[0], hd[1] - ff[1]], dl = Math.hypot(...d0), du = [d0[0] / dl, d0[1] / dl];
  A.bolt(C, [hd[0] + du[0] * 30, hd[1] + du[1] * 30], du, dl + 110, { head: 'heavy', w: 15, halo: 3, vane: ['#5a3a22', '#e2d4ae'] });
  R.over(['hand_f']);
  // the nut turning shut over the string: a short arc round it
  { const n = B.nut, pts = []; for (let i = 0; i <= 8; i++) { const a = -2.4 + i * 0.22; pts.push([n[0] + Math.cos(a) * 30, n[1] + Math.sin(a) * 30]); } P.dry(C, pts, 4, '#f0e4cc', { dry: 1, body: false, op: 0.8, bristles: 3 }); }
  A.log('pv_wind_and_hold', `d ${Q.d.toFixed(1)} rf ${rf.d.toFixed(1)} nut ${B.nut.map(Math.round)} tip ${tip.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
