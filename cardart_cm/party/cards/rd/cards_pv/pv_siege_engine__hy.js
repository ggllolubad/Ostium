'use strict';
// Siege Engine. OBJECT (still life; no pavise): his crossbow set up as a standing engine.
// Chain: his crossbow, spanned and loaded, lies along the top beam of a timber trestle, lashed to it with rope turns that
// wrap tiller and beam together -> aimed right, level, into the dark -> a trip cord runs taut from its trigger lever
// down to a stake driven into the ground (it will fire by itself) -> on the line it aims along, pairs of foe eyes wait
// in the dark at the right. Low warm dusk light from the left.
// 3D: the trestle side-on: a hewn beam on two splayed pairs of legs (near legs drawn over the beam's ends, far legs
// behind, darker), pegged through; the bow on the beam's top face, turned a little so its prod shows.
// Anchors: the bow's frame T(a, b) from xbow(); lashings at measured tiller points; the cord from the measured trigger
// lever end to the stake; the eyes on the bolt's line.
// Layers: floor -> far legs -> beam -> near legs -> bow + bolt -> lashings -> cord + stake -> eyes.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_siege_engine', { land: [260, 250] });
  P.inkDefs(C);
  const FL = 560;
  S.floorFade(C, 470, { col: '#3e3226', op: 0.88, band: 90 });
  const wood = { base: '#6a4a32', dark: '#2a1a0e', lite: '#a88262', edge: '#d0a878' }, woodD = { base: '#3e2a1a', dark: '#1a0e06', lite: '#5a4030', edge: '#7a5a40' };
  const bx0 = 250, bx1 = 600, by = 318;
  for (const [x, w] of [[bx0 + 10, 90], [bx1 - 10, 90]]) C.raw(`<ellipse cx="${x}" cy="${FL + 2}" rx="${w}" ry="9" fill="#000" opacity="0.45"/>`);
  // far legs (behind, darker)
  A.fbar(C, [[bx0 + 34, by - 4], [bx0 + 2, FL - 12]], 20, { pal: woodD, t: 5, grain: 2, seed: 3 });
  A.fbar(C, [[bx1 - 34, by - 4], [bx1 - 2, FL - 12]], 20, { pal: woodD, t: 5, grain: 2, seed: 4 });
  // the beam
  A.fbar(C, [[bx0 - 20, by], [bx1 + 20, by]], 30, { pal: wood, t: 12, grain: 6, dents: 2, seed: 5 });
  // near legs, splayed, pegged through the beam's ends
  A.fbar(C, [[bx0 + 26, by + 4], [bx0 - 36, FL + 2]], 22, { pal: wood, t: 6, grain: 3, seed: 6 });
  A.fbar(C, [[bx1 - 26, by + 4], [bx1 + 36, FL + 2]], 22, { pal: wood, t: 6, grain: 3, seed: 7 });
  for (const x of [bx0 + 26, bx1 - 26]) C.raw(`<circle cx="${x}" cy="${by + 6}" r="6" fill="#4a3020" stroke="${INK}" stroke-width="2"/><circle cx="${x - 1.5}" cy="${by + 4.5}" r="2" fill="#a88262"/>`);
  // a cross-brace between the near legs, pegged
  A.fbar(C, [[bx0 + 4, 470], [bx1 - 4, 470]], 14, { pal: wood, t: 5, grain: 2, seed: 8 });
  // ---- the bow on the beam: spanned, the bolt laid in, aimed level to the right
  const butt = [bx0 - 34, by - 22], nose = [bx1 + 150, by - 26];
  const X = A.xbow(C, butt, nose, { k: 1.1, cant: 0.6, bend: 36, side: 1, seed: 4 });
  const u = X.u, L2 = 1.9 * 101.28 * 0.86, nk = X.nutP, tip = [nk[0] + u[0] * L2, nk[1] + u[1] * L2 - 3];
  A.bolt(C, tip, u, L2, { w: 9, halo: 2, vane: '#e2d4ae' });
  // ---- lashings: rope turns round tiller and beam together, each finished with a knot
  for (const a of [70, 190, 330]) { const q = X.T(a); for (let i = 0; i < 4; i++) { const x = q[0] - 9 + i * 6; S.rope(C, [[x - 3, q[1] - 16], [x + 2, q[1] + 6], [x + 1, by + 18]], 5, { col: '#b8a074', dark: '#4e3a20', lite: '#e6d6a8' }); } S.knot(C, [q[0] + 14, q[1] - 6], 6, 0.4, { col: '#b8a074', dark: '#4e3a20' }); }
  // ---- the trip cord: from the trigger lever's end, taut, down to a stake driven into the ground
  const trg = X.T(X.L * 0.16, 22), stake = [150, FL - 6];
  A.fbar(C, [[stake[0] + 4, stake[1] - 46], [stake[0], stake[1] + 10]], [12, 8], { pal: wood, t: 3, seed: 9 });
  C.raw(`<path d="M${stake[0] - 20},${stake[1] + 8}Q${stake[0]},${stake[1] - 6} ${stake[0] + 22},${stake[1] + 8}Z" fill="#3a2c20" stroke="${INK}" stroke-width="2"/>`);
  C.raw(`<path d="M${f(trg[0])},${f(trg[1])}L${f(stake[0] + 4)},${f(stake[1] - 38)}" stroke="#2e2416" stroke-width="4.5"/><path d="M${f(trg[0])},${f(trg[1])}L${f(stake[0] + 4)},${f(stake[1] - 38)}" stroke="#cbbd98" stroke-width="2.4"/>`);
  S.knot(C, [stake[0] + 4, stake[1] - 38], 5, 0.2, { col: '#cbbd98', dark: '#4e3a20' });
  // ---- foe eyes in the dark on the line it aims along
  const ly = tip[1];
  K.eyes(C, [[900, ly + 6, 0.62, 0.9], [1000, ly - 10, 0.56, 0.8], [1075, ly + 18, 0.5, 0.7]]);
  A.log('pv_siege_engine', `tip ${tip.map(Math.round)} trg ${trg.map(Math.round)} tips ${X.tipA.map(Math.round)} ${X.tipB.map(Math.round)}`);
  return C.svg();
};
