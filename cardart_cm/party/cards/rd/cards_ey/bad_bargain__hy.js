'use strict';
// Bad Bargain (exhaust set, Hexweaver, Pactbound). Redo 2 (director: the stick read as a thermometer; the knife thrust
// repeated Burnt Offering's).
// Chain: the Pactbound's tally of what she owes is a split hazel stick, notched -> she has pressed her own bloody thumb
// over its newest notch (a Blood Debt goes into her deck) -> and with that same stick she cracks the foe across the
// hood: a cheap blow, paid for in blood (the hit and the debt are one action, one object). She lunges in, the stick
// swung up and over in her near fist, her far arm flung back behind her for the swing.
// Anchor: her near fist (solved up and forward); the stick is laid through it at the swing's angle; the foe is placed
// so that the stick's head lands on the side of its hood; the blow's burst sits at that contact point.
// Layers: her far arm (behind her body) -> foe -> hero -> the swing's trail -> the stick -> her near fist again over its
// butt -> the thumbprint and her blood on the stick -> the burst at the contact.
const K = require('../r2kit'), P = require('../r2parts'), CK = require('../../card_kit'), Y = require('../parts_ey'), X = Y.HX, S = Y.S, { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('bad_bargain', { land: [760, 300] }); P.inkDefs(C); Y.defs(C);
  Y.floor(C, 500);
  const sc = 1.0, o = { at: [330, 400], scale: sc, rot: 0, hide: ['pin', 'poppet'] };
  const base = { torso: 40, head: 22, thigh_n: -30, shin_n: 34, thigh_f: 28, shin_f: 4 };
  const near = X.reach(base, o, 'n', [580, 196], { sh: [-150, -60], el: [0, 60] }), Fn = near.c;
  const pel = X.probe(near.pose, o).J('upperarm_f');
  const far = X.reach(near.pose, o, 'f', [pel[0] - 120, pel[1] + 150], { sh: [-40, 220], el: [-120, 120] }), Ff = far.c, pose = far.pose;
  // the stick: through the fist, angled down onto the foe; its butt just out of the fist's heel
  const th = 36 * Math.PI / 180, dv = [Math.cos(th), Math.sin(th)], L = 290, butt = [Fn[0] - dv[0] * 20, Fn[1] - dv[1] * 20], head = [butt[0] + dv[0] * L, butt[1] + dv[1] * L];
  const hit = Y.lerp(butt, head, 0.9);
  // the foe, placed so the stick's head lands on the side of its hood
  const fo = { h: 480 }, m = hy.foe(C, 'recoil', Object.assign({ at: [0, 0], measure: true }, fo)), fat = [hit[0] + 6 - m.top[0], hit[1] + 14 - m.top[1]];
  const armF = ['upperarm_f', 'forearm_f', 'hand_f'];
  X.draw(C, pose, o, { only: armF });
  const F = hy.foe(C, 'recoil', Object.assign({ at: fat }, fo));
  X.draw(C, pose, o, { hide: ['pin', 'poppet'].concat(armF) });
  // the swing's blur: a pale crescent swept round her shoulder from above down to the stick's outer half, fading back
  { const sh = X.probe(pose, o).J('upperarm_n'), A = Y.lerp(butt, head, 0.45), B = head, ra = Math.hypot(A[0] - sh[0], A[1] - sh[1]), rb = Math.hypot(B[0] - sh[0], B[1] - sh[1]), a1 = Math.atan2(B[1] - sh[1], B[0] - sh[0]), sw = 0.42, gid = 'sw' + C.id_();
    const arc = (rr, a0, a2, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a2 - a0) * i / n; return [sh[0] + Math.cos(a) * rr, sh[1] + Math.sin(a) * rr]; });
    const pts = arc(rb, a1 - 0.03, a1 - sw).concat(arc(ra, a1 - sw * 0.6, a1 - 0.03));
    const P0 = arc(rb, a1, a1 - sw, 1); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(P0[0][0])}" y1="${f(P0[0][1])}" x2="${f(P0[1][0])}" y2="${f(P0[1][1])}"><stop offset="0" stop-color="#f0dcb8" stop-opacity="0.5"/><stop offset="1" stop-color="#f0dcb8" stop-opacity="0"/></linearGradient>`);
    C.raw(`<path d="${Y.D(pts, true)}" fill="url(#${gid})" filter="url(#eyb2)"/>`);
    for (const k of [0.97, 0.8, 0.62]) { const rr = ra + (rb - ra) * (k - 0.45) / 0.55; C.raw(`<path d="${Y.D(arc(rr, a1 - 0.04, a1 - sw * (0.5 + 0.4 * k), 8))}" fill="none" stroke="#f6e8cc" stroke-width="2" opacity="0.45" stroke-linecap="round"/>`); } }
  const T = Y.tallyStick(C, butt, head, 30, { notches: [0.4, 0.47, 0.57, 0.63, 0.73], seed: 3 });
  X.draw(C, pose, o, { only: ['hand_n'] });
  // her thumb's print in blood over the newest notch (the one nearest her hand), wet, running down the face
  const pr = T.at(0.33, -0.12);
  Y.bloodPrint(C, pr, Math.atan2(dv[1], dv[0]) * 180 / Math.PI, 40);
  { const q = T.at(0.31, -0.62); X.bloodRun(C, [q, [q[0] - 1, q[1] + 10], [q[0] - 1.5, q[1] + 18]], 3.6, 1.6, { bead: false }); }
  // the blow: the burst where the head meets the hood, a few chips of bark knocked off it
  C.burst([hit[0] + 8, hit[1] - 4], 40, { dir: [0.6, 0.8] });
  for (const [dx, dy, a] of [[26, -26, -40], [40, -6, -5], [8, -42, -80]]) Y.woodSplinter(C, [head[0] + dx - 10, head[1] + dy], [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], 14, 4);
  if (DBG) { console.warn('  HY x: ' + JSON.stringify({ near: Math.round(near.d), far: Math.round(far.d), Fn, Ff, hit })); for (const q of [Fn, Ff, hit, F.head]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`); }
  return C.svg();
};
