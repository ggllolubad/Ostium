'use strict';
// Tangle (or_red_knot, Fatebinder). Chain: the Fatebinder ties one more knot on a red thread already crowded with them
// -> she holds one end in her teeth and hauls the other down with her fist at her hip, head pulled the other way -> the
// new knot cinches tight in the middle of the taut stretch (Prime; the strain of it: Gain 1 stress) -> the rest of the
// thread, knot on knot, drops from her fist and runs off across the floor, snarled in two places.
// Anchor: her mouth (the front of the rig's drawn head polygon at mouth height): the taut thread runs from it down to her
// near fist, which is solved (O.reach) to a point at her hip forward of the pelvis; the new knot sits at the taut
// stretch's middle. The tail leaves the fist's lower edge, drops in a slack belly to the floor line (y 600) and runs
// off the frame's right edge along it, its knots spaced at random.
// Layers: floor -> the Fatebinder (near arm left for later) -> the tail on the floor (its shadow, knots, snarls) -> the
// taut stretch and its knots, the new knot with its strain lines -> her near arm, the fist over the thread -> the
// thread's end at her lips again (over the face edge).
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const id = 'or_red_knot', C = hy.card(id, { land: [560, 260] }); P.inkDefs(C);
  O.flags(C, 470, { vp: [560, -300], lp: [520, 560], lr: 520, col: '#5a5450', lop: 0.45 });
  const RED = { col: '#b0261c', dark: '#4e0a0a', lite: '#f09080' };
  // ---- the Fatebinder, centre-left, head turned down and away from the pull
  const o = { cls: 'oracle_fatebinder', at: [380, 560], scale: 1.7, hide: ['hourglass', 'robe_front', 'quill', 'upperarm_f', 'forearm_f', 'hand_f'] }, base = { torso: -8, head: -20 };
  const R0 = O.hero(C, base, o), hb = R0.bbox('head');
  const mouth = (() => { const y = hb[1] + (hb[3] - hb[1]) * 0.68, q = R0.pts('head').filter(p => Math.abs(p[1] - y) < 10); const p = q.reduce((b, p) => p[0] > b[0] ? p : b, q[0]); return [p[0] - 6, p[1]]; })();
  const pv = R0.J('pelvis'), tN = [pv[0] + 150, pv[1] - 30];
  const rn = O.reach(C, base, 'n', tN, o), pose = Object.assign({}, base, rn.pose), R = O.hero(C, pose, o), q = R.fist('n');
    O.hero(C, pose, Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n'] })).put();
  const knot = (p, a, lit, kind = 1, w = 10.5) => O.cordKnot(C, p, a, w, Object.assign({}, RED, { col: '#a8221a', dark: '#3e0606', lite: '#f8a090', kind, lit }));
  // ---- the hanging tail: from the fist's lower edge, a slack loop and then down out of the frame, knots all along it
  const hand = R.bbox('hand_n'), t0 = [q[0] + 4, hand[3] - 8];
  const r = C.r;
  // it drops in a slack belly to the floor and runs off along the floor to the right, knotted all along (knot on knot)
  const yF = 600, tail = [t0, [t0[0] + 22, t0[1] + 40], [t0[0] + 60, yF - 6], [t0[0] + 170, yF - 2], [t0[0] + 290, yF - 10], [t0[0] + 420, yF - 4], [t0[0] + 560, yF - 12], [1140, yF - 6]];
  C.raw(`<path d="${O.D(tail.slice(2).map(p => [p[0], p[1] + 5]))}" fill="none" stroke="#000" stroke-width="10" opacity="0.4" filter="url(#soft)"/>`);
  O.thread(C, tail, 8, RED);
  { let acc = 0, gap = 26; for (let j = 0; j < tail.length - 1; j++) { const a = tail[j], b = tail[j + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    for (let d = gap - acc; d < L; d += gap) { knot(O.lerp(a, b, d / L), ang + (r() - 0.5) * 30, false, r() < 0.3 ? 2 : 1, 8 + r() * 4.5); gap = 18 + r() * 44; } acc = (acc + L) % 30; } }
  // two snarls on the floor where the thread has fouled itself: small loops caught over each other, knotted
  for (const k of [0.42, 0.74]) { const j = Math.floor(k * (tail.length - 1)), c = O.lerp(tail[j], tail[j + 1], k * (tail.length - 1) - j);
    for (let i = 0; i < 4; i++) { const cx = c[0] + (r() - 0.5) * 34, cy = c[1] - 4 - r() * 8, rx = 12 + r() * 14, ry = 4 + r() * 4, a0 = r() * 6, pts = [];
      for (let m = 0; m <= 12; m++) { const t = a0 + m / 12 * 5.6; pts.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); } O.thread(C, pts, 6, RED); }
    knot([c[0] + 4, c[1] - 8], 10, false, 2, 12); }
  // ---- the taut stretch: straight from her teeth to the top of her fist; old knots along it, the new one in the middle
  const t1 = [q[0] - 2, hand[1] + 6], ang = Math.atan2(t1[1] - mouth[1], t1[0] - mouth[0]) * 180 / Math.PI;
  O.thread(C, [mouth, t1], 8, RED);
  for (const k of [0.14, 0.27, 0.36, 0.66, 0.8]) knot(O.lerp(mouth, t1, k), ang, false, k === 0.3 || k === 0.74 ? 2 : 1);
  const nk = O.lerp(mouth, t1, 0.5); knot(nk, ang, true, 1);
  // strain: two short taut ticks either side of the new knot (the thread drawn thin and bright where it is pulled)
  for (const s of [-1, 1]) { const a = O.lerp(nk, s < 0 ? mouth : t1, 0.12), b = O.lerp(nk, s < 0 ? mouth : t1, 0.24); C.raw(`<path d="M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])}" stroke="#ffd0c0" stroke-width="1.4" opacity="0.9"/>`); }
  // ---- her near arm, the fist round the thread
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  // the end at her lips: a short stub over the face edge, held between the teeth
  C.raw(`<path d="M${f(mouth[0] - 8)},${f(mouth[1] - 1)} L${f(mouth[0] + 4)},${f(mouth[1] + 1)}" stroke="#1a0606" stroke-width="7.6" stroke-linecap="round"/><path d="M${f(mouth[0] - 8)},${f(mouth[1] - 1)} L${f(mouth[0] + 4)},${f(mouth[1] + 1)}" stroke="#b0261c" stroke-width="5" stroke-linecap="round"/>`);
  if (process.env.OR_DBG) console.error(JSON.stringify({ mouth, tN, q, dn: rn.d, hb }));
  return C.svg();
};
