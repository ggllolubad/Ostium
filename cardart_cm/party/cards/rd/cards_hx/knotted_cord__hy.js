'use strict';
// Knotted Cord. Chain: the Hexweaver throws both arms up and pulls her knotted cord taut between her fists, over her
// head -> a foe's cleaver comes down on it -> the blade bites into the seventh knot, the big one, and stops dead: the
// cord dips under the blow and a few fibres spring from the knot, but nothing gets through (Block; Ward: "Seven knots,
// and nothing gets through the seventh").
// Anchors: her two fists (measured from the rig). The cord runs from fist to fist through the point where the blade
// lands; the foe is placed FROM that point: its cleaver's tip stands in the seventh knot. The six small knots are spaced
// along the cord's own length either side of it.
// Layers: foe and its cleaver -> hero -> cord, knots (the seventh over the blade's tip) -> her fists again, over the
// cord -> the cord's loose ends -> sprung fibres.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
const CORD = { col: '#c9ae7e', dark: '#5a4024', lite: '#f2e0b4' };
module.exports = () => {
  const C = hy.card('knotted_cord', { land: [560, 250] }); P.inkDefs(C);
  const sc = 1.3, o = { at: [338, 656], scale: sc, rot: 0, hide: ['pin', 'poppet'] };
  const pose = { torso: -10, head: -18, upperarm_n: -150, forearm_n: 40, upperarm_f: 22, forearm_f: -62 };
  const R0 = X.probe(pose, o), Fn = X.fist(R0, 'n'), Ff = X.fist(R0, 'f');
  // where the blow lands: on the cord, nearer her far fist; the cord dips there
  const tk = 0.66, K7 = [Fn[0] + (Ff[0] - Fn[0]) * tk, Fn[1] + (Ff[1] - Fn[1]) * tk + 15];
  // the foe, from that point: the tip of its cleaver stands in the knot
  const m = hy.foe(C, 'hack', { at: [0, 0], h: 560, measure: true });
  const F = hy.foe(C, 'hack', { at: [K7[0] - m.blade[0] + 3, K7[1] - m.blade[1] - 3], h: 560 });
  X.draw(C, pose, o);
  // the cord: fist to fist through the knot, straight either side of it (it is pulled taut), its ends tucked in the fists
  const pth = [Fn, K7, Ff], Lseg = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  S.rope(C, [Fn, X.lerp(Fn, K7, 0.5), K7], 10, Object.assign({ res: 4 }, CORD)); S.rope(C, [K7, X.lerp(K7, Ff, 0.5), Ff], 10, Object.assign({ res: 4 }, CORD));
  // six small knots: four on the long side, two on the short, none under a fist
  const a1 = X.deg([K7[0] - Fn[0], K7[1] - Fn[1]]), a2 = X.deg([Ff[0] - K7[0], Ff[1] - K7[1]]);
  [0.19, 0.4, 0.57, 0.79].forEach((t, i) => X.knot(C, X.lerp(Fn, K7, t), [12, 13.5, 11.5, 13][i], a1 + [-8, 12, -14, 6][i], CORD));
  [0.4, 0.72].forEach((t, i) => X.knot(C, X.lerp(K7, Ff, t), [13, 11.5][i], a2 + [14, -10][i], CORD));
  // the seventh: twice the size, the blade's tip buried in it
  X.knot(C, [K7[0], K7[1] + 3], 22, (a1 + a2) / 2 - 6, CORD);
  // the loose ends hang from the bottom of each fist
  for (const [Q, sg] of [[Fn, -1], [Ff, 1]]) { const tail = [[Q[0] + sg * 3, Q[1] + 20], [Q[0] + sg * 9, Q[1] + 58], [Q[0] + sg * 4, Q[1] + 98]]; S.rope(C, tail, 9, CORD); X.fray(C, [tail[2][0], tail[2][1] + 3], 90, 17); }
  X.draw(C, pose, o, { only: ['hand_n'] }); X.draw(C, pose, o, { only: ['hand_f'] });
  // fibres sprung from the seventh knot where the edge bit
  for (const [dx, dy, an, L] of [[-16, -12, -150, 17], [-6, -19, -100, 14], [15, 16, 40, 16], [-18, 12, 165, 13]]) X.fray(C, [K7[0] + dx, K7[1] + dy], an, L);
  if (process.env.HXDBG) console.warn('  HY knotted_cord: ' + ['Fn', Fn.map(Math.round), 'Ff', Ff.map(Math.round), 'K7', K7.map(Math.round), 'top', F.top.map(Math.round)].join(' '));
  return C.svg();
};
