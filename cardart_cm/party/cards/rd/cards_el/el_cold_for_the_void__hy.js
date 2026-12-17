'use strict';
// Ice Phial. Waist up, both hands at his breast: the phial standing on his open near palm, its cork in his far fist
// above it.
// Chain: the elementalist has drawn the cork from the ice phial -> the cold in it spills over its lip and drifts
// across -> it finds the void ink on the foe: each void mark it reaches skins over with ice, cracked across (Volatile
// Frost, more for each Void on the target).
// Anchors: the phial stands on his near palm by its own base (image point) and the cork is the cut-out's own, in his
// far fist; the cold starts at the phial's mouth; the void marks and their ice are on the foe's measured breast.
// Layers: foe; void marks and the ice over them (in the foe); hero; phial; his palm over its base; cork; his fist; the
// drift of cold.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_cold_for_the_void', C = hy.card(id, { land: [700, 300], course: 'frost' });
  P.inkDefs(C);
  const F = hy.foe(C, 'stand', { at: [900, 608], h: 540 });
  const marks = [[0.7, 0.3, 30, 1], [0.52, 0.6, 24, 1], [0.36, 0.34, 27, 0]].map(([v, u, r, iced]) => ({ p: EL.onFoe(F, v, u), r, iced }));
  EL.inFoe(C, F, () => marks.forEach(({ p, r, iced }, i) => { C.raw(`<path d="${CK.pathD(CK.blob(C.r, p, r + 6, 12, 0.4), true)}" fill="#b48ae8" opacity="0.7" filter="url(#kRag)"/>`); EL.inkBlot(C, p, r, 'void', { runs: 1, a: i * 40 });
    if (iced) { S.iceFace(C, CK.blob(C.r, [p[0] - 2, p[1] - 2], r * 0.92, 11, 0.25, 0.86), { cracks: 4 }); S.iciclesOn(C, [[p[0] - r * 0.7, p[1] + r * 0.62], [p[0] + r * 0.6, p[1] + r * 0.66]], 16); } }));
  const sc = 1.5, at = [214, 650], o = { hide: ['sign', 'book'], hand: 'hand_n' };
  let pose = { torso: 6, head: 4, thigh_n: -10, shin_n: 12, thigh_f: 10, hand_n: 78, hand_f: 10 };
  pose = EL.reachPt(C, pose, at, sc, o, '_n', R0 => R0.palm(), [486, 506], { sh: [-70, 10], el: [40, 130] }).pose;
  const pm0 = EL.hero(C, pose, at, sc, o).palm(), ph = 214, s = ph / K.meta(id).h, bI = [195, 1044], base = [pm0[0], pm0[1] - 6], Tq = q => P.pinAt(bI, base, 0, s, q), mouth = Tq([190, 84]);
  pose = EL.reachPt(C, pose, at, sc, o, '_f', R0 => R0.grip(), [mouth[0] + 74, mouth[1] - 64], { sh: [-130, -40], el: [20, 72] }).pose;
  const R = EL.hero(C, pose, at, sc, o), g = R.grip();
  R.put();
  EL.pinPart(C, id, bI, base, 0, s, [[0, 78], [390, 78], [390, 1059], [0, 1059]]);
  C.raw(`<ellipse cx="${f(mouth[0])}" cy="${f(mouth[1] - 2)}" rx="${f(40 * s)}" ry="${f(12 * s)}" fill="#0a1218" stroke="#140a06" stroke-width="2"/>`);
  S.frostBand(C, [[60, 100], [50, 220], [22, 340]].map(Tq), [[330, 100], [340, 220], [368, 340]].map(Tq), { op: 0.5, n: 0.6 });   // the glass frosted from the mouth down its neck
  R.over(['hand_n']);
  EL.pinPart(C, id, [190, 40], g, -24, s, [[110, -6], [280, -6], [280, 76], [110, 76]]);
  R.over(['hand_f']);
  // the cold: over the lip, falling a little, across to the first two void marks
  EL.coldDrift(C, [[mouth[0] + 4, mouth[1] - 6], [mouth[0] + 70, mouth[1] - 30], [(mouth[0] + marks[0].p[0]) / 2, marks[0].p[1] - 40], [marks[0].p[0] - 34, marks[0].p[1] - 8], marks[0].p], 26, { seed: 3, shards: 5, op: 0.9 });
  EL.coldDrift(C, [[marks[0].p[0] + 10, marks[0].p[1] + 20], [(marks[0].p[0] + marks[1].p[0]) / 2 - 10, (marks[0].p[1] + marks[1].p[1]) / 2 + 10], marks[1].p], 16, { seed: 6, shards: 2, op: 0.7 });
  return C.svg();
};
