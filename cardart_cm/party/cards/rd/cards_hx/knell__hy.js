'use strict';
// Bell-Cote. Chain: the bell-cote stands on its two timber posts over the Hexweaver -> she reaches in between them and hauls
// its rope down, both fists on it at arm's length, leaning back and sinking at the knees with the pull -> the bell swings and tolls -> the knell goes out over the
// foes, and every foe that wears her Hex (the knotted cord at its throat) cowers under it, arms over its hood: the more
// knots, the nearer its end (every foe gains Doom per 2 Hex).
// Anchor: the rope (trace/hx__knell.json: rope, ropeEnd, foot). The cote is pinned high; its traced foot gives the posts'
// tops (one under each end of the foot) and the rope's end, which is carried straight down; both her fists are solved
// onto that plumb line, the far one high and the near one low; each Hex cord is laid on its foe from edge to edge.
// Layers: posts -> cote -> foes, their cords -> hero (her arms in front of the near post) -> rope -> both fists again
// over the rope -> toll.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
const CORD = { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' };
module.exports = () => {
  const C = hy.card('knell', { land: [560, 200] }); P.inkDefs(C);
  const floor = 598, id = 'knell', T = X.feats(id), ks = 0.36, foot = T.lines.foot.filter(q => q[1] > 1000);
  const fL = foot[2], fR = foot[foot.length - 3], kc = X.pinPlan(id, T.points.ropeEnd, [486, 404], 0, ks);
  const pL = kc.at(fL), pR = kc.at(fR), rEnd = kc.at(T.points.ropeEnd);
  // the posts: squared timbers from under the foot's ends down to the floor, each with a brace up to the cote
  P.ground(C, (pL[0] + pR[0]) / 2, 150, floor + 2, 0.45);
  for (const [p, sg] of [[pL, 1], [pR, -1]]) P.haft(C, [p[0] + sg * 22, p[1] - 8], [p[0] + sg * 24, floor + 20], { r: 17, col: '#5e4228' });
  kc.put(C);
  // the foes, hexed, cowering under the knell
  const Fs = [hy.foe(C, 'cower', { at: [1062, 612], h: 372, back: true }), hy.foe(C, 'cower', { at: [936, 614], h: 400 }), hy.foe(C, 'cower', { at: [790, 616], h: 344 })];
  Fs.forEach((F, i) => X.hexCord(C, F, { w: i === 1 ? 7 : 6, knots: [3, 2, 1][i] }));
  // her fists on the rope's plumb line: the far one high, the near one low
  const sc = 0.98, o = { at: [346, floor - 176 * 0.98], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -14, head: -24, thigh_n: -30, shin_n: 46, thigh_f: -6, shin_f: 24 };
  const far = X.reachPick(base, o, 'f', [rEnd[0] - 10, rEnd[1] + 22], R => R.J('forearm_f')[1], { tol: 5 });
  const near = X.reachPick(far.pose, o, 'n', [rEnd[0] - 14, rEnd[1] + 88], R => -R.J('forearm_n')[1], { tol: 5 }), pose = near.pose, Ff = far.c, Fn = near.c;
  X.draw(C, pose, o);
  // the rope: straight down from the cote through both fists, its tail hanging below the near fist
  const end = [rEnd[0] - 14, Fn[1] + 74];
  S.rope(C, [rEnd, Ff, Fn], 5, Object.assign({ res: 4 }, CORD)); S.rope(C, [Fn, [Fn[0] + 2, Fn[1] + 40], end], 5, CORD);   // taut down to her lower fist, the tail swinging free below it X.fray(C, [end[0], end[1] + 2], 92, 11);
  X.draw(C, pose, o, { only: ['hand_f', 'hand_n'] });
  // the knell: from the cote's opening out over the foes
  const bell = kc.at([372, 640]);
  X.toll(C, [bell[0] + 20, bell[1]], [Math.cos(0.25), Math.sin(0.25)], { n: 5, r0: 150, dr: 66, spread: 0.55, w: 15, op: 0.75 });
  if (process.env.HXDBG) console.warn('  HY knell: ' + ['far', far.a, far.b, far.d.toFixed(1), 'near', near.a, near.b, near.d.toFixed(1), 'rEnd', rEnd.map(Math.round), 'Ff', Ff.map(Math.round), 'Fn', Fn.map(Math.round), 'pL', pL.map(Math.round), 'pR', pR.map(Math.round)].join(' '));
  return C.svg();
};
