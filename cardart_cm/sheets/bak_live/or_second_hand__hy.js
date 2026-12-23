'use strict';
// Second Hand. Chain: the Oracle holds her watch up on its chain in her far hand, arm raised, the other at her side -> its second hand, a blued steel
// needle far longer than the watch, turns on the dial's own pivot (traced) and sweeps round past the case -> its point
// has just crossed a foe standing inside its circle and laid its cloak open along the arc it travels -> tick: it will
// come round again (Echo).
// Anchor: her far fist (rig): the watch hangs plumb from it by the traced top of its chain. The needle turns on the traced
// pivot; the foe is placed FROM the needle's point (its front edge a hand's breadth inside the point); the cut lies on
// the point's own circle, where that circle runs inside the foe's drawn outline.
// Layers: foe -> the sweep's trail -> watch -> needle and its last two ticks -> the Oracle (fist over the chain) -> the
// cut and its blood.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('or_second_hand', { land: [640, 300] }); P.inkDefs(C);
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  const id = 'or_second_hand', F = O.feats(id);
  const o = { at: [262, 356], scale: 1.0, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, pose = { torso: -3, head: -6, upperarm_f: -104, forearm_f: -2, hand_f: 0, upperarm_n: 34, forearm_n: 74 };
  const R = O.hero(C, pose, o), hb = R.bbox('hand_f'), hang = [(hb[0] + hb[2]) / 2 + 2, hb[3] - 9];
  const H = O.place(id, F.points.chainTop, hang, 0, 0.4), pv = H.at(F.points.pivot);
  const th = -9 * Math.PI / 180, L = 352, at = (a, r = L) => [pv[0] + Math.cos(a) * r, pv[1] + Math.sin(a) * r], tip = at(th);
  const Fo = O.foeEdgeAt(C, 'recoil', tip[0] - 48, tip[1], { h: 480, o: { near: [[-142, -404], [-150, -508]], nearHand: 'fist', far: [[116, -330], [96, -232]] } });
  P.ground(C, 262, 150, 650, 0.4); P.ground(C, (Fo.outline[0][0] + Fo.outline[Fo.outline.length - 1][0]) / 2, 120, 606, 0.45);
  // the trail of the point: the arc it has just swept, dying away behind it
  for (const [k, w, op] of [[1, 5, 0.55], [0.93, 3, 0.35], [0.84, 2.4, 0.22]]) { const pts = []; for (let i = 0; i <= 14; i++) pts.push(at(th - 1.25 + 1.25 * i / 14, L * k)); P.dry(C, pts, w, C.pal[3], { dry: 1, op, body: false, bristles: 3, profile: t => Math.pow(t, 1.5) }); }
  O.drawPin(C, H);
  // the library dial has a piece bitten out of it: closed with the dial's own cream, its minute marks drawn on
  { const b = [pv[0] + 26, pv[1] + 40]; C.raw(`<circle cx="${f(b[0])}" cy="${f(b[1])}" r="33" fill="#d9cfb4"/><circle cx="${f(pv[0] + 41)}" cy="${f(pv[1] + 14)}" r="19" fill="#d9cfb4"/>`); for (let i = 0; i < 12; i++) { const t = (18 + i * 7.2) / 57.3, l = i % 5 === 2 ? 14 : 8; C.raw(`<path d="M${f(pv[0] + Math.cos(t) * 78)},${f(pv[1] + Math.sin(t) * 78)}L${f(pv[0] + Math.cos(t) * (78 - l))},${f(pv[1] + Math.sin(t) * (78 - l))}" stroke="#2a1e14" stroke-width="${i % 5 === 2 ? 3 : 1.8}"/>`); } }
  // the needle: blued steel tapering to its point, a counterweight behind the pivot, a brass cap on the pivot
  const needle = (a, op) => { C.raw(`<g opacity="${op}">`); P.at(C, pv, a * 180 / Math.PI, 1, C2 => {
    C2.raw(`<path d="M-58,0L-52,-7.5L-34,-8L-24,-5L0,-6.2L${L * 0.6},-3.6L${L},0L${L * 0.6},3.6L0,6.2L-24,5L-34,8L-52,7.5Z" fill="#22344f" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
    C2.raw(`<path d="M-50,-4L-34,-4.6L-24,-2.4L0,-3.4L${L * 0.6},-1.8L${L - 16},-0.3" fill="none" stroke="#a9c0e2" stroke-width="2" stroke-linecap="round" opacity="0.9"/><path d="M0,3.8L${L * 0.6},2.2" fill="none" stroke="#0c1424" stroke-width="1.6" opacity="0.7"/>`);
    C2.raw(`<circle cx="-43" cy="0" r="3.6" fill="#0c1424"/>`); });
    C.raw('</g>'); };
  needle(th - 0.2, 0.16); needle(th - 0.1, 0.34);
  // its shadow on the dial and case, then the needle itself
  const cid = 'sh' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${O.D(O.tracedAt(id, 'case', H), true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})"><path d="M${f(pv[0] + 3)},${f(pv[1] + 6)}L${f(tip[0] + 3)},${f(tip[1] + 6)}" stroke="#000" stroke-width="7" opacity="0.28" stroke-linecap="round"/></g>`);
  needle(th, 1);
  C.raw(`<circle cx="${f(pv[0])}" cy="${f(pv[1])}" r="9" fill="#b08a48" stroke="${INK}" stroke-width="2"/><circle cx="${f(pv[0] - 2)}" cy="${f(pv[1] - 2.4)}" r="2.6" fill="#f2deb0"/>`);
  R.put();
  // the cut: on the point's own circle, the part of it that lies inside the foe, down to the point
  const poly = O.foePoly(Fo), cut = []; for (let a = th - 0.2; a <= th + 0.09; a += 0.02) { const q = at(a, L - 9); if (O.inside(q, poly)) cut.push(q); }
  if (cut.length > 3) { O.gash(C, cut.filter((_, i) => i % 3 === 0 || i === cut.length - 1), 11, { well: false });
    const lo = cut[cut.length - 1]; O.bloodRun(C, [[lo[0] - 3, lo[1] + 4], [lo[0] - 5, lo[1] + 30], [lo[0] - 3, lo[1] + 58]], 6, 4); P.bloodDrop(C, [lo[0] - 3, lo[1] + 96], 5); }
  // the point again, inside the wound's lips
  C.raw(`<path d="M${f(at(th, L - 60)[0])},${f(at(th, L - 60)[1] - 2.4)}L${f(at(th, L - 4)[0])},${f(at(th, L - 4)[1])}L${f(at(th, L - 60)[0])},${f(at(th, L - 60)[1] + 2.4)}Z" fill="#3a5070" stroke="${INK}" stroke-width="2"/>`);
  C._R = R; return C.svg();
};
