'use strict';
// Scrawl (Elementalist, Blotted Page). Chain: the brush in his far fist has just slashed down across the foe: a
// hurried sigil of orange ink lies wet across its breast, the brush's point still at the stroke's end -> ink flicked
// off the loaded brush flies back -> it spatters the open notebook on his near palm, one big blot spoiling a page.
// Anchor: the brush's point (from the far fist, solved and aimed down and forward); the foe placed from that point;
// the notebook laid on his measured palm.
// Layers: the foe and the sigil on it -> him -> the notebook and its blots -> the brush -> his far hand over it ->
// the flying drops.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), Y = require('../parts_ey'), CV = require('../parts_cv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('el_scrawl', { land: [640, 260], course: 'fire' }); P.inkDefs(C); Y.defs(C);
  const sc = 1.15, at = [300, 470], o = { hide: ['sign', 'book'], hand: 'hand_f' }, ink = 'fire';
  let pose = { torso: 14, head: 10 };
  pose = EL.reachFine(C, pose, at, sc, o, '_f', R => R.grip(), [590, 420], { sh: [-140, 40], el: [0, 72] }).pose;
  pose = EL.aimFar(C, pose, at, sc, 18, o, 0);
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R => R.palm(), [430, 450], { sh: [-140, 40], el: [0, 140] }).pose;
  const R0 = EL.hero(C, pose, at, sc, o), g = R0.grip(), ax = R0.gripAxis(0), Lb = 120, tip = [g[0] + ax[0] * (Lb + 12 + 26), g[1] + ax[1] * (Lb + 12 + 26)];
  // the foe, from the brush's point: the point lies on its breast near its front edge
  const F = EL.foeOn(C, 'recoil', [tip[0] + 6, tip[1]], 0.2, { h: 500 });
  // the sigil: a hurried three-stroke slash across its breast, ending at the brush's point
  const sig = [[tip[0] + 110, tip[1] - 200], [tip[0] + 30, tip[1] - 150], [tip[0] + 100, tip[1] - 90], [tip[0] + 22, tip[1] - 30], [tip[0] + 4, tip[1] - 2]];
  EL.inFoe(C, F, () => { EL.inkStroke(C, sig, 22, ink, { drips: 2 }); EL.inkBlot(C, [tip[0] + 64, tip[1] - 196], 9, ink, { runs: 1 }); });
  const R = EL.hero(C, pose, at, sc, o);
  R.put();
  // the notebook open on his near palm, spattered; one big blot
  const pm = R.palm(), bc = [pm[0] + 4, pm[1] - 44];   // the book's lower edge on the palm
  const B = Y.ledgerBook(C, bc, 150, 96, -8, { rows: 7, seed: 4 });
  EL.inkBlot(C, B.pg(1, 0.5, 0.45), 15, ink, { runs: 1 });
  for (const [sd, u, v, r] of [[1, 0.2, 0.2, 4], [-1, 0.6, 0.3, 5], [-1, 0.3, 0.7, 3.5], [1, 0.85, 0.75, 4]]) EL.inkBlot(C, B.pg(sd, u, v), r, ink, { runs: 0 });
  R.over(['hand_n']);   // his fingers over the book's lower edge, holding it
  EL.brush(C, g, ax, Lb, { back: 40, w: 5, hair: 26, ink });
  R.over(['hand_f']);
  // drops flung off the brush, back toward the book
  for (const [t, dy, r] of [[0.25, -30, 4.5], [0.45, -46, 4], [0.66, -40, 3.5], [0.84, -22, 3]]) { const p = [tip[0] + (bc[0] - tip[0]) * t, tip[1] + (bc[1] - tip[1]) * t + dy]; EL.drop(C, p, r, ink, CV.norm([bc[0] - tip[0], bc[1] - tip[1] + 30])); }
  CV.dbg(C, [g, tip, pm]);
  return C.svg();
};
