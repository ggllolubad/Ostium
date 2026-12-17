'use strict';
// Shackle. Chain: the foe's wrists are locked in shackles (the card's own: two iron cuffs on a chain) -> the duelist
// has turned his back on it, the chain in his fist reaching back behind him, and leans away into it, hauling the foe after him
// (Pull 2) -> the foe is dragged forward off its feet, stumbling, arms stretched out ahead of it by the cuffs -> laid
// open behind him for the next blow (Mark; Laid Open).
// Anchor: the foe's wrist (hy.foe's measured arm). The cuff is fitted to it; the chain runs from the cuff's near side
// to his fist (rig). Layers: foe, cuffs (cut away behind the arm), chain, hero.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_drag_them_up', { land: [600, 320] });
  const pose = { torso: 34, head: -14, upperarm_n: 70, forearm_n: -10, hand_n: 0, upperarm_f: -100, forearm_f: 0, thigh_n: -50, shin_n: 40, thigh_f: 30, shin_f: 30, cape: -40 };
  const R = D.mirrored(C, 'duelist', pose, { at: [330, 460], scale: 1.04, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'] });
  const fist = R.J('hand_n');
  // the foe dragged after him, arms out ahead in the cuffs
  const F = hy.foe(C, 'pulled', { at: [900, 612], h: 470, F: [[-110, -400], [-200, -380]] });
  P.ground(C, 330, 190); P.ground(C, 880, 150);
  C.streaks({ from: [F.outline[0][0] + 160, 570], dir: [1, 0], n: 6, len: 130, spread: 60, col: C.pal[3], op: 0.4 });
  // the cuffs: the library pair, one ring round the outstretched wrist, the other hanging from it
  const id = 'du_drag_them_up', T = D.feats(id), hole = T.regions.hole1, ringI = [hole.reduce((t, q) => t + q[0], 0) / hole.length, hole.reduce((t, q) => t + q[1], 0) / hole.length], ring2I = [931, 578], A = D.foeArm(F);
  // the cuff is ON the wrist: its hole (traced: trace/du_drag_them_up.json) is centred on the foe's measured wrist and
  // is wider than the arm; the arm goes in through the ring from the elbow side (the ring is cut away where the arm
  // crosses in front of it) and the hand comes out in front of the ring's far side
  const g = A.c(0.8), v = [ring2I[0] - ringI[0], ring2I[1] - ringI[1]], a = 104 - D.deg(v), holeR = 128, sc = (A.r(1) + 9) / holeR, cid = 'sh' + C.id_();
  const keep = [[0, 0], [380, 0], [380, 598], [700, 598], [700, 0], [1103, 0], [1103, 909], [0, 909]].map(q => P.pinAt(ringI, g, a, sc, q)), Ro = 172 * sc, hw = A.r(1) + 1.5;
  const cut = [[8, -hw], [Ro + 8, -hw], [Ro + 8, hw], [8, hw]].map(([al, nn]) => [g[0] - A.u[0] * al + A.n[0] * nn, g[1] - A.u[1] * al + A.n[1] * nn]);
  C.def(`<clipPath id="${cid}"><path clip-rule="evenodd" d="M${keep.map(q => q.map(f).join(',')).join('L')}ZM${cut.map(q => q.map(f).join(',')).join('L')}Z"/></clipPath>`);
  K.lit(C, () => D.pin(C, id, ringI, g, a, sc, { clip: cid, filter: 'url(#fig)' }));
  const hand = g;
  // the hauling chain from the cuffs up over his shoulder into his fist
  D.chain(C, [[hand[0] - (holeR + 30) * sc, hand[1] - 4], [(hand[0] + fist[0]) / 2, (hand[1] + fist[1]) / 2 + 10], [fist[0] + 10, fist[1] + 6]], { r: 10 });
  R.draw();
  return C.svg();
};
