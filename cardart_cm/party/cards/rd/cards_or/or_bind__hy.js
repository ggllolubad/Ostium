'use strict';
// Bind (seen close). Chain: the Oracle holds her scroll in her far fist -> with her near fist she hauls the red thread
// tight: it runs taut from the middle binding's knot (the traced band's lower end, under the roll) down to her
// hand -> the other bindings already lie knotted round the roll (every Prime spent is another turn) ->
// the wax seal on the thread's end swings with the pull.
// Anchor: her far fist (rig, solved with the forearm upright so the roll lies square to it in the grip). The scroll is
// placed FROM that fist; the thread starts on the traced lower end of the middle binding and ends inside her near fist.
// Layers: scroll -> the Oracle (far fist over the roll) -> thread (in front of her far sleeve) and its loose end -> her
// near fist again, over the thread it grips.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_bind', { land: [700, 300] }); P.inkDefs(C);
  const id = 'or_bind', F = O.feats(id);
  const o = { cls: 'oracle_fatebinder', at: [262, 560], scale: 1.72, hide: ['hourglass', 'quill', 'robe_front'] }, base = { torso: 3, head: 12, hand_f: 0, hand_n: 0 };
  const off = (R, s, want) => Math.abs(((R.fa(s) - want + 540) % 360) - 180);   // how far a forearm is from the angle wanted
  const bf = O.reach(C, base, 'f', [478, 296], o, { score: R => off(R, 'f', -74) * 1.5 });
  const bn = O.reach(C, bf.pose, 'n', [372, 470], o);
  const R = O.hero(C, bn.pose, o), ff = R.fist('f'), fn = R.fist('n'), ax = R.gripAxis('f'), dir = ax[0] > 0 ? ax : [-ax[0], -ax[1]];   // the roll's line: along the grip, square to the forearm, running away from her
  const H = O.along(id, [96, 92], [930, 324], ff, Math.atan2(dir[1], dir[0]) * 180 / Math.PI, 480);
  O.drawPin(C, H);
  R.put();
  // the thread: out of the middle binding's knot under the roll, taut down to her near fist, in front of her far sleeve
  const bd = F.lines.band1.filter(q => q[1] < 306), t0 = H.at(bd[bd.length - 1]), hb = R.bbox('hand_n'), end = [fn[0] + 4, fn[1] - 2];
  O.thread(C, [t0, end], 5.5);
  S.knot(C, [t0[0] - 2, t0[1] - 2], 8, O.ang(t0, end), { col: '#a3221c', dark: '#4e0a0a' });
  // the loose end past her fist, hanging by its own weight
  const e = [hb[0] + 8, hb[3] - 8];
  O.thread(C, [e, [e[0] - 6, e[1] + 22], [e[0] - 2, e[1] + 60], [e[0] - 10, e[1] + 110]], 5.5);
  R.over(['hand_n']);
  C._R = R; return C.svg();
};
