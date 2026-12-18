'use strict';
// Hasty Reload. Reversed close crop (him mirrored at the right, facing left). Chain: the bow at his hip in his near hand,
// he has jammed the goat's-foot lever over the string one-handed (far fist on the lever's handle) -> the claws slipped
// off: the lever kicks up out of his grip and the string has snapped back across his knuckles -> the glove is torn open
// over the knuckles and blood springs from it (Lose 1 HP) -> the bolt he was fumbling toward the groove is knocked
// from his near fist and drops, turning (Wake, Span: he will try again).
// Anchors: the bow is the rig's at rest (mirrored); the far fist is solved onto a point just above the nut; the lever's
// fork is drawn at the nut (measured bow point), its handle out through the far fist's measured centre and on past it,
// kicked up; the blood leaves the far fist's knuckles (the fist's leading edge toward the prod).
// Layers: figure (bow loosed: the string has gone) -> dropped bolt -> lever (fork, claws, handle) -> far fist over the
// handle -> torn glove and blood -> motion arcs.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_hasty_reload', { land: [240, 140] });
  P.inkDefs(C);
  const s = 1.55, o = { at: [860, 500], scale: s, mirror: true, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), B0 = A.bow(R0);
  const tgt = B0.at(2.0, -100);   // above the stock: the handle kicked up steeply from the nut
  const rf = A.reach(C, {}, 'f', tgt, o, { ua: [-180, 180, 4], fa: [-150, 20, 4] });
  const R = A.hero(C, rf.pose, o); R.put();
  const B = A.bow(R), fist = R.fist('f');
  // ---- the dropped bolt, turning below the bow, a short arc of its fall
  { const p = [B.at(1.6, 0)[0] - 30, B.at(1.6, 0)[1] + 120], a = 62 * Math.PI / 180; A.bolt(C, [p[0] + Math.cos(a) * 70, p[1] + Math.sin(a) * 70], [Math.cos(a), Math.sin(a)], 150, { w: 10, halo: 3, vane: '#e2d4ae' });
    const c = [p[0] - 10, p[1] - 70]; const pts = []; for (let i = 0; i <= 8; i++) { const t = -0.4 + i * 0.12; pts.push([c[0] + Math.cos(t) * 90, c[1] + Math.sin(t) * 90]); } P.dry(C, pts, 4, '#e8dcc4', { dry: 1, body: false, op: 0.3, bristles: 3 }); }
  // ---- the lever: its fork at the nut, kicked up and back, the handle running out through his fist
  const fork = B.at(2.65, -14), hd = [fist[0] - fork[0], fist[1] - fork[1]], hl = Math.hypot(...hd), hu = [hd[0] / hl, hd[1] / hl], hn = [-hu[1], hu[0]];
  const end = [fist[0] + hu[0] * 70, fist[1] + hu[1] * 70];
  // the claws: two flat curved arms from the fork's hinge, now swung off the string, open toward the prod
  for (const sg of [-1, 1]) { const q = (a, b) => [fork[0] + hu[0] * a + hn[0] * b * sg, fork[1] + hu[1] * a + hn[1] * b * sg];
    A.fbar(C, [q(4, 10), q(-26, 22), q(-54, 18), q(-66, 4), q(-60, -6)], [15, 14, 12, 10, 8], { pal: A.PAL.iron, t: 5, dents: 1, seed: 3 + sg }); }
  A.fbar(C, [[fork[0] - hu[0] * 6, fork[1] - hu[1] * 6], A.lerp2(fork, end, 0.5), end], [32, 26, 22], { pal: A.PAL.iron, t: 9, dents: 4, seed: 7 });
  A.rivet(C, fork, 8);
  // its kick: two faint arcs round the fist where the handle swung up
  for (const [r0, op] of [[70, 0.35], [90, 0.22]]) { const a0 = Math.atan2(hu[1], hu[0]), pts = []; for (let i = 0; i <= 8; i++) { const a = a0 + 0.55 * (i / 8); pts.push([fist[0] + Math.cos(a) * r0, fist[1] + Math.sin(a) * r0]); } P.dry(C, pts, 4, '#e8dcc4', { dry: 1, body: false, op, bristles: 3 }); }
  R.over(['hand_f']);
  // ---- the torn glove over the knuckles (the fist's edge toward the prod): the leather split open, raw red under it,
  // a flap curling up, blood springing out in drops and running over the fist
  const kn = [fist[0] - 17 * s, fist[1] - 2 * s], GS = 1.15;   // the knuckles: the fist's edge toward the prod
  C.raw(`<g transform="translate(${f(kn[0])},${f(kn[1])}) scale(${GS})"><path d="M-16,-4Q0,-14 16,-2Q2,10 -16,-4Z" fill="#8a1a14" stroke="${INK}" stroke-width="1.4"/><path d="M-10,-3Q0,-8 10,-2" stroke="#e86a5a" stroke-width="1.4" fill="none"/><path d="M12,-4Q20,-22 8,-26L4,-10Z" fill="#3a2418" stroke="${INK}" stroke-width="1.3"/><path d="M-14,-4L-20,-12L-10,-8" fill="#3a2418" stroke="${INK}" stroke-width="1.2"/></g>`);
  P.blood(C, [kn[0] + 4, kn[1] + 22], 9, { runs: 2, run: 46, fleck: 3 });
  for (const [dx, dy, r] of [[-34, -38, 7], [-62, -18, 5.5], [-16, -64, 5], [-74, -52, 4], [-46, -84, 3.6], [-96, -30, 3]]) P.bloodDrop(C, [kn[0] + dx, kn[1] + dy], r);
  // the string's snap: a bright whip-line across the knuckles toward the prod tip
  { const pt = B.at(3.4, 0); C.raw(`<path d="M${f(kn[0] + 6)},${f(kn[1] + 4)}Q${f((kn[0] + pt[0]) / 2)},${f((kn[1] + pt[1]) / 2 - 30)} ${f(pt[0])},${f(pt[1])}" stroke="#f4ead0" stroke-width="2" fill="none" opacity="0.5"/>`); }
  A.log('pv_hasty_reload', `rf ${rf.d.toFixed(1)} fist ${fist.map(Math.round)} fork ${fork.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
