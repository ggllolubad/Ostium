'use strict';
// Hag's Finger. Chain: the hag's finger (a dried finger on a string) is hooked by its nail under the knotted cord the
// Hexweaver tied round a foe's neck (her Hex) -> its string runs taut through both her fists: she leans back and hauls
// -> the foe is dragged by the neck out of its rank toward her (Pull 1), the foe behind it left standing -> the cord
// bites tighter at its throat (more Hex in the front rank). "Come here, little one. Closer."
// Anchor: the knot of the Hex cord at the foe's throat (measured from the foe's outline by X.hexCord). The finger is
// pinned by its traced tip (trace/hx__hags_finger.json: tip) ON that knot and turned along the line of pull; both
// fists are solved onto that same line, the far one where the finger's string ends, the near one further back.
// Layers: far foe -> pulled foe -> finger (its tip under the cord) -> the Hex cord and knot over the tip -> hero ->
// the line through her fists -> both fists again over the line.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('hags_finger', { land: [700, 290] }); P.inkDefs(C);
  const sc = 1.2, o = { at: [236, 440], scale: sc, rot: 0, hide: ['pin', 'poppet'] };
  hy.foe(C, 'stand', { at: [1040, 612], h: 430, back: true });
  const F = hy.foe(C, 'pulled', { at: [906, 616], h: 500 });
  const cordO = { w: 7.5, knots: 2 }, Kp = X.hexCord(X.blank(), F, cordO).knot;
  // the line of pull: from the knot back toward her, falling a little
  const th = 171 * Math.PI / 180, u = [Math.cos(th), Math.sin(th)], along = d => [Kp[0] + u[0] * d, Kp[1] + u[1] * d];
  const id = 'hags_finger', T = X.feats(id), fs = 0.4, tip0 = [T.points.nail[0] - 4, T.points.nail[1] + 26];   // where the cord crosses it: the root of the nail, so the nail shows beyond the cord
  const Lf = (tip0[1] - T.points.top[1]) * fs;   // from the hooked nail to the string's cut end
  const fin = X.pinPlan(id, tip0, Kp, Math.atan2(u[0], -u[1]) * 180 / Math.PI, fs);
  const base = { torso: -22, head: -12, thigh_f: 30, shin_f: -30, thigh_n: -6, shin_n: 6 };
  const far = X.reach(base, o, 'f', along(Lf + 40), { sh: [-10, 120], el: [-110, 30] });
  const near = X.reach(far.pose, o, 'n', along(Lf + 40 + 236), { sh: [-40, 170], el: [-80, 130] }), pose = near.pose, Ff = far.c, Fn = near.c;
  fin.put(C);
  // the light along the finger's upper side (in the finger's own frame, beside its traced centre line): skin over bone
  X.inPin(C, fin, C2 => { const cl = T.lines.centre.filter(q => q[1] > 200 && q[1] < 815 && !(q[1] > 270 && q[1] < 335)), sm = cl.map((q, i) => [(cl[Math.max(0, i - 2)][0] + q[0] + cl[Math.min(cl.length - 1, i + 2)][0]) / 3 + 13, q[1]]);
    C2.raw(`<path d="${X.D(sm.filter(q => q[1] < 262))}" fill="none" stroke="#f4e6c0" stroke-width="9" stroke-linecap="round" opacity="0.6"/><path d="${X.D(sm.filter(q => q[1] > 340))}" fill="none" stroke="#f4e6c0" stroke-width="9" stroke-linecap="round" opacity="0.6"/>`); });
  X.hexCord(C, F, cordO);
  X.draw(C, pose, o);
  // the line: the finger's own string carried on through her far fist to her near fist, and its loose end beyond
  const top = fin.at(T.points.top), STR = { col: '#8a6c48', edge: '#1a120c', lite: '#d8c098' };
  X.thread(C, [top, Ff], 3.4, STR); X.thread(C, [Ff, Fn], 3.4, STR);
  X.thread(C, [Fn, [Fn[0] - 26, Fn[1] + 16], [Fn[0] - 40, Fn[1] + 52], [Fn[0] - 30, Fn[1] + 84]], 3.2, STR);
  X.draw(C, pose, o, { only: ['hand_f', 'hand_n'] });
  if (process.env.HXDBG) console.warn('  HY hags_finger: ' + ['far', far.a, far.b, far.d.toFixed(1), 'near', near.a, near.b, near.d.toFixed(1), 'K', Kp.map(Math.round), 'Ff', Ff.map(Math.round), 'Fn', Fn.map(Math.round), 'Lf', Math.round(Lf)].join(' '));
  return C.svg();
};
