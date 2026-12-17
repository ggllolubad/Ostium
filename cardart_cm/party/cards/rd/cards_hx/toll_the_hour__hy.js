'use strict';
// Curfew (toll_the_hour). Chain: the Hexweaver holds a long staff out in both fists -> from the iron hook at its tip the
// copper curfew bell hangs, swung hard so it tolls -> the toll rings down from its mouth onto the foe under it, which
// sinks to its knees ("The bell does not ask whose hour it is").
// Anchor: her two measured fists. The staff runs through both (the line from the near fist to the far fist, carried
// on to its tip); the hook is drawn at the tip, the bell's traced loop point (trace/hx__toll_the_hour.json 'hang') is
// pinned on the hook's lowest point, its traced mouth gives the toll's source and direction; the foe kneels under it.
// Layers: foe -> hero -> staff (over her body) -> both fists redrawn over the staff -> bell -> hook over the bell's loop
// -> clapper under the mouth -> toll crescents.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('toll_the_hour', { land: [800, 300] }); P.inkDefs(C);
  // her: at the left, leaning back a little against the weight held out
  const sc = 1.12, o = { at: [190, 372], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -8, head: -6, thigh_n: -16, shin_n: 12, thigh_f: 20, shin_f: -6 };
  const NT = [267, 404], FT = [377, 312];
  const near = X.reach(base, o, 'n', NT, { sh: [-150, 40], el: [-90, 90], step: 3 });
  const far = X.reach(near.pose, o, 'f', FT, { sh: [-60, 200], el: [-120, 90], step: 3 }), pose = far.pose;
  const R = X.probe(pose, o), fn = X.fist(R, 'n'), ff = X.fist(R, 'f');
  // the staff: through both fists, butt end behind the near fist, tip far out over the foe
  const u = X.norm([ff[0] - fn[0], ff[1] - fn[1]]), at = t => [fn[0] + u[0] * t, fn[1] + u[1] * t];
  const butt = at(-120), tip = at(450);
  // the hook at the tip: an iron crook curling forward and down; the bell hangs from its lowest inside point
  const hk = [[0, 0], [16, -16], [40, -18], [56, 0], [54, 26], [40, 40], [26, 34]].map(q => [tip[0] + q[0], tip[1] + q[1]]);
  const hang = [tip[0] + 44, tip[1] + 40];
  // the bell: swung out toward the right as it tolls; its loop on the hook
  const F = X.feats('toll_the_hour'), sb = 0.225, ab = -20;
  const bp = X.pinPlan('toll_the_hour', F.points.hang, hang, ab, sb);
  const mL = bp.at(F.points.mouthL), mR = bp.at(F.points.mouthR), mid0 = [(mL[0] + mR[0]) / 2, (mL[1] + mR[1]) / 2];
  // the foe: cowering at the right, arms over its hood under the toll
  const Fo = hy.foe(C, 'cower', { at: [1050, 606], h: 420 });
  X.draw(C, pose, o);
  // staff: ash wood, a dark ferrule at the butt
  P.haft(C, butt, tip, { r: 11, col: '#6e5034' });
  X.draw(C, pose, o, { only: ['hand_n', 'hand_f'] });
  // the swing: brushed trails behind the bell's lower edge, round the hook it swings from (back toward her)
  for (const [q, k] of [[mL, 1], [bp.at([F.points.mouthL[0] + 40, F.points.mouthL[1] - 300]), 0.7]]) { const tp = hy.swingArc(hang, q, -30, 10).reverse();
    tp.slice(1).forEach((p2, i) => { const p1 = tp[i], t = i / (tp.length - 1); C.raw(`<path d="M${f(p1[0])},${f(p1[1])}L${f(p2[0])},${f(p2[1])}" stroke="${C.pal[3]}" stroke-width="${f(7 * k * (1 - t) + 1)}" stroke-linecap="round" opacity="${f((0.55 * (1 - t)) * 100) / 100}" filter="url(#kRough)"/>`); }); }
  bp.put(C);
  // clapper: an iron ball swung out at the low side of the mouth (inside the bell's own frame)
  X.inPin(C, bp, C2 => { const r0 = [F.points.mouthC[0] + 150, F.points.mouthC[1] + 6], b = [F.points.mouthC[0] + 190, F.points.mouthC[1] + 150];
    X.clapperRod(C2, r0, b, 30); X.clapperBall(C2, b, 86); });
  // the hook over the loop
  C.raw(`<path d="${X.D(hk)}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${X.D(hk)}" fill="none" stroke="#5e626a" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="${X.D(hk.slice(0, 4))}" fill="none" stroke="#b8bcc4" stroke-width="2.4" stroke-linecap="round" transform="translate(-1,-2)"/>`);
  // the toll: down and out from the mouth onto the foe
  const mid = [(mL[0] + mR[0]) / 2, (mL[1] + mR[1]) / 2], dn = X.norm([Fo.head[0] - mid[0], Fo.head[1] - mid[1]]);
  const bc = X.centroid(X.region(bp, 'body')), dt = X.norm([Fo.head[0] - bc[0], Fo.head[1] + 40 - bc[1]]);
  X.toll(C, bc, dt, { n: 3, r0: 158, dr: 46, spread: 0.55, w: 13, op: 0.8 });
  if (process.env.HXDBG) console.warn('  HY toll_the_hour: near ' + near.d.toFixed(1) + ' far ' + far.d.toFixed(1) + ' fn ' + fn.map(Math.round) + ' ff ' + ff.map(Math.round) + ' tip ' + tip.map(Math.round) + ' mouth ' + mid.map(Math.round) + ' foe top ' + Fo.top.map(Math.round) + ' s ' + Fo.s.toFixed(4));
  return C.svg();
};
