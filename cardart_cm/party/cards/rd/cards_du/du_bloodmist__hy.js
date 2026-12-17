'use strict';
// Blood Cup. Chain: the duelist grips the clay cup (the card's own) round its waist, full of blood, and flings it out
// at the foes' line, low in a crouch, in one upward sweep -> the blood leaves the cup's tipped mouth as one flung sheet,
// wide and heavy at the lip, that tears into three tongues, one toward each foe, each thinning and breaking into a
// few drops -> each lands on a foe's front, splashing and running down it (Bleed on every foe; the fuller the cup, the more).
// Anchor: his fist (rig hand box): the cup's traced waist sits in it, so the fingers close over the waist. The sheet
// starts across the traced mouth's full width (the two ends of its ellipse, trace/du_bloodmist.json) and each tongue
// ends on a foe's own outline (D.onFoe).
// Layers: far foes, near foe, cup (wet inside), hero (fist over the waist), splashes on the foes, the sheet and its drops.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_bloodmist', { land: [760, 300] });
  const F2 = hy.foe(C, 'recoil', { at: [690, 548], h: 360, back: true });
  const F3 = hy.foe(C, 'stand', { at: [1020, 540], h: 350, back: true });
  const F1 = hy.foe(C, 'recoil', { at: [850, 612], h: 450 });
  P.ground(C, 300, 220); P.ground(C, 880, 140);
  const pose = { torso: 30, head: -24, thigh_n: -80, shin_n: 110, thigh_f: 30, shin_f: 30, upperarm_n: -72, forearm_n: -10, hand_n: -48, upperarm_f: -60, forearm_f: -90, cape: -60 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [300, 470], scale: 0.98, hide: ['rapier'], hand: 'hand_n' });
  const id = 'du_bloodmist', T = D.feats(id), wl = T.lines.waist, waistI = [(wl[0][0] + wl[1][0]) / 2, wl[0][1]], mo = T.regions.mouth;
  const mouthI = [mo.reduce((s, q) => s + q[0], 0) / mo.length, mo.reduce((s, q) => s + q[1], 0) / mo.length];
  const hb = R.bbox('hand_n'), fist = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2], G = D.grip(R), L = 112;
  let pin;
  K.lit(C, () => { pin = D.hold(C, R, 'n', id, waistI, mouthI, L, { at: fist, off: 14 });
    // the inside of the cup, wet dark red where the blood has just left it (in the traced mouth)
    D.inImg(C, waistI, fist, pin.a, pin.s, C2 => { const d = 'M' + mo.map(q => `${f(q[0])},${f(q[1])}`).join('L') + 'Z', c = mouthI;
      C2.raw(`<path d="${d}" fill="#4a0604"/><path d="${d}" fill="#8a120a" transform="translate(${f(c[0])},${f(c[1] + 22)}) scale(0.82,0.62) translate(${f(-c[0])},${f(-c[1])})"/><path d="M${f(c[0] - 230)},${f(c[1] - 30)}Q${f(c[0] - 120)},${f(c[1] - 66)} ${f(c[0] + 20)},${f(c[1] - 70)}" fill="none" stroke="#f0c0b4" stroke-width="16" stroke-linecap="round" opacity="0.7"/>`); });
    R.draw(); });
  // the throw: one sheet of blood leaves the mouth across its whole traced width (the mouth ellipse's two ends, on the
  // card), heavy at the lip, and tears into three tongues, one toward each foe, each breaking into drops short of it
  const rimC = mo.map(q => pin.at(q)), mc = pin.at(mouthI), ax = D.norm([mc[0] - fist[0], mc[1] - fist[1]]), nx = [-ax[1], ax[0]];
  const prj = q => (q[0] - mc[0]) * nx[0] + (q[1] - mc[1]) * nx[1], eA = rimC.reduce((b, q) => (prj(q) < prj(b) ? q : b)), eB = rimC.reduce((b, q) => (prj(q) > prj(b) ? q : b));
  const [A, B] = eA[1] < eB[1] ? [eA, eB] : [eB, eA];   // A: the upper end of the lip, B: the lower
  const hits = [[F3, 0.62, 78], [F1, 1, 62], [F2, 0.7, 30]].map(([F, k, lift]) => ({ p: D.onFoe(F, F.chest[1] + 4, 0.3), k, lift }));
  // where each lands: the splash on that foe's front and the runs down it
  for (const h of hits) P.blood(C, [h.p[0] + 4, h.p[1] + 4], 11 * h.k + 5, { runs: 2, run: 64 * h.k + 18, fleck: 4 });
  D.sheet(C, A, B, ax, hits, { reach: 0.8, drops: 3 });
  return C.svg();
};
