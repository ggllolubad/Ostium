'use strict';
// Bloodied Oath (hybrid): the bulwark rises from one knee, his bare hand clamped on the door-shield's iron rim so hard
// the edge cuts the palm; blood runs down the shield's face as his weight comes forward and the shield lifts. No foe.
const hy = require('../hy');
const P = require('../parts');
const { smooth } = require('../kit');
module.exports = () => {
  const C = hy.card('bw_bloodied_oath', { land: [560, 230] });
  const base = { torso: 14, head: -8, thigh_n: -84, shin_n: 84, thigh_f: 12, shin_f: 90, upperarm_f: -6, forearm_f: 0, hand_f: 0 };
  const O = { at: [420, 470], scale: 0.96, hide: ['mace'] };
  const R0 = hy.heroProbe(C, 'bulwark_last_bastion', base, O), tl = R0.most('door', [-0.3, -1]), tr = R0.most('door', [0.3, -1]);
  // the near arm found by search: the wrist just over the rim's near corner
  let best = null;
  for (let u = -180; u <= 0; u += 4) for (let fo = -40; fo <= 110; fo += 4) { const R = hy.heroProbe(C, 'bulwark_last_bastion', Object.assign({}, base, { upperarm_n: u, forearm_n: fo }), O), w = R.J('hand_n'), d = Math.hypot(w[0] - tl[0] - 4, w[1] - tl[1] + 26);
    if (!best || d < best.d) best = { d, u, fo }; }
  const pose = Object.assign({}, base, { upperarm_n: best.u, forearm_n: best.fo });
  const R = hy.heroProbe(C, 'bulwark_last_bastion', pose, Object.assign({}, O, { hide: ['mace', 'hand_n'] }));
  R.draw();
  // the iron rim along the door's top edge
  const ru = [tr[0] - tl[0], tr[1] - tl[1]], rl = Math.hypot(ru[0], ru[1]), u = [ru[0] / rl, ru[1] / rl], n = [-u[1], u[0]];
  const rim = (a, b, w) => `M${a[0]},${a[1]}L${b[0]},${b[1]}L${b[0] + n[0] * w},${b[1] + n[1] * w}L${a[0] + n[0] * w},${a[1] + n[1] * w}Z`;
  C.cel(rim([tl[0] - u[0] * 4, tl[1] - u[1] * 4], [tr[0] + u[0] * 4, tr[1] + u[1] * 4], 14), P.STEEL_D, { w: 3.5, light: rim(tl, tr, 4) });
  // the bare hand: the back of it over the rim, the knuckles in a row along the edge, the fingers clenched down over
  // the front of the rim, the thumb along the top
  const { capsule } = require('../kit');
  const wr = R.J('hand_n'), g = [tl[0] + u[0] * 34 - n[0] * 4, tl[1] + u[1] * 34 - n[1] * 4], SK = '#c99a78', SK2 = '#b88464';
  C.cel(capsule([wr[0] + 2, wr[1] + 4], [g[0] - u[0] * 4 - n[0] * 10, g[1] - u[1] * 4 - n[1] * 10], 20, 24), SK, { w: 4, rough: false, light: capsule([wr[0] + 2, wr[1] - 6], [g[0] - n[0] * 22, g[1] - n[1] * 22], 6, 8), li: 'rgba(255,236,210,0.45)' });
  const tips = [];
  for (let i = 0; i < 4; i++) { const k = -24 + i * 15, a = [g[0] + u[0] * k, g[1] + u[1] * k], b = [a[0] + n[0] * 24 + u[0] * 2, a[1] + n[1] * 24 + u[1] * 2];
    C.cel(capsule(a, b, 8.5, 7.5), i % 2 ? SK2 : SK, { w: 3, rough: false }); tips.push(b); }
  C.cel(capsule([g[0] - u[0] * 30 - n[0] * 14, g[1] - u[1] * 30 - n[1] * 14], [g[0] + u[0] * 6 - n[0] * 18, g[1] + u[1] * 6 - n[1] * 18], 9, 8), SK2, { w: 3, rough: false });
  // white with the grip at the knuckles
  for (let i = 0; i < 4; i++) { const k = -24 + i * 15; C.raw(`<circle cx="${g[0] + u[0] * k - n[0] * 3}" cy="${g[1] + u[1] * k - n[1] * 3}" r="3.5" fill="#f0dcc8" opacity="0.8"/>`); }
  // the cut under the fingers and the blood running from it down the door's face
  const run = (p, len, w, bend) => { const L = [], Rt = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = p[0] + bend * Math.sin(t * Math.PI * 1.2), y = p[1] + len * t, ww = w * (1 - 0.35 * t); L.push([x - ww, y]); Rt.unshift([x + ww, y]); }
    const e = [p[0] + bend * Math.sin(Math.PI * 1.2), p[1] + len], r = w * 1.35;
    C.fill(smooth(L.concat([[e[0] - r, e[1] + r * 0.6], [e[0], e[1] + r * 1.5], [e[0] + r, e[1] + r * 0.6]]).concat(Rt), true, 0.5), '#a8160e', 1, 'stroke="#140604" stroke-width="2.4" stroke-linejoin="round"'); };
  run([tips[0][0] + 1, tips[0][1] + 6], 92, 4.5, 6); run([tips[2][0], tips[2][1] + 6], 176, 5.5, -8); run([tips[3][0] + 4, tips[3][1] + 4], 52, 4, 4);
  for (const t of tips.slice(0, 3)) C.raw(`<ellipse cx="${t[0] + 1}" cy="${t[1] + 7}" rx="7" ry="4.5" fill="#b81e12" stroke="#140604" stroke-width="2"/>`);
  return C.svg();
};
