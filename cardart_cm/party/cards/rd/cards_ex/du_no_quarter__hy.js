'use strict';
// No Quarter (exhaust set). Chain: the foe, cut once already and bleeding, has gone down on its knees -> its white
// flag is in the duelist's off hand, and he has put it to the fire: the cloth burns up from its hem (char, a broken
// ember line, flame), scraps of it falling -> his point is already at the kneeling foe's throat for the second
// thrust: no quarter (hits again once four cards are exhausted).
// Anchor: the rig. The foe is placed FROM the rapier's point (its collar on the point, knees on the floor); the
// flag's staff lies in the off fist along the fist's own axis; the cloth hangs from the staff's head; the fire is on
// the cloth's burnt edge.
// Layers: glow -> the flag (staff, cloth, char, flame) -> the foe and its wound -> him -> his off fist over the staff.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('du_no_quarter', { land: [760, 330] }); P.inkDefs(C); const r = C.r, yF = 592;
  // (the sword arm is straight; its angle is solved so the point comes down to where a kneeling foe's throat is)
  const base = { torso: -3, head: 14, forearm_n: 15, hand_n: 0, upperarm_f: -70, forearm_f: -112, hand_f: 0, thigh_n: 14, shin_n: -4, thigh_f: -16, shin_f: 6, cape: 4 };
  const o = { at: [0, 0], scale: 0.81, rot: 0, hide: ['dagger'] };
  const R0 = X.fig(C, 'duelist', Object.assign({ upperarm_n: -20 }, base), o), sole = Math.max(R0.bbox('shin_n')[3], R0.bbox('shin_f')[3]); o.at = [430, yF + 2 - sole];
  let pose = null, bd = 1e9; for (let ua = -24; ua <= 14; ua += 1) { const p2 = Object.assign({ upperarm_n: ua }, base), t = X.fig(C, 'duelist', p2, o).tip('rapier'), d = Math.abs(t[1] - (yF - 272)); if (d < bd) { bd = d; pose = p2; } }
  const R = X.fig(C, 'duelist', pose, o), tip = R.tip('rapier');
  // the flag of truce: its staff in his off fist, along the fist's own axis, head up
  const g = R.J('dagger'), dt = R.tip('dagger'), u = X.norm([g[0] - dt[0], g[1] - dt[1]]), n = [u[1], -u[0]];
  const butt = [g[0] - u[0] * 40, g[1] - u[1] * 40], head = [g[0] + u[0] * 206, g[1] + u[1] * 206];
  // the cloth: tied to the staff by two corners, streaming away from it; its far lower half is burnt away along a
  // ragged edge. Q(a, b): a along the staff down from its head, b out from the staff
  const kq = 1.4, Q = (a, b) => [head[0] - u[0] * a * kq + n[0] * b * kq, head[1] - u[1] * a * kq + n[1] * b * kq];
  const hemTop = [Q(6, 0), Q(2, 30), Q(10, 62), Q(4, 96), Q(14, 128)], burnt = [Q(14, 128), Q(34, 120), Q(44, 96), Q(64, 88), Q(70, 62), Q(88, 50), Q(92, 26), Q(104, 12)], cloth = [...hemTop, ...burnt.slice(1), Q(92, 0)];
  C.glow(burnt[3][0], burnt[3][1], 180, '#ffb050', 0.4);
  X.timber(C, butt, head, 6, { col: '#7a5a38', grain: 2 });
  C.cel(smooth(cloth, true, 0.45), '#e6e0d0', { w: 3.6, tone: 0.18, hatch: 0.14, sh: 'rgba(70,60,50,0.34)', shadow: [smooth([Q(8, 22), Q(4, 44), Q(60, 50), Q(96, 24), Q(96, 14)], true, 0.6), smooth([Q(10, 84), Q(6, 108), Q(40, 104), Q(62, 80)], true, 0.6)].join('') });
  // its folds, running out from the staff, and the two ties
  for (const [a, b, c] of [[Q(22, 4), Q(30, 40), Q(22, 84)], [Q(46, 4), Q(52, 36), Q(46, 70)], [Q(70, 4), Q(74, 26), Q(72, 46)], [Q(12, 70), Q(24, 96), Q(22, 116)]]) C.line(`M${f(a[0])},${f(a[1])}Q${f(b[0])},${f(b[1])} ${f(c[0])},${f(c[1])}`, { w: 1.8, col: '#5a5046', op: 0.5 });
  for (const a of [10, 88]) { const p = Q(a, -1); C.cel(smooth([[p[0] - 8, p[1] - 5], [p[0] + 8, p[1] - 6], [p[0] + 9, p[1] + 5], [p[0] - 8, p[1] + 6]], true, 0.8), '#cfc8b6', { w: 2.6, tone: 0.2, hatch: 0 }); }
  // the burning edge: char eating up into the cloth with a broken ember line, flame standing on it, scraps coming away
  S.charOn(C, burnt, 17, { inward: Q(30, 40) });
  X.fire(C, [burnt[2][0] - 2, burnt[2][1] + 16], 58, 86, { n: 3, smoke: 0.5, drift: -0.2 });
  X.fire(C, [burnt[5][0] - 2, burnt[5][1] + 14], 46, 60, { n: 2, smoke: 0, drift: -0.2, bare: true });
  for (const [dx, dy, a, z] of [[-30, 58, 30, 5.5], [0, 92, -50, 4.5], [34, 64, 80, 3.6]]) { const q = [burnt[4][0] + dx, burnt[4][1] + dy]; C.raw(`<g transform="translate(${f(q[0])},${f(q[1])}) rotate(${a})"><path d="${X.D(CK.blob(r, [0, 0], z, 6, 0.6, 0.6), true)}" fill="${X.CHAR}" stroke="#0c0806" stroke-width="1"/><path d="M${f(-z * 0.7)},${f(z * 0.2)}L${f(z * 0.5)},${f(z * 0.35)}" stroke="${X.EMBER}" stroke-width="1.8" stroke-linecap="round"/></g>`); }
  // the foe on its knees, placed from the point: its collar on it; the first thrust's wound in its front, bleeding
  const F = hy.foeAt(C, 'kneel', 'collar', [tip[0] + 12, tip[1] + 4], { h: 480, feet: yF + 8, fit: true });
  P.ground(C, F.outline[0][0] + 90, 150, yF + 6, 0.45); P.ground(C, o.at[0] - 10, 170, yF + 6, 0.45);
  P.blood(C, [F.front[0] + 16, F.front[1] - 6], 9, { runs: 2, run: 52, fleck: 2 });
  R.draw();
  R.over(['hand_f']);
  console.error('  quarter: tip', tip.map(Math.round), 'foe s', F.s.toFixed(3));
  C._R = R; return C.svg();
};
