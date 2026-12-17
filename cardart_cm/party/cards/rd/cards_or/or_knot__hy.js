'use strict';
// Hangman's Knot (seen close). Chain: the Oracle holds a hangman's noose by its knot in one fist at her breast -> with
// the other hand, out to the side, she draws the standing end tight through the coils -> the coils bite together and
// the loop hangs ready below: someone's fate has just been tied (Prime 3, when it is handed on to her).
// Anchor: her near fist (rig, solved to her breast). The noose is placed FROM it: the traced top of its coils
// (trace/or__or_knot.json) sits under the fist, so the fist closes on the knot and the rest of the coils and the loop
// hang below it. The standing end leaves the top of the coils (behind the fist) and runs taut to her far fist, drawn
// as the same hemp (the cut-out's own colours) and as wide as the traced standing end.
// Layers: the Oracle -> noose (coils and loop; its own standing end clipped away) -> the standing end, taut -> both fists
// again.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_knot', { land: [640, 260] }); P.inkDefs(C);
  const id = 'or_knot', F = O.feats(id), HEMP = { col: '#b89a64', dark: '#5a4630', lite: '#e8d8aa' };
  const o = { at: [300, 560], scale: 1.7, hide: ['hourglass', 'robe_front'], hand: 'hand_n' }, base = { torso: 4, head: 14, hand_n: 0, hand_f: 0 };
  const bn = O.reach(C, base, 'n', [462, 338], o), bf = O.reach(C, bn.pose, 'f', [690, 244], o), R = O.hero(C, bf.pose, o), nf = R.fist('n'), ff = R.fist('f');
  R.put();
  // the noose hangs from the near fist: the top of its coils a little above the fist's middle, plumb
  const sc = 0.33, ct = F.points.coilTop, H = O.place(id, [ct[0], ct[1] + 28], [nf[0] + 2, nf[1]], 0, sc);
  // the coils and loop only (their traced outline and the loop's opening). Drawn without the scene-light group: inside
  // it the halo of this cut-out came out as a pale square box (a shared-filter fault, reported)
  O.drawPin(C, H, { clip: F.regions.lower, lit: false });
  // the standing end: out of the top of the coils (under the fist) and away, taut, to her far fist
  const top = H.at([ct[0], ct[1] - 4]), rw = F.rope.w * sc * 0.62;
  S.rope(C, [top, [top[0] + 14, top[1] - 26], O.lerp([top[0] + 14, top[1] - 26], ff, 0.5), ff, [ff[0] + 40, ff[1] - 6]], rw, HEMP);
  R.over(['hand_n', 'hand_f']);
  C._R = R; return C.svg();
};
