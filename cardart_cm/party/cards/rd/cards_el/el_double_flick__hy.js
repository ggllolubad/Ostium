'use strict';
// Firesteel. Close, from the waist up: head bowed, the elementalist lifts a tinder nest on his near palm to his mouth
// and blows on it; his far arm hangs, the firesteel hooked in his fist at his side.
// Chain: the strike is done and the steel lowered to his belly -> two sparks caught in the char cloth of the nest on his
// palm, each a coal of its own course: his own (fire) and the one he chose (void) -> he blows on them and each takes:
// two small flames, orange and violet, stand up out of the nest side by side, each with its own thread of smoke (apply
// 1 Volatile of your course, then 1 of another).
// Anchors: the nest sits on his measured palm (R.palm), solved to lie just in front of his mouth; the breath leaves his
// measured face (the head drawing's front-most point at mouth height) and ends in the nest; the coals and flames are in
// the nest's own outline; the firesteel's C (the cut-out's lower part only, the flint cut away) is held in his measured
// far fist by its bar, lying level.
// Layers: hero; firesteel; his far fist over it; nest; coals; flames; smoke; breath; the glow on his face.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_double_flick', C = hy.card(id, { land: [560, 230], course: 'fire' });
  P.inkDefs(C);
  const o = { hide: ['sign', 'book'] }, sc = 1.62, at = [380, 640];
  let pose = { torso: 12, head: 24, thigh_n: -4, shin_n: 4, thigh_f: 6, hand_n: -30, upperarm_f: 14, forearm_f: 20, hand_f: 30 };
  // the mouth: the face's front-most point a little below the eye (measured on the head drawing)
  const mouthOf = R0 => { const e = R0.eye(), pts = R0.pts('head').filter(q => q[1] > e[1] + 10 && q[1] < e[1] + 40); return pts.length ? pts.reduce((a, q) => (q[0] > a[0] ? q : a)) : [e[0] + 20, e[1] + 25]; };
  const R0 = EL.hero(C, pose, at, sc, o), m0 = mouthOf(R0);
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R1 => R1.palm(), [m0[0] + 96, m0[1] + 52], { sh: [-140, 30], el: [0, 140] }).pose;
  // the far arm hanging, its fist at the hip, a little forward
  { const pv = R0.J('pelvis'); pose = EL.reachFine(C, pose, at, sc, o, '_f', R1 => R1.grip(), [pv[0] + 70, pv[1] - 90], { sh: [-60, 80], el: [0, 72] }).pose; }
  const R = EL.hero(C, pose, at, sc, o), pm = R.palm(), mouth = mouthOf(R), g = R.grip();
  console.warn('palm ' + pm.map(Math.round) + ' mouth ' + mouth.map(Math.round));
  R.put();
  // the firesteel hanging from his fist by its bar, the C's curls downward, swinging a little
  const barI = [520, 640], endI = [880, 290];
  EL.pinPart(C, id, barI, g, -8 - Math.atan2(endI[1] - barI[1], endI[0] - barI[0]) * 180 / Math.PI, 0.2, [[0, 330], [560, 330], [700, 285], [760, 228], [1059, 228], [1059, 764], [0, 764]]);
  R.over(['hand_f']);
  // the nest on his palm: a lumpy bowl of dry grass and shredded bark, strands sticking out, the char cloth dark in it
  const nc = [pm[0] + 4, pm[1] - 16], nw = 54, nh = 30, nest = [];
  for (let i = 0; i < 22; i++) { const t = Math.PI + Math.PI * i / 21; nest.push([nc[0] + Math.cos(t) * nw * (1 + 0.08 * Math.sin(i * 2.3)), nc[1] + Math.sin(t) * nh * 0.5 + (i % 3) * 1.5]); }
  const bowl = [...nest, [nc[0] + nw * 0.9, nc[1] + nh * 0.5], [nc[0] + nw * 0.4, nc[1] + nh * 0.95], [nc[0] - nw * 0.4, nc[1] + nh * 0.95], [nc[0] - nw * 0.9, nc[1] + nh * 0.5]];
  C.cel(smooth(bowl, true, 0.3), '#a88a52', { w: 3, tone: 0.35, hatch: 0, shadow: poly([[nc[0] - 60, nc[1] + 4], [nc[0] + 60, nc[1] + 4], [nc[0] + 60, nc[1] + 40], [nc[0] - 60, nc[1] + 40]]) });
  for (let k = 0; k < 16; k++) { const a = Math.PI * (0.05 + 0.9 * C.r()) + (k % 2 ? Math.PI : 0) * 0, q = [nc[0] + Math.cos(Math.PI + k / 15 * Math.PI) * nw * (0.7 + 0.3 * C.r()), nc[1] + nh * (0.1 + 0.5 * C.r())], L = 10 + C.r() * 14, ang = -Math.PI / 2 + (q[0] - nc[0]) / nw * 1.1 + (C.r() - 0.5) * 0.6;
    C.raw(`<path d="M${f(q[0])},${f(q[1])}q${f(Math.cos(ang) * L * 0.5 + 3)},${f(Math.sin(ang) * L * 0.5)} ${f(Math.cos(ang) * L)},${f(Math.sin(ang) * L)}" stroke="${k % 3 ? '#d8bc80' : '#6a5030'}" stroke-width="${1.4 + (k % 2)}" fill="none" stroke-linecap="round"/>`); }
  // the char cloth in its hollow, black, its edges frayed
  C.raw(`<path d="${CK.pathD(CK.blob(C.r, [nc[0], nc[1] - 2], 30, 9, 0.35, 0.42), true)}" fill="#1a1410" stroke="#0a0806" stroke-width="1.5"/>`);
  // the two coals, side by side in the cloth: fire's orange, void's violet, each split by glowing cracks
  const cF = [nc[0] - 13, nc[1] - 3], cV = [nc[0] + 14, nc[1] - 2];
  EL.ember(C, cF, 10, { crust: 2, hot: 1 });
  C.glow(cV[0], cV[1], 26, '#a070e0', 0.9);
  C.raw(`<path d="${CK.pathD(CK.blob(C.r, cV, 10, 10, 0.4, 0.72), true)}" fill="#7a3ad0" stroke="#140a1e" stroke-width="2"/><ellipse cx="${f(cV[0])}" cy="${f(cV[1] + 1)}" rx="4.5" ry="2.6" fill="#e8d0ff" opacity="0.85"/><path d="${CK.pathD(CK.blob(C.r, [cV[0] + 3, cV[1] + 2], 4, 8, 0.4, 0.7), true)}" fill="#1e0e2a" opacity="0.9"/>`);
  // the flames: each stands up out of its coal, leaning away from his breath
  const flame = (b, h, w, ln, col, edge) => { const tp = [b[0] + ln, b[1] - h]; return `<path d="M${f(b[0] - w)},${f(b[1] - h * 0.1)}C${f(b[0] - w * 1.2 + ln * 0.2)},${f(b[1] - h * 0.5)} ${f(tp[0] + w * 0.1)},${f(tp[1] + h * 0.42)} ${f(tp[0])},${f(tp[1])}C${f(tp[0] + w * 0.8)},${f(tp[1] + h * 0.3)} ${f(b[0] + w * 1.1 + ln * 0.25)},${f(b[1] - h * 0.5)} ${f(b[0] + w * 0.9)},${f(b[1] - h * 0.06)}C${f(b[0] + w * 0.6)},${f(b[1] + h * 0.1)} ${f(b[0] - w * 0.7)},${f(b[1] + h * 0.1)} ${f(b[0] - w)},${f(b[1] - h * 0.1)}Z" fill="${col}"${edge ? ` stroke="${edge}" stroke-width="1.6"` : ''}/>`; };
  C.glow(cF[0], cF[1] - 20, 90, '#ffa040', 0.75); C.glow(cV[0], cV[1] - 20, 80, '#a070e0', 0.75);
  C.raw(flame([cF[0], cF[1] - 2], 62, 14, 18, '#e8802a', '#6a2a08') + flame([cF[0] + 1, cF[1] - 3], 40, 8.5, 12, '#ffc860') + flame([cF[0] + 1, cF[1] - 4], 18, 4, 5, '#fff4c8'));
  C.raw(flame([cV[0], cV[1] - 2], 54, 12.5, 20, '#8a4ae0', '#2a0a40') + flame([cV[0] + 1, cV[1] - 3], 34, 7.5, 13, '#c49af8') + flame([cV[0] + 1, cV[1] - 4], 15, 3.6, 5, '#f4eaff'));
  // two threads of smoke, one off each flame, tinted by it, rising and leaning off with the breath
  S.smoke(C, [[cF[0] + 20, cF[1] - 66], [cF[0] + 36, cF[1] - 130], [cF[0] + 22, cF[1] - 220]], 20, { col: '#b8a088', op: 0.6 });
  S.smoke(C, [[cV[0] + 24, cV[1] - 60], [cV[0] + 56, cV[1] - 120], [cV[0] + 70, cV[1] - 210]], 18, { col: '#a898c0', op: 0.6 });
  // his breath: a faint stream from his mouth that fans out over the nest
  { const bid = 'br' + C.id_(); C.def(`<filter id="${bid}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>`);
    for (let k = 0; k < 3; k++) { const e = [nc[0] - 34 + k * 16, nc[1] - 16 - k * 6], m = [mouth[0] + 4, mouth[1] + 2], md = [(m[0] + e[0]) / 2 + 2, (m[1] + e[1]) / 2 - 3 + k * 5];
      C.raw(`<path d="M${f(m[0])},${f(m[1])}Q${f(md[0])},${f(md[1])} ${f(e[0])},${f(e[1])}" stroke="#e8f0f4" stroke-width="${7 + k * 3}" fill="none" stroke-linecap="round" opacity="${0.2 - k * 0.04}" filter="url(#${bid})"/>`); }
    P.dry(C, [[mouth[0] + 6, mouth[1] + 2], [(mouth[0] + nc[0]) / 2, (mouth[1] + nc[1]) / 2 - 8], [nc[0] - 26, nc[1] - 14]], 5, '#f4f8fa', { dry: 1, op: 0.3, bristles: 3, body: false, profile: t => 0.2 + 0.8 * Math.sin(Math.PI * t) }); }
  // the glow of the nest on his face and on the hand that holds it
  EL.lightOn(C, 'elementalist', pose, { at, scale: sc, hide: o.hide, rot: C.tilt }, { from: nc, cols: ['#ffb060', '#c090f0'], band: [[nc[0] - 30, 0], [nc[0] + 30, 0]], k: 10, rim: 0.8, wash: 0.3, spot: [mouth, 110] });
  return C.svg();
};
