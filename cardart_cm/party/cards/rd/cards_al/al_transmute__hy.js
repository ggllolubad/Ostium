'use strict';
// Transmute. Chain (medium, cropped at the thighs): a flask of the cold reagent has burst on the burning foe's chest (its
// broken neck stands frozen in a crust of ice there) -> the frost has run up the foe -> the flames that were licking off its hood and shoulders
// have turned to ice where they stood: clear, hard tongues of ice in the shapes of flame, an ember's glow still caught
// low inside them, only the very tips of two still burning orange -> the alchemist, bent forward at the hips with his
// hands behind his back, peers at the nearest frozen flame from a hand's breadth away (Deal 3; turn Fire into Frost).
// Anchors: the flames stand on the foe's measured drawn outline (edgePts) along its crown and shoulders, each rising
// from its own outline point; the frozen splash sits under the foe's front foot (its outline's lowest front point);
// the alchemist's face is set from the nearest flame's measured tip.
// Layers: backdrop -> the foe -> the ice crust and the flask's neck -> the ice flames and the far side's fire -> the
// foe's eyes again -> the alchemist (in front, at left; no floor: cropped).
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_transmute', { land: [760, 250] });
  P.inkDefs(C);
  const FL = 566;
  S.floorFade(C, FL, { col: '#2c3440', op: 0.75, band: 100 });
  P.ground(C, 800, 210, FL + 34, 0.55);
  const F = hy.foe(C, 'stand', { at: [800, FL + 40], h: 470 });
  const E = A.edgePts(F.outline);
  // a flame caught in ice: the fire itself, and round it a clear faceted shell of ice that has closed over it, so the
  // fire shows through dimmed and still; hot: the shell has closed over only its lower part and its tip still burns
  const iceFlame = (b, h, w, lean, hot) => {
    A.fireO(C, b, w, h, { n: 3, smoke: 0, embers: 0, drift: lean / 60 });
    const top = hot ? h * 0.62 : h * 1.06, r = C.r, sh = [];
    const ring = [[-0.62, 0.06], [-0.7, -0.3], [-0.5, -0.62], [-0.22, -0.92], [0.1, -1], [0.38, -0.84], [0.62, -0.5], [0.7, -0.18], [0.56, 0.08], [0, 0.14]];
    for (const [x, y] of ring) sh.push([b[0] + x * w * (0.95 + r() * 0.12) + lean * Math.max(0, -y) * 0.6, b[1] + y * top]);
    const id = 'is' + C.id_(), d = poly(sh);
    C.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    C.raw(`<path d="${d}" fill="#bfe0ee" opacity="0.5"/><g clip-path="url(#${id})" opacity="0.9">`
      + `<path d="${d}" fill="none" stroke="#5f8ea8" stroke-width="12" opacity="0.55"/>`
      + `<path d="M${sh[1][0] + 8},${sh[1][1]}L${sh[3][0] + 6},${sh[3][1] + 10}L${(sh[4][0] + sh[5][0]) / 2},${sh[5][1] + 14}" stroke="#ffffff" stroke-width="3.2" fill="none" opacity="0.85"/>`
      + `<path d="M${sh[0][0] + 10},${sh[0][1] - 6}L${b[0] - 4},${b[1] - top * 0.4}L${sh[6][0] - 6},${sh[6][1] + 4}M${b[0] - 4},${b[1] - top * 0.4}L${b[0] + 6},${b[1] - top * 0.78}" stroke="#2e5068" stroke-width="1.5" fill="none" opacity="0.8"/>`
      + `<path d="M${sh[2][0] + 5},${sh[2][1] + 4}L${sh[2][0] + 14},${sh[2][1] + 30}" stroke="#ffffff" stroke-width="2" opacity="0.7"/></g>`
      + `<path d="${d}" fill="none" stroke="#16283a" stroke-width="2.6" stroke-linejoin="round"/>`);
    return [b[0] + lean, b[1] - top];
  };
  // the flask burst on the chest: a crust of ice spread from the strike, clipped to the cloak, the neck frozen in it
  const hit = A.frontAt(F, F.head[1] + 190).p, hc = [hit[0] + 34, hit[1]], crust = [];
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, r = (k % 2 ? 0.78 : 1) * (0.85 + C.r() * 0.3); crust.push([hc[0] + Math.cos(a) * 62 * r, hc[1] + Math.sin(a) * 50 * r]); }
  A.onFoe(C, F, () => S.iceFace(C, crust, { cracks: 5 }));
  A.inImg(C, [0, 0], [hc[0] - 10, hc[1] + 4], 160, 0.85, C2 => {
    C2.cel(poly([[0, -12], [30, -11], [40, -18], [52, -6], [46, 8], [30, 11], [0, 12]]), C.lin('#eef7fa', '#7aa0b4', 90), { w: 2.4, hatch: 0, rough: false });
    C2.cel(poly([[52, -13], [66, -13], [66, 13], [52, 13]]), '#8a6a4a', { w: 2.2, hatch: 0 });
    C2.raw(`<path d="M4,-5L34,-6" stroke="#ffffff" stroke-width="2.4" opacity="0.9"/>`);
  });
  // where the flames stand: the front shoulder (below the face), the crown, the back of the hood; the back still burns
  const fs = A.frontAt(F, F.head[1] + 120).p, fs2 = A.frontAt(F, F.head[1] + 290).p, bk1 = A.frontAt(F, F.head[1] + 100, true).p, bk2 = A.frontAt(F, F.head[1] + 250, true).p;
  A.fireO(C, [bk1[0] - 18, bk1[1] + 10], 56, 120, { n: 3, smoke: 0, embers: 2 });
  A.fireO(C, [bk2[0] - 18, bk2[1] + 8], 52, 104, { n: 3, smoke: 0, embers: 2 });
  const fl = [iceFlame([fs[0] + 30, fs[1] + 16], 130, 60, 10, false), iceFlame([(fs[0] + bk1[0]) / 2 + 26, fs[1] + 6], 120, 56, 14, true)];
  A.foeEyes(C, F);
  // the alchemist: bent forward at the hips, hands clasped behind his back, his nose a hand's breadth from the near flame
  const scale = 0.8, pose = { newRest: true, torso: 40, head: -22, upperarm_n: -18, forearm_n: -90, thigh_n: -10, thigh_f: 8 }, hide = ['flask', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'];
  const R0 = A.hero(C, pose, { at: [400, 400], scale, hide }), sole = Math.max(R0.bbox('shin_n')[3], R0.bbox('shin_f')[3]), nose0 = R0.nose(), dx = fl[0][0] - 96 - nose0[0];
  const R = A.hero(C, pose, { at: [400 + dx, 400 + FL + 36 - sole], scale, hide });
  P.ground(C, R.J('pelvis')[0], 200, FL + 34, 0.5);
  R.put();
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `transmute nose ${R.nose().map(Math.round)} pel ${R.J('pelvis').map(Math.round)} head ${R.bbox('head').map(Math.round)} fl0 ${fl[0].map(Math.round)}\n`);
  return C.svg();
};
