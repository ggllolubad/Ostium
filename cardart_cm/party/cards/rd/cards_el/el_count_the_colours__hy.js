'use strict';
// Abacus. Close, chest up, his finger on the beads. Chain: the foe is painted in four colours -> the elementalist counts
// them off on his abacus, sliding one bead of each of those colours across the wire with his fingertip -> as each bead
// clicks home, its colour on the foe cracks open, light splitting out of the ink (1, plus 3 for each course on it).
// Anchors: the abacus is placed FROM his fingertip (a bead of its own image under it) and his far fist holds its frame's
// left bar; the four colours lie on the foe's measured breast. Layers: foe; its colours (in the foe); hero; abacus; his
// far fist on the frame, his near hand on the bead.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_count_the_colours', C = hy.card(id, { land: [800, 280], course: 'lightning' });
  P.inkDefs(C);
  const o = { hide: ['sign', 'book'] }, sc = 2.0, base = { torso: 8, head: 10, upperarm_n: -40, forearm_n: 84, hand_n: 30, upperarm_f: -30, forearm_f: -40 };
  const t0 = EL.hero(C, base, [0, 0], sc, o).tipOf('index'), at = [400 - t0[0], 400 - t0[1]], tip = [400, 400];
  const s = 0.36, ip = [600, 520], acp = [tip[0] + 30, tip[1] + 60], AB = q => P.pinAt(ip, acp, -4, s, q);
  const pose = EL.reachPt(C, base, at, sc, o, '_f', R0 => R0.grip(), AB([112, 430]), { sh: [-90, 30], el: [-60, 110] }).pose, R = EL.hero(C, pose, at, sc, o);
  // the foe beyond, four colours brushed on it
  const F = hy.foe(C, 'stand', { at: [900, 606], h: 500 });
  const marks = [['fire', EL.onFoe(F, 0.7, 0.36)], ['water', EL.onFoe(F, 0.58, 0.6)], ['toxin', EL.onFoe(F, 0.46, 0.36)], ['frost', EL.onFoe(F, 0.34, 0.6)]];
  EL.inFoe(C, F, () => marks.forEach(([cs, q], i) => { const ic = EL.INKC[cs], dy = [5, -4, 4, -5][i], gx = [3, -2, 4, 0][i];
    // each mark has cracked in two: its halves stand apart and a little out of line, light showing in the break, a
    // chip or two of the dried ink flying from it
    EL.glow(C, q, 46, cs, 0.8);
    EL.inkStroke(C, [[q[0] - 30, q[1] - 6 + i * 3], [q[0] - 17, q[1] - 2], [q[0] - 5 + gx, q[1]]], 20, cs, { drips: 1, tail: false, pool: false });
    EL.inkStroke(C, [[q[0] + 6 + gx, q[1] + dy], [q[0] + 18, q[1] + dy + 2], [q[0] + 31, q[1] + dy + 6 - i * 3]], 20, cs, { drips: 0, pool: false });
    C.glow(q[0] + gx, q[1] + dy / 2, 16, '#fff8e0', 0.95);
    C.raw(`<path d="M${f(q[0] + gx - 1)},${f(q[1] - 13)}L${f(q[0] + gx + 3.5)},${f(q[1] - 3)}L${f(q[0] + gx - 0.5)},${f(q[1] + 4 + dy / 2)}L${f(q[0] + gx + 3)},${f(q[1] + 14 + dy)}L${f(q[0] + gx - 2.5)},${f(q[1] + 5 + dy / 2)}L${f(q[0] + gx + 1)},${f(q[1] - 2)}Z" fill="#fff8e0"/>`);
    for (const [cx2, cy2, a2, z] of [[14 + i * 3, -20 - i, 30 + i * 40, 5], [-12, 19 + i * 2, 110, 3.5]].slice(0, 1 + (i % 2))) C.raw(`<path d="M-${z},-${z * 0.6}L${z},-${z * 0.4}L${z * 0.7},${z * 0.7}L-${z * 0.8},${z * 0.5}Z" transform="translate(${f(q[0] + cx2)},${f(q[1] + cy2)}) rotate(${a2})" fill="${ic.body}" stroke="${ic.dark}" stroke-width="1.2"/>`); }));
  R.put();
  // the abacus, held before him on his far forearm, his fingertip on a bead he has just slid across
  EL.pin(C, id, ip, acp, -4, s, { filter: 'url(#fig)' });
  R.over(['hand_f', 'hand_n', 'forearm_n']);
  return C.svg();
};
