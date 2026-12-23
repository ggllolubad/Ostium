'use strict';
// Armillary Sphere. Chain: the Oracle stands behind a great armillary sphere and hauls its outer ring round backward
// with both hands -> the heavens it models turn back -> the foes beyond, their cleavers already coming down, are drawn
// back up the way they came (each blade's own swing arc, run backward: the wake lies BELOW the blade) and held there
// (Delay every foe that means to attack) -> each is nicked where the turn caught it (Deal 2 to every foe).
// Anchor: the sphere (trace/or__or_reverse_the_glass.json: its outer ring as a fitted ellipse, the ring's top and left
// points, the stand's foot; patched copy, trace/t_or_fix3.py). It stands on the floor by its traced foot. Her far fist
// is solved to a point on the traced ring up and left of its top, her near fist to the ring's lower left, so both grip
// the ring as a wheel is gripped; the wake runs along the traced ring from the upper grip, the way the ring is turning (toward her).
// Each foe's wake runs from its blade back along swingArc round its elbow (the path the blade had come down).
// Layers: floor -> the foes (their wakes first) -> their cuts -> the Oracle (behind the sphere) -> the sphere -> her
// fists again over the ring -> the ring's wake.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const id = 'or_reverse_the_glass', F = O.feats(id), sc = 0.37;
  const C = hy.card(id, { land: [430, 300] }); P.inkDefs(C);
  O.flags(C, 360, { vp: [560, -300], lp: [440, 560], lr: 440, col: '#625c58', lop: 0.4 });
  // the sphere's placement: its foot on the floor
  const H = O.place(id, F.points.foot, [450, 606], 0, sc), ring = O.tracedAt(id, 'ring', H), rc = H.at(F.points.centre), rr = (Math.max(...ring.map(q => q[0])) - Math.min(...ring.map(q => q[0]))) / 2;
  const onRing = deg => { const t = deg * Math.PI / 180; return [rc[0] + Math.cos(t) * rr, rc[1] + Math.sin(t) * rr]; };   // the traced ring is a circle (fitted 645 x 668 at 176 deg)
  // the foes beyond, at the right, cleavers raised: their blades being drawn back up
  for (const [x, y, h, el, hn] of [[790, 640, 470, [-120, -480], [-196, -600]], [985, 622, 400, [-126, -470], [-170, -606]]]) {
    const m = hy.foe(C, 'raise', { at: [x, y], h, F: [el, hn], measure: true }), arc = hy.swingArc(m.elbow, m.blade, -100, 9);
    O.wake(C, arc, 34, '#d8d2e6', { lines: 3, op: 0.45, lite: '#f4f0ff' });
    const Fo = hy.foe(C, 'raise', { at: [x, y], h, F: [el, hn] });
    P.ground(C, x, 90, y - 4, 0.45);
    // the nick: a short cut slanting across its chest, its lit lip, a run of blood down from it
    const c = Fo.chest, a = [c[0] - 18, c[1] - 14], b = [c[0] + 14, c[1] + 10];
    C.raw(`<path d="M${f(a[0])},${f(a[1])}Q${f(c[0] + 2)},${f(c[1] - 4)} ${f(b[0])},${f(b[1])}" fill="none" stroke="#3a0406" stroke-width="5" stroke-linecap="round"/><path d="M${f(a[0] + 2)},${f(a[1] - 2)}Q${f(c[0] + 3)},${f(c[1] - 7)} ${f(b[0] + 1)},${f(b[1] - 3)}" fill="none" stroke="#c84a3a" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>`);
    O.bloodRun(C, [[c[0] - 2, c[1] - 2], [c[0] - 1, c[1] + 14], [c[0] + 1, c[1] + 26]], 5, 3);
  }
  // the Oracle behind the sphere at its left, leaning in to the ring
  const o = { at: [360, 395], scale: 1.05, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, base = { torso: 14, head: 16, hand_n: 0, hand_f: 0 };
  const gF = onRing(-118), gN = onRing(146);
  let R, bf, bn; for (let it = 0; it < 5; it++) { bf = O.reach(C, base, 'f', gF, o, { ua: [-175, 10], fa: [-140, 10] }); bn = O.reach(C, bf.pose, 'n', gN, o); R = O.hero(C, bn.pose, o); const q = R.fist('f'); if (bf.d < 4 && bn.d < 4) break; const qn = R.fist('n'); o.at = [o.at[0] + ((gF[0] - q[0]) + (gN[0] - qn[0])) * 0.45, o.at[1] + ((gF[1] - q[1]) + (gN[1] - qn[1])) * 0.45]; }
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_rg.txt', JSON.stringify({ rc, rr, gF, gN, fF: R.fist('f'), fN: R.fist('n'), dF: bf.d, dN: bn.d, at: o.at, head: R.bbox('head') }));
  R.put();
  P.ground(C, 450, 120, 606, 0.55);
  O.drawLit(C, H);
  R.over(['hand_f', 'hand_n']);
  // the ring turning back toward her: the wake along the traced ring, from her upper grip round over the top
  { const trk = []; for (let d = -118; d <= -40; d += 6) trk.push(onRing(d)); O.wake(C, trk.reverse(), 22, '#f0d89a', { lines: 3, op: 0.5, lite: '#fff4d0' }); }
  C.glow(rc[0], rc[1], 150, '#f0dcae', 0.35);
  C._R = R; return C.svg();
};
