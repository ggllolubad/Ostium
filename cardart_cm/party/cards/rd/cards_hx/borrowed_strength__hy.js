'use strict';
// Borrowed Strength. Chain: a foe lifted its arm to strike the Hexweaver -> the hex takes its might: the arm wastes
// as she watches (thin, ash-grey, bony, sagging from the elbow, the hand gone limp and the cleaver dropping out of it)
// -> the might pours out of the dangling fingers as a thick glowing current -> into the copper ewer she holds under it,
// to be poured into a hero later ("You won't miss it. You won't be using it.").
// Anchor: the foe's measured shoulder (hy.foe). The wasting arm is drawn from it (elbow raised forward, forearm hanging
// from the elbow); the current starts at the arm's measured fingertips (X.witheredArm returns them) and falls into the
// ewer's traced mouth (trace/hx__borrowed_strength.json), which is pinned under them; her near fist is solved onto the
// ewer's traced handle and her far fist under its belly; the cleaver falls from the hand on the foe's side.
// Layers: foe body (no stock arm) -> falling cleaver (behind the arm) -> wasting arm with its veins -> hero -> ewer ->
// both fists redrawn over handle and belly -> the current (over the ewer's rim, ending inside the mouth) -> glows.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), DK = require('../../dyn_kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('borrowed_strength', { land: [600, 250] }); P.inkDefs(C);
  // the foe: standing at the right, its own arm drawn below as the wasting one
  const Fo = hy.foe(C, 'stand', { at: [770, 612], h: 560 }), k = Fo.s;
  const body = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.1);
  const sh = X.lerp(Fo.shoulder, Fo.collar, 0.25), el = [sh[0] - 84 * k, sh[1] - 150 * k], wr = [el[0] - 12 * k, el[1] + 96 * k];
  // the cleaver slipping out of the limp hand and falling (behind the arm, tumbling edge down)
  const cu = X.norm([0.55, 1]);
  X.steelCleaver(C, [wr[0] + 92 * k, wr[1] + 150 * k], cu, 1, k * 1.05);
  for (const dx of [-10, 6, 20]) C.raw(`<path d="M${f(wr[0] + 96 * k + dx)},${f(wr[1] + 100 * k)}l${f(-4)},${f(-34)}" stroke="${C.pal[3]}" stroke-width="2" opacity="0.45" stroke-linecap="round"/>`);
  const arm = X.witheredArm(C, sh, el, wr, k, { body });
  // the ewer: its traced mouth under the fingertips, handle turned toward her
  const E = X.feats('borrowed_strength'), es = 0.18, tip = arm.tip, mouth = [tip[0] - 96, tip[1] + 104];
  const ep = X.pinPlan('borrowed_strength', E.points.mouthC, mouth, 0, es, { flip: true });
  const hd = ep.at(E.points.handle), outl = X.region(ep, 'out'), yb = ep.at([400, 760])[1];
  // the belly's edge toward her, at three quarters of the way down: the traced outline's leftmost point at that height
  const belly = outl.filter(q => Math.abs(q[1] - yb) < 14 && q[0] > hd[0] + 20).reduce((a, q) => q[0] < a[0] ? q : a, [1e9, 0]);
  // her: at the left, holding the ewer up: near fist on the handle, far fist under its belly
  const sc = 1.02, o = { at: [392, 398], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -4, head: -12, thigh_n: -12, shin_n: 10, thigh_f: 16, shin_f: -4 };
  const near = X.reach(base, o, 'n', [hd[0] + 4, hd[1] + 6], { sh: [-160, 60], el: [-100, 100], step: 3 });
  const far = X.reach(near.pose, o, 'f', [belly[0] - 6, belly[1] + 10], { sh: [-80, 220], el: [-130, 100], step: 3 }), pose = far.pose;
  X.draw(C, pose, o);
  ep.put(C);
  X.draw(C, pose, o, { only: ['hand_n', 'hand_f'] });
  // the current: from the fingertips (thick already, gathered off all four), swelling and twisting, into the mouth
  const m0 = ep.at([E.points.mouthC[0], E.points.mouthC[1] + 30]);
  C.glow(tip[0] - 20, tip[1] + 70, 110, '#ffc060', 0.7);
  // the current: it runs off the limp fingers (the fingertips sunk in its head) and is drawn in a falling curve
  // toward her, into the ewer's mouth, where it lands in a crown of splash; drops shed off its outer side
  const h0 = [tip[0], tip[1] + 2], m1 = [m0[0] + 4, m0[1]];
  const cpts = [h0, [h0[0] + 4, h0[1] + 46], [h0[0] - 18, h0[1] + 92], [(h0[0] + m1[0]) / 2 - 16, m1[1] - 34], m1];
  const cl = X.motes(C, cpts, 22, 58, { n: 320 });
  C.glow(m0[0], m0[1] - 6, 70, '#ffc060', 0.85);
  C.raw(`<ellipse cx="${f(m0[0])}" cy="${f(m0[1] - 4)}" rx="26" ry="8" fill="#fff0b8" opacity="0.85"/>`);
  if (process.env.HXDBG) console.warn('  HY borrowed_strength: k ' + k.toFixed(4) + ' sh ' + sh.map(Math.round) + ' el ' + el.map(Math.round) + ' wr ' + wr.map(Math.round) + ' tip ' + tip.map(Math.round) + ' near ' + near.d.toFixed(1) + ' far ' + far.d.toFixed(1) + ' handle ' + hd.map(Math.round));
  return C.svg();
};
