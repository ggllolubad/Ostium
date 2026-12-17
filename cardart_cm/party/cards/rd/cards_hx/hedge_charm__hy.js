'use strict';
// Hag Stone. Chain: the Hexweaver holds up a hag stone (a stone with a hole worn through it) by its string -> the
// black thread of her Hex is drawn out of the foe's neck knot, in through the stone's hole and out the other side ->
// she hauls it back with her other fist, winding it round her knuckles: the curse unpicked, the thread kept to knit
// into a coat for a hurt comrade (spend the target's Hex: Block for the hero lowest on health).
// Anchor: the stone (rd/hx_obj/hedge_charm.png, void hole filled; trace/hx__hedge_charm.json: the hole through the
// stone, the string's top). Her far fist is solved onto a grip point on the string; the stone hangs from it. The thread
// runs from the foe's measured Hex knot (X.hexCord) to the traced hole's centre, and from there to her measured near
// fist.
// Layers: foe -> its cord -> hero -> thread foe-to-hole (behind the stone) -> the stone -> thread hole-to-fist -> turns
// round her near fist -> her near fist redrawn over them.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
const CORD = { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' }, TH = { col: '#2a1e30', edge: '#06030a', lite: '#d8b8ff' };
module.exports = () => {
  const C = hy.card('hedge_charm', { land: [640, 260] }); P.inkDefs(C);
  const F = hy.foe(C, 'pulled', { at: [900, 610], h: 500 });
  const kn = X.hexCord(C, F, { w: 7 }).knot;
  C.glow(kn[0], kn[1], 40, '#c8a0ff', 0.7);
  // her: far arm forward at shoulder height (the stone's string in its fist), near fist hauled back to her hip, elbow behind her
  const sc = 1.3, o = { at: [270, 478], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -6, head: -2, thigh_n: -14, shin_n: 10, thigh_f: 16, shin_f: -4, hand_f: 10, hand_n: -40 };
  const id = 'hedge_charm', T = X.feats(id), grip = [T.points.top[0], 330], s = 0.32, ft = [548, 246];
  const far = X.reach(base, o, 'f', ft, { sh: [-160, 80], el: [-60, 90], step: 3 });
  const shn = X.probe(far.pose, o).J('upperarm_n');
  const near = X.reachPick(far.pose, o, 'n', [shn[0] + 30, shn[1] + 170], R2 => R2.J('forearm_n')[0], { sh: [-180, 180], el: [-150, 150], step: 4, tol: 10 }), pose = near.pose;
  X.draw(C, pose, o);
  const fF = X.fist(X.probe(pose, o), 'f'), fN = X.fist(X.probe(pose, o), 'n');
  // the cut-out's own straight string is clipped off (it read as a stick); the stone hangs from her fist on a loop of
  // cord threaded through its hole
  const cl = 'hs' + C.id_(); C.def(`<clipPath id="${cl}"><rect x="0" y="566" width="600" height="460"/></clipPath>`);
  // (hung the way hag stones are: by a cord threaded through the hole, so the hole sits at the top; the stone turned
  // so its hole is uppermost, a cord's length under her fist)
  const sa = 50, M = X.pinPlan(id, T.points.hole, [fF[0] + 4, fF[1] + 92], sa, s, { clipIn: cl }), hole = M.at(T.points.hole), att = [hole[0], hole[1] - 22 * s / 0.32];
  // the thread out of the foe's knot to the hole (it goes in behind the stone's near face)
  const glowT = pts => C.raw(`<path d="${X.D(pts)}" fill="none" stroke="#b890ff" stroke-width="11" stroke-linecap="round" opacity="0.28"/>`);
  const t1 = [kn, X.lerp(kn, hole, 0.5), hole]; glowT(t1); X.thread(C, t1, 4.5, TH);
  M.put(C);
  S.rope(C, [[fF[0] - 2, fF[1] + 6], [att[0] - 8, att[1] - 4], [hole[0] - 6, hole[1] - 4]], 3.5, CORD); S.rope(C, [[fF[0] + 4, fF[1] + 6], [att[0] + 8, att[1] - 4], [hole[0] + 6, hole[1] - 6]], 3.5, CORD); X.knot(C, [fF[0] + 1, fF[1] + 12], 6, 90, CORD);
  // ... out of the hole and back to her near fist, taut
  const t2 = [hole, X.lerp(hole, fN, 0.5), fN]; glowT(t2); X.thread(C, t2, 4.5, TH);
  // wound round her knuckles: three turns, then a slack end hanging
  for (let i = 0; i < 3; i++) { const y = fN[1] - 10 + i * 9; X.thread(C, [[fN[0] - 16, y + 3], [fN[0], y - 2], [fN[0] + 16, y + 3]], 4, TH); }
  X.draw(C, pose, o, { only: ['hand_n'] });
  X.thread(C, [[fN[0] - 12, fN[1] + 12], [fN[0] - 18, fN[1] + 40], [fN[0] - 10, fN[1] + 70]], 3.5, TH);
  if (process.env.HXDBG) console.warn('  HY hedge_charm: ' + ['far', far.d.toFixed(1), 'near', near.d.toFixed(1), 'fF', fF.map(Math.round), 'fN', fN.map(Math.round), 'hole', hole.map(Math.round), 'knot', kn.map(Math.round)].join(' '));
  return C.svg();
};
