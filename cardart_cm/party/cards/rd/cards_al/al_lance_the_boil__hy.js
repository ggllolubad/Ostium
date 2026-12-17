'use strict';
// Lance the Boil. Chain (wide): the alchemist, full figure at the left, carries a long lancing pole couched at his hip
// like a pike (near fist at the hip over the butt, far fist forward on the shaft) -> its leaf-bladed lancet, bound to
// the pole's end, is driven into a great ripe boil on the chest of the foe in front -> the boil bursts round the blade
// and its matter is flung out in two jets, one to each side -> each jet splashes onto the foe standing beside it
// (Deal 2; copy 1 Toxin onto each foe beside the target).
// Anchors: the near fist is solved to the hip; the boil sits on the target's measured front edge (frontAt) at the
// height of the near fist's line; the pole runs from the near fist to the boil; the far fist is solved onto that line;
// each jet starts at the boil's split and ends on the neighbour's measured front or back edge.
// Layers: backdrop -> floor (faded) -> the two neighbours (back) -> the target -> the boil -> the alchemist -> the pole
// and blade (in front of his coat) -> his two fists again over the pole -> matter welling round the blade -> the jets
// -> the splashes on the neighbours (clipped to them), their eyes again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const PUS = { body: '#b4ae4a', core: '#f4eea4', shade: '#545418', foam: '#e8e090' };
module.exports = () => {
  const C = hy.card('al_lance_the_boil', { land: [720, 300] });
  P.inkDefs(C);
  const FL = 560;
  S.floorFade(C, FL, { col: '#2e3220', op: 0.75, band: 100 });
  // the alchemist: pose solved first (the boil's height follows his near fist)
  const o = { at: [236, 384], scale: 0.8, hide: ['flask'] }, base = { newRest: true, torso: 8, head: -6 };
  const R0 = A.hero(C, base, o), pel = R0.J('pelvis');
  const bn = A.reach(C, base, 'n', [pel[0] + 8, pel[1] - 40], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const nf0 = A.hero(C, bn.pose, o).fist('n');
  // the foes: the target in the middle, a neighbour a step behind on either side, each with a gap round it
  P.ground(C, 560, 140, FL + 24, 0.5); P.ground(C, 985, 150, FL + 26, 0.5); P.ground(C, 770, 190, FL + 40, 0.55);
  const FLt = hy.foe(C, 'recoil', { at: [548, FL + 26], h: 320, back: true });
  const FRt = hy.foe(C, 'cower', { at: [995, FL + 28], h: 380, back: true });
  // a sickly glow behind the target, so its edge stands off the two behind it
  C.raw(`<radialGradient id="lbg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#c8c070" stop-opacity="0.55"/><stop offset="1" stop-color="#c8c070" stop-opacity="0"/></radialGradient><ellipse cx="770" cy="330" rx="200" ry="230" fill="url(#lbg)"/>`);
  const F = hy.foe(C, 'stand', { at: [775, FL + 44], h: 450 });
  // the boil: on the target's front edge, a little above the line of the near fist (the pole rises to it)
  const fr = A.frontAt(F, nf0[1] - 58), bc = [fr.p[0] + 10, fr.p[1]];
  const boil = A.bubo(C, bc, 48, { ripe: 1, lx: -1, sq: 0.95, a: -82 });
  // the burst: a short thick sheet flung back up onto the left neighbour's shoulder; gobs thrown up over the
  // target's hood that come down on the right neighbour
  const wc = boil.head, lt = A.frontAt(FLt, FLt.head[1] + 70, true), rt = FRt.head;
  A.burst(C, [wc[0] + 2, wc[1] - 14], 74, { dir: -Math.PI / 2 + 0.1, spread: 2.2, n: 6, drops: 4, heart: 0.24, col: PUS });
  A.slosh(C, A.arc([wc[0] - 10, wc[1] + 4], [lt.p[0] - 24, lt.p[1] + 6], 26, 6), 30, { col: PUS, fingers: 3, drops: 3, head: 0.5 });
  const gobs = A.arc([wc[0] + 40, wc[1] - 96], [rt[0] - 6, rt[1] - 34], 70, 6);
  [[1, 10], [2, 8], [3, 11], [4, 8], [5, 9]].forEach(([i, r]) => A.bead(C, gobs[i], r, [(gobs[i + 1] || gobs[i])[0] - gobs[i - 1][0], (gobs[i + 1] || gobs[i])[1] - gobs[i - 1][1]], PUS));
  // the splashes on the neighbours: a wet blot with runs, lying on the cloak and stopping at its edge
  const blot = (Fx, p, s) => { A.onFoe(C, Fx, () => {
    A.liquidBody(C, [smooth([[p[0] - 30 * s, p[1] - 6], [p[0] - 8 * s, p[1] - 22], [p[0] + 20 * s, p[1] - 14], [p[0] + 34 * s, p[1] + 4], [p[0] + 10 * s, p[1] + 20], [p[0] - 22 * s, p[1] + 14]], true, 0.7)], PUS, () => {
      C.raw(`<ellipse cx="${p[0]}" cy="${p[1] - 6}" rx="${14 * Math.abs(s)}" ry="6" fill="${PUS.core}" opacity="0.8"/>`); }, { lw: 1.8 });
    for (let k = 0; k < 3; k++) A.run(C, [p[0] - 14 * s + k * 14 * s, p[1] + 12], 40 + k * 22, 4, PUS); });
    A.foeEyes(C, Fx); };
  blot(FLt, [lt.p[0] - 26, lt.p[1] + 6], 1);
  blot(FRt, [rt[0] + 4, rt[1] - 40], 1);
  // the pole: from the near fist to the boil's split; the far fist solved onto it 120 px ahead of the near one
  const u0 = [boil.head[0] - nf0[0], boil.head[1] - nf0[1]], L0 = Math.hypot(u0[0], u0[1]), u = [u0[0] / L0, u0[1] / L0];
  const bf = A.reach(C, bn.pose, 'f', [nf0[0] + u[0] * 122, nf0[1] + u[1] * 122], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, bf.pose, o); R.put();
  const nf = R.fist('n'), ff = R.fist('f');
  // the pole's line through the two measured fists, carried on to the boil
  const v0 = [boil.head[0] - nf[0], boil.head[1] - nf[1]], L = Math.hypot(v0[0], v0[1]), v = [v0[0] / L, v0[1] / L];
  const butt = [nf[0] - v[0] * 70, nf[1] - v[1] * 70], bladeAt = [boil.head[0] - v[0] * 64, boil.head[1] - v[1] * 64];
  P.haft(C, butt, bladeAt, { r: 8, col: '#7a5634' });
  // the lancet: a leaf-shaped double-edged blade on a short socket bound to the pole with cord
  const ang = Math.atan2(v[1], v[0]) * 180 / Math.PI;
  A.inImg(C, [0, 0], bladeAt, ang, 1, C2 => {
    C2.cel(poly([[-26, -9], [6, -8], [6, 8], [-26, 9]]), '#5a5c62', { w: 2.6, hatch: 0, shadow: poly([[-26, 2], [6, 2], [6, 9], [-26, 9]]) });
    for (const x of [-22, -16, -10, -4]) C2.raw(`<path d="M${x},-10l3,20" stroke="#2a1a0c" stroke-width="3.4"/><path d="M${x},-10l3,20" stroke="#b08c58" stroke-width="1.6"/>`);
    C2.cel(smooth([[6, -6], [26, -13], [58, -8], [84, 0], [58, 8], [26, 13], [6, 6]], true, 0.5), C.lin('#e8ecf0', '#6a7078', 90), { w: 2.4, hatch: 0, rough: false });
    C2.raw(`<path d="M10,0L80,0" stroke="#3a3e46" stroke-width="1.4" opacity="0.7"/><path d="M18,-9Q44,-12 72,-4" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.85"/>`);
  });
  R.over(['hand_f']); R.over(['hand_n']);
  // matter welling out of the split round the blade
  A.liquidBody(C, [smooth([[wc[0] - 16, wc[1] - 14], [wc[0] - 2, wc[1] - 22], [wc[0] + 12, wc[1] - 10], [wc[0] + 14, wc[1] + 10], [wc[0] - 2, wc[1] + 22], [wc[0] - 18, wc[1] + 12]], true, 0.7)], PUS, () => {
    C.raw(`<ellipse cx="${wc[0] - 4}" cy="${wc[1] - 6}" rx="8" ry="5" fill="${PUS.core}" opacity="0.9"/>`);
  }, { lw: 1.8 });
  A.run(C, [wc[0] + 6, wc[1] + 18], 60, 5, PUS);
  A.foeEyes(C, F);
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `lance bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} boil ${boil.head.map(Math.round)}\n`);
  return C.svg();
};
