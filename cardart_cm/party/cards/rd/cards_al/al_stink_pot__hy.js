'use strict';
// Stinkpot (al_stink_pot). Chain: the alchemist has pitched his stinkpot at the front foe's feet -> the squat clay pot
// stands cracked open on the flagstones, a split down its belly and a piece broken out of its shoulder -> thick yellow
// reek boils out of the mouth and the break and rolls up over the foe -> the foe reels back from it, gagging (Deal 3;
// Apply 3 Toxin; push the target back 1). Spin: the alchemist himself has turned his face away and clamps his fist
// over his nose (stance NOSE: forearm up to the face, head turned down and away; far arm hanging back).
// The pot is drawn (parts_al.lathe), not the library cut-out (faceted half-and-half shading).
// Anchors: the floor line y = 598; the pot's foot stands on it at the foe's front foot, nearer to us than the foe; the
// crack runs down the pot's own near surface (points from lathe.at); the reek starts at the pot's mouth and its break
// (both computed from the pot) and rolls to the foe's chest, measured from the foe; the broken piece lies on the floor
// beside the pot. The alchemist stands on the floor line; his near fist is solved onto his own nose (the rig's point).
// Layers: floor shadows -> the foe -> eyes -> the far reek (behind the pot) -> the alchemist -> his near fist again ->
// the pot -> its crack, break and the reek welling from them -> the near reek rolling up over the foe's legs -> the
// sherd on the floor -> foe eyes again (never hidden).
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_stink_pot', { land: [720, 330] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const REEK = { body: '#b4a432', shade: '#5a4c12', lit: '#f2e682', ink: '#3a300a' };
  P.ground(C, 880, 260, floorY + 4, 0.5);
  const F = hy.foe(C, 'recoil', { at: [900, 612], h: 500, measure: true });
  // the pot: at the foe's front, nearer to us
  const front = A.frontAt(F, floorY - 30).p, pb = [front[0] - 190, floorY + 6];
  const PK = 1.5, POT = [[0, 44], [8, 56], [30, 74], [62, 80], [92, 70], [112, 50], [122, 38], [132, 40], [138, 46]].map(([h, rr]) => [h * PK, rr * PK]);
  const pot0 = A.lathe(C, pb, POT, { draw: false, e: 0.24 });
  const mouth = pot0.top.c;
  // the far reek: behind the foe, the column from the pot leaning over to roll round its back
  const head = A.frontAt(F, F.head[1] + 50).p;
  A.billows(C, [[head[0] + 40, head[1] + 90], [head[0] + 130, head[1] + 50], [head[0] + 190, head[1] + 70]], 50, 64, { n: 4, col: REEK, op: 0.9, jit: 0.8, wisps: 1 });
  const F2 = hy.foe(C, 'recoil', { at: [900, 612], h: 500 });
  A.foeEyes(C, F2);
  // the alchemist at the left, full figure, recoiling: leaning back, head turned down and away, fist over his nose
  const scale = 0.84, base = { torso: -10, head: 22 }, o0 = { scale, hide: ['flask'], hand: 'hand_n' };
  const R00 = A.hero(C, base, Object.assign({ at: [240, 400] }, o0)), low = Math.max(R00.J('foot_n')[1], R00.J('foot_f')[1]) + 10;
  const o = Object.assign({ at: [240, 400 + floorY - low] }, o0), R0 = A.hero(C, base, o), hip = R0.J('pelvis'), nose = R0.nose();
  P.ground(C, hip[0], 170, floorY + 4, 0.5);
  const bf = A.reach(C, base, 'f', [hip[0] - 50, hip[1] + 60], o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [nose[0] - 4, nose[1] + 14], Object.assign({ bend: [-170, 0] }, o), { ua: [-180, 60, 3], fa: [-170, 40, 3] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  R.put();
  // the pot, drawn: glazed ochre clay, round-bellied, a short neck and a rolled lip
  P.ground(C, pb[0], 270, floorY + 4, 0.6);
  const pot = A.lathe(C, pb, POT, { lx: 1, e: 0.24, col: '#a8743e', dark: '#2e1a0a', lite: '#e6b47a', spec: '#fff0d8', top: 'open', inside: '#2a2008', w: 3.4, rimLit: '#ffe0b0', sp: 22, ks: 0.6 });
  // a glaze band round the shoulder (a ring on the pot's own surface) and drips of glaze below it
  { const P1 = pot.ring(96 * PK, -1, 1, 30), P2 = pot.ring(88 * PK, -1, 1, 30); C.raw(`<g clip-path="${pot.clip}"><path d="${A.DL([...P1, ...P2.slice().reverse()], true)}" fill="#5a6a2a" opacity="0.75"/></g>`); }
  // the split: down the near belly from the lip, jagged, dark, with the yellow reek showing in it, a lit lip on one side
  { const pts = [[132, -0.18], [114, -0.1], [96, -0.22], [74, -0.08], [52, -0.2], [30, -0.12], [14, -0.2]].map(([h, uu]) => pot.at(h * PK, uu + (r() - 0.5) * 0.04));
    C.raw(`<path d="${A.DL(pts, false)}" stroke="#140a04" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="${A.DL(pts, false)}" stroke="${REEK.lit}" stroke-width="2" fill="none" opacity="0.8"/><path d="${A.DL(pts.map(q => [q[0] + 4, q[1]]), false)}" stroke="#ffd8a0" stroke-width="1.4" fill="none" opacity="0.6"/>`); }
  // the break out of the shoulder: a ragged hole showing the dark inside, its broken wall's thickness lit
  { const hole = [[100, 0.3], [112, 0.48], [104, 0.66], [90, 0.6], [84, 0.42]].map(([h, uu]) => pot.at(h * PK, uu)), hc = [hole.reduce((a, q) => a + q[0], 0) / 5, hole.reduce((a, q) => a + q[1], 0) / 5];
    C.raw(`<path d="${A.DL(hole, true)}" fill="#c8b060" stroke="${INK}" stroke-width="2.6"/><path d="${A.DL(hole.map(q => A.lerp2(q, hc, 0.25)), true)}" fill="#2a2008"/><circle cx="${f(hc[0])}" cy="${f(hc[1])}" r="9" fill="${REEK.body}" opacity="0.7" filter="${A.blurF(C, 3)}"/>`);
    // the reek welling out of the break and the mouth, nearest to us: it rolls up and right toward the foe
    A.billows(C, [[hc[0] + 10, hc[1] - 4], [hc[0] + 60, hc[1] - 30], [hc[0] + 120, hc[1] - 50]], 22, 40, { n: 3, col: REEK, op: 0.92, jit: 0.7, wisps: 1 }); }
  A.billows(C, [[mouth[0] + 4, mouth[1] - 24], [mouth[0] + 40, mouth[1] - 100], [front[0] - 60, F.head[1] + 110], [front[0] + 10, F.head[1] + 70]], 40, 72, { n: 5, col: REEK, op: 0.93, jit: 0.9, wisps: 2 });
  // the reek low along the floor, rolling over the foe's feet
  A.billows(C, [[pb[0] + 110, floorY - 14], [pb[0] + 170, floorY - 22], [front[0] + 10, floorY - 16]], 26, 36, { n: 4, col: REEK, op: 0.9, wisps: 0 });
  // the piece broken out, lying on the floor beside the pot
  A.sherd(C, [pb[0] - 150, floorY - 8], -10, 1.3, { glaze: '#a8743e', clay: '#c9a178', band: '#5a6a2a', v: 1 });
  A.foeEyes(C, F2);
  require('fs').appendFileSync(dbg, `stink bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} nose ${nose.map(Math.round)} pb ${pb.map(Math.round)} mouth ${mouth.map(Math.round)}\n`);
  return C.svg();
};
