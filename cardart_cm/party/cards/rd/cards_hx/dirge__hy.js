'use strict';
// Dirge. Chain: the Hexweaver sits on her stool with the little pipe organ on her lap, holding it up by its base with one
// fist and pressing the keys at its end with the other -> it plays the dirge: the slow notes come out of the seven
// pipes' mouths in slow brushed waves -> they roll across to the foes and break over them: every foe reels, and
// the two that wear her Hex (the knotted cords at their throats) are bent double (2 to every foe, 1 more to each Hexed).
// Anchor: her lap (the rig's near thigh, from hip to knee). The organ (rd/hx_obj/dirge.png, the void hole filled;
// trace/hx__dirge.json: base, mouths) is turned level and set with its traced base on the thigh; her near fist is solved
// onto the keys drawn on the base's near end, her far fist onto the underside of the base's far end; the waves spread
// from the traced row of pipe mouths toward the middle foe; the stool's seat is put under her pelvis and its feet on the floor.
// Layers: foes, their cords -> stool -> hero -> organ -> keys -> both fists again -> the dirge's waves.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), CK = require('../../card_kit'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('dirge', { land: [700, 300] }); P.inkDefs(C);
  const floor = 598, sc = 1.25, o = { at: [270, floor - 178], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { thigh_n: -88, shin_n: 70, thigh_f: -30, shin_f: 22, torso: -4, head: 8 };
  const Fs = [hy.foe(C, 'recoil', { at: [962, 612], h: 380, back: true }), hy.foe(C, 'doubled', { at: [900, 614], h: 470 }), hy.foe(C, 'doubled', { at: [770, 616], h: 400 })];
  X.hexCord(C, Fs[1], { w: 7, knots: 2 }); X.hexCord(C, Fs[2], { w: 6, knots: 1 });
  // the organ on her lap: turned level (its mouths run in a straight row, 11 degrees off level in the drawing)
  const id = 'dirge', T = X.feats(id), M = T.mouths, tilt = -X.deg([M[6][0] - M[0][0], M[6][1] - M[0][1]]), os = 0.2;
  const R0 = X.probe(base, o), hip = R0.J('thigh_n'), knee = R0.J('shin_n'), lap = X.lerp(hip, knee, 0.7);
  const bc = X.centroid(T.regions.base), bb = T.regions.base, bBot = [bc[0], Math.max(...bb.map(q => q[1])) - 30];
  const og = X.pinPlan(id, bBot, [lap[0] + 46, lap[1] - 14 * sc], tilt, os);   // the organ's base on her thighs, toward the knees
  // the keys: a short row of them along the top of the base's near end
  const bTop = og.at([90, 905]), bTop2 = og.at([250, 875]);
  // her fists: near on the keys, far under the base's far end
  const near = X.reachPick(base, o, 'n', [bTop[0] + 10, bTop[1] - 8], R => (R.J('forearm_n')[1] < R.J('upperarm_n')[1] || R.J('forearm_n')[0] < R.J('upperarm_n')[0] - 20 ? 1e3 : 0) + Math.abs(R.J('forearm_n')[0] - R.J('upperarm_n')[0]), { tol: 6 });   // the elbow below the shoulder and not swung back behind her
  const under = og.at([700, 1060]);
  const far = X.reachPick(near.pose, o, 'f', [under[0], under[1] + 6], R => -R.J('forearm_f')[1], { tol: 8 }), pose = far.pose;
  // the stool under her
  const pel = R0.J('pelvis'); P.ground(C, pel[0] + 30, 150, floor + 2, 0.5);
  X.stool(C, [pel[0] - 36, pel[1] + 30], 74, { h: floor - pel[1] - 30 - 4 });
  X.draw(C, pose, o);
  og.put(C);
  // the keys: ivory, each with its ink edge and shadow, set along the top of the base's near end
  { const n = 6, u = X.norm([bTop2[0] - bTop[0], bTop2[1] - bTop[1]]), v = [u[1], -u[0]], L = Math.hypot(bTop2[0] - bTop[0], bTop2[1] - bTop[1]), kw = L / n; let s = '';
    for (let i = 0; i < n; i++) { const a = [bTop[0] + u[0] * kw * i, bTop[1] + u[1] * kw * i], q = k => [a[0] + u[0] * kw * k[0] + v[0] * k[1], a[1] + u[1] * kw * k[0] + v[1] * k[1]], h = i % 2 ? 9 : 12;
      s += `<path d="${X.D([q([0.06, 0]), q([0.94, 0]), q([0.94, h]), q([0.06, h])], true)}" fill="${i % 2 ? '#2a221c' : '#e8dcc0'}" stroke="${INK}" stroke-width="1.6"/><path d="${X.D([q([0.12, h - 2]), q([0.88, h - 2])])}" stroke="${i % 2 ? '#6a5a4a' : '#fffaf0'}" stroke-width="1.4"/>`; }
    C.raw(s); }
  X.draw(C, pose, o, { only: ['hand_n', 'hand_f'] });
  // the dirge: a long dark ribbon out of each pipe's mouth, rolling slow and low across to the foes, thinning as it goes
  // the dirge: the sound leaving the row of pipe mouths, spreading toward the foes in slow brushed waves
  const m0 = og.at(M[0]), m6 = og.at(M[6]), mc = X.lerp(m0, m6, 0.5), aim = X.norm([Fs[1].chest[0] - mc[0], Fs[1].chest[1] - mc[1]]);
  X.toll(C, m6, aim, { n: 5, r0: 46, dr: 66, spread: 0.62, w: 12, op: 0.72 });
  if (process.env.HXDBG) console.warn('  HY dirge: ' + ['near', near.a, near.b, near.d.toFixed(1), 'far', far.a, far.b, far.d.toFixed(1), 'tilt', tilt.toFixed(1), 'lap', lap.map(Math.round), 'keys', bTop.map(Math.round)].join(' '));
  return C.svg();
};
