'use strict';
// Cleansing Rain. Stance POUR (new): mirrored, standing over a cowering companion, near fist at his chest holding a
// glass flask upturned by its neck (elbow bent), far hand low on the companion's shoulder. Reversed, medium.
// Chain: the Vessel (companion rig, hunched, its back to him; its robe scorched: charred patches with ember edges and
// smoke wisps) -> the Pursuivant empties a holy-water flask (round glass body, a neck, its stopper hanging off on a
// cord) over its burns: a clear stream thin at the mouth, swelling and breaking into beads on its back, the smoke there
// going out -> water beads and runs down its robe, dripping off its hem -> the runoff spreads across the floor to the
// left in a thin wet sheet -> where it reaches the foe's smouldering hem it hisses: white steam, the foe stepping back.
// 3D: the Vessel a step in front of him (left), the foe three strides further left; the stream falls from the flask's
// mouth onto the Vessel's shoulders; the runoff lies flat on the floor (ellipses squashed by the floor's angle).
// Anchors: the flask in the MEASURED near fist; the stream from its mouth to the Vessel's measured shoulder.
// Layers: floor -> runoff -> foe + its hem + steam -> Vessel + burns -> him -> flask, stream, beads -> fist over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), FX = require('../fx_common'), Kit = require('../kit'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_cleansing_rain', { land: [660, 300] });
  P.inkDefs(C);
  S.floorFade(C, 440, { col: '#3e3226', op: 0.85, band: 100 });
  let z = 27; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const BD = { body: '#8ab8d8', core: '#ffffff', shade: '#2a5a7a', edge: '#10263a' };
  // ---- measure the Vessel and him
  const V = hy.heroProbe(C, 'vessel', { torso: 34, head: 22 }, { at: [630, 432], scale: 0.7, mirror: true });
  const vh = V.J('head'), vt = V.J('torso'), vsh = [vh[0] + 26, vh[1] + 46];
  const s = 0.74, o = { at: [890, 392], scale: s, mirror: true, hide: ['crossbow', 'hand_n'], skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: 12, head: 18 };
  const rn = A.reach(C, base, 'n', [vsh[0] + 70, vsh[1] - 150], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const rf = A.reach(C, rn.pose, 'f', [vsh[0] + 40, vsh[1] + 10], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, rf.pose, o), wn = R.J('hand_n');
  // ---- the runoff: a thin wet sheet on the floor from under the Vessel to the foe's hem (squashed, highlights)
  { const run = A.curve([[600, 600], [500, 596], [400, 600], [300, 596], [250, 594]], 30), up = run.map((q, i) => [q[0], q[1] - 6 - 4 * Math.sin(i * 0.7)]), dn = run.map((q, i) => [q[0], q[1] + 5 + 3 * Math.cos(i * 0.9)]);
    C.raw(`<path d="M${[...up, ...dn.reverse()].map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#5a86a6" opacity="0.85" stroke="#10263a" stroke-width="1.6"/>`);
    for (let i = 2; i < up.length - 2; i += 3) C.raw(`<path d="M${f(up[i][0])},${f(up[i][1] + 2)}l${f(-14 - rnd() * 10)},${f(rnd() * 2)}" stroke="#e4f2fa" stroke-width="1.6" opacity="0.8"/>`);
    AL.puddle(C, [620, 598], 60, 9); }
  // ---- the foe, stepping back, its hem smouldering; steam where the runoff reaches it
  const F = A.darkFoe(C, 'recoil', { at: [200, 594], h: 430, flip: true }, { k: 0.2, rim: '#dce8f4', op: 0.6 });
  for (let i = 0; i < 6; i++) S.ember(C, [150 + rnd() * 100, 588 - rnd() * 14], 3 + rnd() * 2);
  S.smoke(C, [[150, 580], [140, 520], [158, 470]], 18, { op: 0.35 });
  for (const [x, H, w] of [[262, 100, 20], [290, 80, 16], [236, 76, 16]]) P.puffs(C, [x, 590], H, { col: '#f4f6f8', shade: '#9aa4ae', n: 6, w, op: 0.8, drift: -0.15 });
  // ---- the Vessel and its burns: charred patches with ember edges, smoke wisps (going out where the water lands)
  V.draw();
  for (const [x, y, rx, ry] of [[vt[0] + 4, vt[1] - 30, 22, 16], [vt[0] - 18, vt[1] + 30, 16, 12]]) {
    const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = 0.8 + rnd() * 0.35; pts.push([x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]); }
    C.raw(`<path d="${K.smooth(pts, true, 0.6)}" fill="#1a0e08" stroke="#d87a22" stroke-width="2.4" opacity="0.9"/>`); S.charOn(C, pts.slice(0, 6), 8); }
  S.smoke(C, [[vt[0] - 18, vt[1] + 24], [vt[0] - 30, vt[1] - 30], [vt[0] - 20, vt[1] - 80]], 14, { op: 0.35 });
  // beads and runs on its robe, drips off its hem
  for (let i = 0; i < 10; i++) AL.clearBead(C, [vsh[0] - 30 + rnd() * 60, vsh[1] + rnd() * 90], 2.6 + rnd() * 2.2, [0, 1], { col: BD });
  for (const [x, y] of [[vsh[0] - 10, vsh[1] + 10], [vsh[0] + 14, vsh[1] + 20]]) AL.run(C, [x, y], 60 + rnd() * 40, 3.4, { body: '#8ab8d8', core: '#ffffff', shade: '#2a5a7a' });
  for (const x of [590, 625, 660]) AL.clearBead(C, [x, 560 + rnd() * 20], 3, [0, 1], { col: BD, long: 1.8 });
  // ---- him
  R.put();
  // ---- the flask, upturned in his near fist: round glass body above, neck down through the fist, mouth below it;
  // the stopper hanging off on its cord; the stream thin at the mouth, swelling, breaking into beads on the shoulders
  const mouth = [wn[0] - 14, wn[1] + 26];
  AL.phial(C, mouth, 180 + 16, 0.95, { liq: '#9ec4dc', level: mouth[1] - 70, tint: '#d8ecf4' });
  C.raw(`<path d="M${f(mouth[0] + 8)},${f(mouth[1] - 10)}q14,10 8,28" stroke="#6a5a3a" stroke-width="2" fill="none"/>`);
  C.raw(`<path d="M${f(mouth[0] + 10)},${f(mouth[1] + 16)}l7,0l-1,10l-5,0Z" fill="#8a6a42" stroke="${INK}" stroke-width="1.6"/>`);
  FX.pourDrops(C, [mouth, [mouth[0] - 18, mouth[1] + 40], [vsh[0] + 10, vsh[1] - 30], [vsh[0] - 4, vsh[1] + 6]], { w0: 5, wMax: 16, breakAt: 0.7, nb: 6 });
  AL.splashUp(C, [vsh[0] - 2, vsh[1] + 4], 26, { lean: 0.4, fingers: 5, spray: 6, col: { body: '#c8d6e2', core: '#ffffff', shade: '#71889a', edge: '#1c2a36' } });
  Kit.fist(C, [wn[0] - 8, wn[1] + 10], 100, 0.48, { glove: '#3a2c24', dark: '#1a120c', light: 'rgba(255,230,200,0.3)' });
  A.log('pv_cleansing_rain', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} wn ${wn.map(Math.round)} vsh ${vsh.map(Math.round)}`);
  return C.svg();
};
