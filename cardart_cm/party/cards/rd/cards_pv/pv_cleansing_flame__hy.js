'use strict';
// Cleansing Flame. TEND (new): close, three depths, lit from below by one candle.
// Chain: the Hexweaver, nearest, right, bent low with its teeth set, has its bare forearm out -> he clamps the wrist from above
// and holds it over a candle -> the flame sears the edges of a long raw cut -> his face is up, past the companion, on the foe
// standing beyond its shoulder.
// 3D: companion nearest and lowest; he a step behind; the foe ~5 m off at the right, on his eyeline (up over its back).
// Layers: dark, glow -> foe -> him -> companion (its far arm hidden: tucked behind it) -> wound -> his forearm and fist over the
// wrist -> candle, flame, smoke -> light from below on both.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
// Raised this high, his near sleeve throws two stray points: run 22 (forearm_n) a black spike, run 21 (upperarm_n) a pale sliver.
// Each is cut from its own run, above the sleeve's top edge (points from the elbow joint).
const CUT = { 21: [[-19, -14], [54, -14], [54, -120], [-19, -120]], 22: [[-12, -30], [4, -27], [20, -25], [36, -17], [52, -6], [110, -6], [110, -120], [-12, -120]] };
module.exports = () => {
  const C = hy.card('pv_cleansing_flame', { land: [600, 470] }), r = A.rng11(19);
  C.raw('<rect width="1120" height="612" fill="#050608" opacity="0.5"/>');
  // ---- the foe beyond
  A.halo(C, [1010, 270], 240, 0.35, '#b06a30');
  const F = A.blackFoe(C, 'stand', { at: [1022, 560], h: 372 }, { rim: '#d8924e', op: 0.8 });
  // ---- him, head up
  const o = { at: [404, 584], scale: 1.28, rot: 0, free: true, skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const wr = [604, 470];   // where the wrist should be; his grip then goes to where hers really is
  const Qn0 = 0;
  // ---- the companion
  const hw = { cls: 'hexweaver', at: [936, 700], scale: 1.5, mirror: true, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] }, Qh = A.reach(C, { torso: 4, head: 0 }, 'n', wr, Object.assign({ bend: [-150, 60] }, hw)), H = A.hero(C, Qh.pose, hw);
  const hf = H.J('hand_n'), Qn = A.reach(C, { torso: 9, head: -20, upperarm_f: 30, forearm_f: -10 }, 'n', A.lerp2(hf, H.J('forearm_n'), 0.36).map((v, i) => v - i * 12), Object.assign({ bend: [-150, 40] }, o)), R = A.hero(C, Qn.pose, o);
  const cd = [hf[0] + 146, 584]; A.halo(C, [cd[0], cd[1] - 60], 420, 0.95, '#ffb050');
  // the sleeve's two stray points, cut from their own runs before the halo is made
  const e0 = R.J('forearm_n'), cut = Object.fromEntries(Object.entries(CUT).map(([i, q]) => [i, q.map(p => [e0[0] + p[0], e0[1] + p[1]])])), fig = o2 => A.figDraw(C, R, Qn.pose, Object.assign({ skip: o.skip, hide: o.hide, bow: 'spanned', cut }, o2)); fig({}); H.draw();
  // ---- the cut: long, open, on the forearm's inner face, following it
  const el = H.J('forearm_n'), ha = H.J('hand_n'), L = Math.hypot(ha[0] - el[0], ha[1] - el[1]), u = [(ha[0] - el[0]) / L, (ha[1] - el[1]) / L], n = [-u[1], u[0]], q = (t, w) => [el[0] + u[0] * L * t + n[0] * w, el[1] + u[1] * L * t + n[1] * w];
  A.log('pv_cleansing_flame', 'h ' + Qh.d.toFixed(1) + ' n ' + Qn.d.toFixed(1) + ' el ' + el.map(Math.round) + ' ha ' + ha.map(Math.round) + ' head ' + H.J('head').map(Math.round) + ' his ' + R.J('head').map(Math.round) + ' foe ' + F.head.map(Math.round));
  { const N = 14, U = [], D = []; for (let i = 0; i <= N; i++) { const t = i / N, x = 0.0 + 0.44 * t, w = 5.6 * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + r() * 0.4), c = -4 + Math.sin(t * 5) * 4 + (t - 0.5) * 10; U.push(q(x, c - w)); D.unshift(q(x, c + w)); } const d = K.smooth(U.concat(D), true, 0.7);
    C.raw(`<path d="${d}" fill="#7a1a10" stroke="#5a2a1a" stroke-width="7" opacity="0.5" filter="url(#soft)"/><path d="${d}" fill="#6e120c" stroke="#2a0806" stroke-width="2.6"/><path d="${K.smooth(U.slice(2, 13).map(p => [p[0], p[1] - 4]), false, 0.7)}" stroke="#c8402c" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9"/><path d="${K.smooth(U.slice(4, 10).map(p => [p[0], p[1] - 4]), false, 0.7)}" stroke="#ff9a84" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="0.8"/>`);
    // the lower lip, over the flame, searing: a thin broken ember line and char
    const lo = (U[7][1] > D[7][1] ? U : D.slice().reverse()); for (let i = 3; i < 12; i++) { if (r() < 0.2) continue; C.raw(`<path d="M${lo[i].map(f)}L${lo[i + 1].map(f)}" stroke="#1a0806" stroke-width="4" stroke-linecap="round"/><path d="M${lo[i].map(f)}L${lo[i + 1].map(f)}" stroke="#ff9a3a" stroke-width="${f(0.8 + r() * 1.2)}" stroke-linecap="round"/>`); }
    P.bloodDrop(C, [q(0.12, 0)[0], q(0.12, 0)[1] + 46], 4); C.raw(`<path d="M${q(0.13, 9).map(f)}q3,12 0,24" stroke="#8a1a10" stroke-width="4" fill="none" stroke-linecap="round"/>`); }
  // ---- his grip, from above, closed round the middle of the forearm; the companion's own fist whole beyond it
  fig({ only: ['forearm_n', 'hand_n'] });
  // ---- the candle on its pricket: a thick tallow stub, runs down it, the flame bent up round the arm
  { const x = cd[0], y = cd[1]; C.cel(`M${x - 27},620L${x - 24},${y - 6}Q${x - 12},${y - 14} ${x},${y - 9}Q${x + 14},${y - 15} ${x + 25},${y - 3}L${x + 28},620Z`, '#e0cc9a', { w: 3.6, tone: 0.24, hatch: 0, rough: false, shadow: `M${x + 6},${y - 20}L${x + 40},${y - 20}L${x + 40},630L${x + 10},630Z` });
    for (const [dx, l, w] of [[-21, 34, 7], [-10, 22, 5], [6, 40, 7], [20, 28, 6]]) C.raw(`<path d="M${x + dx},${y - 6}v${l}" stroke="#fff2cc" stroke-width="${w}" stroke-linecap="round"/><path d="M${x + dx + w * 0.4},${y}v${l - 6}" stroke="#9a8250" stroke-width="1.6" opacity="0.7"/>`); C.raw(`<ellipse cx="${x}" cy="${y - 8}" rx="20" ry="5" fill="#fff0b8"/><path d="M${x},${y - 6}q2,-10 -1,-18" stroke="#1a0e06" stroke-width="4" fill="none" stroke-linecap="round"/>`);
    A.halo(C, [x, y - 48], 150, 1, '#ffc060'); A.halo(C, [x, y - 48], 60, 1, '#fff0c0');
    A.flames(C, [{ b: [x - 3, y - 14], a: -96, L: 92, w: 34, s: 6, ph: 0.5 }, { b: [x + 4, y - 14], a: -84, L: 84, w: 30, s: 7, ph: 2.4 }, { b: [x, y - 14], a: -90, L: 74, w: 34, s: 3, ph: 4 }], { cols: ['#d8782a', '#f6a840', '#ffe08a', '#fffbe8'], glow: 0.7 }); C.raw(`<path d="M${x - 7},${y - 16}Q${x},${y - 30} ${x + 7},${y - 16}Z" fill="#6aa0e0" opacity="0.55" filter="url(#soft)"/>`); }
  A.steamSoft(C, [q(0.42, -14), [q(0.42, 0)[0] + 10, q(0.42, 0)[1] - 70], [q(0.42, 0)[0] - 12, q(0.42, 0)[1] - 130], [q(0.42, 0)[0] + 10, q(0.42, 0)[1] - 190]], 9, { op: 0.26, curls: 1 });
  for (const [dx, dy] of [[-22, -100], [16, -130], [34, -90]]) A.fleck(C, [cd[0] + dx, cd[1] + dy], 1.8, [0.1, -1], 3);
  return C.svg();
};
