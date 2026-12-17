'use strict';
// Six Breaths (Vessel, Whole). Chain: the Vessel holds six-reed pipes to her lips in both fists -> she breathes into
// them, slowly, one breath to each reed -> each breath leaves its reed's open top as a thread of its course's colour
// (vermilion, indigo, ochre, olive, violet, pale blue), rising and curling -> as the sixth sounds, every band of ink on
// her lights, from the fingertips to the throat (holds 1 stack of each course she lacks).
// Anchor: her mouth (the front of her drawn head at the lips' height). The pipes are set by their traced open tops
// (trace/vs__ve_six_breaths.json): the first reed's top at her lips, the reeds upright, the row running out ahead of her face. Her fists are solved onto the
// traced ends of the lower cross band.
// Layers: her -> the pipes -> her fists again round the band's ends -> the lit bands -> the six breaths.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), V = require('../parts_vs'), CK = require('../../card_kit'), { hy, f } = K;
const DBG = process.env.VS_DBG;
const COURSES = ['fire', 'water', 'lightning', 'toxin', 'void', 'frost'];
const SHADE = { fire: '#5a1e08', water: '#0c1e40', lightning: '#5a4a10', toxin: '#3a4a1c', void: '#1a0a2a', frost: '#3a5a6a' };
module.exports = () => {
  const C = hy.card('ve_six_breaths', { land: [600, 160] }); P.inkDefs(C); V.defs(C);
  const T = V.feats('ve_six_breaths'), pt = T.points;
  const fist = Object.assign({}, V.FIST);
  const o = { at: [430, 840], scale: 2.25, rot: 0, hide: ['nimbus', 'sleeve_n', 'sleeve_f'].concat(V.HIDE_STACKS), hands: { n: fist, f: fist } };
  const base = { torso: 0, head: -6 };
  const R0 = V.probe(base, o), hb = R0.bbox('head'), hp = R0.pts('head');
  // the nose's tip is the furthest forward point of the face (the upper two thirds of the head's drawing); the lips are
  // a little below it, on the face's front edge
  const nose = hp.filter(q => q[1] < hb[1] + (hb[3] - hb[1]) * 0.66).reduce((m, q) => (q[0] > m[0] ? q : m), [-1e9, 0]), yLip = nose[1] + 24 * o.scale / 2.25 * 1.0;
  const mouth = hp.filter(q => Math.abs(q[1] - yLip) < 8 && q[1] > nose[1] + 10).reduce((m, q) => (q[0] > m[0] ? q : m), [-1e9, 0]);
  // the pipes: reeds upright (the row of open tops level), the first reed's top at her lips, the row running out
  // in front of her face
  const tubeDir = Math.atan2(1005 - pt.hole0[1], 240 - pt.hole0[0]) * 180 / Math.PI, ang = 90 - tubeDir, ps = 0.4;
  const at = [mouth[0] + 4, mouth[1] + 8], ip = pt.hole0;
  const map = q => { const r = ang * Math.PI / 180, x = (q[0] - ip[0]) * ps, y = (q[1] - ip[1]) * ps; return [at[0] + x * Math.cos(r) - y * Math.sin(r), at[1] + x * Math.sin(r) + y * Math.cos(r)]; };
  const gL = map(pt.band1_L), gR = map(pt.band1_R), tops = [0, 1, 2, 3, 4, 5].map(i => map(pt['hole' + i]));
  // her fists round the lower band's two ends: the band runs level, so the knuckles point up across it
  const bn = V.reachNat(base, o, 'n', [gL[0] + 16, gL[1]], -90, { uv: [0.45, 0.04], sh: [-180, 180], el: [-180, 180], maxBend: 55 });
  const bf = V.reachNat(bn.pose, o, 'f', [gR[0] - 16, gR[1]], -90, { uv: [0.45, 0.04], sh: [-180, 180], el: [-180, 180], maxBend: 55 });
  const pose = bf.pose;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, dn: bn.d, df: bf.d, mouth, gL, gR, ang }));
  const R = V.draw(C, pose, o);
  V.pin(C, 've_six_breaths', ip, at, ang, ps);
  V.draw(C, pose, o, { only: ['hand_n'] }); V.draw(C, pose, o, { only: ['hand_f'] });
  // every band lit: the forearms' three, the fingertips' vermilion, the violet at the throat
  for (const sd of ['n', 'f']) { for (const k of ['toxin', 'water', 'lightning']) V.band(C, R, sd, k, { glow: 0.7 }); for (const q of R.tips(sd)) V.light(C, q, 14, '#ff8a3a', 0.6); }
  { const th = R.J('stack_void'); V.light(C, th, 22, '#a070e0', 0.4); }
  // the six breaths: one thread of colour off each reed's open top, rising and curling away
  tops.forEach((q, i) => { const k = COURSES[i], up = 84 + (i % 3) * 18, drift = 40 + i * 10;
    S.smoke(C, [[q[0] + 4, q[1] - 8], [q[0] + drift * 0.35, q[1] - up * 0.55], [q[0] + drift * 0.7, q[1] - up * 1.1], [q[0] + drift * 1.1, q[1] - up * 1.5], [q[0] + drift * 1.6, q[1] - up * 1.7]], 14, { col: V.GLOW[k], shade: SHADE[k], op: 0.85 }); });
  if (DBG) for (const q of [mouth, nose, gL, gR].concat(tops)) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`);
  return C.svg();
};
