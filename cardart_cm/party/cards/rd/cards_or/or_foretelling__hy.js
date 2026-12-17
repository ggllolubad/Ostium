'use strict';
// Foretelling. Chain: the palmist's wooden hand stands for a hero's own -> the Oracle steadies it by its stand with her
// far fist and, with the bronze stylus in her near fist, cuts its life line longer: on from the end of the line the
// carver gave it (the traced pale arc on the thumb's mound), over the wrist and down the neck of the stand -> the fresh
// cut shows pale in the dark wood and the shavings curl off the point -> that hero will outlive the blow that was
// coming (Ward), and what they do next is already written (Prime).
// Anchor: the stylus point. The stylus lies in her fist along the rig's own grip; the wooden hand is placed FROM the
// point: the end of the lengthened line (trace/or__or_foretelling.json: 'more') sits under it. The stone is placed
// from the stand's traced foot; her far fist is solved onto the stand's flank.
// Layers: stone -> wooden hand -> stylus -> the Oracle (near fist over the stylus, far fist on the stand) -> the fresh
// cut and the stylus's point over it -> shavings.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_foretelling', { land: [420, 280] }); P.inkDefs(C);
  const id = 'or_foretelling', F = O.feats(id), sc = 0.64, more = F.lines.more, endI = more[more.length - 1];
  const o = { at: [846, 520], scale: 1.5, mirror: true, hide: ['hourglass', 'robe_front'], hand: 'hand_n' }, base = { torso: 1, head: -12, hand_n: 0, hand_f: 0 };
  const off = (R, s, want) => Math.abs(((R.fa(s) - want + 540) % 360) - 180);
  const bn = O.reach(C, base, 'n', [606, 300], o, { score: R => off(R, 'n', 180) * 2 });
  const R0 = O.hero(C, bn.pose, o), ax0 = R0.gripAxis('n'), tip = [R0.fist('n')[0] - ax0[0] * 148, R0.fist('n')[1] - ax0[1] * 148];
  const H = O.place(id, endI, tip, -5, sc);
  const bf = O.reach(C, bn.pose, 'f', H.at([272, 570]), o), R = O.hero(C, bf.pose, o); if (bf.d > 10) console.warn('  HY or_foretelling: far fist ' + Math.round(bf.d) + ' px short of the stand');
  const foot = O.tracedAt(id, 'foot', H), fx = foot.map(q => q[0]), fy = Math.max(...foot.map(q => q[1]));
  S.slab(C, Math.min(...fx) - 230, Math.max(...fx) + 150, fy - 34, fy + 20, { inset: 50 });
  P.ground(C, (Math.min(...fx) + Math.max(...fx)) / 2, 150, fy - 6, 0.5);
  O.drawPin(C, H);
  O.stylus(C, tip, ax0, 206, { w: 8 });
  R.put();
  // the fresh cut: pale new wood in a groove, its upper wall in shadow, a bright lower lip; widest where the point is
  const oldL = O.tracedAt(id, 'life', H), dOld = O.D(oldL);
  C.raw(`<path d="${dOld}" fill="none" stroke="#1e1008" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="${dOld}" fill="none" stroke="#a08a68" stroke-width="1.1" transform="translate(1.6,1.2)" opacity="0.8"/>`);
  const cut = more.map(q => H.at(q)), d = O.D(cut);
  C.raw(`<path d="${d}" fill="none" stroke="#1e1008" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#f2dfb2" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`);
  O.stylus(C, tip, ax0, 206, { w: 8, point: 44 });   // the point again, over the cut it is making (the shank above it stays under her fist)
  O.shaving(C, [tip[0] - 3, tip[1] - 1], 196, 1.5, 1.1);
  // and one that has dropped onto the stone
  const fl = H.at([96, 672]); O.shaving(C, [fl[0], fl[1]], -4, 1.2, 0.7);
  C._R = R; return C.svg();
};
